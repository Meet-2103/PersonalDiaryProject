# Personal AI Diary (`diary`)

## What This Is
An intelligent personal diary backend built with **Spring Boot 4.1.1**, **Java 26**, **Spring AI 2.0.1**, and **PostgreSQL + pgvector**. It ingests timestamped daily diary notes, chunks and embeds them into a vector store using Google Gemini (`gemini-embedding-2`, 768 dimensions), routes natural-language queries across 4 RAG strategies (`EXACT_TIMEFRAME`, `BEHAVIORAL_PATTERN`, `LONGITUDINAL_REFLECTION`, `SEMANTIC_POINT_FACT`), and generates automated daily, weekly, monthly, and yearly roll-up summaries plus proactive journaling prompts.

## Core Value
Turn raw daily journal entries into a searchable, self-summarizing personal memory system with grounded source citations and longitudinal pattern synthesis.

## Current State (Brownfield Baseline)
Mapped in `.planning/codebase/` (7 documents: `STACK.md`, `INTEGRATIONS.md`, `ARCHITECTURE.md`, `STRUCTURE.md`, `CONVENTIONS.md`, `TESTING.md`, `CONCERNS.md`):
- **Implemented & Active:**
  - `POST /api/v1/notes` — Batch note ingestion, chunking (`TokenTextSplitter`), and synchronous `VectorStore` embedding.
  - `GET /api/v1/notes/search` — 4-route intent classification (`BeanOutputConverter<SearchIntent>`) + hybrid SQL/pgvector retrieval + answer synthesis with `ContextSourceCitation`.
  - `GET /api/v1/notes/on-this-day` & `GET /api/v1/notes/prompt-me` — Historical lookback and proactive journaling prompts.
  - `POST /api/v1/notes/summaries/{daily,monthly,yearly,backfill}` & `@Scheduled` rollups — Hierarchical daily/weekly/monthly/yearly summarization.
- **Deferred / Known Gaps (see `.planning/codebase/CONCERNS.md`):**
  - Hardcoded API key in `application.properties`, no Spring Security, `ddl-auto=update`.
  - Unhandled `ChatClient` exceptions, silent `BeanOutputConverter` fallback, `System.err.println` instead of SLF4J, no `@Valid` on DTOs.
  - Synchronous `vectorStore.add()` in request thread, commented-out `extractEntitiesAndTripletsAsync()`, unpaginated `findAll()` in `generateProactivePrompt()`.
  - Only `DiaryApplicationTests.contextLoads()` exists; `POST /api/v1/notes/audio` is a stub.

## Tech Stack & Constraints
- **Runtime:** Java 26, Maven, Spring Boot 4.1.1, Spring AI 2.0.1
- **AI Provider:** Google GenAI (`gemini-3.1-flash-lite` for chat/routing, `gemini-embedding-2` for 768-dim embeddings via custom `AbstractEmbeddingModel` in `SpringAiConfig`)
- **Database:** PostgreSQL (`localhost:5433/diary_db`) with `pgvector` extension
- **Constraint:** Preserve existing API contracts under `/api/v1/notes` and keep `CONCERNS.md` remediation phased for future execution.

## Key Decisions
| Decision | Rationale | Status |
|----------|-----------|--------|
| Use `.planning/codebase/` as brownfield baseline | Codebase already implemented and mapped | Active |
| Defer `CONCERNS.md` fixes into phased future roadmap | User wants to address concerns incrementally later | Active |
| Skip `/gsd-ingest-docs` on `docs/RECRUITER_OVERVIEW.md` | Recruiter-facing summary, not formal ADR/PRD/SPEC | Active |

---
*Last updated: 2026-11-26 after `/gsd-onboard`*

