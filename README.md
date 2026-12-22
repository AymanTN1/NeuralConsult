# 🧠 NeuralConsult Sevrage — Plateforme clinique & architecture RAG

![NeuralConsult](https://img.shields.io/badge/NeuralConsult-Medical%20AI-0052CC?style=for-the-badge)
![RAG](https://img.shields.io/badge/RAG-Hybrid%20%7C%20ChromaDB%20%7C%20Groq-10B981?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/AI%20Service-FastAPI-009688?style=for-the-badge&logo=fastapi)
![Spring Boot](https://img.shields.io/badge/Backend-Spring%20Boot%203.2-6DB33F?style=for-the-badge&logo=springboot)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react)

> **Guide de présentation / entretien — poste Développeur RAG**
> Ce README est conçu pour être lu en **10 à 15 minutes** et pour servir de support de démonstration live.
> Il explique d'abord le projet en bref (conception, cas d'usage), puis détaille **l'architecture RAG / Multi-RAG** : documents ingérés, ChromaDB, embeddings, communication RAG ↔ LLM, citations, garde-fous, tests et pistes d'amélioration.

- 🌐 **Production** : [https://neural-consult-tabac.vercel.app](https://neural-consult-tabac.vercel.app)
- 👤 **Auteur** : Ayman TANTANI — Full-Stack & AI Engineer
- 🏆 **Projet** : NeuralConsult Sevrage (HealthTech, tabacologie, sevrage tabagique)
- 📌 **Périmètre de ce README** : architecture globale, **cœur RAG / Multi-RAG**, LLM, ChromaDB, tests et démo.

---

## 📑 Sommaire

1. [Pitch en 30 secondes](#-pitch-en-30-secondes)
2. [Conception : problème, solution, cas d'utilisation](#-conception--problème-solution-cas-dutilisation)
3. [Architecture globale & arborescence](#-architecture-globale--arborescence)
4. [Comprendre le RAG sans jargon](#-comprendre-le-rag-sans-jargon)
5. [Vue d'ensemble du Multi-RAG NeuralConsult](#-vue-densemble-du-multi-rag-neuralconsult)
6. [Deep dive 1 — RAG clinique conversationnel hybride](#-deep-dive-1--rag-clinique-conversationnel-hybride)
7. [Deep dive 2 — ChromaDB, ingestion & embeddings](#-deep-dive-2--chromadb-ingestion--embeddings)
8. [Deep dive 3 — Multi-RAG métier déterministe](#-deep-dive-3--multi-rag-métier-déterministe)
9. [Deep dive 4 — Communication RAG ↔ LLM & garde-fous](#-deep-dive-4--communication-rag--llm--garde-fous)
10. [Flux API : Frontend → Spring Boot → FastAPI → RAG](#-flux-api--frontend--spring-boot--fastapi--rag)
11. [Corpus de documents utilisés](#-corpus-de-documents-utilisés)
12. [Qualité, tests & démo live](#-qualité-tests--démo-live)
13. [Améliorations apportées & roadmap](#-améliorations-apportées--roadmap)
14. [Installation, configuration & commandes](#-installation-configuration--commandes)
15. [Annexes : schéma DB, API, glossaire](#-annexes)

---

## 🎯 Pitch en 30 secondes

**NeuralConsult Sevrage** est une plateforme d'accompagnement clinique pour le sevrage tabagique :

- **Le patient** remplit une évaluation clinique (Fagerström, HAD, EPICES, HONC, CAGE), suit son journal quotidien, déclenche un **SOS craving**, discute 24/7 avec un assistant de soutien (FR / Darija / EN, texte ou voix).
- **Le médecin** consulte un dossier clinique enrichi par l'IA : synthèses de notes médicales, résumés de phases, 3 plans candidats (intensif / équilibré / long terme), alertes, et surtout un **assistant clinique RAG** qui répond aux questions de tabacologie **avec sources citées**.
- **La couche IA** (FastAPI) ne se contente pas d'appeler un LLM : elle **retrouve d'abord les bons extraits** dans 5 référentiels médicaux PDF + PubMed + bases de connaissances métier, puis **contraint le LLM à citer ses sources** et **filtre les sources retournées** en post-traitement.

**Ce que démontre le projet côté RAG :**

| Brique | Implémentation réelle |
|---|---|
| Vectorisation | **Gemini `gemini-embedding-001`** (3072 dimensions), embeddings **batchés** |
| Base vectorielle | **ChromaDB** persistante (`ai-service/app/knowledge_db`, **399 chunks**) |
| Retrieval | **Hybride** : sémantique Chroma + lexical PDF + **PubMed live** |
| LLM | **Groq** (`qwen/qwen3.8-27b`) via API OpenAI-compatible, fallback **Gemini** (`gemini-3.5-flash-lite`) |
| Orchestration | FastAPI async, prompts JSON mode, post-traitement des citations `[ID]` |
| Multi-RAG | 4 domaines métier déterministes (Question, Psy, Notes, Clinical-Intel) + RAG clinique conversationnel |
| Garde-fous | Fallback multi-niveaux, validation de citations, quality gate des notes, alertes SOS |

---

## 🧩 Conception : problème, solution, cas d'utilisation

### Le problème

1. **Entre deux consultations**, le patient est seul face aux cravings ; un compteur de jours ne suffit pas.
2. **Les LLM généralistes hallucinent** sur les posologies, contre-indications et populations spéciales (grossesse, BPCO, adolescents…).
3. **Le médecin perd du temps** à relire des dossiers longs et à chercher dans les guides (OMS, guide marocain, INPES).
4. **Une réponse médicale non sourcée n'est pas auditable** : il faut pouvoir remonter au document et à la page.

### La solution

Une plateforme microservices avec une couche IA **traçable** :

- des **guides médicaux officiels** indexés dans ChromaDB ;
- un **RAG conversationnel** pour le médecin avec citations numériques ;
- des **RAG métier spécialisés** (Question-RAG, Psy-RAG, Notes-RAG, Clinical-Intel-RAG) pour chaque fonctionnalité ;
- un **LLM abstraction layer** qui bascule proprement de Groq vers Gemini puis vers un mode déterministe si un provider tombe ;
- des **quality gates** qui bloquent ou dégradent une sortie IA douteuse.

### Cas d'utilisation principaux

```mermaid
flowchart LR
    subgraph P["👤 Patient"]
        P1["Onboarding & tests cliniques<br/>Fagerström, HAD, EPICES..."]
        P2["Journal quotidien & suivi"]
        P3["SOS craving & soutien 24/7<br/>texte / voix / Darija"]
        P4["Communauté & rendez-vous"]
    end

    subgraph D["🩺 Médecin"]
        D1["Dossier patient & évaluation"]
        D2["Notes cliniques IA<br/>synthèse + points d'attention"]
        D3["Clinical Intelligence<br/>5 phases + résumé global + 3 plans"]
        D4["Assistant clinique RAG<br/>questions sourcées PDF + PubMed"]
        D5["Validation du plan de sevrage & alertes"]
    end

    subgraph A["🛠️ Admin / plateforme"]
        A1["Utilisateurs, rôles, modération"]
        A2["Vérification CIN / OCR"]
        A3["Veille & actualités automatiques"]
    end

    P1 --> D1
    P2 --> D1
    P3 --> D5
    P1 --> D2
    P2 --> D3
    D4 --> D1
    A2 --> D1
```

### Parcours type

1. **Inscription** → vérification email → onboarding clinique.
2. **Évaluation** → scores Fagerström / HAD / EPICES / HONC / CAGE.
3. **Génération IA** → notes cliniques + synthèse d'intelligence clinique + plans candidats.
4. **Validation médecin** → plan de sevrage personnalisé.
5. **Suivi** → journal, SOS, chat de soutien, alertes médecin.
6. **Question clinique du médecin** → **RAG hybride** → réponse sourcée `[1]`, `[2]`…

---

## 🏗️ Architecture globale & arborescence

### Vue d'ensemble

```mermaid
flowchart TB
    subgraph Client["🖥️ Couche présentation"]
        WEB["React 18 + Vite<br/>Web / PWA"]
        MOB["React Native / Expo<br/>Mobile"]
    end

    subgraph Backend["☕ Spring Boot 3.2 / Java 21 :8080"]
        SEC["Spring Security<br/>JWT HttpOnly + rôles"]
        API["Contrôleurs REST<br/>/api/**"]
        BIZ["Métier<br/>patients, plans, notes, communauté"]
    end

    subgraph AIService["🐍 FastAPI AI Service :8000"]
        RAG["Clinical RAG Chat<br/>/api/clinical-rag/chat"]
        GUIDE["Clinical Guidance<br/>Chroma search"]
        MULTI["Multi-RAG métier<br/>Question / Psy / Notes / Intel"]
        LLM["DefaultLlmClient<br/>Groq → Gemini → fallback"]
        OCR["CIN OCR"]
        NEWS["News pipeline"]
    end

    subgraph Knowledge["📚 Connaissances & retrieval"]
        PDF["5 PDF médicaux<br/>frontend/public/papiersMedicales"]
        CHROMA[("ChromaDB<br/>399 chunks / vecteurs 3072d")]
        PUBMED["PubMed / NCBI<br/>E-utilities"]
        STATIC["Références métier<br/>Question/Psy/Notes/Intel-RAG"]
    end

    subgraph External["🤖 Fournisseurs LLM"]
        GROQ["Groq API<br/>qwen/qwen3.8-27b"]
        GEMINI["Google Gemini<br/>gemini-3.5-flash-lite"]
    end

    DB[("PostgreSQL 16<br/>Supabase / Render")]

    WEB -->|"REST + JWT"| Backend
    MOB -->|"REST + JWT"| Backend
    Backend -->|"HTTP interne"| AIService
    Backend --> DB

    RAG --> CHROMA
    RAG --> PDF
    RAG --> PUBMED
    RAG --> LLM
    GUIDE --> CHROMA
    GUIDE -. fallback lexical .-> PDF
    MULTI --> STATIC
    MULTI --> CHROMA
    MULTI --> LLM
    LLM --> GROQ
    LLM -. fallback .-> GEMINI
    LLM -. indisponible .-> FALLBACK["Mode déterministe"]
    OCR --> LLM
```

### Rôle des services

| Service | Techno | Responsabilité |
|---|---|---|
| `frontend/` | React 18, Vite, Bootstrap Icons, GSAP | UI patient/médecin/admin, page **Assistant Clinique RAG** |
| `backend/` | Spring Boot 3.2, Java 21, JPA, JWT | Sécurité, métier, persistance, proxy vers l'AI service |
| `ai-service/` | Python, FastAPI, LangChain, ChromaDB, PyMuPDF | RAG, prompts, LLM, OCR, soutien, notes, intelligence clinique |
| `database/` | PostgreSQL 16 | Schéma relationnel + seed |
| `docker/`, `kubernetes/`, `terraform/` | Docker, K8s, Terraform | Déploiement local et cloud |
| `MOBILE/` | React Native / Expo | Application mobile |

### Arborescence du projet

```text
neuralconsult/
├── README.md                          ← ce guide
├── docker-compose.yml                 ← stack locale (db, ai, backend, frontend, adminer)
├── .env.example                       ← variables d'environnement (sans secrets)
│
├── ai-service/                        ← 🧠 CERVEAU IA & RAG
│   ├── main.py                        ← app FastAPI + chargement .env + CORS
│   ├── requirements.txt
│   ├── app/
│   │   ├── config.py                  ← chemins PDF / Chroma / modèle embeddings
│   │   ├── api.py                     ← agrégation des routers /api/*
│   │   ├── knowledge_engine.py        ← PyMuPDF → splitter → Gemini embeddings → ChromaDB
│   │   ├── clinical_guidance.py       ← /clinical-guidance/search, /nrt-dosage-lookup, /moroccan-protocol
│   │   ├── clinical_rag.py            ← /clinical-rag/chat (contrat API)
│   │   ├── clinical_notes.py          ← /clinical-notes/generate
│   │   ├── clinical_intelligence.py   ← /clinical-intelligence/generate
│   │   ├── question_assistant.py      ← /question-assistant/assist
│   │   ├── support_chat.py            ← /support-chat/respond + respond-voice
│   │   ├── cin_ocr.py                 ← /ocr/cin
│   │   └── services/
│   │       ├── clinical_rag_chat.py   ← ⭐ orchestrateur RAG hybride + prompts + citations
│   │       ├── medical_scraper.py     ← ⭐ 3 retrievers : Chroma + lexical PDF + PubMed
│   │       ├── gemini_embeddings.py   ← ⭐ embeddings batchés + retry quota 429
│   │       ├── knowledge_base.py      ← contrat Multi-RAG + retriever lexical déterministe
│   │       ├── domain_knowledge.py    ← 4 packs de références métier (Question/Psy/Notes/Intel)
│   │       ├── llm_client.py          ← routage Groq → Gemini → fallback
│   │       ├── groq_client.py         ← client OpenAI-compatible Groq
│   │       ├── gemini_client.py       ← client Gemini (texte, JSON, multimodal audio)
│   │       ├── question_assistant.py  ← assistant de remplissage de formulaire
│   │       ├── support_chat.py        ← soutien 24/7 + analyse vocale
│   │       ├── clinical_notes.py      ← note médicale + quality gate
│   │       └── clinical_intelligence.py ← synthèse 5 phases + 3 plans
│   ├── scripts/
│   │   ├── build_rag_index.py         ← ⭐ pré-construire / vérifier l'index Chroma
│   │   └── rag_trace.py               ← ⭐ trace complète du RAG pour la démo live
│   ├── tests/                         ← 14 tests pytest (dont 8 sur le RAG)
│   └── app/knowledge_db/              ← index Chroma local (généré, ignoré par git)
│
├── backend/                           ← ☕ Spring Boot
│   └── src/main/java/com/neuralconsult/sevrage/
│       ├── clinical/guidance/ClinicalGuidanceController.java ← proxy RAG + JWT ROLE_DOCTOR
│       ├── clinical/notes/            ← notes cliniques + client AI
│       ├── clinical/intelligence/     ← intelligence clinique + client AI
│       ├── support/                   ← support chat + client AI
│       ├── patient/, doctor/, plan/, community/, security/, ...
│       └── resources/application.yml
│
├── frontend/                          ← 🎨 React + Vite
│   ├── public/papiersMedicales/       ← 📚 5 PDF médicaux sources du RAG
│   └── src/
│       ├── pages/ClinicalGuidancePage.jsx ← chat RAG + cartes sources citées
│       ├── components/QuestionAssistantModal.jsx
│       └── services/api.js
│
├── database/
│   ├── schema.sql                     ← PostgreSQL : users, profils, plans, notes IA...
│   └── seed.sql
├── docker/                            ← Dockerfiles (ai, backend, frontend)
├── kubernetes/                        ← manifests K8s (dont PVC Chroma)
├── terraform/                         ← infrastructure
└── docs/                              ← notes d'architecture, release notes, OCR...
```

---

## 📖 Comprendre le RAG sans jargon

> **Analogie simple** : un LLM seul, c'est un médecin très cultivé mais **sans dossier sous les yeux** : il peut se tromper ou inventer.
> Le **RAG (Retrieval-Augmented Generation)** consiste à lui **ouvrir d'abord les bons dossiers** (les extraits de guides), puis à lui demander de répondre **en citant les pages qu'il a lues**.
> **ChromaDB** est l'armoire qui range ces dossiers sous forme de vecteurs ; **l'embedding** est la façon de transformer un texte en coordonnées pour retrouver les textes proches par le **sens**.

| Terme technique | Traduction simple | Dans NeuralConsult |
|---|---|---|
| **LLM** | Modèle de langage qui génère du texte | Groq `qwen/qwen3.8-27b`, Gemini `gemini-3.5-flash-lite` |
| **RAG** | Retrouver des documents **avant** de générer | PDF + Chroma + PubMed → LLM → réponse citée |
| **Embedding** | Liste de nombres qui représente le **sens** d'un texte | `gemini-embedding-001`, vecteurs de 3072 dimensions |
| **Chunk** | Petit morceau d'un document | Découpage 1000 caractères, chevauchement 100 |
| **Vector DB** | Base qui cherche les chunks les plus proches | **ChromaDB**, persistée dans `knowledge_db/` |
| **Retrieval** | Étape de recherche des passages pertinents | `retrieve_hybrid()` : vecteurs + mots-clés + PubMed |
| **Rerank** | Réordonner les résultats après recherche | Priorité vecteur > mot-clé > PubMed (roadmap : RRF/cross-encoder) |
| **Prompt** | Consigne envoyée au LLM | `SYSTEM_PROMPT`, `SYNTHESIS_SYSTEM`, prompt utilisateur |
| **System prompt** | Règles permanentes données au LLM | « Cite TOUTES les sources », « N'invente AUCUNE information » |
| **Température** | Niveau de créativité (0 = factuel) | 0.3 analyse requête, 0.15 synthèse, 0.05 assistant formulaire |
| **JSON mode** | Le LLM est forcé de répondre en JSON valide | `response_format={"type": "json_object"}` |
| **Citation** | Référence numérotée vers une source | `[1]`, `[2][3]` → filtrées par regex |
| **Hallucination** | Information inventée par le LLM | Réduite par RAG + prompts + citations + validation |
| **Guardrail** | Garde-fou automatique | Fallback si erreur, validation de schéma, quality gate notes |
| **Fallback** | Solution de secours si un composant tombe | Groq → Gemini → récupération directe sans LLM |
| **Multi-RAG** | Plusieurs RAG spécialisés par domaine | Question-RAG, Psy-RAG, Notes-RAG, Clinical-Intel-RAG, Clinical RAG |
| **Batch embeddings** | Envoyer plusieurs textes en une requête | `batchEmbedContents`, 50 chunks par appel |
| **Quota 429** | Limite API atteinte | Retry automatique avec `RetryInfo` / backoff |

### Le RAG en une image

```mermaid
graph LR
    A["1️⃣ Indexation hors-ligne<br/>PDF → chunks → vecteurs → ChromaDB"] --> B["2️⃣ Question utilisateur"]
    B --> C["3️⃣ Retrieval<br/>trouver les passages utiles"]
    C --> D["4️⃣ Augmentation<br/>injecter les passages dans le prompt"]
    D --> E["5️⃣ Génération<br/>LLM répond avec citations"]
    E --> F["6️⃣ Post-traitement<br/>garder uniquement les sources citées"]
```

---

## 🧬 Vue d'ensemble du Multi-RAG NeuralConsult

Le projet n'a pas un seul RAG générique : **chaque capacité IA possède son propre retriever**, via le contrat `KnowledgeBaseClient` (`retrieve(query, facts) -> List[KnowledgeReference]`). C'est une architecture **stratégie** : on peut remplacer un retriever lexical par un retriever Chroma sans toucher aux services métier.

```mermaid
flowchart TB
    subgraph Features["Fonctionnalités IA"]
        F1["💬 Question Assistant<br/>aide au remplissage du formulaire"]
        F2["🆘 Support Chat 24/7<br/>texte + voix + Darija"]
        F3["📝 Clinical Notes<br/>note médicale structurée"]
        F4["🧠 Clinical Intelligence<br/>5 phases + résumé + 3 plans"]
        F5["🩺 Clinical RAG Chat<br/>questions du médecin"]
    end

    subgraph Retrievers["Couche de retrieval"]
        K1["Question-RAG<br/>3 références métier"]
        K2["Psy-RAG<br/>3 références métier"]
        K3["Notes-RAG<br/>3 références métier"]
        K4["Clinical-Intel-RAG<br/>3 références métier"]
        K5["Hybrid Retriever<br/>Chroma + PDF lexical + PubMed"]
    end

    subgraph Index["Index & corpus"]
        CH[("ChromaDB<br/>399 chunks PDF")]
        PDF["PDF médicaux"]
        PM["PubMed"]
    end

    subgraph LLM["Couche LLM"]
        ROUTER["DefaultLlmClient<br/>choix du provider"]
        GROQ["Groq"]
        GEM["Gemini"]
        FB["Fallback déterministe"]
    end

    F1 --> K1
    F2 --> K2
    F3 --> K3
    F4 --> K4
    F4 --> CH
    F5 --> K5
    K5 --> CH
    K5 --> PDF
    K5 --> PM
    K1 --> ROUTER
    K2 --> ROUTER
    K3 --> ROUTER
    K4 --> ROUTER
    F5 --> ROUTER
    ROUTER --> GROQ
    ROUTER -.-> GEM
    ROUTER -. indisponible .-> FB
```

| RAG | Fichier de références | Retriever | Utilisé par | Rôle |
|---|---|---|---|---|
| **Clinical RAG Chat** | 5 PDF + PubMed | **Hybride** (Chroma + lexical + PubMed) | `ClinicalGuidancePage.jsx` | Réponses cliniques du médecin avec citations |
| **Question-RAG** | `domain_knowledge.py` | Lexical déterministe | `QuestionAssistantService` | Aider le patient à répondre au bon choix officiel |
| **Psy-RAG** | `domain_knowledge.py` | Lexical déterministe | `SupportChatService` | Soutien 24/7, craving, escalade médecin |
| **Notes-RAG** | `domain_knowledge.py` | Lexical déterministe | `ClinicalNotesService` | Structure de note, zéro hallucination, lecture HAD/Fagerström |
| **Clinical-Intel-RAG** | `domain_knowledge.py` + **Chroma** | Lexical + vecteurs | `ClinicalIntelligenceService` | Synthèse transversale + plans candidats |
| **Clinical Guidance** | Chroma (PDF) | Sémantique + fallback lexical | `ClinicalGuidanceController` | Recherche dans les guidelines, dosage NRT, protocole marocain |

**Pourquoi ce Multi-RAG ?**

- Le RAG clinique conversationnel a besoin de **sources externes volumineuses et évolutives** → Chroma + PubMed.
- Les assistants métier ont besoin de **règles stables et prévisibles** (ex. « ne jamais suggérer un choix hors des options officielles ») → références lexicales déterministes, rapides et testables.
- Le contrat commun permet d'**évoluer vers Chroma partout** sans réécrire les services.

---

## 🔬 Deep dive 1 — RAG clinique conversationnel hybride

C'est le cœur de la démo. Fichiers clés :

- `ai-service/app/clinical_rag.py` — contrat HTTP et schémas Pydantic.
- `ai-service/app/services/clinical_rag_chat.py` — orchestration en 3 temps.
- `ai-service/app/services/medical_scraper.py` — les 3 retrievers + fusion/déduplication.

### Les 3 temps d'un tour de conversation

```mermaid
flowchart TD
    Q["🗣️ Question du médecin<br/>+ historique conversation"] --> A

    subgraph A["Étape 1 — Query Analysis (LLM #1)"]
        A1["Groq generate_json<br/>temperature 0.3 • JSON mode"]
        A2["Sortie JSON :<br/>reply, ready_to_search,<br/>search_query_fr, search_query_en"]
        A1 --> A2
    end

    A --> R

    subgraph R["Étape 2 — Retrieval hybride (Python, pas le LLM)"]
        R1["search_vector_store()<br/>Chroma sémantique k=4"]
        R2["search_local_pdfs()<br/>mots-clés PDF k=4"]
        R3["search_pubmed()<br/>E-utilities k=4"]
        R4["retrieve_hybrid()<br/>déduplication + IDs 1..N"]
        R1 --> R4
        R2 --> R4
        R3 --> R4
    end

    R --> S

    subgraph S["Étape 3 — Synthesis (LLM #2)"]
        S1["Prompt : question + sources<br/>ID: [1] Source: ... Contenu: ..."]
        S2["Groq generate_text<br/>temperature 0.15"]
        S3["Réponse avec [1], [2][3]"]
        S1 --> S2 --> S3
    end

    S --> P

    subgraph P["Post-traitement déterministe"]
        P1["_extract_cited_ids()<br/>regex \\[ ... \\]"]
        P2["_select_cited_results()<br/>garde uniquement IDs valides"]
        P3["Résultat API : reply, results,<br/>citations, retrieval_mode, model_name"]
        P1 --> P2 --> P3
    end
```

**En clair** : le LLM ne va **jamais** chercher lui-même dans Chroma ou PubMed. C'est le code Python qui interroge les 3 sources, déduplique, numérote, puis donne au LLM un **contexte déjà sourcé**. Le LLM fait deux choses : reformuler la question en mots-clés FR/EN, puis rédiger la synthèse en citant `[ID]`.

### Diagramme de séquence complet

```mermaid
sequenceDiagram
    actor Doctor as 🩺 Médecin
    participant UI as React ClinicalGuidancePage
    participant SB as Spring ClinicalGuidanceController
    participant API as FastAPI /clinical-rag/chat
    participant SVC as ClinicalRagChatService
    participant LLM as DefaultLlmClient Groq/Gemini
    participant RET as retrieve_hybrid
    participant CH as ChromaDB
    participant PDF as PDF lexical PyMuPDF
    participant PM as PubMed E-utilities

    Doctor->>UI: Pose une question clinique
    UI->>SB: POST /api/clinical-guidance/rag/chat (JWT)
    SB->>SB: @PreAuthorize ROLE_DOCTOR
    SB->>API: POST /api/clinical-rag/chat
    API->>SVC: chat(doctor_message, history)
    SVC->>LLM: generate_json(SYSTEM_PROMPT, history, question)
    LLM-->>SVC: JSON {reply, ready_to_search, search_query_fr, search_query_en}

    alt ready_to_search = false
        SVC-->>UI: status CLARIFYING + sources prévues
    else ready_to_search = true
        SVC->>RET: retrieve_hybrid(query_fr, query_en, 10)
        RET->>CH: similarité sémantique (k=4)
        CH-->>RET: chunks PDF + page
        RET->>PDF: score lexical accent-normalisé (k=4)
        PDF-->>RET: chunks PDF + page
        RET->>PM: esearch + esummary (k=4)
        PM-->>RET: titres + auteurs + date + URL
        RET-->>SVC: sources dédupliquées [1..N]

        SVC->>LLM: generate_text(SYNTHESIS_SYSTEM + sources)
        LLM-->>SVC: réponse avec citations [1][2]...
        SVC->>SVC: _select_cited_results() filtre les IDs valides
        SVC-->>API: reply, results, citations, retrieval_mode, model_name
        API-->>SB: JSON
        SB-->>UI: JSON
        UI-->>Doctor: réponse + cartes sources citées + badge modèle
    end
```

### Paramètres de récupération

| Paramètre | Valeur | Fichier |
|---|---|---|
| Chunking index Chroma | `chunk_size=1000`, `chunk_overlap=100` | `knowledge_engine.py` |
| Chunking recherche lexicale | fenêtre 600 chars, pas 450 | `medical_scraper.py` |
| Retriever sémantique | `n_results=4` par requête dans le chat | `medical_scraper.py` |
| Retriever lexical | `max_results=4` | `medical_scraper.py` |
| PubMed | `retmax=4`, `sort=relevance`, timeout 8 s | `medical_scraper.py` |
| Fusion | déduplication par URL ou 80 premiers caractères normalisés | `medical_scraper.py` |
| Limite contexte chat | 10 sources max, IDs `1..N` | `medical_scraper.py` / `clinical_rag_chat.py` |
| Température analyse | `0.3` | `clinical_rag_chat.py` |
| Température synthèse | `0.15` | `clinical_rag_chat.py` |

### Code à montrer en priorité #1 — le contrat API

`ai-service/app/clinical_rag.py` (≈ lignes 13–47)

```python
class RagChatRequest(BaseModel):
    doctor_message: str
    conversation_history: List[Dict[str, str]] = Field(default_factory=list)

class RagResult(BaseModel):
    content: str | None = None
    source: str | None = None
    source_type: str | None = None
    page: int | None = None          # numéro de page du PDF (traçabilité)
    retrieval: str | None = None     # vector | keyword | pubmed
    url: str | None = None
    id: int | None = None            # ID de citation [1], [2]...

class RagChatResponse(BaseModel):
    reply: str
    status: str                      # CLARIFYING | DONE
    results: List[RagResult] = Field(default_factory=list)
    model_name: str
    retrieval_mode: str | None = None
    citations: List[int] = Field(default_factory=list)

@router.post("/chat", response_model=RagChatResponse)
async def chat(payload: RagChatRequest) -> RagChatResponse:
    service = ClinicalRagChatService()
    result = await service.chat(
        doctor_message=payload.doctor_message,
        conversation_history=payload.conversation_history,
    )
    return RagChatResponse(
        reply=result["reply"],
        status=result["status"],
        results=[RagResult(**r) for r in result.get("results", [])],
        model_name=result["model_name"],
        retrieval_mode=result.get("retrieval_mode"),
        citations=result.get("citations", []),
    )
```

**À dire** : « Le endpoint est mince : il expose un contrat typé (`Pydantic`) et délègue toute l'orchestration au service. Les champs `retrieval_mode`, `citations`, `page` et `retrieval` sont ajoutés pour l'observabilité et la démo. »

### Code à montrer en priorité #2 — l'orchestrateur RAG

`ai-service/app/services/clinical_rag_chat.py` (extrait — `chat()`)

```python
async def chat(self, *, doctor_message: str,
               conversation_history: List[Dict[str, str]]) -> Dict[str, Any]:
    # 0) Pas de clé LLM ? On fait quand même le retrieval (mode dégradé sourcé)
    if not self.llm.is_configured():
        return await self._fallback(doctor_message)

    # 1) LLM #1 : transformer la question médecin en requêtes de recherche
    raw = await self.llm.generate_json(
        system_prompt=SYSTEM_PROMPT,
        user_prompt=_build_user_prompt(doctor_message, conversation_history),
        temperature=0.3,
    )
    ready = bool(raw.get("ready_to_search"))
    q_fr = raw.get("search_query_fr") or ""
    q_en = raw.get("search_query_en") or ""

    if not ready:  # état CLARIFYING (prévu pour questions ambiguës)
        return {**raw, "status": "CLARIFYING", "results": AVAILABLE_SOURCES}

    # 2) Retrieval hybride : Chroma + lexical PDF + PubMed (thread dédié)
    raw_results = await asyncio.to_thread(
        retrieve_hybrid, q_fr or doctor_message, q_en or doctor_message, 10
    )
    # ... normalisation source/type + IDs stables ...

    # 3) LLM #2 : synthèse contrainte de citer [1], [2]...
    synthesis = await self.llm.generate_text(
        system_prompt=SYNTHESIS_SYSTEM,
        user_prompt=_build_synthesis_prompt(doctor_message, raw_results),
        temperature=0.15,
    )

    # 4) Post-traitement : on n'affiche que les sources réellement citées
    final_results, cited_ids = _select_cited_results(synthesis, raw_results)
    return {
        "reply": synthesis,
        "status": "DONE",
        "results": final_results,
        "model_name": f"{self.llm.provider}:{self.llm.model}",
        "retrieval_mode": "hybrid-vector-keyword-pubmed",
        "citations": cited_ids,
    }
```

### Code à montrer en priorité #3 — citation & filtrage

`ai-service/app/services/clinical_rag_chat.py` (≈ lignes 65–91)

```python
CITATION_PATTERN = re.compile(r"\[\s*([\d\s,;]+)\s*\]")

def _extract_cited_ids(text: str) -> List[int]:
    cited: set[int] = set()
    for group in CITATION_PATTERN.findall(text or ""):
        for match in re.findall(r"\d+", group):
            cited.add(int(match))
    return sorted(cited)

def _select_cited_results(synthesis, results):
    valid_ids = {r.get("id") for r in results if r.get("id") is not None}
    cited_ids = [cid for cid in _extract_cited_ids(synthesis) if cid in valid_ids]
    if cited_ids:
        cited_set = set(cited_ids)
        return [r for r in results if r.get("id") in cited_set], cited_ids
    # Pas de citation exploitable : on retourne quand même les meilleurs extraits
    return results[:8], []
```

**À dire** : « Le LLM peut écrire `[99]` ou oublier de citer. Le code ignore les IDs hors bornes (`valid_ids`) et garantit qu'on ne renvoie jamais une source qui n'a pas été citée. S'il n'y a aucune citation valide, on renvoie le top 8 pour ne pas laisser le médecin sans source. »

### Ce que le frontend affiche

`frontend/src/pages/ClinicalGuidancePage.jsx` :

- chaque carte source affiche `[ID]`, le type (`PDF local`, `Article scientifique`, `Base scientifique`), le nom du document, un extrait tronqué à 300 caractères, et un lien externe pour PubMed ;
- la réponse est toujours accompagnée de ses sources (`SourcesSection`) ;
- un badge affiche le modèle utilisé (`model_name`), ex. `groq:qwen/qwen3.8-27b`.

```mermaid
flowchart LR
    A["API JSON<br/>reply + results + citations"] --> B["ClinicalGuidancePage.jsx"]
    B --> C["Bulle réponse médecin/IA"]
    B --> D["SourcesSection : cartes sources"]
    D --> E["[ID] + type + document + extrait + lien"]
    B --> F["Badge modèle<br/>groq:qwen/qwen3.8-27b"]
```

---

## 🗄️ Deep dive 2 — ChromaDB, ingestion & embeddings

Fichiers clés :

- `ai-service/app/knowledge_engine.py` — ingestion et recherche vectorielle.
- `ai-service/app/services/gemini_embeddings.py` — embeddings batchés + retry.
- `ai-service/app/config.py` — chemins et modèle.
- `ai-service/scripts/build_rag_index.py` — construction/vérification de l'index.

### Pipeline d'ingestion

```mermaid
flowchart TB
    A["📚 frontend/public/papiersMedicales/<br/>5 PDF • 125 pages • 316 480 caractères"] --> B["PyMuPDF (fitz)<br/>extraction page par page"]
    B --> C["RecursiveCharacterTextSplitter<br/>chunk_size=1000 • overlap=100"]
    C --> D["399 chunks<br/>metadata: source, page, chunk"]
    D --> E["GeminiBatchEmbeddings<br/>batchEmbedContents • 50 chunks/appel<br/>taskType=RETRIEVAL_DOCUMENT"]
    E --> F["Vecteurs 3072 dimensions<br/>gemini-embedding-001"]
    F --> G[("ChromaDB persistante<br/>ai-service/app/knowledge_db<br/>collection: neuralconsult_medical_docs")]
    G --> H["similarity_search(query, k)<br/>taskType=RETRIEVAL_QUERY"]
    H --> I["Documents + metadata source/page<br/>→ réponse RAG ou Clinical Guidance"]
```

### Chiffres réels de l'index (vérifiés localement)

| Métrique | Valeur |
|---|---|
| Documents sources | **5 PDF** |
| Pages totales | **125 pages** |
| Caractères extraits | **316 480 caractères** |
| Chunks indexés | **399 chunks** |
| Modèle d'embedding | `models/gemini-embedding-001` |
| Dimension des vecteurs | **3072** |
| Collection Chroma | `neuralconsult_medical_docs` |
| Taille de l'index local | ≈ **9,4 Mo** |
| Persistance | `ai-service/app/knowledge_db/` (ignoré par git) |

### Initialisation paresseuse (lazy)

Avant correction, `KnowledgeEngine` était instancié au chargement du module : si `GEMINI_API_KEY` manquait, **tout le service FastAPI ne démarrait pas** (les tests échouaient à la collecte). Maintenant :

```python
class KnowledgeEngine:
    def __init__(self, docs_path=None, persist_directory=None):
        self.docs_path = str(docs_path) if docs_path else str(get_medical_docs_path())
        self.persist_directory = (
            str(persist_directory) if persist_directory else str(get_vector_store_path())
        )
        self.embedding_model = get_embedding_model()
        self.vector_store = None
        self._initialized = False
        self._lock = threading.Lock()

    def _initialize_db(self):
        if self._initialized:
            return
        with self._lock:
            if self._initialized:
                return
            try:
                from langchain_community.vectorstores import Chroma
                self.embeddings = self._build_embeddings()
                # charge l'index existant OU construit depuis les PDFs
                ...
            except Exception as exc:
                self._init_error = str(exc)
                self.vector_store = None
            finally:
                self._initialized = True
```

**À dire** : « L'import de l'app est léger et ne dépend pas du réseau. Chroma s'initialise au premier appel ; si Gemini ou Chroma est indisponible, le service reste debout et bascule sur la recherche lexicale. »

### Ingestion page par page avec métadonnées

```python
for page_index, page in enumerate(doc, start=1):
    text = page.get_text("text") or ""
    if not text.strip():
        continue
    for chunk_index, chunk in enumerate(splitter.split_text(text)):
        documents.append(Document(
            page_content=chunk,
            metadata={
                "source": filename,     # ex: "Guide marocain tabac complet.pdf"
                "page": page_index,     # traçabilité clinique !
                "chunk": chunk_index,
            },
        ))
```

**À dire** : « Chaque chunk conserve le fichier, la page et l'index du chunk. C'est ce qui permet à l'interface d'afficher `Guide marocain tabac complet.pdf — page 11` et au médecin de vérifier la source. »

### Embeddings batchés et gestion du quota (amélioration clé)

**Problème rencontré** : le wrapper LangChain `GoogleGenerativeAIEmbeddings` envoyait **une requête HTTP par chunk** → 399 requêtes → `429 RESOURCE_EXHAUSTED` sur le free tier Gemini (limite ~100 requêtes/minute).

**Solution implémentée** : `GeminiBatchEmbeddings` (`app/services/gemini_embeddings.py`) appelle `:batchEmbedContents` avec **50 chunks par requête** (~8 requêtes pour 399 chunks), avec :

- `taskType=RETRIEVAL_DOCUMENT` pour l'indexation et `RETRIEVAL_QUERY` pour la requête ;
- retry automatique sur `429` en lisant `RetryInfo.retryDelay` dans la réponse Google ;
- validation que le nombre de vecteurs retournés correspond au nombre de chunks envoyés.

```python
class GeminiBatchEmbeddings:
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return self._embed_all(texts, task_type="RETRIEVAL_DOCUMENT")

    def embed_query(self, text: str) -> List[float]:
        return self._embed_all([text], task_type="RETRIEVAL_QUERY")[0]

    def _embed_all(self, texts, *, task_type):
        vectors = []
        for start in range(0, len(texts), self.batch_size):
            batch = texts[start : start + self.batch_size]
            vectors.extend(self._embed_batch(batch, task_type=task_type))
        return vectors

    def _embed_batch(self, batch, *, task_type):
        url = f"{self.base_url}/v1beta/models/{model_id}:batchEmbedContents"
        body = {"requests": [
            {"model": self.model,
             "content": {"parts": [{"text": text[:12000]}]},
             "taskType": task_type}
            for text in batch
        ]}
        # ... POST + retry 429 + parsing payload["embeddings"] ...
```

**Ce que ça montre en entretien** : compréhension des **contraintes réelles** d'API (quotas, batching, retry), et pas seulement « j'ai appelé un embedding ». Sur le free tier, la première construction peut prendre quelques minutes à cause du quota ; l'index est ensuite persisté et les requêtes prennent ~0,5–1 s.

### Script de pré-indexation

```bash
cd ai-service
python scripts/build_rag_index.py
```

Sortie attendue :

```text
Medical docs : .../frontend/public/papiersMedicales (5 PDFs)
Chroma index : .../ai-service/app/knowledge_db
[knowledge_engine] Loading Chroma index from .../knowledge_db
[ok] Chroma index ready in 0.8s (sample hits: 1)
     first hit: Guide marocain tabac complet.pdf p.11
```

> 💡 L'index local `ai-service/app/knowledge_db/` est déjà construit dans l'environnement de démonstration (399 chunks) et **ignoré par git**. Sur une nouvelle machine, lancer `build_rag_index.py` avant la démo (ou laisser la première requête le construire).

### Fallback si Chroma / embeddings indisponible

```mermaid
flowchart LR
    Q["Requête"] --> V{"Chroma + Gemini<br/>disponibles ?"}
    V -->|oui| C["Recherche sémantique<br/>similarity_search"]
    V -->|non| K["Fallback lexical<br/>search_local_pdfs()"]
    C --> M["Fusion + déduplication"]
    K --> M
    M --> L["LLM / réponse sourcée"]
```

`app/clinical_guidance.py` applique aussi ce fallback pour `/search`, `/nrt-dosage-lookup` et `/moroccan-protocol` : si Chroma renvoie zéro résultat, on interroge directement les chunks PDF par mots-clés.

---

## 🧠 Deep dive 3 — Multi-RAG métier déterministe

Fichiers : `app/services/knowledge_base.py`, `app/services/domain_knowledge.py`.

### Contrat commun

```python
@dataclass(frozen=True)
class KnowledgeReference:
    source: str
    title: str
    excerpt: str
    tags: Tuple[str, ...] = field(default_factory=tuple)

class KnowledgeBaseClient:
    def retrieve(self, query: str, facts: Dict[str, Any]) -> List[KnowledgeReference]:
        _ = (query, facts)
        return []
```

Chaque domaine instancie `StaticKnowledgeBaseClient` avec **son propre pack de références** (3 références par domaine) :

```python
class QuestionAssistantKnowledgeBaseClient(StaticKnowledgeBaseClient):
    def __init__(self) -> None:
        super().__init__(
            domain_name="question-assistant",
            references=QUESTION_ASSISTANT_REFERENCES,
        )

class SupportChatKnowledgeBaseClient(StaticKnowledgeBaseClient):
    def __init__(self) -> None:
        super().__init__(domain_name="support-chat", references=SUPPORT_CHAT_REFERENCES)

class ClinicalNotesKnowledgeBaseClient(StaticKnowledgeBaseClient):
    def __init__(self) -> None:
        super().__init__(domain_name="clinical-notes", references=CLINICAL_NOTES_REFERENCES)

class ClinicalIntelligenceKnowledgeBaseClient(StaticKnowledgeBaseClient):
    def __init__(self) -> None:
        super().__init__(
            domain_name="clinical-intelligence",
            references=CLINICAL_INTELLIGENCE_REFERENCES,
        )
```

### Algorithme de scoring lexical

`StaticKnowledgeBaseClient.retrieve()` :

1. **tokenise** la requête + les faits patient sérialisés (`facts_to_text`) ;
2. pour chaque référence, tokenise titre + extrait + tags + source + domaine ;
3. calcule l'**overlap** de tokens (mots > 2 caractères) ;
4. ajoute un **bonus de phrase** (+3 si la requête normalisée est dans l'extrait, +2 si un tag apparaît dans la requête) ;
5. trie par score décroissant et retourne le **top k** (`default_top_k=3`).

```python
overlap = len(query_tokens.intersection(corpus_tokens))
if overlap == 0:
    continue
phrase_bonus = 0
if normalized_query and normalized_query in normalized_excerpt:
    phrase_bonus += 3
if any(tag in normalized_query for tag in map(self._normalize, reference.tags)):
    phrase_bonus += 2
ranked.append((overlap + phrase_bonus, reference))
```

**En clair** : ce n'est pas un RAG vectoriel, c'est un **RAG lexical déterministe, local et gratuit**, volontairement simple pour des règles métier stables. L'architecture est prête à remplacer `StaticKnowledgeBaseClient` par un client Chroma sans modifier `QuestionAssistantService`, `SupportChatService`, etc.

### Exemple de flux métier (Question Assistant)

```mermaid
sequenceDiagram
    participant UI as Patient formulaire
    participant API as FastAPI /question-assistant/assist
    participant SVC as QuestionAssistantService
    participant KB as Question-RAG
    participant LLM as DefaultLlmClient
    participant VAL as _validate_result

    UI->>API: question_id, question_label, choix officiels, historique, message
    API->>SVC: assist(payload)
    SVC->>KB: retrieve(question_label, facts)
    KB-->>SVC: 3 références métier (top k)
    SVC->>LLM: generate_json(system prompt + choix + historique + RAG)
    LLM-->>SVC: explication, questions de clarification, choix suggéré
    SVC->>VAL: le choix suggéré existe-t-il dans les choix officiels ?
    VAL-->>SVC: choix valide ou null + safety_note
    SVC-->>API: réponse JSON
    API-->>UI: aide contextuelle (le patient confirme toujours)
```

### Garde-fous métier

- **Question Assistant** : ne propose un choix que s'il fait partie des `official_choices` ; sinon `suggested_choice_value = None` (testé par `test_question_assistant_discards_non_official_gemini_choice`).
- **Support Chat** : détection de risque (`LOW/MODERATE/HIGH/CRITICAL`), alerte médecin, mode SOS, réponse en français / darija / anglais, analyse vocale **non diagnostique** via Gemini multimodal.
- **Clinical Notes** : **zero hallucination** — la note est construite uniquement depuis `facts`, les champs manquants sont listés, un **quality gate** (`_validate`) vérifie longueur, présence des scores et section « Données manquantes » ; sinon HTTP 422.
- **Clinical Intelligence** : récupère en plus les guidelines Chroma (`knowledge_engine.query(...)`) selon le score Fagerström, puis valide qu'il y a exactement 5 résumés de phase et 3 tracks (`INTENSIVE`, `BALANCED`, `LONG_TERM`).

---

## 🔗 Deep dive 4 — Communication RAG ↔ LLM & garde-fous

### Abstraction multi-provider

`app/services/llm_client.py` :

```python
class DefaultLlmClient:
    def __init__(self) -> None:
        self.groq = GroqClient()
        self.gemini = GeminiClient()

    @property
    def provider(self) -> str:
        if self.groq.is_configured():
            return "groq"
        if self.gemini.is_configured():
            return "gemini"
        return "none"
```

- **Groq** est prioritaire car très rapide (modèle par défaut : `qwen/qwen3.8-27b`).
- **Gemini** (`gemini-3.5-flash-lite`) sert de secours texte/JSON et **obligatoirement** pour les embeddings + l'analyse audio multimodale.
- Si aucun provider n'est configuré → **fallback déterministe** (retrieval direct ou réponses métier pré-écrites).

### Le contrat de communication en 2 appels LLM

```mermaid
sequenceDiagram
    participant SVC as ClinicalRagChatService
    participant LLM as DefaultLlmClient
    participant RET as Python Retrieval
    participant DB as Chroma / PDF / PubMed

    Note over SVC,LLM: APPEL #1 — Query Analysis (JSON mode, T=0.3)
    SVC->>LLM: system = règles de recherche<br/>user = historique + question
    LLM-->>SVC: {"reply", "ready_to_search",<br/>"search_query_fr", "search_query_en"}

    Note over SVC,RET: RETRIEVAL (100% Python, sans LLM)
    SVC->>RET: retrieve_hybrid(q_fr, q_en, 10)
    RET->>DB: 3 requêtes (vecteurs + mots-clés + PubMed)
    DB-->>RET: candidats
    RET-->>SVC: sources dédupliquées avec IDs 1..N

    Note over SVC,LLM: APPEL #2 — Synthesis (texte, T=0.15)
    SVC->>LLM: system = "cite [1], [2]..."<br/>user = question + sources ID/source/contenu
    LLM-->>SVC: réponse clinique avec [1][2]...

    Note over SVC: Post-traitement déterministe
    SVC->>SVC: regex citations → IDs valides<br/>filtre results
```

### Ce que le LLM reçoit exactement (prompts)

**Prompt d'analyse (extrait)** :

```text
Tu es un assistant clinique expert en tabacologie et sevrage tabagique...
1. Génère search_query_fr (français, guides locaux/PDF)...
2. Génère search_query_en (anglais, PubMed)...
3. Définis TOUJOURS ready_to_search à true...
5. Retourne UNIQUEMENT du JSON valide.
```

**Prompt de synthèse (extrait)** :

```text
RÈGLE ABSOLUE : Ta synthèse doit TOUJOURS :
1. Utiliser des appels de citations numériques entre crochets, [1], [2]...
2. Citer TOUTES les sources pertinentes...
3. Être structurée et professionnelle.

Question du médecin : {doctor_message}

ID: [1]
Source: Guide marocain tabac complet.pdf
Type: PDF local
Contenu: ...
---
...
4. N'invente AUCUNE information non présente dans les sources.
5. La réponse DOIT être accompagnée de ses sources, c'est impératif.
```

### Garde-fous & résilience (multi-niveaux)

```mermaid
flowchart TD
    A["Question médecin"] --> B{"LLM configuré ?"}
    B -->|non| F1["Fallback 1 : retrieval direct<br/>scrape_all / retrieve_hybrid<br/>→ sources brutes + reply"]
    B -->|oui| C{"Appel LLM #1 OK ?"}
    C -->|non| F1
    C -->|oui| D["Retrieval hybride"]
    D --> E{"Sources trouvées ?"}
    E -->|non| F2["Réponse : aucune source trouvée<br/>+ liste des sources consultées"]
    E -->|oui| G{"Appel LLM #2 OK ?"}
    G -->|non| F3["Fallback 2 : réponse listant<br/>les sources brutes + top 8"]
    G -->|oui| H["Filtrage des citations [ID]"]
    H --> I{"Citations valides ?"}
    I -->|non| F4["Fallback 3 : top 8 sources<br/>citations = []"]
    I -->|oui| J["Réponse finale + sources citées"]
```

| Risque | Mesure implémentée |
|---|---|
| Clé/API LLM indisponible | Fallback direct `scrape_all` sans LLM |
| LLM renvoie du JSON invalide | `GroqClient.generate_json` lève une erreur → fallback |
| LLM invente un ID `[99]` | `_select_cited_results` ignore les IDs invalides |
| LLM oublie de citer | Retour du top 8 sources pour traçabilité |
| Chroma / embeddings en panne | Fallback lexical PDF (`search_local_pdfs`) |
| Quota Gemini 429 | Retry batch avec `RetryInfo` / backoff |
| Notes médicales incomplètes | Quality gate `_validate()` + HTTP 422 |
| Choix hors formulaire (Question Assistant) | `_validate_result()` force `None` |
| Stress vocal seul | Ne déclenche pas d'alerte médecin à lui seul |
| Risque suicidaire / rechute | `should_alert_doctor = true` + résumé médecin |

### Modèles & variables

| Variable | Valeur actuelle | Usage |
|---|---|---|
| `GROQ_API_KEY` | *(secret, `.env` ignoré)* | Authentification Groq |
| `GROQ_MODEL` | `qwen/qwen3.8-27b` | Provider principal |
| `GEMINI_API_KEY` | *(secret, `.env` ignoré)* | Embeddings + fallback + voix |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Fallback texte/JSON/multimodal |
| `GEMINI_EMBEDDING_MODEL` | `gemini-embedding-001` | Vecteurs Chroma |
| `GEMINI_EMBEDDING_BATCH_SIZE` | `50` | Taille des batchs d'embeddings |
| `MEDICAL_DOCS_PATH` | auto-détecté | Override dossier PDFs |
| `RAG_VECTOR_DIR` | auto-détecté (`app/knowledge_db`) | Override stockage Chroma |

> 🔐 Les clés sont stockées dans `.env` (ignoré par git) et injectées par variables d'environnement en Docker/K8s (`Secret`). Ne jamais committer de clé ni l'afficher en démo.

---

## 🌐 Flux API : Frontend → Spring Boot → FastAPI → RAG

### Endpoints principaux de l'AI service

| Méthode | Endpoint FastAPI | Proxy Spring Boot | Rôle |
|---|---|---|---|
| `GET` | `/api/health` | — | Healthcheck |
| `POST` | `/api/clinical-rag/chat` | `/api/clinical-guidance/rag/chat` | ⭐ RAG clinique conversationnel |
| `GET` | `/api/clinical-guidance/search?q=...` | `/api/clinical-guidance/search` | Recherche Chroma (legacy) |
| `GET` | `/api/clinical-guidance/nrt-dosage-lookup?fagerstrom_score=...` | — | Dosage NRT selon Fagerström |
| `GET` | `/api/clinical-guidance/moroccan-protocol?topic=...` | — | Priorité guide marocain |
| `POST` | `/api/clinical-notes/generate` | `/api/clinical-notes/...` | Note clinique + validation |
| `POST` | `/api/clinical-intelligence/generate` | `/api/clinical-intelligence/...` | 5 phases + résumé + 3 plans |
| `POST` | `/api/question-assistant/assist` | via client IA | Aide remplissage formulaire |
| `POST` | `/api/support-chat/respond` | `/api/support-chat/...` | Soutien 24/7 |
| `POST` | `/api/support-chat/respond-voice` | `/api/support-chat/...` | Soutien vocal (Gemini multimodal) |
| `POST` | `/api/ocr/cin` | — | OCR carte d'identité (vérif. médecin) |
| `POST` | `/api/news/trigger` | — | Veille & publication communauté |

### Backend : proxy sécurisé

`backend/src/main/java/com/neuralconsult/sevrage/clinical/guidance/ClinicalGuidanceController.java`

```java
@RestController
@RequestMapping("/api/clinical-guidance")
public class ClinicalGuidanceController {

    @PostMapping("/rag/chat")
    @PreAuthorize("hasAuthority('ROLE_DOCTOR')")
    public ResponseEntity<Object> ragChat(@RequestBody Object payload) {
        try {
            ResponseEntity<Object> response = restTemplate.postForEntity(
                baseUrl + "/api/clinical-rag/chat",
                payload,
                Object.class
            );
            return ResponseEntity.status(response.getStatusCode()).body(response.getBody());
        } catch (ResourceAccessException e) {
            return ResponseEntity.status(503).body(Map.of(
                "error", "Le service IA n'est pas accessible.",
                "details", e.getMessage()
            ));
        }
    }
}
```

**À dire** : « Le backend Spring Boot porte la sécurité : seul un utilisateur avec `ROLE_DOCTOR` peut appeler le RAG via `/api/clinical-guidance/rag/chat`. Il proxifie vers FastAPI avec un timeout lecture de 120 s. Le frontend n'a jamais la clé LLM. »

### Frontend : carte source et citations

`frontend/src/pages/ClinicalGuidancePage.jsx` :

```jsx
const SourceCard = ({ result, isClarifying }) => (
  <div className={`rag-source-card ${isClarifying ? 'rag-source-card--preview' : ''}`}>
    <div className="rag-source-header">
      {result.id && <span className="rag-source-id">[{result.id}]</span>}
      <span className="rag-source-type">{result.source_type || result.type}</span>
      <span className="rag-source-name">{result.source || result.name}</span>
      {result.url && <a href={result.url} target="_blank">Voir</a>}
    </div>
    {result.content && <p>{result.content.slice(0, 300)}…</p>}
  </div>
);

const send = async () => {
  // ...
  const { data } = await api.post('/api/clinical-guidance/rag/chat', {
    doctor_message: text,
    conversation_history: getHistory(),
  }, { timeout: 120000 }); // marge pour le premier appel embeddings + LLM
  // ...
};
```

### Exemple de requête / réponse

**Requête**

```bash
curl -X POST http://localhost:8000/api/clinical-rag/chat \
  -H "Content-Type: application/json" \
  -d '{
    "doctor_message": "Protocole NRT femme enceinte",
    "conversation_history": []
  }'
```

**Réponse (structure réelle, extrait tronqué)**

```json
{
  "reply": "**Protocole de prise en charge du sevrage tabagique chez la femme enceinte** ... [2] ... [6]",
  "status": "DONE",
  "results": [
    {
      "id": 2,
      "source": "WHO guideline for tabacco cessation.pdf",
      "source_type": "PDF local",
      "page": 66,
      "retrieval": "vector",
      "content": "advice, referrals and counselling advice..."
    },
    {
      "id": 6,
      "source": "Dossier_de_tabacologie.pdf",
      "source_type": "PDF local",
      "page": 8,
      "retrieval": "keyword",
      "content": "ie du questionnaire EPICES..."
    }
  ],
  "model_name": "groq:qwen/qwen3.8-27b",
  "retrieval_mode": "hybrid-vector-keyword-pubmed",
  "citations": [2, 6]
}
```

**Réponse dégradée (LLM non configuré)** : `status: "DONE"`, `model_name: "fallback-scraper"`, `retrieval_mode: "fallback-hybrid"` ; le médecin reçoit quand même les extraits sourcés.

---

## 📚 Corpus de documents utilisés

Les documents sont dans `frontend/public/papiersMedicales/` (et copiés dans l'image Docker sous `/app/medical_docs`).

| Document | Pages | Caractères | Rôle dans le RAG |
|---|---:|---:|---|
| `Guide marocain tabac complet.pdf` | 25 | 44 011 | **Guide marocain** : protocole national, substituts nicotiniques, cas particuliers (grossesse, comorbidités), posologies |
| `WHO guideline for tabacco cessation.pdf` | 76 | 203 332 | **Guidelines OMS** : recommandations basées sur les preuves, populations spéciales, politiques de sevrage |
| `Dossier de tabacologie (INPES)` (`institut national de prévention et education pour la santé inpes fr dossier tabacologie.pdf`) | 10 | 28 147 | **Dossier de tabacologie INPES** : méthodologie d'entretien, évaluation, suivi |
| `Dossier_de_tabacologie.pdf` | 12 | 38 204 | Formulaire clinique de tabacologie : questionnaires (EPICES, HAD, Fagerström, HONC, CAGE), contexte social |
| `Test HAD.pdf` | 2 | 2 786 | **Échelle HAD** (anxiété / dépression) : interprétation des scores |
| **PubMed / NCBI** | live | live | **Recherche scientifique en direct** via E-utilities (`esearch` + `esummary`), surtout en anglais |

### Source des connaissances

```mermaid
flowchart LR
    subgraph Local["📄 Corpus local (statique, versionné)"]
        L1["Guide marocain"]
        L2["WHO guideline"]
        L3["INPES tabacologie"]
        L4["Dossier de tabacologie"]
        L5["Test HAD"]
    end

    subgraph Live["🌍 Corpus live (réseau)"]
        W1["PubMed E-utilities<br/>esearch + esummary"]
    end

    subgraph Internal["🧩 Références métier internes"]
        I1["Question-RAG"]
        I2["Psy-RAG"]
        I3["Notes-RAG"]
        I4["Clinical-Intel-RAG"]
    end

    subgraph Index["🗄️ Index & accès"]
        C[("ChromaDB<br/>399 chunks")]
        KW["PDF lexical<br/>600 chars / pas 450"]
        HTTP["HTTP PubMed<br/>timeout 8 s"]
    end

    L1 --> C
    L2 --> C
    L3 --> C
    L4 --> C
    L5 --> C
    L1 --> KW
    L2 --> KW
    L3 --> KW
    L4 --> KW
    L5 --> KW
    W1 --> HTTP
    I1 --> STATIC["StaticKnowledgeBaseClient"]
    I2 --> STATIC
    I3 --> STATIC
    I4 --> STATIC
    I4 --> C
```

### Données patients & vie privée — état réel

- Les appels RAG cliniques du médecin n'envoient **pas** de données patient au LLM : uniquement la question et les extraits de guidelines.
- Les services Notes / Intelligence / Support envoient des **faits patient structurés** au LLM (nécessaires à la synthèse). Un **PII scrubber** (anonymisation) est identifié dans la roadmap, pas encore implémenté : le dire honnêtement en entretien.
- Le schéma PostgreSQL couvre : `app_user`, `user_roles`, `patient_profile`, `onboarding_assessment`, `sevrage_plan`, `clinical_note`, `daily_report`, `doctor_profile`, `ai_phase_summary`, `ai_global_summary`, `ai_plan_candidate`, `validated_treatment_plan`, `fagerstrom_test`, `had_test`, etc.
- ChromaDB stocke uniquement les chunks des **documents médicaux publics**, pas les conversations patient.

---

## ✅ Qualité, tests & démo live

### Lancer les tests

```bash
cd neuralconsult/ai-service
python -m pytest -q
```

Résultat vérifié localement : **14 passed** ✅

```text
..............                                                           [100%]
14 passed, 2 warnings in 1.07s
```

> Les tests utilisent `monkeypatch` pour simuler le LLM et les retrievers : **aucun appel réseau, aucune clé API nécessaire**. Les tests d'intégration réels (Groq + Chroma + PubMed) sont exécutés manuellement via `scripts/rag_trace.py` et `curl`.

### Couverture des tests

| Fichier | Tests | Ce qui est vérifié |
|---|---:|---|
| `tests/test_clinical_rag.py` | **8** | chemins PDF réels, recherche lexicale PDF, fusion hybride + déduplication, extraction/filtrage des citations `[ID]`, pipeline chat complet, état `CLARIFYING`, fallback LLM, extraction texte Groq |
| `tests/test_domain_knowledge.py` | 1 | les 4 clients Multi-RAG retournent leurs propres références `NeuralConsult/*` |
| `tests/test_question_assistant.py` | 2 | priorité à la réponse LLM + rejet d'un choix hors `official_choices` |
| `tests/test_support_voice_analysis.py` | 2 | bornes du score vocal / niveau de stress, pas d'alerte médecin sur stress vocal seul |
| `tests/test_smoke.py` | 1 | import de `app.api` et présence du healthcheck (sans clé API ni réseau) |

### Test d'intégration réel (déjà validé localement)

| Vérification | Résultat |
|---|---|
| `python scripts/build_rag_index.py` | Chroma prêt, **399 chunks**, 1er hit `Guide marocain tabac complet.pdf p.11` |
| `POST /api/clinical-rag/chat` — « NRT femme enceinte » | `DONE`, `groq:qwen/qwen3.8-27b`, `hybrid-vector-keyword-pubmed`, ~5,4 s, citations `[2,3,4,5,7,8]` |
| `GET /api/health` | `200 {"status":"ok"}` |
| `GET /api/clinical-guidance/search?q=...` | `200`, 5 résultats Chroma |
| `GET /api/clinical-guidance/nrt-dosage-lookup?fagerstrom_score=7` | `200`, 5 recommandations |
| Recherche PubMed | 4 résultats live (titres, auteurs, date, URL) |

### 🎤 Script de présentation 10–15 minutes

| Temps | Section | Message clé |
|---|---|---|
| **0–2 min** | Pitch & conception | Problème : entre deux consultations, risque de rechute ; LLM généraliste = hallucinations. Solution : plateforme + RAG sourcé. Cas d'usage patient/médecin. |
| **2–4 min** | Architecture globale | 3 services : React, Spring Boot (JWT + métier), FastAPI (IA). Chroma + 5 PDF + PubMed + Groq/Gemini. Montrer le schéma global. |
| **4–6 min** | Multi-RAG | Pourquoi plusieurs RAG : un RAG clinique hybride pour les guidelines, 4 RAG métier déterministes pour les règles produit. Contrat `KnowledgeBaseClient` = extensible. |
| **6–9 min** | Deep dive RAG clinique | Montrer le schéma des 3 étapes + le code `clinical_rag_chat.py` : LLM #1 query analysis → `retrieve_hybrid` (Chroma + lexical + PubMed) → LLM #2 synthèse → filtrage des citations. |
| **9–11 min** | Chroma & embeddings | Ingestion PDF → 399 chunks → embeddings batchés 3072d → Chroma persistante. Parler du bug de chemin corrigé, de l'init lazy, du quota 429 et du retry. |
| **11–13 min** | Démo live | `python scripts/rag_trace.py "Protocole NRT femme enceinte"` ou `curl` ; montrer les IDs, les sources, `retrieval: vector/keyword`, `citations`. Montrer `ClinicalGuidancePage` si dispo. |
| **13–15 min** | Tests & améliorations | 14 tests dont 8 RAG, fallbacks, qualité. Roadmap : rerank RRF/cross-encoder, évaluation RAGAS, streaming, PII scrubber, auth AI service. |

### 🖥️ Démo live — commandes prêtes

```bash
# 0) Se placer dans le service IA (les dépendances du requirements.txt sont nécessaires)
cd neuralconsult/ai-service

# 1) Vérifier / construire l'index Chroma (déjà présent localement)
#    Sur une nouvelle machine : compter quelques minutes la 1ère fois (quota Gemini free tier)
python scripts/build_rag_index.py

# 2) Trace complète du flux RAG (LLM #1 → retrieval → LLM #2 → citations)
python scripts/rag_trace.py "Protocole NRT femme enceinte"

# 3) Lancer l'API et tester comme le frontend
uvicorn main:app --reload --port 8000

# Dans un 2e terminal :
curl -s -X POST http://localhost:8000/api/clinical-rag/chat \
  -H "Content-Type: application/json" \
  -d '{"doctor_message":"Protocole NRT femme enceinte","conversation_history":[]}' | python -m json.tool
```

**Extrait de sortie attendue de `rag_trace.py`** :

```text
[1/3] QUERY ANALYSIS (groq:qwen/qwen3.8-27b)
{
  "reply": "Recherche en cours ...",
  "ready_to_search": true,
  "search_query_fr": "protocole NRT femme enceinte recommandations",
  "search_query_en": "nicotine replacement therapy pregnancy protocol guidelines"
}

[2/3] HYBRID RETRIEVAL (Chroma vectors + PDF keywords + PubMed)
  [1] WHO guideline for tabacco cessation.pdf p.19 (vector) - tobacco use and second-hand smoke exposure in pregnancy...
  [2] WHO guideline for tabacco cessation.pdf p.66 (vector) - advice, referrals and counselling advice...
  [3] Guide marocain tabac complet.pdf p.16 (vector) - ... AMM des substituts nicotiniques ...
  [4] Dossier_de_tabacologie.pdf p.10 (vector) - Traitement de substitution nicotinique...
  ...
[3/3] SYNTHESIS WITH CITATIONS
**Protocole de prise en charge du sevrage tabagique chez la femme enceinte** ...
Cited IDs (raw): [1, 2, 3, 4, 5, 6, 7, 8]
Cited IDs (valid): [1, 2, 3, 4, 5, 6, 7, 8]
```

### 🧭 Parcours de lecture du code (pour commenter en direct)

| Ordre | Fichier | Ce que vous montrez | Phrase clé |
|---:|---|---|---|
| 1 | `ai-service/app/clinical_rag.py` | Route FastAPI + `RagChatResponse` | « Le contrat d'API est typé et mince. » |
| 2 | `ai-service/app/services/clinical_rag_chat.py` | `chat()`, prompts, filtrage citations | « Orchestration en 3 temps : analyse → retrieval → synthèse sourcée. » |
| 3 | `ai-service/app/services/medical_scraper.py` | `search_vector_store`, `search_local_pdfs`, `search_pubmed`, `retrieve_hybrid` | « Trois retrievers complémentaires fusionnés et dédupliqués. » |
| 4 | `ai-service/app/knowledge_engine.py` | `_load_documents`, `_initialize_db`, `query` | « PyMuPDF → chunks 1000/100 → Chroma persistant. » |
| 5 | `ai-service/app/services/gemini_embeddings.py` | `embed_documents`, `_embed_batch` | « Batching + retry 429 pour tenir sur le free tier. » |
| 6 | `ai-service/app/services/llm_client.py` + `groq_client.py` | routage Groq/Gemini + JSON mode | « Abstraction provider, fallback propre. » |
| 7 | `ai-service/app/services/knowledge_base.py` + `domain_knowledge.py` | `StaticKnowledgeBaseClient`, 4 packs | « Multi-RAG métier déterministe, extensible à Chroma. » |
| 8 | `ClinicalGuidanceController.java` + `ClinicalGuidancePage.jsx` | auth JWT + affichage des sources | « Sécurité côté Spring, traçabilité côté UI. » |

### 🧯 Dépannage express

| Symptôme | Cause probable | Solution |
|---|---|---|
| `La clé Groq ne répond pas / 404 model` | modèle retiré ou non accessible au compte | vérifier `GET https://api.groq.com/openai/v1/models` avec la clé, mettre à jour `GROQ_MODEL` (actuellement `qwen/qwen3.8-27b`) |
| `429 RESOURCE_EXHAUSTED` Gemini | quota embeddings free tier | le retry attend automatiquement ; relancer `build_rag_index.py` ou passer à un plan payant |
| `knowledge_db` vide / first query lente | index non préconstruit | `python scripts/build_rag_index.py` avant la démo |
| `GEMINI_API_KEY is required...` | `.env` non chargé ou clé absente | lancer depuis `ai-service/` (le `main.py` charge `../.env`) ou exporter `GEMINI_API_KEY` |
| Sources vides | dossier PDF introuvable | vérifier `MEDICAL_DOCS_PATH` ou la présence de `frontend/public/papiersMedicales/` |
| Frontend timeout sur la 1ère requête | index en construction (~2–4 min) | préconstruire l'index ; timeout RAG porté à 120 s |
| Tests échouent à l'import | dépendances manquantes | `pip install -r requirements.txt` dans un venv Python 3.11+ |

---

## 🚀 Améliorations apportées & roadmap

### ✅ Corrections / améliorations réalisées dans cette passe

1. **Clé Groq remplacée** dans `.env` (fichier ignoré par git) et **modèles mis à jour** :
   - Groq : `qwen/qwen3.8-27b` (les anciens `llama-3.3-70b-versatile` n'étaient plus accessibles avec la clé) ;
   - Gemini texte : `gemini-3.5-flash-lite` (l'ancien `gemini-2.0-flash` renvoyait 404) ;
   - Gemini embeddings : `gemini-embedding-001` (l'ancien `embedding-001` n'existe plus).
2. **Bug critique de chemins PDF corrigé** : `medical_scraper.py` et `knowledge_engine.py` pointaient vers `ai-service/frontend/...` au lieu de `neuralconsult/frontend/public/papiersMedicales`. Résultat : la recherche locale PDF et Chroma étaient **vides**. Centralisation dans `app/config.py` avec override `MEDICAL_DOCS_PATH`.
3. **ChromaDB réellement opérationnel** : initialisation paresseuse (l'app démarre sans clé), ingestion page par page avec métadonnées `source/page/chunk`, collection persistante `neuralconsult_medical_docs`, **399 chunks indexés**.
4. **Embeddings batchés + retry quota** : `GeminiBatchEmbeddings` (`batchEmbedContents`, 50 chunks/requête, `taskType`, retry 429) → indexation possible sur free tier.
5. **RAG clinique passé en hybride** : ajout de la recherche vectorielle Chroma + lexical PDF + PubMed, déduplication par URL/contenu, IDs stables, `retrieval`/`page` exposés.
6. **Correction requête PubMed** : retrait de `[Title/Abstract]` appliqué à tort au dernier mot (qui renvoyait 0 résultat) → recherche de pertinence fonctionnelle.
7. **Citations robustes** : fonction `_select_cited_results()` qui ignore les IDs hallucinés, retourne les sources réellement citées, fallback top 8 si aucune citation valide. Champs API `retrieval_mode`, `citations` ajoutés.
8. **Fallbacks multi-niveaux** : sans LLM → retrieval direct ; sans Chroma → lexical PDF ; sans clé → service démarre quand même. Endpoints `clinical-guidance` avec fallback lexical.
9. **Déploiement RAG réparé** : Dockerfile AI copie les PDFs dans `/app/medical_docs`, volume Chroma persistant dans `docker-compose.yml`, manifests K8s alignés (`RAG_VECTOR_DIR=/app/knowledge_db`, probes `/api/health`), chargement automatique du `.env` dans `ai-service/main.py`.
10. **Frontend** : timeout de l'appel RAG porté à 120 s (aligné avec le backend) pour laisser le temps au premier appel LLM + embeddings.
11. **Tests** : 8 nouveaux tests RAG (14 au total) + `scripts/build_rag_index.py` + `scripts/rag_trace.py` pour la démo.
12. **`.gitignore`** : `knowledge_db/`, `chroma_db/`, `.pytest_cache/` ignorés.

### 🗺️ Roadmap d'amélioration (ce que je dirais en entretien)

| Priorité | Amélioration | Bénéfice |
|---:|---|---|
| **P1** | **Reranking hybride** : Reciprocal Rank Fusion (RRF) BM25 + vecteurs, puis cross-encoder sur le top 10 | Meilleure précision, scores comparables, moins de bruit lexical |
| **P1** | **Évaluation RAG** : jeu de 30–50 questions cliniques avec sources attendues ; métriques Recall@k, MRR, faithfulness, citation precision | Prouver objectivement la qualité et détecter les régressions |
| **P1** | **Streaming SSE** pour la synthèse | Latence perçue < 1 s, meilleure expérience médecin |
| **P2** | **Filtrage par métadonnées** (`source`, guide marocain prioritaire, plage de pages) | Réponses plus ciblées, ex. forcer le guide marocain |
| **P2** | **Ingestion incrémentale** avec checksum SHA-256 + CLI d'admin | Ne réindexer que les PDFs modifiés |
| **P2** | **PII scrubber** avant envoi des faits patient au LLM + audit logs | Conformité données de santé (loi 09-08 / RGPD) |
| **P2** | **Sécurisation AI service** : auth interne JWT, restreindre CORS, rate limiting | Éviter l'exposition directe des endpoints IA |
| **P3** | **Cache retrieval/embeddings** (Redis) et parallélisation des 3 retrievers (`asyncio.gather`) | Latence et coûts réduits |
| **P3** | **Externaliser Chroma** (`RAG_VECTOR_ENDPOINT` déjà présent) ou migrer vers **pgvector/Qdrant** | Scalabilité multi-instances |
| **P3** | **Défense prompt injection** sur contenus PDF/PubMed (délimiteurs, sanitisation) | Sécurité RAG |
| **P3** | Migrer `langchain_community.Chroma` → `langchain-chroma` et `google.generativeai` → `google-genai` | Supprimer les warnings de dépréciation |
| **P3** | Feedback médecin 👍/👎 sur les réponses + bouton « ouvrir la page PDF » | Boucle d'amélioration continue et confiance |

---

## ⚙️ Installation, configuration & commandes

### Variables d'environnement (`.env`)

```dotenv
# LLM principal
GROQ_API_KEY=
GROQ_MODEL=qwen/qwen3.8-27b

# Embeddings + fallback + voix
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
GEMINI_EMBEDDING_BATCH_SIZE=50

# Overrides optionnels (auto-détectés par défaut)
# MEDICAL_DOCS_PATH=./frontend/public/papiersMedicales
# RAG_VECTOR_DIR=./ai-service/app/knowledge_db

# Mail (Spring Boot)
APP_MAIL_ENABLED=false
SPRING_MAIL_HOST=
SPRING_MAIL_PORT=587
SPRING_MAIL_USERNAME=
SPRING_MAIL_PASSWORD=
```

### Lancement local

```bash
# 1) Base de données + stack Docker (recommandé pour la démo complète)
cp .env.example .env      # renseigner les clés
docker compose up -d --build

# Services :
# Frontend  : http://localhost:5173
# Backend   : http://localhost:8080
# AI service: http://localhost:8000  (docs: /docs)
# Adminer   : http://localhost:8081

# 2) Ou lancer uniquement l'AI service en local
cd ai-service
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python scripts/build_rag_index.py
uvicorn main:app --reload --port 8000

# 3) Tests
python -m pytest -q

# 4) Frontend (dev)
cd ../frontend
npm install
npm run dev

# 5) Backend (dev)
cd ../backend
mvn spring-boot:run
# ou build : mvn -DskipTests package
```

> Le service IA charge automatiquement `ai-service/.env` puis le `.env` racine via `main.py:_load_local_env()`, sans écraser les variables déjà définies par Docker/K8s.

### Docker & Kubernetes

- `docker/ai.Dockerfile` copie `frontend/public/papiersMedicales` vers `/app/medical_docs` et définit `MEDICAL_DOCS_PATH=/app/medical_docs`, `RAG_VECTOR_DIR=/app/knowledge_db`.
- `docker-compose.yml` monte un volume `chroma_data:/app/knowledge_db` pour conserver l'index entre redémarrages.
- `kubernetes/ai-service.yaml` monte le PVC Chroma sur `/app/knowledge_db` et sonde `/api/health`.
- Le pipeline GitHub Actions `.github/workflows` construit et pousse les images Docker (backend, frontend, ai-service).

---

## 📎 Annexes

### A. Schéma relationnel simplifié (hors Chroma)

```mermaid
erDiagram
    APP_USER ||--o{ USER_ROLES : possede
    APP_USER ||--o| PATIENT_PROFILE : "profil patient"
    APP_USER ||--o| DOCTOR_PROFILE : "profil medecin"
    PATIENT_PROFILE ||--o| ONBOARDING_ASSESSMENT : remplit
    PATIENT_PROFILE ||--o{ FAGERSTROM_TEST : passe
    PATIENT_PROFILE ||--o{ HAD_TEST : passe
    PATIENT_PROFILE ||--o{ DAILY_REPORT : journalise
    PATIENT_PROFILE ||--o{ SEVRAGE_PLAN : suit
    PATIENT_PROFILE ||--o{ CLINICAL_NOTE : "notes IA"
    CLINICAL_NOTE ||--o{ AI_PHASE_SUMMARY : contient
    CLINICAL_NOTE ||--o| AI_GLOBAL_SUMMARY : contient
    CLINICAL_NOTE ||--o{ AI_PLAN_CANDIDATE : propose
    SEVRAGE_PLAN ||--o{ VALIDATED_TREATMENT_PLAN : valide
```

> Le **RAG** vit hors PostgreSQL : les PDFs et chunks sont dans le système de fichiers / ChromaDB ; PostgreSQL stocke les utilisateurs, dossiers patients, notes, plans et la communauté.

### B. Évolution RAG dans l'historique git

```mermaid
timeline
    title Évolution de la couche RAG
    Initial : Index LangChain + embeddings locaux
    2026-03 : Intégration Clinical RAG avec Groq + rapports médicaux
    2026-04 : Passage embeddings Gemini (moins lourd, plus rapide) : Chroma + guidance clinique
    2026-04 : RAG conversationnel médecin : PDF + PubMed + citations forcées
    2026-04 : IDs numériques [1], [2], filtrage des sources citées, fallback
    Aujourd'hui : Retrieval hybride Chroma + lexical + PubMed, batch embeddings, 14 tests, scripts de démo
```

### C. Glossaire express (référence rapide)

- **RAG** : Retrieval-Augmented Generation — chercher des documents pertinents, puis générer une réponse à partir d'eux.
- **Chunk** : fragment de document indexé séparément (ici 1000 caractères, chevauchement 100).
- **Embedding** : vecteur numérique qui capture le sens d'un texte ; deux textes proches sémantiquement ont des vecteurs proches.
- **ChromaDB** : base vectorielle locale/persistante utilisée pour la recherche par similarité.
- **Recherche hybride** : combiner recherche vectorielle (sens) + recherche lexicale (mots exacts) + source live (PubMed).
- **Citation** : marqueur `[1]` dans la réponse qui pointe vers un élément de `results`.
- **Hallucination** : affirmation inventée par le LLM ; réduite par RAG + prompts + citations + validation.
- **Fallback** : mode de secours automatique quand un composant (LLM, Chroma, réseau) échoue.
- **Multi-RAG** : plusieurs pipelines de retrieval spécialisés par domaine métier, derrière un contrat commun.
- **JSON mode** : le fournisseur LLM est contraint de renvoyer un objet JSON exploitable par le code.

### D. Références utiles

- FastAPI Swagger : `http://localhost:8000/docs`
- Frontend RAG : `http://localhost:5173/clinical-guidance`
- Production : [https://neural-consult-tabac.vercel.app](https://neural-consult-tabac.vercel.app)
- Code RAG principal : `ai-service/app/services/clinical_rag_chat.py`
- Index & embeddings : `ai-service/app/knowledge_engine.py`, `ai-service/app/services/gemini_embeddings.py`

---

*README conçu comme support de présentation et de démonstration live pour un entretien Développeur RAG — toutes les affirmations techniques correspondent au code présent dans ce dépôt.*
