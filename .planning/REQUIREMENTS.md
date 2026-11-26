# Requirements — Milestone 1: Frontend UI & Production Hardening

*Frontend UI derived from selected sketch `variant-c-chronicle.html`; backend hardening derived from `.planning/codebase/CONCERNS.md` and `TESTING.md`.*

## Frontend UI (Chronicle 3-Pane Workspace)
- [ ] **UI-01**: Scaffold `frontend/` with **React + Vite + Tailwind CSS** configured with Warm Editorial / Paper Journal tokens (`#EFEAE0` bg, `#E7E0D3` rail, `#FBF8F1` paper, `#8C3B2B` accent, Georgia serif + system sans + mono) and Vite dev proxy to Spring Boot `:8080`.
- [ ] **UI-02**: Implement the **3-Pane Chronicle Desk layout**: left archive & summary rollup rail (Dates, Daily/Weekly/Monthly/Yearly rollups, On This Day), center multi-section entry editor, and right AI Memory Synthesis panel.
- [ ] **UI-03**: Wire entry creation & proactive prompts (`POST /api/v1/notes` with `UserNoteBatchRequest` sections/timestamps, `GET /api/v1/notes/prompt-me`, `GET /api/v1/notes/on-this-day`).
- [ ] **UI-04**: Wire 4-route RAG search (`GET /api/v1/notes/search?q=...`) displaying `detectedRoute` badge (`EXACT_TIMEFRAME`, `BEHAVIORAL_PATTERN`, `LONGITUDINAL_REFLECTION`, `SEMANTIC_POINT_FACT`), synthesized answer, and `ContextSourceCitation` cards.
- [ ] **UI-05**: Wire manual & backfilled rollup summary views/triggers (`POST /api/v1/notes/summaries/{daily|monthly|yearly|backfill}`) and ensure Spring Boot CORS allows `localhost:5173`.

## Security & Configuration
- [ ] **SEC-01**: Externalize `spring.ai.google.genai.api-key` to `${GEMINI_API_KEY}` environment variable (remove hardcoded key from `application.properties`).
- [ ] **SEC-02**: Add Spring Security authentication (JWT, OAuth2, or Basic Auth for single-user mode) to protect all `/api/v1/notes/**` endpoints.
- [ ] **CFG-01**: Replace `spring.ai.google.genai.api-key` / `allow-bean-definition-overriding=true` fragility with explicit `@Primary` / `@ConditionalOnMissingBean` on the custom `EmbeddingModel` bean.
- [ ] **CFG-02**: Introduce Flyway or Liquibase migrations and switch `spring.jpa.hibernate.ddl-auto` from `update` to `validate` for production safety.

## Resilience, Validation & Observability
- [ ] **RES-01**: Wrap all `ChatClient` calls (`DiarySearchService`, `NoteSummarizationService`, `NoteIngestionService`) in structured error handling with graceful fallbacks instead of HTTP 500s.
- [ ] **RES-02**: Log `BeanOutputConverter` parse/routing exceptions at `WARN` level in `DiarySearchService.routeQuery()` before falling back to `SEMANTIC_POINT_FACT`.
- [ ] **VAL-01**: Add `jakarta.validation` annotations (`@NotNull`, `@NotEmpty`) to `UserNoteBatchRequest` / `NoteSectionDto` and `@Valid` to `PersonalNoteController.ingestUserNotes()`.
- [ ] **OBS-01**: Replace `System.err.println()` with SLF4J `Logger` across services and add `spring-boot-starter-actuator` (`/actuator/health`, `/metrics`, `/info`).
- [ ] **CODE-01**: Make all constructor-injected service/controller fields `private final` and optionally split `PersonalNoteController` by domain (ingestion, search, summarization).

## Async Processing & Query Performance
- [ ] **PERF-01**: Move `vectorStore.add(documentsToEmbed)` out of the HTTP request thread in `NoteIngestionService.processAndIngestBatch()` into an `@Async` task.
- [ ] **PERF-02**: Replace `dailyNoteSummaryRepository.findAll()` in `NoteSummarizationService.generateProactivePrompt()` with `PageRequest.of(0, 3, Sort.by(Sort.Direction.DESC, "summaryDate"))`.
- [ ] **PERF-03**: Add pagination support on `GET /api/v1/notes/search` citations/results.
- [ ] **FEAT-01**: Re-enable and complete `extractEntitiesAndTripletsAsync()` (or formally gate behind a feature flag) so `note_entity_extractions` is populated reliably.

## Testing & Multimodal Completion
- [ ] **TEST-01**: Add unit tests for `DiarySearchService` (4-route intent dispatch & filter building), `NoteIngestionService` (chunking & persistence), and `NoteSummarizationService` (rollups & prompts) with mocked `ChatClient` / `VectorStore`.
- [ ] **TEST-02**: Add Spring Boot integration tests (`@WebMvcTest` / Testcontainers with `pgvector/pgvector:pg16`) covering `/api/v1/notes/**` endpoints and validation.
- [ ] **FEAT-02**: Implement multimodal audio ingestion in `POST /api/v1/notes/audio` via Gemini Multimodal (or return `501 Not Implemented` until ready).

## Traceability
| Requirement | Phase | Status |
|-------------|-------|--------|
| UI-01, UI-02, UI-03, UI-04, UI-05 | Phase 1 | Pending |
| SEC-01, SEC-02, CFG-01, CFG-02 | Phase 2 | Pending |
| RES-01, RES-02, VAL-01, OBS-01, CODE-01 | Phase 3 | Pending |
| PERF-01, PERF-02, PERF-03, FEAT-01 | Phase 4 | Pending |
| TEST-01, TEST-02, FEAT-02 | Phase 5 | Pending |

