"""Build (or verify) the persistent Chroma index from the medical PDF corpus.

Usage (from ai-service/):
    python scripts/build_rag_index.py
"""
from __future__ import annotations

import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from main import _load_local_env  # noqa: E402

_load_local_env()

from app.config import get_medical_docs_path, get_vector_store_path  # noqa: E402
from app.knowledge_engine import KnowledgeEngine  # noqa: E402


def main() -> int:
    docs_path = get_medical_docs_path()
    vector_path = get_vector_store_path()

    pdfs = sorted(docs_path.glob("*.pdf")) if docs_path.exists() else []
    if not pdfs:
        print(f"[error] No PDFs found in {docs_path}")
        return 1

    print(f"Medical docs : {docs_path} ({len(pdfs)} PDFs)")
    print(f"Chroma index : {vector_path}")

    start = time.time()
    engine = KnowledgeEngine(docs_path=str(docs_path), persist_directory=str(vector_path))
    engine._initialize_db()
    elapsed = time.time() - start

    if not engine.is_ready:
        print(f"[error] Index unavailable: {engine.init_error}")
        return 1

    sample = engine.query("substituts nicotiniques sevrage tabagique", n_results=1)
    print(f"[ok] Chroma index ready in {elapsed:.1f}s (sample hits: {len(sample)})")
    if sample:
        meta = sample[0].metadata
        print(f"     first hit: {meta.get('source')} p.{meta.get('page')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
