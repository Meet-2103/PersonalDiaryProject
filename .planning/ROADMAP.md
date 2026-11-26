# Roadmap — Milestone 1: Frontend UI & Production Hardening

**Goal:** Build the React + Vite + Tailwind frontend based on the selected **Variant C (Chronicle 3-Pane Desk)** sketch first, then address `.planning/codebase/CONCERNS.md` and automated testing in Phases 2–5.

## Phase Overview
| Phase | Name | Focus | Requirements | Status |
|-------|------|-------|--------------|--------|
| 1 | Frontend UI (Chronicle 3-Pane Workspace) | React + Vite + Tailwind app wired to `/api/v1/notes/**` | UI-01, UI-02, UI-03, UI-04, UI-05 | Complete |
| 2 | Security & Configuration Hardening | Secrets externalization, Spring Security, bean wiring, DB migrations | SEC-01, SEC-02, CFG-01, CFG-02 | Planned |
| 3 | Resilience, Validation & Observability | LLM error handling, request validation, SLF4J, Actuator, field hygiene | RES-01, RES-02, VAL-01, OBS-01, CODE-01 | Planned |
| 4 | Async Pipeline & Query Performance | Async vector embeddings, entity extraction wiring, paginated queries | PERF-01, PERF-02, PERF-03, FEAT-01 | Planned |
| 5 | Automated Test Suite & Multimodal Audio | Unit/integration tests (Testcontainers pgvector) & audio endpoint | TEST-01, TEST-02, FEAT-02 | Planned |

---

## Phase 1: Frontend UI (Chronicle 3-Pane Workspace)
- **Goal:** Deliver a working React + Vite + Tailwind CSS frontend in `frontend/` matching [variant-c-chronicle.html](sketches/01-diary-workspace/variant-c-chronicle.html) and connected to the Spring Boot backend.
- **Success Criteria:**
  - `frontend/` builds and runs on `localhost:5173` with API proxy/CORS to `localhost:8080`.
  - Users can compose multi-section dated entries (`POST /api/v1/notes`), view proactive prompts (`/prompt-me`), and browse On This Day (`/on-this-day`).
  - Users can run natural-language queries (`GET /api/v1/notes/search`) and see the detected RAG route badge + grounded `ContextSourceCitation` cards.
  - Users can view/trigger Daily, Monthly, and Yearly rollup summaries.

## Phase 2: Security & Configuration Hardening
- **Goal:** Eliminate credential exposure, protect diary endpoints with authentication, remove fragile bean overriding, and adopt explicit schema migrations.
- **Success Criteria:**
  - `application.properties` reads `GEMINI_API_KEY` from environment.
  - Unauthenticated requests to `/api/v1/notes/**` are rejected (`401`).
  - Custom `EmbeddingModel` bean loads cleanly without `allow-bean-definition-overriding=true`.
  - Flyway/Liquibase manages `daily_user_notes`, `daily_note_summaries`, `aggregated_note_summaries`, and `note_entity_extractions` schemas.

## Phase 3: Resilience, Validation & Observability
- **Goal:** Prevent unhandled AI/validation failures from returning raw 500s and establish structured logging and health checks.
- **Success Criteria:**
  - Invalid payloads to `POST /api/v1/notes` return `400 Bad Request` with field errors.
  - `ChatClient` and `BeanOutputConverter` failures log via SLF4J and return graceful fallbacks.
  - `/actuator/health` responds `200 OK`; all injected fields are `private final`.

## Phase 4: Async Pipeline & Query Performance
- **Goal:** Offload slow embedding/extraction I/O from HTTP threads and eliminate unpaginated full-table reads.
- **Success Criteria:**
  - `POST /api/v1/notes` returns promptly while `vectorStore.add()` and `extractEntitiesAndTripletsAsync()` run asynchronously.
  - `generateProactivePrompt()` queries only the latest 3 summaries via `Pageable`.

## Phase 5: Automated Test Suite & Multimodal Audio
- **Goal:** Achieve reliable regression coverage across services and controllers, and finalize or formally stub `POST /api/v1/notes/audio`.
- **Success Criteria:**
  - `mvn test` runs unit tests for all 3 services + `@WebMvcTest` controller tests + pgvector integration tests.
  - `POST /api/v1/notes/audio` either processes audio via Gemini Multimodal or returns `501 Not Implemented`.
