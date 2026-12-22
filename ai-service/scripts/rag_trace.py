"""Print the complete clinical RAG flow for a question (live demo helper).

Usage (from ai-service/):
    python scripts/rag_trace.py "Protocole NRT femme enceinte"
"""
from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from main import _load_local_env  # noqa: E402

_load_local_env()

from app.services.clinical_rag_chat import (  # noqa: E402
    SYSTEM_PROMPT,
    SYNTHESIS_SYSTEM,
    _build_synthesis_prompt,
    _build_user_prompt,
    _extract_cited_ids,
    _select_cited_results,
)
from app.services.llm_client import DefaultLlmClient  # noqa: E402
from app.services.medical_scraper import retrieve_hybrid  # noqa: E402


async def run(question: str) -> None:
    llm = DefaultLlmClient()
    if not llm.is_configured():
        print("[error] No LLM configured. Check GROQ_API_KEY / GEMINI_API_KEY.")
        return

    print(f"\n[1/3] QUERY ANALYSIS ({llm.provider}:{llm.model})")
    analysis = await llm.generate_json(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=_build_user_prompt(question, []),
        temperature=0.3,
    )
    print(json.dumps(analysis, ensure_ascii=False, indent=2))

    query_fr = analysis.get("search_query_fr") or question
    query_en = analysis.get("search_query_en") or question

    print("\n[2/3] HYBRID RETRIEVAL (Chroma vectors + PDF keywords + PubMed)")
    print(f"      fr='{query_fr}' | en='{query_en}'")
    results = await asyncio.to_thread(retrieve_hybrid, query_fr, query_en, 10)
    for item in results:
        print(
            f"  [{item.get('id')}] {item.get('source')} "
            f"p.{item.get('page')} ({item.get('retrieval')}) "
            f"- {(item.get('content') or '')[:110].replace(chr(10), ' ')}..."
        )

    if not results:
        print("  No source found.")
        return

    print("\n[3/3] SYNTHESIS WITH CITATIONS")
    answer = await llm.generate_text(
        system_prompt=SYNTHESIS_SYSTEM,
        user_prompt=_build_synthesis_prompt(question, results),
        temperature=0.15,
    )
    selected, cited = _select_cited_results(answer, results)
    print(answer)
    print("\nCited IDs (raw):", _extract_cited_ids(answer))
    print("Cited IDs (valid):", cited)
    print("Returned sources:", [(r.get("id"), r.get("source"), r.get("page")) for r in selected])


if __name__ == "__main__":
    question = " ".join(sys.argv[1:]) or "Protocole NRT femme enceinte"
    asyncio.run(run(question))
