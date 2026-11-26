---
status: awaiting_human_verify
trigger: "Resolved [org.springframework.web.HttpRequestMethodNotSupportedException: Request method 'GET' is not supported]"
created: 2026-11-26T15:46:20+05:30
updated: 2026-11-26T15:50:00+05:30
---

## Current Focus

bug_class: Bohrbug

reasoning_checkpoint:
  hypothesis: "GET /api/v1/notes?date=... (and GET /api/v1/notes in browser) fails with HttpRequestMethodNotSupportedException: Request method 'GET' is not supported because PersonalNoteController maps @PostMapping at /api/v1/notes but has no @GetMapping at /api/v1/notes (nor @GetMapping('/dates'), @PutMapping('/{id}'), @DeleteMapping('/{id}'))."
  confirming_evidence:
    - "PersonalNoteController.java has @RequestMapping('/api/v1/notes') and @PostMapping on ingestUserNotes, with no @GetMapping on the base path /api/v1/notes."
    - "frontend/src/api/notesApi.ts line 137 calls fetch('/api/v1/notes?date=...') (GET) on initial load in App.tsx line 79/95."
    - "frontend/src/api/notesApi.ts also calls GET /api/v1/notes/dates (line 132), PUT /api/v1/notes/${id} (line 145), and DELETE /api/v1/notes/${id} (line 153), all of which are missing from PersonalNoteController.java."
    - "src/main/java/com/example/diary/dto/NoteDateOverview.java exists as a 0-byte empty file (modified 2026-11-26 15:31:43), confirming the backend date-overview/CRUD endpoints were never finished."
  falsification_test: "Adding @GetMapping on /api/v1/notes (and /dates, PUT/DELETE /{id}) and recompiling + restarting Spring Boot should eliminate the 405 HttpRequestMethodNotSupportedException on GET /api/v1/notes."
  fix_rationale: "Implementing the missing @GetMapping, @GetMapping('/dates'), @PutMapping('/{id:\\d+}'), and @DeleteMapping('/{id:\\d+}') endpoints in PersonalNoteController (backed by DailyUserNoteRepository, NoteIngestionService, and NoteDateOverview) directly aligns the backend controller with the frontend API contract."
  blind_spots: "If a previously running Spring Boot process was not restarted after code changes, it would still serve old bytecode until restarted (pom.xml does not include spring-boot-devtools)."
  candidate_causes:
    - "code: PersonalNoteController.java has @PostMapping at /api/v1/notes without a matching @GetMapping, so Spring MVC matches the path and rejects GET with 405 HttpRequestMethodNotSupportedException."
    - "config/build: pom.xml lacks spring-boot-devtools, so even after editing and compiling .java files, a running Spring Boot JVM continues executing stale in-memory classes until manually restarted."
  and_gate: "no — the primary cause is missing @GetMapping (and /dates, PUT/DELETE /{id}) in PersonalNoteController.java; lack of spring-boot-devtools is a secondary operational factor if the server wasn't restarted."

hypothesis: "PersonalNoteController is missing @GetMapping (and /dates, PUT/DELETE /{id}) required by frontend/src/api/notesApi.ts."
test: "Implement NoteDateOverview, repository query, service methods, and controller mappings, then run mvnw test-compile and npm run build."
expecting: "Both backend compilation and frontend build succeed cleanly."
next_action: "Write NoteDateOverview.java, update DailyUserNoteRepository.java, NoteIngestionService.java, and PersonalNoteController.java."

## Symptoms

expected: "GET /api/v1/notes?date=YYYY-MM-DD, GET /api/v1/notes/dates, PUT /api/v1/notes/{id}, and DELETE /api/v1/notes/{id} succeed from the React frontend (and GET /api/v1/notes works in browser)."
actual: "Spring Boot logs: Resolved [org.springframework.web.HttpRequestMethodNotSupportedException: Request method 'GET' is not supported]"
errors: "Resolved [org.springframework.web.HttpRequestMethodNotSupportedException: Request method 'GET' is not supported]"
reproduction: "Open the frontend app (which triggers GET /api/v1/notes?date=... and GET /api/v1/notes/dates on mount) or navigate to GET http://localhost:8080/api/v1/notes."
started: "Present in current codebase state."

## Eliminated

- hypothesis: "target/classes/ contains stale PersonalNoteController.class older than PersonalNoteController.java"
  evidence: "PersonalNoteController.java LastWriteTime is 2026-11-26 15:31:41; target/classes/.../PersonalNoteController.class LastWriteTime is 2026-11-26 15:42:20 (compiled after the .java edit)."
  timestamp: 2026-11-26T15:47:11+05:30

- hypothesis: "CorsConfig or Vite proxy rewrites HTTP method to GET on a POST-only endpoint"
  evidence: "CorsConfig.java allows GET, POST, PUT, DELETE, OPTIONS on /api/v1/notes/** for http://localhost:5173; frontend/vite.config.ts proxies /api to http://localhost:8080 without changing methods."
  timestamp: 2026-11-26T15:47:04+05:30

## Evidence

- timestamp: 2026-11-26T15:46:21+05:30
  checked: "PersonalNoteController.java"
  found: "@RequestMapping('/api/v1/notes') has @PostMapping (base), @GetMapping('/search'), @GetMapping('/on-this-day'), @GetMapping('/prompt-me'), @PostMapping('/summaries/*'), @PostMapping('/audio'). No @GetMapping on base path, no /dates, no /{id}."
  implication: "Any GET /api/v1/notes or GET /api/v1/notes?date=... matches @PostMapping at /api/v1/notes and triggers HttpRequestMethodNotSupportedException: Request method 'GET' is not supported."

- timestamp: 2026-11-26T15:47:04+05:30
  checked: "frontend/src/api/notesApi.ts and frontend/src/App.tsx"
  found: "App.tsx calls fetchAvailableDates() (GET /api/v1/notes/dates) and fetchNotesByDate(date) (GET /api/v1/notes?date=...) on mount; also calls updateNote (PUT /api/v1/notes/${id}) and deleteNote (DELETE /api/v1/notes/${id})."
  implication: "Frontend expects 4 endpoints that do not exist in PersonalNoteController.java."

- timestamp: 2026-11-26T15:47:11+05:30
  checked: "Timestamps of src/main/java vs target/classes and pom.xml"
  found: "PersonalNoteController.class (15:42:20) is newer than PersonalNoteController.java (15:31:41). NoteDateOverview.java (15:31:43) is 0 bytes so no .class was emitted. pom.xml has no spring-boot-devtools."
  implication: "Bytecode on disk reflects current .java, which is missing the endpoints; additionally, without spring-boot-devtools, any running Spring Boot instance must be manually restarted after recompiling."

## Resolution

root_cause: "PersonalNoteController.java defines @PostMapping on /api/v1/notes without a corresponding @GetMapping, while the frontend (App.tsx -> notesApi.ts) sends GET /api/v1/notes?date=... on load (and GET /api/v1/notes/dates, PUT /api/v1/notes/{id}, DELETE /api/v1/notes/{id}). When GET /api/v1/notes hits Spring MVC, it matches the @PostMapping path and throws HttpRequestMethodNotSupportedException: Request method 'GET' is not supported."
fix: "Implemented NoteDateOverview record, DailyUserNoteRepository.findByNoteDateOrderByCreatedAtAsc and findNoteDateOverviews, NoteIngestionService CRUD/query methods (getNotesByDate, getAvailableDates, updateNote, deleteNote), and PersonalNoteController endpoints: @GetMapping, @GetMapping('/dates'), @PutMapping('/{id:\\\\d+}'), and @DeleteMapping('/{id:\\\\d+}')."
verification: "mvnw.cmd test-compile -q passed (exit 0); npm --prefix frontend run build passed (exit 0). Runtime verification requires restarting the Spring Boot server."
files_changed:
  - src/main/java/com/example/diary/dto/NoteDateOverview.java
  - src/main/java/com/example/diary/repository/DailyUserNoteRepository.java
  - src/main/java/com/example/diary/service/NoteIngestionService.java
  - src/main/java/com/example/diary/controller/PersonalNoteController.java
