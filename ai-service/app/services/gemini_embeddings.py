"""Batched Gemini embeddings client used by ChromaDB.

LangChain's Google embeddings wrapper sends one HTTP request per chunk, which
quickly hits the free-tier limit (~100 requests/minute) when indexing ~400 PDF
chunks.  Gemini exposes a batchEmbedContents endpoint; grouping chunks by 50
turns indexing into ~8 calls and keeps the RAG pipeline usable on a free plan.
"""
from __future__ import annotations

import os
import time
from typing import List, Optional

import httpx


class GeminiBatchEmbeddings:
    def __init__(
        self,
        *,
        api_key: Optional[str] = None,
        model: Optional[str] = None,
        base_url: Optional[str] = None,
        batch_size: int = 50,
        max_retries: int = 4,
        timeout: float = 60.0,
    ) -> None:
        self.api_key = api_key or os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        self.model = model or os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001")
        if not self.model.startswith("models/"):
            self.model = f"models/{self.model}"
        self.base_url = (
            base_url
            or os.getenv("GEMINI_API_BASE_URL", "https://generativelanguage.googleapis.com")
        ).rstrip("/")
        self.batch_size = max(1, int(batch_size))
        self.max_retries = max(1, int(max_retries))
        self.timeout = timeout

    # ── LangChain-compatible surface ───────────────────────────────────
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return self._embed_all(texts, task_type="RETRIEVAL_DOCUMENT")

    def embed_query(self, text: str) -> List[float]:
        vectors = self._embed_all([text], task_type="RETRIEVAL_QUERY")
        return vectors[0]

    # ── HTTP batching with retry/backoff ───────────────────────────────
    def _embed_all(self, texts: List[str], *, task_type: str) -> List[List[float]]:
        if not texts:
            return []
        if not self.api_key:
            raise RuntimeError("GEMINI_API_KEY is required for embeddings.")

        vectors: List[List[float]] = []
        for start in range(0, len(texts), self.batch_size):
            batch = texts[start : start + self.batch_size]
            vectors.extend(self._embed_batch(batch, task_type=task_type))
        return vectors

    def _embed_batch(self, batch: List[str], *, task_type: str) -> List[List[float]]:
        model_id = self.model.removeprefix("models/")
        url = f"{self.base_url}/v1beta/models/{model_id}:batchEmbedContents"
        body = {
            "requests": [
                {
                    "model": self.model,
                    "content": {"parts": [{"text": text[:12000]}]},
                    "taskType": task_type,
                }
                for text in batch
            ]
        }
        headers = {"Content-Type": "application/json"}

        last_error: Optional[Exception] = None
        for attempt in range(self.max_retries):
            try:
                with httpx.Client(timeout=self.timeout) as client:
                    response = client.post(
                        url,
                        params={"key": self.api_key},
                        headers=headers,
                        json=body,
                    )

                if response.status_code == 429 and attempt < self.max_retries - 1:
                    retry_after = self._retry_delay(response)
                    print(
                        f"[gemini_embeddings] quota hit, retrying in {retry_after:.0f}s "
                        f"(attempt {attempt + 1}/{self.max_retries})"
                    )
                    time.sleep(retry_after)
                    continue

                response.raise_for_status()
                payload = response.json()
                embeddings = payload.get("embeddings") or []
                if len(embeddings) != len(batch):
                    raise RuntimeError(
                        f"Gemini returned {len(embeddings)} embeddings for {len(batch)} chunks."
                    )
                return [item["values"] for item in embeddings]
            except httpx.HTTPStatusError as exc:
                last_error = exc
                if exc.response.status_code == 429 and attempt < self.max_retries - 1:
                    wait = self._retry_delay(exc.response)
                    time.sleep(wait)
                    continue
                detail = exc.response.text[:500] if exc.response is not None else ""
                raise RuntimeError(
                    f"Gemini embedding request failed with status "
                    f"{exc.response.status_code}: {detail}"
                ) from exc
            except Exception as exc:
                last_error = exc
                if attempt < self.max_retries - 1:
                    time.sleep(min(20, 2 ** attempt * 2))
                    continue
                raise

        raise RuntimeError(f"Gemini embedding request failed after retries: {last_error}")

    @staticmethod
    def _retry_delay(response: httpx.Response) -> float:
        try:
            data = response.json()
            for detail in (data.get("error") or {}).get("details") or []:
                delay = str(detail.get("retryDelay", ""))
                if delay.endswith("s"):
                    return max(1.0, min(65.0, float(delay[:-1])))
        except Exception:
            pass
        return 5.0
