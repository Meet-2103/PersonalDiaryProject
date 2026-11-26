# Quick Task: Notes App Backend Gap Closure

**Task:** Align Spring Boot backend with the simplified Notes App frontend (`GET /api/v1/notes`, `GET /api/v1/notes/dates`, `PUT /api/v1/notes/{id}`, `DELETE /api/v1/notes/{id}`, CORS).

## Verification
- `.\mvnw.cmd test-compile -q` -> exit code 0
- `npx --prefix frontend tsc -p frontend/tsconfig.json --noEmit` -> exit code 0
- `npm --prefix frontend run build` -> exit code 0
