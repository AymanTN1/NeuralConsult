"""Central configuration helpers for the AI service.

The RAG pipeline reads PDFs from the frontend public folder and persists its
Chroma index locally.  Resolving these paths from a single place avoids
fragile relative path arithmetic between local runs, tests and Docker.
"""
from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path


def _candidate_project_roots() -> list[Path]:
    here = Path(__file__).resolve()
    return [here.parent, *here.parents]


@lru_cache(maxsize=1)
def get_project_root() -> Path:
    override = os.getenv("NEURALCONSULT_ROOT")
    if override:
        return Path(override).expanduser().resolve()

    for parent in _candidate_project_roots():
        if (parent / "frontend" / "public" / "papiersMedicales").is_dir():
            return parent
    # Fallback for unusual layouts (e.g. tests or standalone package installs)
    return Path.cwd().resolve()


def get_medical_docs_path() -> Path:
    override = os.getenv("MEDICAL_DOCS_PATH")
    if override:
        return Path(override).expanduser().resolve()
    return get_project_root() / "frontend" / "public" / "papiersMedicales"


def get_vector_store_path() -> Path:
    override = os.getenv("RAG_VECTOR_DIR") or os.getenv("CHROMA_PERSIST_DIR")
    if override:
        return Path(override).expanduser().resolve()
    return Path(__file__).resolve().parent / "knowledge_db"


def get_embedding_model() -> str:
    model = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001").strip()
    if not model:
        return "gemini-embedding-001"
    # google-genai accepts both "gemini-embedding-001" and
    # "models/gemini-embedding-001"; normalising to the prefixed form keeps
    # LangChain wrappers and direct REST calls consistent.
    return model if model.startswith("models/") else f"models/{model}"
