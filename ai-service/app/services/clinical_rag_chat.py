"""
Conversational RAG service for doctors.

Conversation states:
  CLARIFYING  → AI asks a clarifying question (always shows which sources will be searched)
  DONE        → Results ready with synthesized reply + all sources cited

Retrieval strategy (hybrid multi-source RAG):
  1. Chroma semantic search over indexed medical PDFs (Gemini embeddings)
  2. Lexical keyword search over the same local PDF chunks (accent-normalised)
  3. Live PubMed search in English (NCBI E-utilities)

Then the LLM synthesises an answer with numeric citations [1], [2]...
and the service filters the returned sources to only those cited.

RULE: Every reply MUST be accompanied by its sources.
"""
from __future__ import annotations

import asyncio
import json
import re
from typing import Any, Dict, List, Tuple

from app.services.llm_client import DefaultLlmClient
from app.services.medical_scraper import retrieve_hybrid, scrape_all


# Sources that will always be searched — shown to the doctor upfront
AVAILABLE_SOURCES = [
    {"name": "Guide marocain du Sevrage Tabagique", "type": "PDF local", "url": None},
    {"name": "WHO Guideline for Tobacco Cessation", "type": "PDF local", "url": None},
    {"name": "Dossier de Tabacologie (INPES)", "type": "PDF local", "url": None},
    {"name": "Dossier de Tabacologie", "type": "PDF local", "url": None},
    {"name": "Test HAD", "type": "PDF local", "url": None},
    {"name": "PubMed / NCBI", "type": "Base scientifique", "url": "https://pubmed.ncbi.nlm.nih.gov"},
]


SYSTEM_PROMPT = """\
Tu es un assistant clinique expert en tabacologie et sevrage tabagique, spécialisé pour les médecins.
Ton rôle est de répondre de manière immédiate, concise et scientifique aux questions du médecin en interrogeant la base documentaire.

RÈGLES DE RECHERCHE :
1. Génère des mots-clés de recherche très précis et concis sous "search_query_fr" (en français pour les guides locaux et PDF, ex: "NRT femme enceinte").
2. Génère des mots-clés de recherche très précis et concis sous "search_query_en" (en anglais pour PubMed et la base scientifique, ex: "NRT pregnancy protocol").
3. Définis TOUJOURS "ready_to_search" à true pour lancer immédiatement la recherche sans passer par une phase de clarification.
4. Rédige un court message d'attente ou d'introduction sous la clé "reply" (ex: "Recherche en cours dans les guides officiels et PubMed...").
5. Retourne UNIQUEMENT du JSON valide.
"""


SYNTHESIS_SYSTEM = """\
Tu es un expert clinique en tabacologie qui rédige des réponses médicales sourcées pour des médecins.

RÈGLE ABSOLUE : Ta synthèse doit TOUJOURS :
1. Utiliser des appels de citations numériques entre crochets, par exemple [1], [2], correspondant aux sources fournies.
2. Citer TOUTES les sources pertinentes qui ont permis de construire la réponse.
3. Être structurée et professionnelle.

Chaque numéro [x] doit correspondre à l'ID de la source dans la liste fournie.
"""


CITATION_PATTERN = re.compile(r"\[\s*([\d\s,;]+)\s*\]")


def _extract_cited_ids(text: str) -> List[int]:
    """Extract numeric citation IDs from [1], [2, 3] or [1; 3] markers."""
    cited: set[int] = set()
    for group in CITATION_PATTERN.findall(text or ""):
        for match in re.findall(r"\d+", group):
            cited.add(int(match))
    return sorted(cited)


def _select_cited_results(
    synthesis: str,
    results: List[Dict[str, Any]],
) -> Tuple[List[Dict[str, Any]], List[int]]:
    """Keep only results explicitly cited by the LLM.

    Invalid/hallucinated IDs are ignored. If no valid citation is found, fall
    back to the top results so the doctor still receives traceable sources.
    """
    valid_ids = {r.get("id") for r in results if r.get("id") is not None}
    cited_ids = [cid for cid in _extract_cited_ids(synthesis) if cid in valid_ids]
    if cited_ids:
        cited_set = set(cited_ids)
        return [r for r in results if r.get("id") in cited_set], cited_ids
    return results[:8], []


def _build_user_prompt(doctor_message: str, conversation_history: List[Dict[str, str]]) -> str:
    history_str = json.dumps(conversation_history, ensure_ascii=False, indent=2)
    return (
        f"Historique:\n{history_str}\n\n"
        f"Dernier message du médecin:\n{doctor_message}\n\n"
        "Retourne ce JSON:\n"
        '{\n'
        '  "reply": "...",\n'
        '  "ready_to_search": false,\n'
        '  "search_query_fr": "... ou null",\n'
        '  "search_query_en": "... or null"\n'
        '}'
    )


def _build_synthesis_prompt(query: str, results: List[Dict[str, Any]]) -> str:
    """Build synthesis prompt that forces numeric [ID] citations."""
    sources_text = ""
    for r in results:
        sources_text += (
            f"ID: [{r.get('id')}]\n"
            f"Source: {r.get('source')}\n"
            f"Type: {r.get('source_type')}\n"
            f"Contenu: {r.get('content')}\n---\n"
        )

    return (
        f"Question du médecin : {query}\n\n"
        "Voici les sources médicales extraites (PDF locaux et Web/PubMed) :\n"
        + sources_text
        + "\n"
        "Instructions :\n"
        "1. Rédige une réponse clinique concise en français.\n"
        "2. Accompagne chaque affirmation par son numéro de source entre crochets, ex: [1].\n"
        "3. Si une information vient de plusieurs sources, mets plusieurs crochets, ex: [1][3].\n"
        "4. N'invente AUCUNE information non présente dans les sources.\n"
        "5. La réponse DOIT être accompagnée de ses sources, c'est impératif."
    )


class ClinicalRagChatService:
    def __init__(self) -> None:
        self.llm = DefaultLlmClient()

    async def chat(
        self,
        *,
        doctor_message: str,
        conversation_history: List[Dict[str, str]],
    ) -> Dict[str, Any]:
        """
        Process one turn. Returns:
          reply, status, results (always non-empty when DONE), model_name,
          retrieval_mode, citations
        """
        if not self.llm.is_configured():
            return await self._fallback(doctor_message)

        try:
            raw = await self.llm.generate_json(
                system_prompt=SYSTEM_PROMPT,
                user_prompt=_build_user_prompt(doctor_message, conversation_history),
                temperature=0.3,
            )
        except Exception:
            return await self._fallback(doctor_message)

        ready = bool(raw.get("ready_to_search"))
        reply = str(raw.get("reply") or "").strip()
        q_fr = raw.get("search_query_fr") or ""
        q_en = raw.get("search_query_en") or ""

        if not ready:
            # CLARIFYING: show AI reply + list of sources that WILL be searched
            return {
                "reply": reply,
                "status": "CLARIFYING",
                "results": AVAILABLE_SOURCES,
                "model_name": f"{self.llm.provider}:{self.llm.model}",
                "retrieval_mode": "pending",
                "citations": [],
            }

        # ── RETRIEVAL phase: semantic + lexical PDFs + PubMed ─────────
        combined_query_fr = q_fr or doctor_message
        combined_query_en = q_en or doctor_message

        raw_results = await asyncio.to_thread(
            retrieve_hybrid,
            combined_query_fr,
            combined_query_en,
            10,
        )

        # Ensure every result has a proper source label and an ID
        max_id = max((r.get("id") or 0) for r in raw_results) if raw_results else 0
        for r in raw_results:
            if r.get("id") is None:
                max_id += 1
                r["id"] = max_id
            if not r.get("source"):
                r["source"] = "Source médicale"
            if not r.get("source_type"):
                r["source_type"] = "Document"

        if not raw_results:
            return {
                "reply": (
                    "⚠️ Aucune source trouvée pour cette requête dans les guides locaux ni sur PubMed.\n"
                    "Essayez de reformuler avec des termes médicaux plus précis ou en anglais."
                ),
                "status": "DONE",
                "results": AVAILABLE_SOURCES,
                "model_name": f"{self.llm.provider}:{self.llm.model}",
                "retrieval_mode": "hybrid-vector-keyword-pubmed",
                "citations": [],
            }

        # ── SYNTHESIZE phase: LLM must cite sources explicitly ─────────
        try:
            synthesis = await self.llm.generate_text(
                system_prompt=SYNTHESIS_SYSTEM,
                user_prompt=_build_synthesis_prompt(doctor_message, raw_results),
                temperature=0.15,
            )
            final_results, cited_ids = _select_cited_results(synthesis, raw_results)
        except Exception:
            # Fallback: build manual reply listing sources
            source_names = list({r.get("source", "?") for r in raw_results})
            synthesis = (
                f"Résultats trouvés dans {len(raw_results)} source(s) : "
                + ", ".join(f"[{s}]" for s in source_names)
                + ".\nConsultez les extraits ci-dessous pour les détails."
            )
            final_results = raw_results[:8]
            cited_ids = []

        return {
            "reply": synthesis,
            "status": "DONE",
            "results": final_results,
            "model_name": f"{self.llm.provider}:{self.llm.model}",
            "retrieval_mode": "hybrid-vector-keyword-pubmed",
            "citations": cited_ids,
        }

    async def _fallback(self, doctor_message: str) -> Dict[str, Any]:
        """Fallback: retrieve directly without LLM, always show sources."""
        raw_results = await asyncio.to_thread(scrape_all, doctor_message)
        if raw_results:
            source_names = list({r.get("source", "?") for r in raw_results})
            reply = (
                f"Résultats extraits de {len(raw_results)} extrait(s) depuis : "
                + ", ".join(f"[{s}]" for s in source_names)
                + ".\n(Mode dégradé — IA non disponible, sources brutes affichées.)"
            )
        else:
            reply = "Aucun résultat trouvé dans les sources locales ni sur PubMed."
        return {
            "reply": reply,
            "status": "DONE",
            "results": raw_results or AVAILABLE_SOURCES,
            "model_name": "fallback-scraper",
            "retrieval_mode": "fallback-hybrid",
            "citations": [],
        }
