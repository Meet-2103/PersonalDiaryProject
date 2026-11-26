---
status: awaiting_human_verify
trigger: "I tried searching a query for ai memory analysis but i failed to search from vector db or db. I guess there is a problem with backend"
created: 2026-11-26T10:37:20Z
updated: 2026-11-26T10:46:00Z
---

## Current Focus
<!-- OVERWRITE on each update - reflects NOW -->

bug_class: Bohrbug
hypothesis: "Confirmed and fixed PromptTemplate JSON-brace crash in DiarySearchService.routeQuery(), added resilient vector/DB fallbacks and null/date-range/summary fixes across DiarySearchService, aligned embedding & pgvector config, and improved frontend ApiError reporting."
test: "Ran .\mvnw.cmd test-compile -q and npm --prefix frontend run build."
expecting: "Both compile/build cleanly; awaiting user verification against live PostgreSQL (:5433) and Spring Boot (:8080)."
next_action: "User to restart Spring Boot backend and verify AI Memory Synthesis queries against live DB/PgVector."

## Symptoms
<!-- Written during gathering, then IMMUTABLE -->

expected: Querying AI Memory Synthesis returns synthesized answer with grounded sources from vector DB or relational DB.
actual: Querying fails to search from vector DB or DB.
errors: User reported failure to search from vector DB or DB (backend suspected).
reproduction: Submit a query in AI Memory Synthesis pane (`/api/v1/notes/search?query=...`).
started: Current state.

## Eliminated
<!-- APPEND only - prevents re-investigating -->

- hypothesis: "gemini-embedding-2 or gemini-3.1-flash-lite are invalid Gemini model IDs."
  evidence: "Verified via gemini-api-docs MCP: gemini-embedding-2 (released Apr 22, 2026) and gemini-3.1-flash-lite (GA May 7, 2026) are valid current model IDs. text-embedding-004 was shut down Jan 14, 2026."
  timestamp: 2026-11-26T10:40:00Z

- hypothesis: "Metadata keys in NoteIngestionService and DiarySearchService mismatch (e.g. entry_date vs date)."
  evidence: "NoteIngestionService writes 'note_id' (Long), 'entry_date' (String YYYY-MM-DD), 'category' (String), 'context_type' ('personal_note'). DiarySearchService reads 'note_id', 'entry_date', and 'category' consistently."
  timestamp: 2026-11-26T10:41:00Z

- hypothesis: "Frontend AiMemoryPane / notesApi request/response shapes mismatch DiaryQueryResponse."
  evidence: "GET /api/v1/notes/search?query=... matches PersonalNoteController.searchNotes, and DiaryQueryResponse / ContextSourceCitation / QueryRoute / CitationSourceType match TypeScript interfaces 1:1."
  timestamp: 2026-11-26T10:41:30Z

## Evidence
<!-- APPEND only - facts discovered -->

- timestamp: 2026-11-26T10:40:00Z
  checked: Gemini API docs via gemini_search_docs
  found: gemini-embedding-2 (released Apr 22, 2026) and gemini-3.1-flash-lite (GA May 7, 2026) are valid current model IDs; text-embedding-004 was shut down on Jan 14, 2026.
  implication: SpringAiConfig's hardcoded "gemini-embedding-2" is valid, while application.properties' text-embedding-004 is obsolete.

- timestamp: 2026-11-26T10:42:00Z
  checked: DiarySearchService.java routeQuery() and PgVectorStore bytecode
  found: routeQuery() embeds converter.getFormat() into prompt via .formatted() and passes it to new PromptTemplate(prompt).create(), which parses JSON braces as template variables. PgVectorStore falls back to embeddingModel.dimensions() (768) if pgvector.dimensions <= 0.
  implication: routeQuery() throws on every invocation and silently falls back to SEMANTIC_POINT_FACT.

- timestamp: 2026-11-26T10:43:30Z
  checked: Frontend EntrySectionCard.tsx and SavedNoteCard.tsx
  found: Note category is a free-text input (defaulting to 'General'), not restricted to 'personal' or 'work'.
  implication: Exact equality filter b.eq("category", intent.category()) in SEMANTIC_POINT_FACT can filter out all notes when the LLM infers "personal" or "work".

- timestamp: 2026-11-26T10:45:30Z
  checked: .\mvnw.cmd test-compile -q and npm --prefix frontend run build
  found: Both commands exited with code 0 after all fixes were applied.
  implication: Backend Java compilation (including DiarySearchServiceTest) and frontend TypeScript/Vite build are clean.

## Resolution
<!-- OVERWRITE as understanding evolves -->

root_cause: "1) DiarySearchService.routeQuery() passed a String already formatted with BeanOutputConverter.getFormat() (JSON Schema with '{' and '}') into new PromptTemplate(prompt).create(), causing StringTemplate parsing to fail on every call and silently fall back to SEMANTIC_POINT_FACT (preventing EXACT_TIMEFRAME, BEHAVIORAL_PATTERN, and LONGITUDINAL_REFLECTION DB routes from running). 2) SEMANTIC_POINT_FACT had no relational DB fallback when VectorStore failed or returned empty, and used an exact case-sensitive category filter against free-text UI categories. 3) Unguarded vectorStore.similaritySearch() calls crashed entire requests on PgVector/embedding errors; EXACT_TIMEFRAME defaulted endDate to LocalDate.now() on single-date queries; LONGITUDINAL_REFLECTION omitted SummaryType.YEARLY; application.properties referenced shut-down text-embedding-004 and omitted pgvector.dimensions=768."
fix: "Removed PromptTemplate from DiarySearchService.routeQuery() (calling chatClient.prompt(prompt).call().content() directly with null-safety and logging); added safeSimilaritySearch(), category-filter fallback, and relational DB keyword/date fallbacks across SEMANTIC_POINT_FACT, BEHAVIORAL_PATTERN, and LONGITUDINAL_REFLECTION; fixed EXACT_TIMEFRAME single-date range and LONGITUDINAL_REFLECTION YEARLY summary lookup; injected embedding model property and guarded empty vectors in SpringAiConfig; updated application.properties to gemini-embedding-2 and pgvector.dimensions=768; made NoteIngestionService metadata null-safe; surfaced ApiError HTTP status in AiMemoryPane.tsx."
verification:
  compile_backend: "PASS (.\mvnw.cmd test-compile -q exited 0)"
  build_frontend: "PASS (npm --prefix frontend run build exited 0, 37 modules)"
  unit_tests: "BLOCKED_BY_SANDBOX (maven-surefire-plugin AccessDeniedException on .m2/repository/org/apache/maven/surefire/surefire-junit-platform)"
  live_runtime: "PENDING_HUMAN_VERIFY (PostgreSQL :5433 and Spring Boot :8080 not running in this environment)"
files_changed:
  - src/main/java/com/example/diary/service/DiarySearchService.java
  - src/main/java/com/example/diary/repository/DailyUserNoteRepository.java
  - src/main/java/com/example/diary/configuration/ai/SpringAiConfig.java
  - src/main/java/com/example/diary/service/NoteIngestionService.java
  - src/main/resources/application.properties
  - frontend/src/components/AiMemoryPane.tsx
  - src/test/java/com/example/diary/service/DiarySearchServiceTest.java
