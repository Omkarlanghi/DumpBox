# DumpBox — AGENTS.md

This repo does not contain runnable code yet. It is a single-spec project.

## Source of truth

- `DUMPBOX_COMPLETE_SYSTEM_BUILD.md` — the sole design document. Read it first.

## Tech stack (deferred, from spec)

- React + Vite + TypeScript + Tailwind CSS
- Dexie.js (IndexedDB)
- Ollama local API (qwen3:4b default, fallback to mock parser)
- No backend, no login, no cloud

## Build order (from spec, do not reorder)

The spec defines a strict 18-step build sequence. Follow it exactly:

1. App shell (Vite + Tailwind + sidebar layout + empty pages)
2. Types and Dexie DB
3. Capture page with mock parser
4. Dashboard
5. List views (Today, Waiting, Later, Notes, Ideas, Done)
6. Search
7. Backup/restore
8. Forgotten item logic
9. Daily review
10. Ollama AI organize integration
11. Duplicate detection
12. Floating quick capture
13. Smart nudge UI
14. Voice capture (Web Speech API)
15. Screenshot support
16. Ask My Brain AI search
17. Relationship view
18. Chrome Extension (Manifest V3)

## Non-goals (do not build)

Team sharing, login, cloud sync, calendar/Slack/Jira integrations, Kanban, sprint features, analytics, recurring reminders, paid AI dependencies.

## Key conventions from spec

- Item types: `task | note | idea | bug | follow_up | reminder | learning`
- Statuses: `today | waiting | later | done`
- Priorities: `low | medium | high`
- Sources: `text | voice | screenshot`
- AI organize must fallback to mock parser on failure
- Backup format: JSON with `version`, `exportedAt`, `items`, `settings`
- Import supports Replace and Merge modes
- Forgotten = not done + untouched for 7 days (configurable)
- No OS notifications (in-app nudges only)
- All data in IndexedDB, no network dependency
