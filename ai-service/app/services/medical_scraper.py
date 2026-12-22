"""
Medical retrieval layer for the clinical RAG assistant.

Three complementary retrievers:
  1. Local PDF semantic search (Chroma + Gemini embeddings, via KnowledgeEngine)
  2. Local PDF lexical search (PyMuPDF chunks, accent-normalised keyword score)
  3. PubMed via NCBI E-utilities (free, no API key)

`retrieve_hybrid` merges and deduplicates the three streams, then assigns
stable numeric IDs so the LLM can cite sources as [1], [2], ...
"""
from __future__ import annotations

import os
import re
import unicodedata
from typing import Any, Dict, List, Optional, Tuple

import requests
from xml.etree import ElementTree

from app.config import get_medical_docs_path


DOCS_PATH = str(get_medical_docs_path())

PUBMED_SEARCH_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
PUBMED_FETCH_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"
PUBMED_SUMMARY_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi"


# Cache extracted PDF chunks keyed by (path, mtime) to avoid re-parsing all
# guidelines on every question.
_PDF_CHUNK_CACHE: Dict[str, Tuple[float, List[Tuple[int, str]]]] = {}


def _clean(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _normalize(text: str) -> str:
    """Normalize text by removing accents and making it lowercase."""
    return "".join(
        c
        for c in unicodedata.normalize("NFD", text.lower())
        if unicodedata.category(c) != "Mn"
    )


# ─────────────────────────────────────────────
# 1. LOCAL PDF SEARCH (lexical)
# ─────────────────────────────────────────────

def _score_chunk(chunk: str, query_words: List[str]) -> int:
    """Keyword-based relevance score with normalization."""
    chunk_norm = _normalize(chunk)
    score = 0
    for word in query_words:
        if word in chunk_norm:
            score += 2  # Full word match
        elif len(word) > 4 and word[: len(word) - 1] in chunk_norm:
            score += 1  # Partial match (prefix)
    return score


def _pdf_chunks_for_file(path: str) -> List[Tuple[int, str]]:
    """Extract (page_number, chunk_text) pairs with a small mtime cache."""
    try:
        mtime = os.path.getmtime(path)
    except OSError:
        return []

    cached = _PDF_CHUNK_CACHE.get(path)
    if cached and cached[0] == mtime:
        return cached[1]

    import fitz  # PyMuPDF - imported lazily to keep app startup light

    chunks: List[Tuple[int, str]] = []
    doc = fitz.open(path)
    try:
        for page_index, page in enumerate(doc, start=1):
            page_text = page.get_text("text") or ""
            for start in range(0, len(page_text), 450):
                chunk = page_text[start : start + 600]
                if len(chunk) >= 100:
                    chunks.append((page_index, chunk))
    finally:
        doc.close()

    _PDF_CHUNK_CACHE[path] = (mtime, chunks)
    return chunks


def search_local_pdfs(query: str, max_results: int = 4) -> List[Dict[str, Any]]:
    """Search local medical PDFs using keyword matching on 600-char chunks."""
    results: List[Dict[str, Any]] = []
    norm_query = _normalize(query)
    query_words = [w for w in norm_query.split() if len(w) > 2]

    docs_path = str(get_medical_docs_path())
    if not os.path.exists(docs_path):
        return []

    for filename in sorted(os.listdir(docs_path)):
        if not filename.lower().endswith(".pdf"):
            continue
        path = os.path.join(docs_path, filename)
        try:
            for page_num, chunk in _pdf_chunks_for_file(path):
                score = _score_chunk(chunk, query_words)
                if score > 0:
                    results.append(
                        {
                            "content": _clean(chunk),
                            "source": filename,
                            "source_type": "PDF local",
                            "score": score,
                            "url": None,
                            "page": page_num,
                            "retrieval": "keyword",
                        }
                    )
        except Exception as e:  # pragma: no cover - corrupted PDFs
            print(f"[scraper] PDF error {filename}: {e}")

    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:max_results]


# ─────────────────────────────────────────────
# 2. VECTOR SEMANTIC SEARCH (Chroma)
# ─────────────────────────────────────────────

def search_vector_store(query: str, max_results: int = 4) -> List[Dict[str, Any]]:
    """Semantic search through the persistent Chroma knowledge base."""
    try:
        from app.knowledge_engine import get_knowledge_engine

        engine = get_knowledge_engine()
        documents = engine.query(query, n_results=max_results)
    except Exception as e:  # pragma: no cover - optional dependency/network
        print(f"[scraper] Vector search unavailable: {e}")
        return []

    results: List[Dict[str, Any]] = []
    for doc in documents:
        content = _clean(getattr(doc, "page_content", "") or "")
        if not content:
            continue
        metadata = getattr(doc, "metadata", {}) or {}
        results.append(
            {
                "content": content,
                "source": metadata.get("source", "Document"),
                "source_type": "PDF local",
                "score": max_results,
                "url": None,
                "page": metadata.get("page"),
                "retrieval": "vector",
            }
        )
    return results


# ─────────────────────────────────────────────
# 3. PUBMED SEARCH
# ─────────────────────────────────────────────

def search_pubmed(query: str, max_results: int = 4) -> List[Dict[str, Any]]:
    """Search PubMed via NCBI E-utilities (no API key needed)."""
    try:
        search_resp = requests.get(
            PUBMED_SEARCH_URL,
            params={
                "db": "pubmed",
                # Building the term as "query [Title/Abstract]" only tags the
                # last word and often yields 0 results; plain relevance search
                # is more forgiving for multi-word LLM-generated queries.
                "term": query,
                "retmax": max_results,
                "retmode": "xml",
                "sort": "relevance",
            },
            timeout=8,
        )
        search_resp.raise_for_status()
        root = ElementTree.fromstring(search_resp.content)
        ids = [el.text for el in root.findall(".//Id") if el.text]

        if not ids:
            return []

        summary_resp = requests.get(
            PUBMED_SUMMARY_URL,
            params={"db": "pubmed", "id": ",".join(ids), "retmode": "xml"},
            timeout=8,
        )
        summary_resp.raise_for_status()
        sroot = ElementTree.fromstring(summary_resp.content)

        results: List[Dict[str, Any]] = []
        for doc_sum in sroot.findall(".//DocSum"):
            uid = doc_sum.findtext("Id", "")
            title = ""
            authors = ""
            pub_date = ""
            for item in doc_sum.findall("Item"):
                name = item.get("Name", "")
                if name == "Title":
                    title = item.text or ""
                if name == "AuthorList":
                    authors = ", ".join(a.text for a in item.findall("Item") if a.text)
                if name == "PubDate":
                    pub_date = item.text or ""

            if title:
                results.append(
                    {
                        "content": f"{title}\nAuteurs: {authors}\nDate: {pub_date}",
                        "source": "PubMed",
                        "source_type": "Article scientifique",
                        "score": 5,
                        "url": f"https://pubmed.ncbi.nlm.nih.gov/{uid}/",
                        "retrieval": "pubmed",
                    }
                )

        return results
    except Exception as e:
        print(f"[scraper] PubMed error: {e}")
        return []


# ─────────────────────────────────────────────
# 4. HYBRID MERGE
# ─────────────────────────────────────────────

def _dedupe_key(result: Dict[str, Any]) -> str:
    url = result.get("url")
    if url:
        return f"url:{url}"
    return "content:" + _normalize(str(result.get("content", "")))[:80]


def retrieve_hybrid(
    query_fr: str,
    query_en: Optional[str] = None,
    max_results: int = 10,
) -> List[Dict[str, Any]]:
    """Run semantic + lexical + PubMed retrieval and merge unique hits.

    Order of priority when duplicates occur:
      vector (semantic PDF) > keyword (PDF) > PubMed
    """
    query_en = query_en or query_fr

    candidates: List[Dict[str, Any]] = []
    candidates.extend(search_vector_store(query_fr, max_results=4))
    candidates.extend(search_local_pdfs(query_fr, max_results=4))
    candidates.extend(search_pubmed(query_en, max_results=4))

    seen: set[str] = set()
    unique: List[Dict[str, Any]] = []
    for result in candidates:
        key = _dedupe_key(result)
        if key in seen:
            continue
        seen.add(key)
        unique.append(result)

    for index, result in enumerate(unique, start=1):
        result["id"] = index
    return unique[:max_results]


def scrape_all(query: str, query_en: Optional[str] = None) -> List[Dict[str, Any]]:
    """Backwards-compatible alias used by the degraded fallback path."""
    return retrieve_hybrid(query, query_en=query_en)
