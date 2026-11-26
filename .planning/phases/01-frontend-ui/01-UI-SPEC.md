---
phase: 1
slug: frontend-ui
name: Frontend UI (Chronicle 3-Pane Workspace)
status: draft
tool: none
shadcn: false
source_sketch: .planning/sketches/01-diary-workspace/variant-c-chronicle.html
created: 2026-11-26
---

# Phase 1 UI Design Contract — Chronicle 3-Pane Workspace

**Design System:** Custom Warm Editorial / Paper Journal tokens in React + Vite + Tailwind CSS (`Tool: none`, no `components.json` / shadcn).
**Reference Sketch:** `.planning/sketches/01-diary-workspace/variant-c-chronicle.html` (Variant C — Chronicle Desk).

---

## 1. Design Tokens

### 1.1 Color Contract (60 / 30 / 10 Split)

| Role | Token | Hex | Usage & Reservation |
|------|-------|-----|---------------------|
| **60% Dominant Surface** | `--bg` / `bg-parchment-bg` | `#EFEAE0` | Root viewport background, entity chip background |
| **Paper Surface** | `--paper` / `bg-paper` | `#FBF8F1` | Center editor pane, AI synthesis cards, active rail items, secondary buttons |
| **Elevated Card** | `--paper-bright` | `#FFFDF8` | Individual multi-section entry editor boxes (`.entry-box`) |
| **30% Secondary Surface** | `--rail` / `bg-rail` | `#E7E0D3` | Top header bar, left archive & rollup navigation rail |
| **AI Pane Surface** | `--ai-pane` | `#F5F0E6` | Right AI Memory Synthesis & Citations panel |
| **Primary Ink** | `--ink` / `text-ink` | `#231F1A` | Body copy, headings, editor textarea text, primary button text on paper |
| **Muted Ink** | `--muted` / `text-muted` | `#6C6257` | Rail section headers (`UPPERCASE`), metadata labels, timestamps, empty-state hints |
| **Hairline Border** | `--border` / `border-rule` | `#D8CFC0` | Pane dividers (`1px solid`), card borders, dashed entity bar divider |
| **10% Accent** | `--accent` / `text-accent` | `#8C3B2B` | **Reserved strictly for:** primary CTA (`Save Note`), `Go` search button, active rail item text, monospace route/date tags, and focus rings |
| **Accent Soft** | `--accent-soft` | `#F2DFDB` | Header workspace badge background, proactive prompt banner tint |
| **Destructive / Error** | `--danger` | `#9E2A2B` | Inline API error banners, section delete confirmation action (only when deleting a non-empty section) |
| **Success** | `--success` | `#3A6B4C` | Save confirmation toast / status indicator (`Saved to chronicle`) |

#### RAG Route Badge Tokens (`DiaryQueryResponse.appliedRoute`)

| `QueryRoute` Value | Label | Background | Text | Border |
|--------------------|-------|------------|------|--------|
| `EXACT_TIMEFRAME` | `EXACT_TIMEFRAME` | `#E7E0D3` | `#231F1A` | `#D8CFC0` |
| `SEMANTIC_POINT_FACT` | `SEMANTIC_POINT_FACT` | `#F2DFDB` | `#8C3B2B` | `#E3C2BA` |
| `BEHAVIORAL_PATTERN` | `BEHAVIORAL_PATTERN` | `#EAE5D5` | `#5C4B28` | `#D4CAAE` |
| `LONGITUDINAL_REFLECTION` | `LONGITUDINAL_REFLECTION` | `#E3E8E2` | `#2E4A36` | `#C5D0C4` |

### 1.2 Typography

- **Font Families:**
  - `--font-serif`: `"Georgia", "Times New Roman", serif` — Editor headings, section titles, textarea prose, AI synthesis title.
  - `--font-sans`: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` — Navigation rail, buttons, labels, AI synthesis body, error/status messages.
  - `--font-mono`: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` — ISO dates (`2026-11-26`), section timestamps (`09:00`), RAG route badges, citation metadata.
- **Scale (4 sizes) & Weights (2 weights: `400` regular, `600` semibold):**

| Token | Size | Line-Height | Weight | Family | Usage |
|-------|------|-------------|--------|--------|-------|
| `text-display` | `24px` (`1.5rem`) | `1.2` | `600` | Serif | Active entry date heading (`Today · Nov 26`) |
| `text-heading` | `18px` (`1.125rem`) | `1.2` | `600` | Serif | Header brand title (`Chronicle Desk`), AI pane title (`AI Memory Synthesis`) |
| `text-body` | `16px` (`1rem`) | `1.6` | `400` | Serif / Sans | Entry textarea prose (`1.65` line-height in editor), AI synthesis answer (`1.55`), UI copy |
| `text-meta` | `12px` (`0.75rem`) | `1.4` | `600` | Sans / Mono | Rail `<h4>` labels (`uppercase`, `tracking-[0.08em]`), entity chips, route badges, citation headers |

### 1.3 Spacing (8-Point Scale)

Base unit `4px`. Permitted values: `4px` (`1`), `8px` (`2`), `16px` (`4`), `24px` (`6`), `32px` (`8`), `48px` (`12`), `64px` (`16`).

- **Header bar:** `padding: 8px 24px`, height `48px`.
- **Left rail (`.rail`):** `padding: 16px`, section gap `16px`.
- **Center editor (`.editor-pane`):** `padding: 24px 32px`, entry-box padding `16px`, gap between entry boxes `16px`.
- **Right AI pane (`.ai-pane`):** `padding: 24px`, card padding `16px`, card gap `16px`.
- **Touch-target exception:** Icon-only buttons (e.g., mobile pane switcher, section remove button, refresh prompt button) MUST have a minimum clickable area of `44px × 44px` on touch viewports (`< 1024px`).

### 1.4 Layout Grid & Responsive Breakpoints

- **Desktop (`>= 1024px`, `lg:`):**
  - Full-viewport flex column (`h-screen overflow-hidden`).
  - Header (`48px` fixed) + `.desk` CSS Grid: `grid-template-columns: 250px minmax(0, 1fr) 360px`, independent `overflow-y: auto` per pane.
- **Tablet / Mobile (`< 1024px`):**
  - Single-column stacked or tabbed workspace (`grid-template-columns: 1fr`, `min-h-screen overflow-y: auto`).
  - Sticky 3-tab mobile switcher bar below header (`Archive` | `Journal` | `AI Memory`) so users can switch panes without losing unsaved editor state; default active tab on mobile is `Journal`.

---

## 2. Component Inventory & Hierarchy

> **Inventory Note:** `Tool: none` — No third-party UI component library or shadcn registry is installed. All components below are custom React primitives built with Tailwind CSS in `frontend/src/components/`.

```text
App
├── ChronicleHeader              # Brand title, workspace badge, Refresh Prompt CTA, Save Note CTA
├── MobilePaneTabs               # Visible < 1024px: Archive | Journal | AI Memory
└── ChronicleDesk (3-pane grid)
    ├── ArchiveRail (Left, 250px)
    │   ├── RecentEntriesList    # Date navigation (Today + session/saved dates)
    │   ├── SummaryRollupsNav    # Daily / Monthly / Yearly / Backfill triggers & active rollup viewer
    │   └── OnThisDayCard        # GET /api/v1/notes/on-this-day?date=...
    ├── EntryEditorPane (Center, 1fr)
    │   ├── EditorDateHeader     # Active date title + ISO date + "+ Add Section" button
    │   ├── ProactivePromptBanner# Dismissible/refreshable GET /api/v1/notes/prompt-me
    │   ├── EntrySectionCard[]   # Category selector/input + timestamp + serif textarea + remove action
    │   ├── EntityPreviewBar     # Client-side preview chips + post-save confirmation metadata
    │   └── RollupDetailDrawer   # Inline/collapsible card when user selects Daily/Monthly/Yearly rollup
    └── AiMemoryPane (Right, 360px)
        ├── MemorySearchForm     # Natural-language query input + "Go" submit button
        ├── SynthesisResultCard  # Detected QueryRoute badge + answer prose + keyThemes chips
        └── CitationCardList     # Grounded ContextSourceCitation cards (sourceType, date, category, excerpt)
```

| Component | File Path | Responsibility |
|-----------|-----------|----------------|
| `ChronicleHeader` | `frontend/src/components/ChronicleHeader.tsx` | Top bar (`52px`), title, status pill (`Saving...` / `Saved`), `Save Note` primary CTA |
| `MobilePaneTabs` | `frontend/src/components/MobilePaneTabs.tsx` | `< 1024px` pane switcher preserving React state across tabs |
| `ArchiveRail` | `frontend/src/components/ArchiveRail.tsx` | Left `250px` rail housing Recent Entries, Summary Rollups, and On This Day |
| `OnThisDayCard` | `frontend/src/components/OnThisDayCard.tsx` | Displays historical `DailyUserNote[]` for active month/day |
| `EntryEditorPane` | `frontend/src/components/EntryEditorPane.tsx` | Center `1fr` paper workspace, multi-section composer, proactive prompt, rollup viewer |
| `EntrySectionCard` | `frontend/src/components/EntrySectionCard.tsx` | Editable `category` + serif `content` textarea + optional section removal |
| `ProactivePromptBanner` | `frontend/src/components/ProactivePromptBanner.tsx` | Displays AI reflection prompt from `/prompt-me` with "Use as Section" & "New Prompt" |
| `RollupSummaryPanel` | `frontend/src/components/RollupSummaryPanel.tsx` | Displays `DailyNoteSummary` (`highs`, `targetCompletions`, `insights`, `fullSummaryText`) or `AggregatedNoteSummary` (`WEEKLY`/`MONTHLY`/`YEARLY`) + Backfill year form |
| `AiMemoryPane` | `frontend/src/components/AiMemoryPane.tsx` | Right `360px` RAG query input, `QueryRoute` badge, `keyThemes`, and `ContextSourceCitation` cards |
| `apiClient` | `frontend/src/api/notesApi.ts` | Typed `fetch` wrapper for `/api/v1/notes/**` matching backend DTOs |

---

## 3. API Integration Contract

### 3.1 Proxy & CORS Configuration (UI-01, UI-05)

- **Vite Dev Proxy (`frontend/vite.config.ts`):**
  - Dev server runs on `http://localhost:5173`.
  - Proxy `/api` -> `http://localhost:8080` (`changeOrigin: true`).
- **Spring Boot CORS (UI-05):**
  - Add `WebMvcConfigurer` (or `@CrossOrigin`) in Spring Boot allowing origin `http://localhost:5173`, methods `GET, POST, PUT, DELETE, OPTIONS`, headers `*` on `/api/v1/notes/**`.

### 3.2 Live Backend Endpoints (`PersonalNoteController.java`)

| Feature | Method & Path | Query / Body Payload | Response Shape (2xx) | Loading / Empty / Error States |
|---------|---------------|----------------------|----------------------|--------------------------------|
| **Save Multi-Section Entry** (UI-03) | `POST /api/v1/notes` | JSON `UserNoteBatchRequest`: `{ entryDate: "YYYY-MM-DD", clientTimestamp: "ISO-8601", timezone: "Area/City", sections: [{ category: string, content: string }] }` | `201 Created` `DailyUserNote[]`: `[{ id, noteDate, clientTimestamp, timezone, category, content, createdAt }]` | **Loading:** Disable `Save Note`, label `Saving…`. **Empty:** Prevent submit if all sections have blank `content`; show inline validation hint. **Error:** Non-2xx -> inline error banner with retry button; preserve editor text. |
| **Proactive Prompt** (UI-03) | `GET /api/v1/notes/prompt-me` | None | `200 OK` `text/plain` `string` | **Loading:** Subtle skeleton line in prompt banner. **Empty:** Fallback `"What stood out to you most today?"`. **Error:** Quietly show `"Couldn't load reflection prompt — write freely or retry."` |
| **On This Day** (UI-03) | `GET /api/v1/notes/on-this-day` | `?date=YYYY-MM-DD` (optional; defaults to today on server) | `200 OK` `DailyUserNote[]` | **Loading:** 2-line card skeleton in rail. **Empty (`[]`):** `"No memories recorded for this date in prior years."` **Error:** Inline muted retry link in rail card. |
| **4-Route RAG Search** (UI-04) | `GET /api/v1/notes/search` | `?query=<encoded string>` (**Important:** param name is `query`, NOT `q`) | `200 OK` `DiaryQueryResponse`: `{ answer: string, appliedRoute: "EXACT_TIMEFRAME" \| "SEMANTIC_POINT_FACT" \| "BEHAVIORAL_PATTERN" \| "LONGITUDINAL_REFLECTION", keyThemes: string[], sources: ContextSourceCitation[] }` where `ContextSourceCitation` = `{ noteId: number \| null, date: "YYYY-MM-DD" \| null, sourceCategory: string, sourceType: "RAW_NOTE_CHUNK" \| "DAILY_NOTE" \| "MONTHLY_SUMMARY" \| "YEARLY_SUMMARY", excerpt: string }` | **Loading:** Disable `Ask Memory`, show `"Synthesizing memory…"` card. **Empty (`sources: []`):** Render `answer` + `"No direct source excerpts matched."` **Error:** Red-tinted AI card `"Search failed. Verify backend & Gemini API connection, then retry."` |
| **Daily Rollup** (UI-05) | `POST /api/v1/notes/summaries/daily` | `?date=YYYY-MM-DD` (optional) | `200 OK` `DailyNoteSummary` (`{ id, summaryDate, highs, targetCompletions, insights, fullSummaryText, generatedAt }`) or `null` | **Loading:** Spinner in rollup panel. **Empty (`null`):** `"No notes found for {date} to summarize."` **Error:** Inline banner `"Could not generate daily summary. Check that the backend is running on :8080 and click Generate Daily to retry."` |
| **Monthly Rollup** (UI-05) | `POST /api/v1/notes/summaries/monthly` | `?year=YYYY&month=M` (`month`: `1..12`) | `200 OK` `AggregatedNoteSummary` (`{ id, type: "MONTHLY", startDate, endDate, summaryText, generatedAt }`) or `null` | **Loading:** Spinner in rollup panel. **Empty (`null`):** `"No daily summaries available for {month}/{year}."` **Error:** Inline banner `"Could not generate monthly summary. Verify the backend & Gemini API connection and click Generate Monthly to retry."` |
| **Yearly Rollup** (UI-05) | `POST /api/v1/notes/summaries/yearly` | `?year=YYYY` | `200 OK` `AggregatedNoteSummary` (`{ id, type: "YEARLY", startDate, endDate, summaryText, generatedAt }`) or `null` | **Loading:** Spinner in rollup panel. **Empty (`null`):** `"No monthly summaries available for {year}."` **Error:** Inline banner `"Could not generate yearly summary. Verify the backend & Gemini API connection and click Generate Yearly to retry."` |
| **Backfill Year** (UI-05) | `POST /api/v1/notes/summaries/backfill` | `?year=YYYY` (default `2025`) | `200 OK` `{ year: number, dailySummariesCreated: number, monthlySummariesCreated: number, yearlySummaryCreated: boolean }` | **Loading:** Disable Backfill button, show `"Backfilling {year}…"` (may take several seconds). **Error:** Inline banner `"Backfill failed for {year}. Check server logs or Gemini rate limits, then click Backfill Year to retry."` |
| **Audio Placeholder** (Deferred to Phase 5) | `POST /api/v1/notes/audio` | `multipart/form-data` (`file`) | `201 Created` `string` (stub) | **Phase 1 UI:** Not exposed as an active recording workflow; if shown, badge `"Voice notes (Phase 5)"` disabled. |

---

## 4. Copywriting Contract & Interactive States

### 4.1 Copywriting Contract

- **Primary CTA:** `Save Note` (Header top-right, `--accent` `#8C3B2B` fill, `#FFFFFF` text).
- **Secondary CTAs:** `+ Add Section`, `New Prompt`, `Ask Memory` (AI Search), `Generate Daily`, `Generate Monthly`, `Generate Yearly`, `Backfill Year`.
- **Empty States:**
  - Editor initial state: Pre-populated with 2 default sections (`Morning Intention` and `Reflections`) with placeholder `"Write freely — thoughts, events, or technical notes..."`.
  - AI Memory Pane initial state: `"Ask a question about your past entries — e.g. 'What patterns show up in my November notes?'"`.
  - On This Day empty: `"No memories recorded for this date in prior years."`.
- **Error-State Copy (`[problem + next step]`):**
  - Save failed: `"Could not save your entry to the server. Your text is safe in the editor — check the backend connection and click Save Note to retry."`
  - Search failed: `"Unable to synthesize memories right now. Ensure the Spring Boot server is running on :8080 and try again."`
- **Destructive Actions:**
  - **Remove Section:** If a section's `content` is empty, remove immediately on click. If `content.trim().length > 0`, require inline two-step confirmation (`Remove?` -> `Confirm Remove` / `Keep Section`) so accidental clicks never lose prose.

### 4.2 Keyboard Shortcuts

| Shortcut | Action | Scope |
|----------|--------|-------|
| `Ctrl+S` / `Cmd+S` | Prevent browser save dialog; trigger `Save Note` (`POST /api/v1/notes`) | Global inside workspace |
| `Ctrl+K` / `Cmd+K` | Focus the AI Memory Synthesis search input (`#chronicle-search-input`) | Global inside workspace |
| `Enter` | Submit AI Memory search query | When `#chronicle-search-input` is focused |
| `Ctrl+Shift+N` / `Cmd+Shift+N` | Append a new blank `EntrySectionCard` to the active entry | When editor pane is focused |

---

## 5. Accessibility & Acceptance Criteria (Mapped to UI-01..UI-05)

### 5.1 Accessibility Baseline (WCAG AA)

- Semantic landmarks: `<header>`, `<nav aria-label="Diary archive and rollups">`, `<main aria-label="Diary entry editor">`, `<aside aria-label="AI memory synthesis">`.
- Contrast: `#231F1A` on `#FBF8F1` (`14.6:1`), `#6C6257` on `#FBF8F1` (`5.4:1`), `#FFFFFF` on `#8C3B2B` (`6.4:1`) — all pass WCAG AA (`>= 4.5:1`).
- Focus visibility: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C3B2B]` on all interactive controls.
- Icon-only buttons: All icon-only controls MUST include explicit accessible labels (`aria-label="Remove section"`, `aria-label="Refresh reflection prompt"`).
- Live regions: `aria-live="polite"` on save status toast and AI synthesis answer container.

### 5.2 Requirement Traceability & Acceptance Criteria

| Req ID | Acceptance Criteria |
|--------|---------------------|
| **UI-01** | `frontend/` builds with `npm run build` and runs on `http://localhost:5173`; Tailwind config defines `#EFEAE0`, `#E7E0D3`, `#FBF8F1`, `#8C3B2B`, `#231F1A`, `#6C6257`, `#D8CFC0`, Georgia serif, system sans, and monospace; `vite.config.ts` proxies `/api` to `http://localhost:8080`. |
| **UI-02** | Desktop (`>= 1024px`) renders the 3-pane grid (`250px \| 1fr \| 360px`) matching Variant C; `< 1024px` switches cleanly via `MobilePaneTabs` without losing unsaved editor text. |
| **UI-03** | Submitting `Save Note` sends `UserNoteBatchRequest` (`entryDate`, `clientTimestamp`, `timezone`, `sections`) to `POST /api/v1/notes` and renders saved confirmation; `ProactivePromptBanner` loads `GET /api/v1/notes/prompt-me`; `OnThisDayCard` loads `GET /api/v1/notes/on-this-day?date=...`. |
| **UI-04** | Submitting a query in `AiMemoryPane` calls `GET /api/v1/notes/search?query=...`, displays the `appliedRoute` badge (`EXACT_TIMEFRAME`, `SEMANTIC_POINT_FACT`, `BEHAVIORAL_PATTERN`, `LONGITUDINAL_REFLECTION`), `answer`, `keyThemes`, and `ContextSourceCitation` cards (`sourceType`, `date`, `sourceCategory`, `excerpt`). |
| **UI-05** | Users can trigger and view Daily (`POST /api/v1/notes/summaries/daily`), Monthly (`.../monthly`), Yearly (`.../yearly`), and Backfill (`.../backfill`) rollups from the rail; Spring Boot CORS allows `http://localhost:5173`. |
