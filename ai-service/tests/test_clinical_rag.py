import asyncio

import app.services.clinical_rag_chat as rag_chat_module
import app.services.medical_scraper as scraper_module
from app.config import get_medical_docs_path
from app.services.clinical_rag_chat import (
    AVAILABLE_SOURCES,
    ClinicalRagChatService,
    _extract_cited_ids,
    _select_cited_results,
)
from app.services.groq_client import GroqClient
from app.services.medical_scraper import retrieve_hybrid, search_local_pdfs


class FakeLlm:
    provider = "groq"
    model = "qwen/qwen3.8-27b"

    def __init__(self, *, ready=True):
        self.ready = ready

    def is_configured(self) -> bool:
        return True

    async def generate_json(self, **kwargs):
        assert "Question clinique" in kwargs["user_prompt"]
        return {
            "reply": "Recherche en cours dans les guides officiels et PubMed...",
            "ready_to_search": self.ready,
            "search_query_fr": "NRT grossesse",
            "search_query_en": "NRT pregnancy protocol",
        }

    async def generate_text(self, **kwargs):
        assert "Question du médecin : Question clinique" in kwargs["user_prompt"]
        assert "ID: [1]" in kwargs["user_prompt"]
        return "Reponse clinique sourcee [1][3]."


def _fake_results():
    return [
        {
            "id": 1,
            "content": "Extrait du guide marocain sur les substituts nicotiniques.",
            "source": "Guide marocain tabac complet.pdf",
            "source_type": "PDF local",
            "page": 12,
            "retrieval": "vector",
        },
        {
            "id": 2,
            "content": "Extrait non cite par la synthese.",
            "source": "WHO guideline for tabacco cessation.pdf",
            "source_type": "PDF local",
            "page": 30,
            "retrieval": "keyword",
        },
        {
            "id": 3,
            "content": "Article PubMed pertinent.",
            "source": "PubMed",
            "source_type": "Article scientifique",
            "url": "https://pubmed.ncbi.nlm.nih.gov/123456/",
            "retrieval": "pubmed",
        },
    ]


def test_medical_docs_path_resolves_to_real_pdfs():
    docs_path = get_medical_docs_path()
    assert docs_path.is_dir()
    pdf_names = {p.name for p in docs_path.glob("*.pdf")}

    assert "Guide marocain tabac complet.pdf" in pdf_names
    assert "WHO guideline for tabacco cessation.pdf" in pdf_names
    assert "Test HAD.pdf" in pdf_names


def test_local_pdf_search_returns_page_and_retrieval_metadata():
    results = search_local_pdfs("Fagerstrom dependance nicotine", max_results=2)

    assert results
    assert results[0]["source"].endswith(".pdf")
    assert isinstance(results[0]["page"], int)
    assert results[0]["retrieval"] == "keyword"


def test_retrieve_hybrid_merges_and_deduplicates(monkeypatch):
    vector_hit = {
        "content": "Chunk A sur les substituts nicotiniques",
        "source": "Guide marocain tabac complet.pdf",
        "source_type": "PDF local",
        "page": 5,
        "retrieval": "vector",
    }
    keyword_duplicate = {
        "content": "Chunk A sur les substituts nicotiniques",
        "source": "Guide marocain tabac complet.pdf",
        "source_type": "PDF local",
        "page": 5,
        "retrieval": "keyword",
    }
    keyword_hit = {
        "content": "Chunk B sur le sevrage et la grossesse",
        "source": "WHO guideline for tabacco cessation.pdf",
        "source_type": "PDF local",
        "page": 8,
        "retrieval": "keyword",
    }
    pubmed_hit = {
        "content": "Randomized trial of NRT in pregnancy",
        "source": "PubMed",
        "source_type": "Article scientifique",
        "url": "https://pubmed.ncbi.nlm.nih.gov/123/",
        "retrieval": "pubmed",
    }

    monkeypatch.setattr(scraper_module, "search_vector_store", lambda q, max_results=4: [vector_hit])
    monkeypatch.setattr(
        scraper_module,
        "search_local_pdfs",
        lambda q, max_results=4: [keyword_duplicate, keyword_hit],
    )
    monkeypatch.setattr(scraper_module, "search_pubmed", lambda q, max_results=4: [pubmed_hit])

    results = retrieve_hybrid("NRT grossesse", "NRT pregnancy")

    assert [r["id"] for r in results] == [1, 2, 3]
    assert [r["retrieval"] for r in results] == ["vector", "keyword", "pubmed"]
    assert len({r["source"] for r in results}) == 3


def test_citation_extraction_and_filtering():
    assert _extract_cited_ids("Voir [1], [2, 3] et [4; 1].") == [1, 2, 3, 4]

    results = [{"id": 1}, {"id": 2}, {"id": 3}]
    selected, cited = _select_cited_results("Reponse [2] et [99].", results)
    assert [r["id"] for r in selected] == [2]
    assert cited == [2]

    fallback, cited = _select_cited_results("Aucune citation valide.", results)
    assert [r["id"] for r in fallback] == [1, 2, 3]
    assert cited == []


def test_chat_returns_only_cited_sources(monkeypatch):
    calls = {}

    def fake_retrieve(query_fr, query_en=None, max_results=10):
        calls["queries"] = (query_fr, query_en)
        return _fake_results()

    monkeypatch.setattr(rag_chat_module, "retrieve_hybrid", fake_retrieve)

    service = ClinicalRagChatService()
    service.llm = FakeLlm()

    result = asyncio.run(
        service.chat(
            doctor_message="Question clinique",
            conversation_history=[],
        )
    )

    assert calls["queries"] == ("NRT grossesse", "NRT pregnancy protocol")
    assert result["status"] == "DONE"
    assert result["model_name"] == "groq:qwen/qwen3.8-27b"
    assert result["retrieval_mode"] == "hybrid-vector-keyword-pubmed"
    assert result["citations"] == [1, 3]
    assert [r["id"] for r in result["results"]] == [1, 3]


def test_chat_supports_clarifying_state(monkeypatch):
    monkeypatch.setattr(
        rag_chat_module,
        "retrieve_hybrid",
        lambda *args, **kwargs: (_ for _ in ()).throw(AssertionError("should not retrieve")),
    )

    service = ClinicalRagChatService()
    service.llm = FakeLlm(ready=False)

    result = asyncio.run(
        service.chat(doctor_message="Question clinique", conversation_history=[])
    )

    assert result["status"] == "CLARIFYING"
    assert result["results"] == AVAILABLE_SOURCES
    assert result["retrieval_mode"] == "pending"


def test_chat_falls_back_when_llm_fails(monkeypatch):
    class BrokenLlm(FakeLlm):
        async def generate_json(self, **kwargs):
            raise RuntimeError("provider unavailable")

    monkeypatch.setattr(
        rag_chat_module,
        "scrape_all",
        lambda query: [
            {
                "id": 1,
                "content": "Extrait local.",
                "source": "Guide marocain tabac complet.pdf",
                "source_type": "PDF local",
            }
        ],
    )

    service = ClinicalRagChatService()
    service.llm = BrokenLlm()

    result = asyncio.run(
        service.chat(doctor_message="Question clinique", conversation_history=[])
    )

    assert result["status"] == "DONE"
    assert result["model_name"] == "fallback-scraper"
    assert result["retrieval_mode"] == "fallback-hybrid"
    assert result["results"][0]["source"] == "Guide marocain tabac complet.pdf"


def test_groq_client_text_extraction():
    client = GroqClient(api_key="test-key", model="qwen/qwen3.8-27b")
    assert client.is_configured()
    assert client._extract_text({"choices": [{"message": {"content": "  OK  "}}]}) == "OK"
    assert client._extract_text({"choices": []}) is None
