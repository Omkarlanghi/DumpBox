# DumpBox - Complete System Build Execution Plan

Version: 1.0  
Product Type: Local-first Personal AI Operating System  
Primary User: Individual user only  
Goal: Capture messy thoughts, tasks, notes, bugs, ideas, screenshots, voice notes, learning, and follow-ups; organize them automatically with AI; retrieve them later.

---

## 1. Product Summary

DumpBox is not a normal task manager.

DumpBox is a personal AI memory system.

The user should be able to dump anything quickly:

- Task
- Follow-up
- Bug
- Idea
- Note
- Reminder
- Learning note
- Screenshot note
- Voice note
- Team discussion
- Work observation
- Future plan

The system stores everything locally, organizes it with AI, and helps the user review or find it later.

Core promise:

> Dump anything in under 10 seconds. AI cleans it. You can find it months later.

---

## 2. Core Product Philosophy

### 2.1 Everything Is Memory

Do not treat everything as a task.

A task is only one type of memory.

The system should accept all kinds of input and classify it.

### 2.2 Zero Maintenance Rule

The user should not manually maintain folders, projects, boards, workflows, or complex statuses.

If a feature needs constant manual maintenance, do not build it.

Avoid:

- Project boards
- Kanban
- Sprint planning
- Manual folder trees
- Team collaboration
- Complex workflow automation
- Too many statuses
- Complex notifications

### 2.3 Local-First

All user data must stay on the local machine by default.

No login.  
No backend.  
No cloud dependency.  
No subscription.

Backup and restore must be available from day one.

---

## 3. Final Feature Scope

### MVP Features

1. Local web app
2. Text capture
3. AI organize
4. Editable preview before save
5. Dashboard
6. Today / Waiting / Later / Notes / Ideas / Done views
7. Local search
8. Daily review
9. Forgotten item detection
10. Backup and restore
11. Floating quick capture button

### Post-MVP Features

1. Voice capture
2. Screenshot capture
3. Ask My Brain AI search
4. Relationship engine
5. Smart nudge popup system
6. Chrome extension wrapper
7. ZIP backup with attachments

---

## 4. Recommended Tech Stack

### Frontend

- React
- Vite
- TypeScript
- Tailwind CSS

### State Management

Simple React state first.

Optional later:

- Zustand

### Local Database

- IndexedDB
- Dexie.js

### AI

- Ollama local API

Recommended models:

- qwen3:4b
- phi4-mini
- gemma3:4b

### Optional Future

- Web Speech API for voice
- Tesseract.js or vision model for screenshot OCR
- JSZip for export with images

---

## 5. Application Structure

Recommended folder structure:

```txt
dumpbox/
├── public/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── routes.tsx
│   │   └── layout/
│   │       ├── AppLayout.tsx
│   │       ├── Sidebar.tsx
│   │       └── Header.tsx
│   ├── components/
│   │   ├── ItemCard.tsx
│   │   ├── ItemEditor.tsx
│   │   ├── CaptureBox.tsx
│   │   ├── FloatingCaptureButton.tsx
│   │   ├── SearchBox.tsx
│   │   ├── EmptyState.tsx
│   │   └── ConfirmDialog.tsx
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── CapturePage.tsx
│   │   ├── TodayPage.tsx
│   │   ├── WaitingPage.tsx
│   │   ├── LaterPage.tsx
│   │   ├── NotesPage.tsx
│   │   ├── IdeasPage.tsx
│   │   ├── DonePage.tsx
│   │   ├── SearchPage.tsx
│   │   └── SettingsPage.tsx
│   ├── db/
│   │   ├── db.ts
│   │   ├── itemRepository.ts
│   │   └── backupRepository.ts
│   ├── ai/
│   │   ├── ollamaClient.ts
│   │   ├── prompts.ts
│   │   ├── aiOrganize.ts
│   │   ├── aiSummarize.ts
│   │   └── mockParser.ts
│   ├── types/
│   │   ├── item.ts
│   │   └── backup.ts
│   ├── utils/
│   │   ├── date.ts
│   │   ├── search.ts
│   │   ├── duplicate.ts
│   │   └── exportFile.ts
│   ├── styles/
│   │   └── globals.css
│   └── main.tsx
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## 6. Data Model

### 6.1 Item Model

```ts
export type ItemType =
  | "task"
  | "note"
  | "idea"
  | "bug"
  | "follow_up"
  | "reminder"
  | "learning";

export type ItemStatus =
  | "today"
  | "waiting"
  | "later"
  | "done";

export type ItemPriority =
  | "low"
  | "medium"
  | "high";

export type ItemSource =
  | "text"
  | "voice"
  | "screenshot";

export interface DumpBoxItem {
  id: string;
  type: ItemType;
  title: string;
  details: string;
  person?: string;
  category?: string;
  status: ItemStatus;
  priority: ItemPriority;
  source: ItemSource;
  tags: string[];
  relatedPeople: string[];
  relatedTopics: string[];
  createdAt: string;
  updatedAt: string;
  lastReviewedAt?: string;
  reminderAt?: string;
  attachmentIds?: string[];
}
```

### 6.2 Attachment Model

Future screenshot support:

```ts
export interface Attachment {
  id: string;
  itemId: string;
  type: "image";
  name: string;
  mimeType: string;
  blob: Blob;
  createdAt: string;
}
```

### 6.3 Settings Model

```ts
export interface DumpBoxSettings {
  id: "settings";
  ollamaBaseUrl: string;
  ollamaModel: string;
  dailyReviewEnabled: boolean;
  dailyReviewHour: number;
  forgottenAfterDays: number;
  waitingNudgeAfterDays: number;
}
```

---

## 7. IndexedDB Schema

Use Dexie.js.

```ts
import Dexie, { Table } from "dexie";
import { DumpBoxItem, Attachment, DumpBoxSettings } from "../types/item";

export class DumpBoxDatabase extends Dexie {
  items!: Table<DumpBoxItem, string>;
  attachments!: Table<Attachment, string>;
  settings!: Table<DumpBoxSettings, string>;

  constructor() {
    super("DumpBoxDatabase");

    this.version(1).stores({
      items: "id, type, status, priority, person, category, createdAt, updatedAt, lastReviewedAt",
      attachments: "id, itemId, type, createdAt",
      settings: "id"
    });
  }
}

export const db = new DumpBoxDatabase();
```

---

## 8. Main User Flows

### 8.1 Capture Flow

1. User opens Capture page or floating quick capture.
2. User enters messy text.
3. User clicks Organize.
4. System sends raw text to AI.
5. AI returns structured item list.
6. User sees editable preview cards.
7. User edits if needed.
8. User clicks Save.
9. Items are saved to IndexedDB.
10. Dashboard updates.

Example raw input:

```txt
Himesh said device logs 500 will fix later. OpenAPI test only in UAV demo. Idea: voice bug reporter extension.
```

Expected output:

```json
{
  "items": [
    {
      "type": "follow_up",
      "title": "Follow up with Himesh on device logs 500 issue",
      "details": "Himesh said the device logs 500 issue will be fixed later.",
      "person": "Himesh",
      "category": "Bug Follow-up",
      "status": "waiting",
      "priority": "medium",
      "tags": ["device logs", "500 error", "follow-up"]
    },
    {
      "type": "task",
      "title": "Validate OpenAPI only in UAV demo",
      "details": "OpenAPI validation should be done only in UAV demo, not staging.",
      "person": "Self",
      "category": "QA",
      "status": "today",
      "priority": "high",
      "tags": ["OpenAPI", "UAV demo", "QA"]
    },
    {
      "type": "idea",
      "title": "Build voice bug reporter extension",
      "details": "Idea to create a voice-based Chrome extension for reporting bugs.",
      "person": "",
      "category": "Tool Idea",
      "status": "later",
      "priority": "low",
      "tags": ["AI tool", "bug reporter", "voice"]
    }
  ]
}
```

---

## 9. AI Organize Prompt

Use this prompt in `src/ai/prompts.ts`.

```txt
You are DumpBox AI, a personal memory organizer.

Your job:
Convert messy raw user input into structured memory items.

The user may write:
- tasks
- bugs
- follow-ups
- notes
- ideas
- reminders
- learning notes
- random thoughts

Rules:
1. Split the input into multiple items if needed.
2. Do not lose any important detail.
3. Keep titles short and clear.
4. Use simple language.
5. Infer person names if mentioned.
6. Infer category.
7. Infer priority only when obvious.
8. Infer status:
   - today: if action should be done now/today/urgent
   - waiting: if user is waiting on someone else
   - later: if it is future, idea, or not urgent
   - done: only if user clearly says it is completed
9. Return only valid JSON.
10. No markdown.
11. No explanation.

Allowed type values:
task, note, idea, bug, follow_up, reminder, learning

Allowed status values:
today, waiting, later, done

Allowed priority values:
low, medium, high

Return JSON in this exact format:

{
  "items": [
    {
      "type": "task | note | idea | bug | follow_up | reminder | learning",
      "title": "short clear title",
      "details": "clear explanation",
      "person": "person name or empty string",
      "category": "short category",
      "status": "today | waiting | later | done",
      "priority": "low | medium | high",
      "tags": ["tag1", "tag2"]
    }
  ]
}
```

---

## 10. Ollama Integration

### 10.1 Install Ollama

Developer/user runs:

```bash
ollama pull qwen3:4b
```

### 10.2 Ollama Client

Create `src/ai/ollamaClient.ts`.

```ts
export async function callOllama(prompt: string, model = "qwen3:4b") {
  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      prompt,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error("Ollama request failed");
  }

  const data = await response.json();
  return data.response as string;
}
```

### 10.3 AI Organize Function

Create `src/ai/aiOrganize.ts`.

Responsibilities:

1. Build full prompt.
2. Call Ollama.
3. Parse JSON.
4. Validate result.
5. Fallback to mock parser if failed.

Pseudo logic:

```ts
try {
  const raw = await callOllama(fullPrompt);
  const parsed = JSON.parse(cleanJson(raw));
  validateItems(parsed.items);
  return parsed.items;
} catch {
  return mockParser(input);
}
```

---

## 11. Mock Parser

Required because Ollama may not be installed.

Create `src/ai/mockParser.ts`.

Rules:

- If text includes "bug" or "issue" → bug
- If text includes "idea" → idea
- If text includes "follow up" or "waiting" → follow_up
- If text includes "learned" or "video" → learning
- Else → task

This keeps the app usable without AI.

---

## 12. Pages and UI Details

### 12.1 App Layout

Sidebar items:

- Dashboard
- Capture
- Today
- Waiting
- Later
- Notes
- Ideas
- Done
- Search
- Settings

Main area:

- Page title
- Content

Keep UI clean and minimal.

### 12.2 Dashboard Page

Sections:

1. Today's Focus
   - status = today
   - not done

2. Waiting On
   - status = waiting

3. Forgotten Items
   - lastReviewedAt older than configured days
   - default 7 days

4. Recent Ideas
   - type = idea
   - latest 5

5. Recent Notes
   - type = note or learning
   - latest 5

6. Recently Added
   - latest 5 all items

### 12.3 Capture Page

Fields:

- Large textarea
- Organize button
- Clear button

After organize:

- Show preview cards
- Each card editable:
  - title
  - details
  - type
  - status
  - person
  - category
  - priority
  - tags

Buttons:

- Save All
- Cancel

### 12.4 List Pages

Today:

- Filter: status = today

Waiting:

- Filter: status = waiting

Later:

- Filter: status = later

Notes:

- Filter: type = note or learning

Ideas:

- Filter: type = idea

Done:

- Filter: status = done

Each item card:

- Title
- Details
- Type badge
- Priority badge
- Person
- Category
- Tags
- Created date
- Buttons:
  - Edit
  - Mark Done
  - Move to Today
  - Move to Later
  - Delete
  - Mark Reviewed

### 12.5 Search Page

Search input:

```txt
Ask anything about your memory...
```

V1 behavior:

- Keyword search
- Search fields:
  - title
  - details
  - person
  - category
  - tags

Group by:

- Tasks
- Bugs
- Follow-ups
- Notes
- Ideas
- Learning

V2 behavior:

- AI summarizes matches.

### 12.6 Settings Page

Settings:

- Ollama Base URL
- Ollama Model
- Forgotten after days
- Waiting nudge after days
- Daily review enabled
- Export Data
- Import Data
- Clear All Data

---

## 13. Backup and Restore

### 13.1 Export

Export all data as JSON.

File name:

```txt
dumpbox-backup-YYYY-MM-DD.json
```

Structure:

```json
{
  "version": 1,
  "exportedAt": "timestamp",
  "items": [],
  "settings": {}
}
```

### 13.2 Import

User selects JSON file.

Validate:

- Has version
- Has items array
- Each item has required fields

Import modes:

1. Replace existing data
2. Merge with existing data

Merge behavior:

- If same ID exists, keep latest updatedAt.
- If new ID, insert.

### 13.3 Clear Data

Require confirmation:

```txt
Type DELETE to confirm.
```

---

## 14. Forgotten Item Engine

Default rule:

Item is forgotten if:

- status is not done
- createdAt or lastReviewedAt is older than 7 days
- not manually dismissed

Show in:

- Dashboard
- Daily review
- Floating widget count

User actions:

- Mark Reviewed
- Mark Done
- Dismiss for now

---

## 15. Daily Review

Daily review output:

```txt
Today Review

Pending Today:
- ...

Waiting On:
- ...

Forgotten Items:
- ...

Recent Ideas:
- ...

High Priority:
- ...
```

V1:

Rule-based summary.

V2:

AI-generated summary from local items.

---

## 16. Smart Nudge System

Important: do not spam the user.

### Nudge Types

1. Forgotten Item Nudge
2. Waiting Too Long Nudge
3. Explicit Reminder Nudge
4. Daily Review Nudge
5. Weekly Review Nudge

### Display Style

Small slide-in popup inside app.

Not OS notification in MVP.

### Rules

- Maximum one daily review per day
- Maximum one weekly review per week
- No sound
- User can dismiss
- User can open dashboard

### Floating Widget Count

Count should include:

- forgotten items
- waiting too long
- explicit reminders due today
- high priority today items

Example:

```txt
🔵 3
```

---

## 17. Floating Quick Capture

Location:

Bottom-right.

Click opens modal.

Actions:

- Add
- Today
- Search

Capture modal:

- textarea
- Organize
- Save

Success requirement:

User can add memory in under 10 seconds.

---

## 18. Voice Capture

Post-MVP.

Use Web Speech API.

Flow:

1. User clicks mic.
2. Browser asks permission.
3. User speaks.
4. Text appears in capture box.
5. User clicks Organize.
6. AI organizes.

Do not use paid speech API in v1.

---

## 19. Screenshot Capture

Post-MVP.

Flow:

1. User pastes image or uploads image.
2. Store image in IndexedDB as Blob.
3. User adds optional note.
4. Save as memory item.
5. Later add OCR/vision.

V1 screenshot support can be simple:

- Store image
- Add manual title/details

V2:

- OCR text extraction
- AI summary
- Search screenshots

---

## 20. Knowledge Vault

Knowledge Vault is not a separate complex module.

It is a filtered view for:

- type = learning
- type = note

Use categories and tags.

Examples:

- QA
- AI Tools
- Product Management
- Drone Operations
- React
- FlytBase

User can ask:

```txt
What did I learn about QA?
```

---

## 21. Relationship Engine

Post-MVP.

Automatically extract:

- People
- Topics
- Modules
- Bugs
- Tools

Examples:

Himesh → Device Logs  
Adwait → RTPS  
Aryaman → OpenAPI  
Dock 3 → Firmware Testing

Implementation:

Store relatedPeople and relatedTopics in item.

Search can use these fields.

---

## 22. Ask My Brain

V1:

Keyword search.

V2:

AI search + summary.

Flow:

1. User asks natural question.
2. System searches local DB.
3. Top matching items are passed to AI.
4. AI returns answer with related items.

Example:

Question:

```txt
What bugs are waiting on Himesh?
```

Answer:

```txt
You have 2 waiting items related to Himesh:
1. Device logs 500 issue
2. RTPS follow-up
```

---

## 23. Chrome Extension Wrapper

Build only after web app is stable.

### Extension Features

- Floating widget on browser pages
- Quick capture side panel
- Open dashboard in new tab
- Use same data model
- Use IndexedDB

### Manifest V3 Files

```txt
extension/
├── manifest.json
├── background.ts
├── contentScript.ts
├── sidepanel.html
├── sidepanel.tsx
└── dashboard/
```

Keep extension simple.

Do not inject complex UI into every website in v1.

---

## 24. Complete Agent Build Order

Use this exact order.

### Step 1: Create App Shell

Prompt:

```txt
Create React + Vite + TypeScript app named DumpBox.
Add Tailwind CSS.
Build desktop layout with sidebar and main content.
Pages: Dashboard, Capture, Today, Waiting, Later, Notes, Ideas, Done, Search, Settings.
No backend, no login, no AI yet.
```

Acceptance:

- App runs
- Sidebar navigation works
- Empty pages visible

---

### Step 2: Add Types and Database

Prompt:

```txt
Add Dexie.js IndexedDB.
Create DumpBoxItem type.
Create items table.
Add repository functions:
createItem, updateItem, deleteItem, getAllItems, getItemsByStatus, getItemsByType, searchItems.
```

Acceptance:

- Can create test item
- Item survives refresh

---

### Step 3: Build Capture Page With Mock Parser

Prompt:

```txt
Build Capture page with textarea and Organize button.
Create mock parser to classify raw text into item preview.
Show editable preview cards.
Save preview items to IndexedDB.
```

Acceptance:

- User can dump text
- Preview appears
- Save works

---

### Step 4: Build Dashboard

Prompt:

```txt
Build dashboard using IndexedDB data.
Show Today's Focus, Waiting On, Forgotten Items, Recent Ideas, Recent Notes, Recently Added.
Use clean cards and empty states.
```

Acceptance:

- Dashboard shows saved data correctly

---

### Step 5: Build List Views

Prompt:

```txt
Build Today, Waiting, Later, Notes, Ideas, Done pages.
Each page filters items correctly.
Item cards support Mark Done, Edit, Delete, Move Status, Mark Reviewed.
```

Acceptance:

- User can manage all saved items

---

### Step 6: Build Search

Prompt:

```txt
Add Search page and dashboard search box.
Search across title, details, person, category, tags.
Group results by type.
```

Acceptance:

- Search works without AI

---

### Step 7: Build Backup Restore

Prompt:

```txt
Add Settings page features:
Export Data, Import Data, Clear All Data.
Export JSON with version, exportedAt, items, settings.
Import supports Replace and Merge.
Clear requires typing DELETE.
```

Acceptance:

- Export file works
- Import file restores data
- Data can move to another machine

---

### Step 8: Add Forgotten Item Logic

Prompt:

```txt
Create forgotten item utility.
An item is forgotten if not done and older than 7 days based on lastReviewedAt or createdAt.
Show forgotten items on dashboard and daily review.
```

Acceptance:

- Old pending items are surfaced

---

### Step 9: Add Daily Review

Prompt:

```txt
Build Daily Review button.
Generate local summary:
pending today, waiting items, high priority, forgotten items, recent ideas.
No AI needed yet.
```

Acceptance:

- User gets useful daily summary

---

### Step 10: Add Ollama AI Organize

Prompt:

```txt
Integrate Ollama local API.
Create aiOrganize(rawText).
Use qwen3:4b by default.
Prompt AI to return strict JSON.
Fallback to mock parser if Ollama fails.
Show AI output as editable preview.
```

Acceptance:

- Messy text becomes structured items
- App still works without Ollama

---

### Step 11: Add Duplicate Detection

Prompt:

```txt
Before saving new items, check existing items for similar title/details/tags.
If similar item found, show warning:
Similar item already exists.
Allow user to save anyway or cancel.
```

Acceptance:

- Repeated tasks are detected

---

### Step 12: Add Floating Quick Capture

Prompt:

```txt
Add floating bottom-right button.
Click opens quick capture modal.
Modal supports text input, organize, save.
Add quick actions: Today and Search.
```

Acceptance:

- User can capture from anywhere inside app

---

### Step 13: Add Smart Nudge UI

Prompt:

```txt
Add in-app nudge system.
Show slide-in popup for:
forgotten item,
waiting too long,
explicit reminder,
daily review.
Do not spam.
Allow dismiss and open item/dashboard.
```

Acceptance:

- Nudges appear only when useful

---

### Step 14: Add Voice Capture

Prompt:

```txt
Add Web Speech API voice input to capture box.
Mic button starts recording.
Transcript goes into textarea.
Then existing organize flow handles it.
```

Acceptance:

- Voice becomes text

---

### Step 15: Add Screenshot Support

Prompt:

```txt
Add screenshot upload/paste support.
Store image blobs in IndexedDB attachments table.
Allow image to be attached to memory item.
Show thumbnail in item card.
```

Acceptance:

- Screenshots can be saved and viewed

---

### Step 16: Add Ask My Brain AI Search

Prompt:

```txt
Build Ask My Brain.
User asks natural question.
Search local DB for relevant items.
Pass top matching items to Ollama.
Return summarized answer with related items.
```

Acceptance:

- User can ask questions about stored memory

---

### Step 17: Add Relationship View

Prompt:

```txt
Use relatedPeople and relatedTopics fields.
Build simple relationship pages:
People
Topics
Clicking a person/topic shows related items.
```

Acceptance:

- User can see everything related to a person or topic

---

### Step 18: Chrome Extension Wrapper

Prompt:

```txt
Convert stable DumpBox web app into Chrome Extension Manifest V3.
Add side panel quick capture.
Add open dashboard button.
Keep same storage and AI logic.
```

Acceptance:

- Extension can capture notes quickly from browser

---

## 25. Testing Checklist

### Capture

- Empty input validation
- Long messy input
- Multiple tasks in one input
- AI failure fallback
- Edit preview before saving
- Save all items

### Dashboard

- Empty state
- Today items show correctly
- Waiting items show correctly
- Forgotten items show correctly
- Recent items sort correctly

### Search

- Search title
- Search details
- Search person
- Search category
- Search tags
- No results state

### Backup

- Export with items
- Import replace
- Import merge
- Invalid file handling
- Clear data confirmation

### AI

- Ollama unavailable
- Invalid JSON from model
- Slow response
- Multiple item output
- Duplicate item warning

### Nudge

- Forgotten item nudge
- Waiting too long nudge
- Daily review nudge
- Dismiss behavior
- No repeated spam

---

## 26. Final Definition of Done

DumpBox is ready when:

1. User can dump information in under 10 seconds.
2. Items are organized automatically.
3. User can manually correct AI output.
4. Data is stored locally.
5. Data survives refresh.
6. User can export and restore all data.
7. User can search old information.
8. Forgotten items are surfaced.
9. Floating capture works.
10. AI failure does not break the app.
11. No backend or login is required.
12. The app remains simple.

---

## 27. Strict Non-Goals

Do not build:

- Team sharing
- Login
- Cloud sync
- Calendar integration
- Slack integration
- Jira integration
- Project boards
- Kanban
- Sprint features
- Analytics charts
- Productivity scoring
- Complex recurring reminders
- Multi-agent workflows
- Paid AI dependency

---

## 28. Final Build Rule

Every time a new feature is suggested, ask:

```txt
Does this help the user capture, remember, retrieve, or review information with less effort?
```

If no, do not build it.

DumpBox should stay small, personal, useful, and calm.
