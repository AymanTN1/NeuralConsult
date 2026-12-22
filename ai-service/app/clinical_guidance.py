from fastapi import APIRouter, Query
from typing import List, Dict, Optional
from app.knowledge_engine import knowledge_engine
from pydantic import BaseModel

router = APIRouter(prefix="/clinical-guidance", tags=["clinical-guidance"])


class GuidanceItem(BaseModel):
    content: str
    source: str
    relevance: str
    page: Optional[int] = None


class GuidanceResponse(BaseModel):
    query: str
    results: List[GuidanceItem]


def _keyword_fallback(query: str, max_results: int = 5) -> List[Dict[str, object]]:
    """Degraded lexical retrieval when Chroma/Gemini embeddings are unavailable."""
    try:
        from app.services.medical_scraper import search_local_pdfs

        return [
            {
                "content": item["content"],
                "source": item["source"],
                "relevance": "Keyword fallback",
                "page": item.get("page"),
            }
            for item in search_local_pdfs(query, max_results=max_results)
        ]
    except Exception:
        return []


@router.get("/search", response_model=GuidanceResponse)
async def search_guidelines(q: str = Query(..., description="Query to search in medical guidelines")):
    results = knowledge_engine.get_clinical_guidance(q)
    if not results:
        results = _keyword_fallback(q)
    return GuidanceResponse(
        query=q,
        results=[GuidanceItem(**item) for item in results]
    )


@router.get("/nrt-dosage-lookup")
async def lookup_nrt_dosage(fagerstrom_score: int):
    # Specialized query for NRT dosage based on guidelines
    query = f"Dosage substituts nicotiniques patch gommes score Fagerstrom {fagerstrom_score}"
    results = knowledge_engine.get_clinical_guidance(query)
    if not results:
        results = _keyword_fallback(query, max_results=3)
    return {
        "score": fagerstrom_score,
        "recommendations": results
    }


@router.get("/moroccan-protocol")
async def get_moroccan_protocol(topic: str):
    # Specialized query focused on the Moroccan guide
    query = f"Protocole marocain sevrage tabagique {topic}"
    results = knowledge_engine.query(query, n_results=5)
    # Filter only Moroccan source if possible (or prioritize)
    filtered = [
        {
            "content": r.page_content,
            "source": r.metadata.get("source"),
            "page": r.metadata.get("page"),
        }
        for r in results
        if "Maroc" in r.metadata.get("source", "") or "marocain" in r.metadata.get("source", "").lower()
    ]
    if not filtered:
        filtered = [
            {"content": r.page_content, "source": r.metadata.get("source"), "page": r.metadata.get("page")}
            for r in results
        ]
    if not filtered:
        filtered = _keyword_fallback(query, max_results=5)

    return {"topic": topic, "guidance": filtered}
