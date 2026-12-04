# SpringAI Lab — Citation-Grounded RAG & Internal Workflow Suite (PoC)

**Live Demo:** [https://springshare-ai-poc.vercel.app](https://springshare-ai-poc.vercel.app)

A technical Proof-of-Concept modeling a **zero-hallucination retrieval, routing, and internal authoring layer** tailored for academic library ecosystems (`LibGuides`, `LibAnswers`, and `LibCal`).

---

## Architectural Thesis

Academic and research libraries cannot deploy generic conversational wrappers that invent citations, fabricate policies, or guess circulation rules. Production AI across library tools requires **deterministic retrieval and strict pre-LLM guardrails** before any generative step runs:

1. **Extractive, Citation-Locked Grounding (`Workspace 01`):**
   - Indexes approved `LibGuides` passages via **BM25 lexical scoring + intent classification**.
   - Assembles responses strictly from verified source sentences with clickable inline `[Guide #ID]` citations that highlight exact passages in the source corpus.
2. **Ecosystem Action Routing (`LibCal` + `LibAnswers`):**
   - Multi-intent patron questions (e.g., off-campus database access + study room reservation) combine grounded guide answers with contextual `LibCal` room-booking actions.
   - **Zero-Hallucination Guardrail:** Queries falling below the grounding confidence threshold (`<25%`) block generation entirely and emit a structured `LibAnswers` librarian escalation payload instead of guessing.
3. **Internal Staff & CMS Tooling (`Workspace 02`):**
   - Parses raw university course syllabi into structured, librarian-reviewable `LibGuide` drafts—mapping discipline-specific databases, Boolean search strategies, detected citation editions (`APA 7th`, `MLA 9th`, `Chicago`, `AMA`), liaison assignments, and copy-ready **JSON / XML CMS import payloads**.

---

## Quick Walkthrough (60 Seconds)

### Workspace 01 — Patron-Facing Grounded RAG + Router
1. Click **"Off-campus JSTOR + quiet room"** to test multi-source citation extraction (`Guide #104` + `Guide #305`) alongside an inline `LibCal` booking card.
2. Click **"Parking ticket validation"** to trigger the **Zero-Hallucination Guardrail**, blocking ungrounded output and generating a structured `LibAnswers` escalation ticket.
3. Click **"+ Add / Paste Custom Guide"** in the left sidebar to add any live library guide passage and query it immediately.

### Workspace 02 — Internal Syllabus-to-LibGuide CMS Auto-Drafter
1. Choose one of the preloaded syllabi (`BIO 304`, `HIST 210`, `NURS 402`) or paste custom syllabus text.
2. Click **"Generate Structured LibGuide Draft"** to inspect the visual guide preview and exportable JSON/XML schema payloads.

---

## Project Structure

```text
src/
├── lib/
│   ├── retrieval.ts     # BM25 indexer, sentence ranker, intent router & hallucination guardrail
│   ├── syllabus.ts      # Syllabus parser, discipline database mapper & JSON/XML payload builder
│   └── text.ts          # Tokenization, normalization & sentence segmentation utilities
├── data/
│   ├── guides.ts        # Sample university LibGuides corpus (EZProxy, ILLiad, LibCal, Archives)
│   └── syllabi.ts       # Sample course syllabi across Life Sciences, History & Nursing
└── components/          # Patron query console, citation highlighter, LibCal/Ticket cards & CMS preview
```

---

## Local Development

```bash
npm install
npm run dev      # Start Vite dev server
npm run build    # Type-check (tsc --noEmit) + production bundle
```
