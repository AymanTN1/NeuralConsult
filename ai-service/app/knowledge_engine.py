"""ChromaDB vector knowledge base for medical PDF guidelines.

Pipeline:
    PDF files -> PyMuPDF text extraction (page by page)
              -> RecursiveCharacterTextSplitter (1000 chars / 100 overlap)
              -> Gemini embeddings (gemini-embedding-001)
              -> persistent Chroma collection
              -> similarity search for clinical guidance / intelligence

Initialisation is lazy: importing the FastAPI app must never require network
access or embedding credentials.  If Chroma or Gemini embeddings are
unavailable, callers get an empty result and the rest of the platform keeps
working through the lexical + PubMed fallback.
"""
from __future__ import annotations

import os
import threading
from typing import Dict, List, Optional

from app.config import get_embedding_model, get_medical_docs_path, get_vector_store_path


COLLECTION_NAME = "neuralconsult_medical_docs"
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 100


class KnowledgeEngine:
    def __init__(
        self,
        docs_path: Optional[str] = None,
        persist_directory: Optional[str] = None,
    ) -> None:
        self.docs_path = str(docs_path) if docs_path else str(get_medical_docs_path())
        self.persist_directory = (
            str(persist_directory) if persist_directory else str(get_vector_store_path())
        )
        self.embedding_model = get_embedding_model()
        self.vector_store = None
        self.embeddings = None
        self._initialized = False
        self._init_error: Optional[str] = None
        self._lock = threading.Lock()

    # ── lazy initialisation ────────────────────────────────────────────
    def _build_embeddings(self):
        from app.services.gemini_embeddings import GeminiBatchEmbeddings

        api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is required to build/query the Chroma vector store."
            )
        batch_size = int(os.getenv("GEMINI_EMBEDDING_BATCH_SIZE", "50") or "50")
        return GeminiBatchEmbeddings(
            api_key=api_key,
            model=self.embedding_model,
            batch_size=batch_size,
        )

    def _initialize_db(self) -> None:
        """Create or load the persistent Chroma collection."""
        if self._initialized:
            return

        with self._lock:
            if self._initialized:
                return

            try:
                from langchain_community.vectorstores import Chroma

                self.embeddings = self._build_embeddings()

                persist_dir = self.persist_directory
                has_existing_index = (
                    os.path.isdir(persist_dir)
                    and bool(os.listdir(persist_dir))
                )

                if has_existing_index:
                    print(f"[knowledge_engine] Loading Chroma index from {persist_dir}")
                    self.vector_store = Chroma(
                        persist_directory=persist_dir,
                        embedding_function=self.embeddings,
                        collection_name=COLLECTION_NAME,
                    )
                else:
                    print(f"[knowledge_engine] Building Chroma index from {self.docs_path}")
                    documents = self._load_documents()
                    if documents:
                        self.vector_store = Chroma.from_documents(
                            documents=documents,
                            embedding=self.embeddings,
                            persist_directory=persist_dir,
                            collection_name=COLLECTION_NAME,
                        )
                        print(
                            f"[knowledge_engine] Indexed {len(documents)} chunks "
                            f"into {persist_dir}"
                        )
                    else:
                        print(f"[knowledge_engine] No documents found in {self.docs_path}")
            except Exception as exc:  # pragma: no cover - depends on external services
                self._init_error = str(exc)
                self.vector_store = None
                print(f"[knowledge_engine] Vector store unavailable: {exc}")
            finally:
                self._initialized = True

    @property
    def init_error(self) -> Optional[str]:
        return self._init_error

    @property
    def is_ready(self) -> bool:
        self._initialize_db()
        return self.vector_store is not None

    # ── document ingestion ─────────────────────────────────────────────
    def _load_documents(self) -> List:
        """Extract PDF pages, split them into chunks and attach metadata."""
        import fitz  # PyMuPDF
        from langchain_core.documents import Document
        from langchain_text_splitters import RecursiveCharacterTextSplitter

        documents: List = []
        if not os.path.exists(self.docs_path):
            return []

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP,
        )

        for filename in sorted(os.listdir(self.docs_path)):
            if not filename.lower().endswith(".pdf"):
                continue
            path = os.path.join(self.docs_path, filename)
            try:
                doc = fitz.open(path)
                for page_index, page in enumerate(doc, start=1):
                    text = page.get_text("text") or ""
                    if not text.strip():
                        continue
                    for chunk_index, chunk in enumerate(splitter.split_text(text)):
                        documents.append(
                            Document(
                                page_content=chunk,
                                metadata={
                                    "source": filename,
                                    "page": page_index,
                                    "chunk": chunk_index,
                                },
                            )
                        )
                doc.close()
            except Exception as exc:  # pragma: no cover - corrupted PDFs
                print(f"[knowledge_engine] Error processing {filename}: {exc}")

        return documents

    # ── retrieval ──────────────────────────────────────────────────────
    def query(self, query_text: str, n_results: int = 3) -> List:
        self._initialize_db()
        if not self.vector_store:
            return []
        try:
            return self.vector_store.similarity_search(query_text, k=n_results)
        except Exception as exc:  # pragma: no cover - network/quota issues
            print(f"[knowledge_engine] Query failed: {exc}")
            return []

    def get_clinical_guidance(self, topic: str) -> List[Dict[str, str]]:
        """Clinical-guidance shaped view of the vector retrieval results."""
        results = self.query(topic, n_results=5)
        guidance: List[Dict[str, str]] = []
        for res in results:
            guidance.append(
                {
                    "content": res.page_content,
                    "source": res.metadata.get("source", "Unknown"),
                    "relevance": "High",
                    "page": res.metadata.get("page"),
                }
            )
        return guidance


# Global, lazily initialised instance.
knowledge_engine = KnowledgeEngine()


def get_knowledge_engine() -> KnowledgeEngine:
    return knowledge_engine
