# React To-Do Application — Complete Developer Handbook

> **Audience:** Beginner React developers learning professional frontend architecture.  
> **Scope:** Phases 1–5 completed (Phase 6 not yet built).  
> **Last audited:** Against the codebase in `src/` as of project completion through Phase 5.

---

## Table of Contents

1. [Project Overview](#section-1--project-overview)
2. [Folder Structure Breakdown](#section-2--folder-structure-breakdown)
3. [Component Analysis](#section-3--component-analysis)
4. [State Management Analysis](#section-4--state-management-analysis)
5. [Function-by-Function Breakdown](#section-5--function-by-function-breakdown)
6. [React Concepts Used](#section-6--react-concepts-used)
7. [API Architecture Analysis](#section-7--api-architecture-analysis)
8. [useEffect Deep Dive](#section-8--useeffect-deep-dive)
9. [Application Data Flow](#section-9--application-data-flow)
10. [Architectural Evolution](#section-10--architectural-evolution)
11. [Debugging Guide](#section-11--debugging-guide)
12. [Interview Preparation](#section-12--interview-preparation)
13. [Professional Review](#section-13--professional-review)
14. [Next Phase Preparation](#section-14--next-phase-preparation)

---

# SECTION 1 — Project Overview

## 1.1 Project Purpose

This is a **production-style learning To-Do application** built with **React 19** and **Vite 8**. It demonstrates how real frontend applications are structured, how they talk to backends over HTTP, and how architecture evolves as features accumulate.

The project intentionally avoids:

- TypeScript
- Redux or other global state libraries
- localStorage persistence (by design — server is the source of truth)
- Heavy UI libraries

It intentionally includes:

- REST API integration via JSON Server
- Custom hooks and Context API
- Optimistic UI updates
- Feature-based folder structure
- Client-side filtering, search, and theming

## 1.2 Main Features (Current)

| Feature | Description |
|---------|-------------|
| **CRUD tasks** | Create, read, update, delete tasks |
| **Toggle complete** | Mark tasks done/undone with optimistic UI |
| **Inline edit** | Edit text, category, priority, due date per task |
| **REST API** | All persistence via JSON Server (`db.json`) |
| **Loading & error states** | Initial load spinner, error banner with Retry |
| **Search** | Filter tasks by text (client-side) |
| **Status filters** | All / Active / Done |
| **Category filter** | Personal, Work, Shopping |
| **Metadata** | Category, priority (low/medium/high), due date |
| **Overdue styling** | Visual highlight when due date passed |
| **Dark mode** | Toggle light/dark via CSS variables |
| **Drag & drop reorder** | HTML5 DnD when filters are off; persists `order` via PATCH |
| **Delete confirmation** | Reusable modal before destructive delete |
| **Animations** | CSS transitions for list items, toggle pulse, modal |
| **Optimistic updates** | UI updates before server confirms; rollback on failure |

## 1.3 User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  User opens app (http://localhost:5173)                         │
└────────────────────────────┬────────────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  React mounts → Providers wrap app → useTasks loads GET /tasks  │
└────────────────────────────┬────────────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  User sees: header, theme toggle, form, toolbar (if tasks exist)│
│             task list (or empty/loading states)                 │
└────────────────────────────┬────────────────────────────────────┘
                             ▼
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
   Add task            Toggle / Edit           Delete
   (form submit)       (checkbox / edit UI)    (modal confirm)
        │                    │                    │
        ▼                    ▼                    ▼
   Optimistic UI        Optimistic UI         Optimistic remove
        │                    │                    │
        ▼                    ▼                    ▼
   POST /tasks           PATCH /tasks/:id       DELETE /tasks/:id
        │                    │                    │
        ▼                    ▼                    ▼
   Replace temp id       Sync or rollback       Sync or rollback
```

**Typical session:**

1. App loads → fetches tasks from API → displays sorted by `order`.
2. User types task + optional category/priority/due date → clicks Add → task appears immediately (optimistic) → server assigns real `id`.
3. User searches/filters → list narrows (no API call; derived client-side).
4. User clears filters → can drag tasks to reorder → multiple PATCH requests update `order`.
5. User toggles dark mode → `data-theme` on `<html>` changes CSS variables.
6. User deletes → modal confirms → task disappears immediately → DELETE on server.

## 1.4 Development Phases Completed

| Phase | Focus | Status |
|-------|--------|--------|
| **Phase 1** | MVP: local state, CRUD UI, component split | ✅ Completed (later replaced by API) |
| **Phase 2** | JSON Server, fetch, loading/error, REST | ✅ Completed |
| **Phase 3** | Filters, search, categories, dates, priority, dark mode | ✅ Completed |
| **Phase 4** | Custom hooks, Context, feature folders, httpClient | ✅ Completed |
| **Phase 5** | Optimistic updates, DnD reorder, modal, animations | ✅ Completed |
| **Phase 6** | Express, DB, JWT, auth, production backend | ⏳ Not started |

## 1.5 Current Application Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Browser (Client)                          │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ main.jsx → App.jsx (Provider composition root)              │  │
│  │   ThemeProvider → ModalProvider → TasksProvider → TaskPage│  │
│  └────────────────────────────────────────────────────────────┘  │
│                              │                                    │
│         ┌────────────────────┼────────────────────┐            │
│         ▼                    ▼                    ▼            │
│   useTheme()           useModal()          useTasksContext()     │
│   (theme state)        (confirm modals)    (tasks CRUD + API)   │
│                              │                    │            │
│                              │         TaskFiltersProvider       │
│                              │         useTaskFiltersContext()   │
│                              │         (search + filters)        │
│         ┌────────────────────┴────────────────────┐            │
│         ▼                                         ▼            │
│   Components (UI)                          Pure utils             │
│   TodoForm, TodoList, TodoItem...        filterTasks, sortTasks │
│         │                                         │            │
│         └────────────────────┬────────────────────┘            │
│                              ▼                                    │
│                    tasksApi.js → httpClient.js                    │
│                              │                                    │
│                    fetch('/api/tasks...')                         │
└──────────────────────────────┼───────────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│              Vite Dev Proxy (/api → localhost:3001)               │
└──────────────────────────────┼───────────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│              JSON Server (npm run dev:api)                        │
│              Reads/writes db.json                                 │
└──────────────────────────────────────────────────────────────────┘
```

**Architectural layers:**

1. **Presentation** — JSX components (`features/*/components`, `shared/components`)
2. **Application state** — Custom hooks (`useTasks`, `useTaskFilters`) exposed via Context
3. **Domain utilities** — Pure functions (`filterTasks`, `sortTasksByOrder`)
4. **Infrastructure** — HTTP client + feature API modules
5. **Backend (fake)** — JSON Server + `db.json`

## 1.6 Remaining Future Phase

**Phase 6 — Fullstack transition** (planned, not implemented):

- Replace JSON Server with **Express.js** (or similar)
- Real database (PostgreSQL, MongoDB, etc.)
- **Authentication** (login/register)
- **JWT** tokens in `Authorization` headers
- Protected routes and user-scoped tasks
- Environment-based API URLs (`VITE_API_URL`)
- Deployment considerations

---

# SECTION 2 — Folder Structure Breakdown

## 2.1 Repository Root

```
1-to-do/
├── db.json                 # JSON Server "database"
├── index.html              # HTML shell, mounts React at #root
├── package.json            # Dependencies and npm scripts
├── vite.config.js          # Vite + React plugin + API proxy
├── eslint.config.js        # Lint rules (React hooks, refresh)
├── DEVELOPER_HANDBOOK.md   # This document
├── public/                 # Static assets served as-is
│   ├── favicon.svg
│   └── icons.svg
└── src/                    # All application source code
```

### `db.json`

**Why it exists:** JSON Server treats this file as a REST database. The `tasks` array is the `tasks` resource collection.

**Interactions:** Written by JSON Server on POST/PATCH/DELETE. Read on GET. Seed data includes `order` for drag-and-drop.

**Why chosen:** Zero backend code for learning REST; file is human-readable.

### `index.html`

**Responsibility:** Single-page app shell. Contains `<div id="root">` and loads `src/main.jsx` as ES module.

**Why:** Standard Vite entry; React never touches `index.html` after mount.

### `package.json`

**Key scripts:**

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `vite` | React dev server (port 5173 default) |
| `dev:api` | `json-server --watch db.json --port 3001` | Fake REST API |
| `build` | `vite build` | Production bundle to `dist/` |
| `preview` | `vite preview` | Serve production build locally |
| `lint` | `eslint .` | Code quality checks |

**Dependencies:** Only `react` and `react-dom` in production. `json-server` is dev-only.

### `vite.config.js`

**Responsibility:**

- Enables `@vitejs/plugin-react` (JSX, Fast Refresh)
- Proxies `/api/*` → `http://localhost:3001/*` (strips `/api` prefix)

**Why proxy:** Avoids CORS issues in development; frontend calls same-origin `/api/tasks`.

### `eslint.config.js`

**Responsibility:** Enforces recommended JS rules + React Hooks rules + React Refresh rules for Vite.

**Why:** Catches missing hook dependencies and invalid hook usage early.

---

## 2.2 `src/` Overview

```
src/
├── main.jsx                    # React entry point
├── App.jsx                     # Provider composition (no business logic)
├── App.css                     # App-specific component styles
├── index.css                   # Global CSS variables + theme
├── api/
│   └── httpClient.js           # Shared fetch wrapper
├── shared/
│   ├── components/Modal.jsx
│   └── context/ModalContext.jsx
├── features/
│   ├── tasks/                  # Entire task domain
│   └── theme/                  # Theme domain
└── assets/                     # Static images (Vite defaults)
```

**Why feature folders:** Code that changes together lives together. Adding "comments" later would be `features/comments/` without polluting `tasks/`.

---

## 2.3 File-by-File: `src/`

### `main.jsx`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Bootstrap React into the DOM |
| **Imports** | `StrictMode`, `createRoot`, global CSS, `App` |
| **Why StrictMode** | Development-only double-invocation of effects; helps find unsafe side effects |

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### `App.jsx`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Composition root — wraps providers in correct order |
| **No business logic** | Intentionally thin after Phase 4 |
| **Provider order** | Theme → Modal → Tasks → TaskPage |

**Why this order:** Tasks may open modals; theme is global and unrelated to task data. Modal must wrap anything that calls `useModal()`.

### `App.css` / `index.css`

| File | Scope |
|------|--------|
| `index.css` | CSS custom properties (`--text`, `--bg`, etc.), light/dark via `[data-theme='dark']`, `body`, `#root` |
| `App.css` | Component classes: forms, lists, buttons, modal, drag states, animations |

**Why split:** Global tokens vs. feature layout/styles.

---

## 2.4 `src/api/httpClient.js`

**Responsibility:** Single gateway for all HTTP traffic.

**Exports:** `request(path, options)`

**Called by:** `features/tasks/api/tasksApi.js` (and future feature APIs).

**Why separate from tasksApi:** When Phase 6 adds JWT, you add `Authorization` header once in `httpClient.js`, not in every endpoint.

---

## 2.5 `src/shared/`

Cross-cutting UI infrastructure used by multiple features.

| File | Responsibility |
|------|----------------|
| `components/Modal.jsx` | Presentational modal (portal, a11y, escape key) |
| `context/ModalContext.jsx` | Global modal state + `openConfirmModal` API |

**Why `shared/` not `features/`:** Modals may later be used by settings, auth, etc.

---

## 2.6 `src/features/tasks/`

| Path | Responsibility |
|------|----------------|
| `api/tasksApi.js` | Task-specific REST endpoints |
| `hooks/useTasks.js` | Task state + async CRUD + optimistic logic |
| `hooks/useTaskFilters.js` | Filter/search state + derived `filteredTasks` |
| `context/TasksContext.jsx` | Provides `useTasks()` value to tree |
| `context/TaskFiltersContext.jsx` | Provides filter hook value (scoped to TaskPage) |
| `constants/taskOptions.js` | Static enums: categories, priorities, filter labels |
| `utils/filterTasks.js` | Pure filter logic |
| `utils/sortTasks.js` | Pure sort/order helpers |
| `components/*` | Task UI |

---

## 2.7 `src/features/theme/`

| Path | Responsibility |
|------|----------------|
| `context/ThemeContext.jsx` | `theme` state + DOM sync effect |
| `components/ThemeToggle.jsx` | Button calling `toggleTheme` |

**Why separate feature:** Theme has zero coupling to task data; could be extracted to npm package in theory.

---

# SECTION 3 — Component Analysis

## 3.1 Component Tree (Full)

```
App
└── ThemeProvider
    └── ModalProvider
        │   └── ModalHost (sibling, renders when modal open)
        └── TasksProvider
            └── TaskPage
                └── TaskFiltersProvider
                    └── TaskPageContent
                        ├── header
                        │   ├── h1
                        │   ├── ThemeToggle
                        │   └── TaskSubtitle
                        ├── error alert (conditional)
                        ├── TodoForm
                        ├── TaskToolbar (conditional)
                        └── TodoList OR loading message
                            └── TodoItem[] (mapped)
                                └── Badge (nested)
```

---

## 3.2 `App`

| Property | Value |
|----------|-------|
| **Purpose** | Wire providers; render `TaskPage` |
| **Props** | None |
| **State** | None |
| **Children** | Provider stack only |
| **React concepts** | Component composition, provider pattern |

---

## 3.3 `TaskPage` (default export)

Two internal components: `TaskPage` and `TaskPageContent`, plus `TaskSubtitle`.

### `TaskPage`

| Property | Value |
|----------|-------|
| **Purpose** | Scope `TaskFiltersProvider` to pages that need filters |
| **Hooks** | `useTasksContext()` → reads `tasks` for filter hook input |
| **Children** | `TaskFiltersProvider` wrapping `TaskPageContent` |

**Why nested provider here:** Filters depend on `tasks` from parent context. Provider must be inside `TasksProvider` but wraps only task page content.

### `TaskPageContent`

| Property | Value |
|----------|-------|
| **Purpose** | Main page layout and conditional sections |
| **Hooks** | `useTasksContext()` — `tasks`, `loading`, `error`, `loadTasks` |
| **Conditional rendering** | Error banner; toolbar when `!loading && tasks.length`; list vs loading |
| **Does NOT use** | Filter context directly (except via `TaskSubtitle`) |

### `TaskSubtitle`

| Property | Value |
|----------|-------|
| **Purpose** | Dynamic header subtitle text |
| **Hooks** | `useTasksContext` + `useTaskFiltersContext` |
| **Returns** | String (rendered inside `<p>`) |
| **Derived display** | Counts change when filters active |

---

## 3.4 `TodoForm`

| Property | Value |
|----------|-------|
| **Purpose** | Create new tasks |
| **Props** | None (uses context) |
| **Context** | `addTask`, `loading`, `isSaving` from `useTasksContext` |
| **Local state** | `form` object: `{ text, category, dueDate, priority }` |
| **Controlled inputs** | All form fields bound to `form` state |
| **Submit** | `handleSubmit` → `addTask(form)` → resets form on success |

**Component relationships:** Child of `TaskPageContent`; writes to global task state via context.

**React concepts:** Controlled components, form submit prevention, object state updates, async handler.

---

## 3.5 `TaskToolbar`

| Property | Value |
|----------|-------|
| **Purpose** | Search + status buttons + category dropdown |
| **Props** | None |
| **Context** | All filter state from `useTaskFiltersContext` |
| **Rendering** | Maps `STATUS_FILTERS` to buttons with `aria-pressed` |

**Why no props:** Phase 4 eliminated prop drilling via context.

---

## 3.6 `TodoList`

| Property | Value |
|----------|-------|
| **Purpose** | Render list, empty states, drag-and-drop orchestration |
| **Context** | `tasks`, `reorderTasks`; `filteredTasks`, `filtersActive` |
| **Local state** | `dragId`, `dropTargetId` (UI-only, not persisted) |
| **Logic** | `displayTasks = canReorder ? tasks : filteredTasks` |
| **Passes to TodoItem** | `task`, drag props, visual state flags |

**Empty states:**

1. `tasks.length === 0` → "No tasks yet"
2. `displayTasks.length === 0` but tasks exist → "No tasks match your filters"

---

## 3.7 `TodoItem`

| Property | Value |
|----------|-------|
| **Purpose** | Single task row: view, edit, toggle, delete, drag |
| **Props received** | See table below |
| **Context** | `toggleTask`, `updateTask`, `deleteTask`, `openConfirmModal` |
| **Local state** | `isEditing`, `justToggled`, `editForm` |

### Props table

| Prop | Type | Purpose |
|------|------|---------|
| `task` | object | Task data from server/optimistic |
| `draggable` | boolean | Enable drag handle + draggable attribute |
| `isDragging` | boolean | CSS class for dragged item |
| `isDropTarget` | boolean | CSS highlight on hover target |
| `onDragStart` | function | Drag start handler |
| `onDragEnd` | function | Cleanup drag state |
| `onDragOver` | function | Allow drop + highlight |
| `onDrop` | function | Commit reorder |

**View vs edit modes:** Conditional rendering on `isEditing`.

**`isTemp`:** `String(task.id).startsWith('temp-')` — disables actions until server confirms create.

---

## 3.8 `Badge`

| Property | Value |
|----------|-------|
| **Purpose** | Small visual label (category, priority) |
| **Props** | `children` (text), `variant` (CSS modifier) |
| **State** | None |
| **Pattern** | Presentational / "dumb" component |

---

## 3.9 `ThemeToggle`

| Property | Value |
|----------|-------|
| **Purpose** | Switch light/dark theme |
| **Context** | `useTheme()` → `theme`, `toggleTheme` |
| **A11y** | Dynamic `aria-label` based on current theme |

---

## 3.10 `Modal`

| Property | Value |
|----------|-------|
| **Purpose** | Accessible dialog overlay |
| **Props** | `isOpen`, `onClose`, `title`, `children`, `footer` |
| **Portal** | Renders to `document.body` via `createPortal` |
| **Effects** | Escape key listener, body scroll lock |
| **Events** | Backdrop click closes; inner click stopped from bubbling |

---

## 3.11 `ModalHost` (internal to ModalContext.jsx)

| Property | Value |
|----------|-------|
| **Purpose** | Render correct modal type from `modal` state object |
| **Not exported** | Implementation detail of `ModalProvider` |
| **Currently supports** | `type: 'confirm'` only |

---

# SECTION 4 — State Management Analysis

## 4.1 State Inventory

### Global (via Context)

#### From `useTasks` → `TasksContext`

| State | Type | Initial | Updated by |
|-------|------|---------|------------|
| `tasks` | `array` | `[]` | `loadTasks`, `addTask`, `toggleTask`, `updateTask`, `deleteTask`, `reorderTasks` |
| `loading` | `boolean` | `true` | `loadTasks` (true at start, false in finally) |
| `error` | `string \| null` | `null` | Any failed operation; cleared on retry/success attempts |
| `isSaving` | `boolean` | `false` | `addTask` only |

#### Derived (not stored — computed each render)

| Value | Formula |
|-------|---------|
| `sortedTasks` (returned as `tasks`) | `sortTasksByOrder(tasks)` |
| `activeCount` | `tasks.filter(t => !t.completed).length` |

#### From `useTaskFilters` → `TaskFiltersContext`

| State | Type | Initial | Updated by |
|-------|------|---------|------------|
| `statusFilter` | `string` | `'all'` | Toolbar buttons |
| `searchQuery` | `string` | `''` | Search input |
| `categoryFilter` | `string` | `'all'` | Category select |

#### Derived from filters

| Value | How |
|-------|-----|
| `filteredTasks` | `filterTasks(tasks, {...})` |
| `filtersActive` | `hasActiveFilters({...})` |

#### From `ThemeContext`

| State | Type | Initial | Updated by |
|-------|------|---------|------------|
| `theme` | `'light' \| 'dark'` | `'light'` | `toggleTheme` |

#### From `ModalContext`

| State | Type | Initial | Updated by |
|-------|------|---------|------------|
| `modal` | `object \| null` | `null` | `openConfirmModal`, `closeModal` |

### Local component state

| Component | State | Why local |
|-----------|-------|-----------|
| `TodoForm` | `form` | Only form cares until submit |
| `TodoItem` | `isEditing`, `editForm`, `justToggled` | Per-row UI transient state |
| `TodoList` | `dragId`, `dropTargetId` | Drag interaction ephemeral |

---

## 4.2 State Flow Diagram — Tasks

```
                    ┌─────────────┐
                    │  useTasks   │
                    │  (hook)     │
                    └──────┬──────┘
                           │ value object
                           ▼
                    ┌─────────────┐
                    │TasksProvider│
                    └──────┬──────┘
           ┌───────────────┼───────────────┐
           ▼               ▼               ▼
      TodoForm         TodoList        TaskPage
      (addTask)    (reorderTasks)   (loadTasks)
           │               │
           │               ▼
           │          TodoItem
           │     (toggle/update/delete)
           ▼
      setTasks(...)  ──►  re-render all consumers
```

---

## 4.3 State Flow Diagram — Filters

```
tasks (from TasksContext)
        │
        ▼
TaskFiltersProvider ──► useTaskFilters(tasks)
        │
        ├── statusFilter, searchQuery, categoryFilter (useState)
        │
        ▼
filteredTasks (derived)
        │
        ├──► TodoList (display)
        ├──► TaskSubtitle (counts)
        └──► TaskToolbar (controls)
```

---

## 4.4 Re-render Implications

**When `setTasks` runs:** Every component calling `useTasksContext()` re-renders — including `TodoForm`, `TodoList`, every `TodoItem`, `TaskPage`, `TaskSubtitle`.

**Why acceptable now:** Small list, no memoization. At scale: `React.memo` on `TodoItem`, split contexts (state vs dispatch), or React Query.

**When filter state changes:** Only `TaskFiltersProvider` subtree re-renders — but `tasks` unchanged, so `useTasks` consumers still re-render if parent re-rendered. Actually filter setState only re-renders filter provider children — `TasksProvider` does NOT re-render on filter change. Good separation.

**Context pitfall:** Single `TasksContext` value object recreated every `useTasks` render → all consumers re-render even if only `isSaving` changed. Could split with `useMemo` on value (not done in this project).

---

## 4.5 Common Beginner Mistakes (Mapped to This Project)

| Mistake | Correct approach in this project |
|---------|----------------------------------|
| Storing `filteredTasks` in useState | Derived in `useTaskFilters` |
| Storing `activeCount` in useState | Derived in `useTasks` |
| Mutating `tasks.push()` | Always `map`/`filter`/spread |
| Fetch in render body | `useEffect` on mount in `useTasks` |
| Same state in parent and child | Single source in context |
| Forgetting rollback on optimistic failure | `previous` snapshot restored in catch |

---

# SECTION 5 — Function-by-Function Breakdown

## 5.1 `httpClient.js`

### `handleResponse(response)`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Normalize fetch responses; throw on HTTP errors |
| **Input** | `Response` object from fetch |
| **Output** | Parsed JSON, `null` for 204, or throws `Error` |
| **Side effects** | None |
| **When** | Called by `request()` after every fetch |

**Line logic:**

1. `!response.ok` → network succeeded but HTTP 4xx/5xx → throw
2. `status === 204` → DELETE success with no body → return `null`
3. Else → `response.json()`

### `request(path, options)`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Central fetch with base path `/api` |
| **Input** | `path` (e.g. `/tasks`), `options` (method, body, headers) |
| **Output** | Promise resolving to parsed data |
| **Side effects** | Network request |
| **Design choice** | Prefix `/api` so Vite proxy handles routing |

---

## 5.2 `tasksApi.js`

### `fetchTasks()`

- **HTTP:** `GET /api/tasks` → proxied to `GET http://localhost:3001/tasks`
- **Returns:** Array of task objects
- **When:** App mount (`loadTasks`)

### `createTask(task)`

- **HTTP:** `POST /api/tasks`
- **Body:** `{ text, completed: false, category, dueDate, priority, order }`
- **Returns:** Created task with server-assigned `id`
- **Why POST:** Creating a new resource

### `patchTask(id, updates)`

- **HTTP:** `PATCH /api/tasks/:id`
- **Body:** Partial fields only (e.g. `{ completed: true }` or `{ order: 2 }`)
- **Why PATCH not PUT:** Only send changed fields; JSON Server convention

### `removeTask(id)`

- **HTTP:** `DELETE /api/tasks/:id`
- **Returns:** `null` (204)

---

## 5.3 `sortTasks.js`

### `sortTasksByOrder(tasks)`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Immutable sort by `order` field, fallback to `id` |
| **Input** | Array of tasks |
| **Output** | New sorted array (does not mutate input) |
| **Pure** | Yes |

### `getNextOrder(tasks)`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Calculate next `order` integer for new task |
| **Returns** | `1` if empty, else `max(order) + 1` |

---

## 5.4 `filterTasks.js`

### `filterTasks(tasks, { statusFilter, searchQuery, categoryFilter })`

**Algorithm:**

1. Sort tasks by order
2. For each task, exclude if:
   - status filter is `active` and task completed
   - status filter is `completed` and task not completed
   - category filter not `all` and mismatch
   - search query not empty and text doesn't include query (case-insensitive)

### `hasActiveFilters(...)`

Returns `true` if any filter deviates from default — used for subtitle and reorder eligibility messaging.

---

## 5.5 `useTasks.js` — All Functions

### `loadTasks()`

| Aspect | Detail |
|--------|--------|
| **Problem solved** | Populate UI from server |
| **Flow** | `loading=true` → `fetchTasks()` → `setTasks(sorted)` → `loading=false` |
| **On error** | Sets `error` message, leaves tasks as-is |
| **Alternative** | React Query `useQuery` with cache |

### `addTask(taskData)`

| Aspect | Detail |
|--------|--------|
| **Optimistic** | Inserts task with `temp-${Date.now()}` id immediately |
| **On success** | Replaces temp task with server response |
| **On failure** | Removes temp task, sets error, rethrows (for form) |
| **Validation** | Trims text; returns early if empty |

**Why temp id:** React `key` needs stability; server id unknown until POST returns.

### `toggleTask(id)`

| Aspect | Detail |
|--------|--------|
| **Optimistic** | Flips `completed` immediately |
| **Rollback** | Restores `previous` array on catch |
| **Sync** | Overwrites with server response on success |

### `updateTask(id, updates)`

| Aspect | Detail |
|--------|--------|
| **Optimistic** | Merges updates into task in state |
| **Throws on failure** | So `TodoItem` can keep edit mode open |
| **Validation** | Requires non-empty trimmed `text` |

### `deleteTask(id)`

| Aspect | Detail |
|--------|--------|
| **Optimistic** | Filters out task immediately |
| **Rollback** | Restores full list on failure |

### `reorderTasks(fromId, toId)`

| Aspect | Detail |
|--------|--------|
| **Optimistic** | Reorders array and reassigns `order` 1..n |
| **API** | `Promise.all` PATCH only tasks whose `order` changed |
| **Guard** | Returns early if indices invalid or same |
| **Why not reorder when filtered** | Filtered view order ≠ global order |

---

## 5.6 `useTaskFilters.js`

Wraps three `useState` calls and returns filter state + setters + derived `filteredTasks` and `filtersActive`. Re-runs derivation whenever `tasks` or any filter changes.

---

## 5.7 Component Functions (Selected)

### `TodoForm.updateField(field, value)`

Immutable object update: `{ ...prev, [field]: value }`.

### `TodoItem.formatDueDate(dateStr)`

Appends `T00:00:00` to date-only strings so `Date` parses in local timezone correctly.

### `TodoItem.handleToggle`

Sets `justToggled` for 350ms animation, awaits `toggleTask`.

### `TodoList.handleDragStart/Over/Drop`

HTML5 DnD API; `preventDefault` on over/drop required to allow dropping.

### `ModalContext.openConfirmModal`

Stores config object; `onConfirm` wrapper awaits callback then closes modal.

---

# SECTION 6 — React Concepts Used

| Concept | Where | Why |
|---------|-------|-----|
| **useState** | All hooks and several components | Local and global UI state |
| **useEffect** | `useTasks` (load), `ThemeContext` (DOM), `Modal` (keyboard/scroll) | Side effects after render |
| **useContext** | `useTasksContext`, `useTaskFiltersContext`, `useTheme`, `useModal` | Avoid prop drilling |
| **createContext + Provider** | Tasks, Filters, Theme, Modal | Share state across tree |
| **useCallback** | `closeModal`, `openConfirmModal` | Stable function references for context |
| **Custom hooks** | `useTasks`, `useTaskFilters` | Reusable stateful logic |
| **Props** | `TodoItem` drag props, `Badge` children/variant, `Modal` slots | Parent→child configuration |
| **Lifting state** | Phase 1 only; now Context | Evolved as app grew |
| **Controlled inputs** | `TodoForm`, `TaskToolbar`, edit mode | React owns input values |
| **Conditional rendering** | Loading, error, empty, edit vs view | UI states |
| **List rendering** | `.map()` + `key={task.id}` | Dynamic lists |
| **Derived state** | `filteredTasks`, `activeCount`, `sortedTasks` | Compute from source of truth |
| **Component composition** | `App` providers, `Modal` children/footer | Flexible UI assembly |
| **createPortal** | `Modal` | Escape DOM hierarchy for overlays |
| **StrictMode** | `main.jsx` | Dev safety checks |
| **Immutable updates** | All `setTasks` calls | Correct React change detection |
| **Functional setState** | `(prev) => ...` | Safe concurrent updates |
| **Async event handlers** | `handleSubmit`, `saveEdit`, `toggleTask` | API integration |
| **Forms** | `preventDefault` on submit | Stop page reload |

**Not used (intentionally):** `useReducer`, `useMemo`, `useRef`, `React.memo`, `useLayoutEffect`, Suspense, Server Components.

---

# SECTION 7 — API Architecture Analysis

## 7.1 Task Object Shape

```json
{
  "id": 1,
  "text": "Learn React fundamentals",
  "completed": false,
  "category": "Personal",
  "dueDate": "2026-06-10",
  "priority": "high",
  "order": 1
}
```

| Field | Type | Notes |
|-------|------|-------|
| `id` | number (server) or string (temp) | Server assigns on POST |
| `text` | string | Required |
| `completed` | boolean | Default false |
| `category` | string | Personal, Work, Shopping |
| `dueDate` | string | ISO date `YYYY-MM-DD` or empty |
| `priority` | string | low, medium, high |
| `order` | number | Sort order for drag-and-drop |

## 7.2 Endpoints

| Operation | Method | URL (client) | URL (server) | Body |
|-----------|--------|--------------|--------------|------|
| List | GET | `/api/tasks` | `/tasks` | — |
| Create | POST | `/api/tasks` | `/tasks` | Full task minus id |
| Update | PATCH | `/api/tasks/:id` | `/tasks/:id` | Partial fields |
| Delete | DELETE | `/api/tasks/:id` | `/tasks/:id` | — |

## 7.3 HTTP Methods Explained

### GET

- **Purpose:** Read data without changing server state
- **Used for:** Initial task load, Retry button
- **Idempotent:** Yes — same result if repeated

### POST

- **Purpose:** Create new resource
- **Used for:** Adding tasks
- **Server:** Assigns `id`, appends to `db.json`

### PATCH

- **Purpose:** Partial update of existing resource
- **Used for:** Toggle complete, edit fields, reorder (`order` only)
- **Why not PUT:** PUT replaces entire resource; PATCH sends only changed fields

### DELETE

- **Purpose:** Remove resource
- **Used for:** Delete task after modal confirm
- **Response:** 204 No Content

## 7.4 Full Request Lifecycle (Example: Toggle Task)

```
1. User clicks checkbox
2. TodoItem.handleToggle() runs
3. useTasks.toggleTask(id) called
4. previous = tasks (snapshot for rollback)
5. optimistic = { ...task, completed: !task.completed }
6. setTasks(map with optimistic)     ← UI updates IMMEDIATELY
7. fetch PATCH /api/tasks/1 { completed: true }
   7a. Vite proxy forwards to localhost:3001
   7b. JSON Server updates db.json
   7c. Returns updated task JSON
8. setTasks(map with server response) ← Sync with canonical server data
9. If step 7 fails:
   setTasks(previous)                  ← Rollback
   setError("Failed to update task")
10. React re-renders all context consumers
```

## 7.5 Proxy Diagram

```
Browser                    Vite Dev Server              JSON Server
   │                              │                          │
   │ GET /api/tasks               │                          │
   │─────────────────────────────►│ rewrite to /tasks        │
   │                              │─────────────────────────►│
   │                              │                          │ read db.json
   │◄─────────────────────────────│◄─────────────────────────│ JSON array
```

---

# SECTION 8 — useEffect Deep Dive

## 8.1 Effect #1 — Load tasks on mount

**File:** `useTasks.js`

```javascript
useEffect(() => {
  loadTasks()
}, [])
```

| Question | Answer |
|----------|--------|
| **Why exists** | Fetching is a side effect; must not run during render |
| **Dependencies `[]`** | Run once on mount only |
| **Timing** | After first paint; `loading` may flash briefly |
| **StrictMode** | In dev, React 18+ runs effects twice — may cause double fetch |
| **Bug risk** | Missing `[]` → infinite fetch loop |
| **Alternative** | React Query, SWR, or loader in React Router 6.4+ |

## 8.2 Effect #2 — Theme DOM sync

**File:** `ThemeContext.jsx`

```javascript
useEffect(() => {
  document.documentElement.dataset.theme = theme
}, [theme])
```

| Question | Answer |
|----------|--------|
| **Why** | CSS `[data-theme='dark']` selectors need DOM attribute |
| **Dependencies** | `[theme]` — runs when theme toggles |
| **Side effect** | Mutates `document.documentElement` (outside React tree) |
| **Alternative** | CSS class on `body` via same pattern |

## 8.3 Effect #3 — Modal keyboard and scroll lock

**File:** `Modal.jsx`

```javascript
useEffect(() => {
  if (!isOpen) return
  // add listener, lock scroll
  return () => { /* cleanup */ }
}, [isOpen, onClose])
```

| Question | Answer |
|----------|--------|
| **Why** | Global document listeners must be cleaned up |
| **Cleanup** | Removes listener, restores `body overflow` |
| **Bug if no cleanup** | Memory leak; scroll stuck hidden |
| **`onClose` in deps** | If parent recreates `onClose` each render, effect re-runs; mitigated by `useCallback` in provider |

---

# SECTION 9 — Application Data Flow

## 9.1 Example A — Add Task (Optimistic)

```
USER types "Buy milk" + clicks Add
    ↓
TodoForm.handleSubmit
    ↓
addTask(form) in useTasks
    ↓
tempId = "temp-173..."
optimisticTask = { id: tempId, text: "Buy milk", order: 4, ... }
    ↓
setTasks([...prev, optimisticTask])     ← RENDER #1 (instant)
setIsSaving(true)                       ← RENDER #2 (button "Saving...")
    ↓
POST /api/tasks { text, category, priority, dueDate, order }
    ↓
Server returns { id: 4, text: "Buy milk", ... }
    ↓
setTasks(replace tempId with id: 4)     ← RENDER #3
setIsSaving(false)                      ← RENDER #4
    ↓
TodoForm setForm(defaultForm)           ← RENDER #5 (form cleared)
```

## 9.2 Example B — Search Filter (No API)

```
USER types "react" in search box
    ↓
TaskToolbar onChange → setSearchQuery("react")
    ↓
useTaskFilters re-runs filterTasks()
    ↓
filteredTasks = tasks matching "react" in text
    ↓
TodoList renders fewer TodoItem components
    ↓
TaskSubtitle shows "N shown · X active · Y total"
```

**No network.** Pure derivation — fast but doesn't scale to huge datasets.

## 9.3 Example C — Delete with Modal

```
USER clicks Delete on TodoItem
    ↓
handleDeleteClick → openConfirmModal({ onConfirm: () => deleteTask(id) })
    ↓
ModalContext setModal({ type: 'confirm', ... })
    ↓
ModalHost renders Modal (portal to body)
    ↓
USER clicks "Delete" in modal
    ↓
modal.onConfirm → deleteTask(id)
    ↓
setTasks(filter out id)        ← optimistic remove, RENDER
DELETE /api/tasks/:id
    ↓
success: done | failure: setTasks(previous), setError
    ↓
closeModal() → setModal(null)  ← modal unmounts
```

## 9.4 Example D — Drag Reorder

```
USER drags task id 3 over task id 1 (filters inactive)
    ↓
TodoList.handleDrop → reorderTasks(3, 1)
    ↓
Reorder array, assign order 1..n
setTasks(withOrder)            ← optimistic
    ↓
PATCH /tasks/3 { order: 1 }
PATCH /tasks/1 { order: 2 }
PATCH /tasks/2 { order: 3 }
    (only changed orders — Promise.all)
    ↓
success | rollback on any failure
```

---

# SECTION 10 — Architectural Evolution

## Phase 1 — MVP (In-Memory)

**Existed:**

- `App.jsx` with `useState([])` for tasks
- `TodoForm`, `TodoList`, `TodoItem` in `src/components/`
- UUID via `crypto.randomUUID()`
- All CRUD synchronous in memory

**Limitations:**

- Data lost on refresh
- No loading/error states
- All logic in `App` (prop drilling beginning)
- No backend concepts

## Phase 2 — API Integration

**Changed:**

- JSON Server + `db.json`
- `tasksApi.js` with fetch
- `useEffect` load on mount
- `loading`, `error`, `isSaving` states
- Vite proxy `/api`

**Why:** Teach REST, async flow, client/server separation.

**Limitations:**

- `App.jsx` growing
- Wait-for-server UX (slow feel)
- Still prop drilling

## Phase 3 — Product Features

**Changed:**

- Extended task model (category, dueDate, priority)
- `TaskToolbar`, filters, search
- `filterTasks` utility
- Dark mode via CSS variables
- `Badge` component

**Why:** Real apps need filtering and richer data models.

**Limitations:**

- More state in `App`
- Client-side only filtering
- Theme in `App` state

## Phase 4 — Scaling Architecture

**Changed:**

- Feature folders (`features/tasks`, `features/theme`)
- `useTasks`, `useTaskFilters` hooks
- `TasksContext`, `TaskFiltersContext`, `ThemeContext`
- `httpClient.js` abstraction
- Thin `App.jsx` (providers only)
- `TaskPage` as feature entry

**Why:** Reduce prop drilling; separate concerns; prepare for team scale.

**Limitations:**

- Context re-render breadth
- Manual optimistic patterns not yet added

## Phase 5 — Advanced UX

**Changed:**

- Optimistic updates with rollback
- `order` field + drag-and-drop
- `Modal` + delete confirmation
- CSS animations
- `shared/` for cross-feature UI

**Why:** Professional feel; teach optimistic UI and reusable patterns.

**Current limitations:**

- No auth
- No server-side filtering
- No automated tests
- JSON Server not production-safe

---

# SECTION 11 — Debugging Guide

## 11.1 App Shows Error Banner on Load

| Cause | Fix |
|-------|-----|
| JSON Server not running | `npm run dev:api` |
| Wrong port | Must be 3001 per vite.config |
| Proxy misconfigured | Requests should go to `/api/tasks` not `localhost:3001` directly from browser |
| `db.json` invalid JSON | Validate JSON syntax |

**DevTools → Network:** Look for red `tasks` request. Status 0 = connection refused.

## 11.2 Tasks Don't Persist

- JSON Server writes to `db.json` — check file after changes
- If using read-only file permissions, writes fail

## 11.3 Optimistic UI Stuck / Wrong

| Symptom | Check |
|---------|-------|
| Temp task never replaced | POST failed — Network tab |
| Toggle reverts | PATCH failed — rollback working correctly |
| Duplicate tasks | Double submit — `isSaving` should disable form |

## 11.4 Drag Reorder Not Working

- Filters must be cleared (`filtersActive === false`)
- Check `canReorder` in `TodoList`
- PATCH failures restore previous order — check Network for multiple PATCHes

## 11.5 Modal Doesn't Open

- `useModal` outside `ModalProvider` → throws error
- Check console for context error

## 11.6 Dark Mode Not Applying

- Inspect `<html data-theme="dark">` in Elements panel
- Verify `index.css` has `[data-theme='dark']` block

## 11.7 React DevTools Tips

1. **Components tab:** Find `TasksProvider` → inspect hook state
2. **Profiler:** Record interaction; see which components re-render
3. **Highlight updates:** Settings → enable to see flash on re-render

## 11.8 Common Beginner Troubleshooting

- **Blank page:** Check console for import errors
- **CORS errors:** Use proxy path `/api`, not full URL to 3001
- **Keys warning:** Duplicate or missing `key` on list items
- **Inputs not typing:** Missing `value` or `onChange` (uncontrolled mistake)

---

# SECTION 12 — Interview Preparation

## 12.1 "Tell me about this project."

> "I built a React task management app with Vite that demonstrates professional frontend patterns. It connects to a REST API via JSON Server, supports full CRUD with optimistic updates, client-side filtering and search, dark mode, drag-and-drop reordering, and a reusable confirmation modal. I structured it with feature folders, custom hooks, and React Context to avoid prop drilling. The architecture evolved intentionally through six learning phases from an in-memory MVP to a scalable client-server design."

## 12.2 "How do you manage state?"

> "Server state lives in a custom `useTasks` hook exposed through Context — tasks, loading, errors, and async actions. UI-only state stays local: form inputs in `TodoForm`, edit mode in `TodoItem`, drag state in `TodoList`. Filter state is in `useTaskFilters` with derived `filteredTasks` — never duplicated in separate state. Theme and modals have their own small contexts."

## 12.3 "How does API integration work?"

> "A shared `httpClient` wraps fetch with error handling. Feature-specific `tasksApi` functions call REST endpoints. On mount, `useEffect` loads tasks. Mutations use optimistic updates: UI changes first, then PATCH/POST/DELETE, with rollback on failure. Vite proxies `/api` to JSON Server in development."

## 12.4 "What was a challenge?"

> "Managing architecture growth — Phase 1 had everything in App, but prop drilling and file size became painful by Phase 3. I refactored to custom hooks and Context without changing user-visible behavior. Another challenge was optimistic updates: saving previous state for rollback and handling temporary IDs on create."

## 12.5 "What would you improve next?"

> "React Query for server cache, server-side pagination/filtering, authentication with JWT, TypeScript for type safety, tests with Vitest and Testing Library, and replacing JSON Server with Express plus a real database."

## 12.6 "Why Context instead of Redux?"

> "The app's global state is moderate — tasks, theme, modal. Context with focused providers is simpler, has no extra dependencies, and teaches the same provider pattern Redux uses underneath. If the app grew with many cross-feature dependencies, I'd re-evaluate."

---

# SECTION 13 — Professional Review

## 13.1 Strengths

- **Clear separation of concerns** — UI / hooks / API / utils
- **Optimistic UX** with rollback — production pattern
- **Derived state** for filters — avoids sync bugs
- **Accessible touches** — `aria-label`, `role="dialog"`, `aria-pressed`
- **Dev proxy** — realistic local development setup
- **Feature folder structure** — scalable organization
- **No unnecessary dependencies** — easy to understand entire stack

## 13.2 Weaknesses

- **No TypeScript** — runtime errors possible on task shape
- **No tests** — regressions caught manually only
- **Single Tasks context** — broad re-renders
- **Client-side filter only** — won't scale
- **Reorder fires N PATCH requests** — needs batch endpoint at scale
- **Theme not persisted** — resets on refresh (intentional per project rules)
- **Temp string IDs** — edge cases if mixed with numeric comparisons
- **No request cancellation** — race if user navigates away mid-fetch

## 13.3 Code Smells (Minor)

| Smell | Location | Note |
|-------|----------|------|
| `useTasks` closure in `toggleTask` | Uses `tasks` from closure | Stale risk if called in rapid succession; functional updates preferred throughout |
| Duplicate edit form reset logic | `TodoItem` startEdit/cancelEdit | Could extract `taskToForm(task)` helper |
| `ModalHost` only supports confirm | Extensible but incomplete |
| Magic strings | `'temp-'`, filter values | Constants file partially addresses |

## 13.4 Scalability Concerns

| Area | Current | At scale |
|------|---------|----------|
| Task list | Render all | Virtualization (react-window) |
| Filtering | Client | Query params `GET /tasks?status=active&q=` |
| State | Context | React Query + optional Zustand |
| Auth | None | JWT + protected routes |
| API | JSON file | PostgreSQL + Express |

## 13.5 Maintainability

**Good:** New developer finds task code in `features/tasks/`.  
**Risk:** Multiple contexts require understanding provider order in `App.jsx`.  
**Documentation:** This handbook mitigates onboarding cost.

---

# SECTION 14 — Next Phase Preparation

## 14.1 Concepts You Already Understand

- React component model and JSX
- Props vs state vs context
- Controlled forms and list rendering
- `useEffect` for data fetching
- REST verbs and JSON request/response
- Loading and error UI patterns
- Custom hooks for logic extraction
- Context API and provider composition
- Optimistic updates and rollback
- Feature-based folder structure
- Dev proxy for local API
- Pure utility functions for business logic
- Portals for modals
- CSS variables for theming

## 14.2 Concepts To Learn Before / During Phase 6

| Concept | Why |
|---------|-----|
| **Environment variables** | `import.meta.env.VITE_API_URL` for prod API |
| **JWT structure** | Header.payload.signature; storage tradeoffs |
| **HTTP Authorization header** | `Bearer <token>` in httpClient |
| **Protected routes** | Redirect unauthenticated users (React Router) |
| **Password hashing** | Server-side only (bcrypt) — never in React |
| **CORS in production** | Real domains, not proxy |
| **SQL or NoSQL basics** | Tasks belong to `user_id` |
| **Express middleware** | `authMiddleware`, `errorHandler` |
| **Status codes** | 401 unauthorized, 403 forbidden |

## 14.3 Architectural Changes Coming in Phase 6

```
CURRENT:
React → httpClient → Vite proxy → JSON Server → db.json

FUTURE:
React → httpClient (+ JWT) → Express API → Database
                              ↓
                         auth routes (/login, /register)
                         protected /tasks routes
```

**What will change in React:**

- `httpClient` adds token from memory or secure storage
- `useTasks` may scope tasks to logged-in user
- New `features/auth/` with login form, `AuthContext`
- `App.jsx` gains route guards
- 401 responses trigger logout redirect

**What stays the same:**

- Component structure for tasks
- Optimistic update pattern (still valid)
- Modal system for confirmations

## 14.4 What to Pay Attention To While Building Phase 6

1. **Never store passwords in React state longer than needed** — send to server, don't log.
2. **Don't put JWT secrets in frontend** — only public keys or tokens returned from API.
3. **Separate public vs protected API modules** — `authApi.js` vs `tasksApi.js`.
4. **Handle 401 globally** in `httpClient` — one place to clear session.
5. **User-specific tasks** — `GET /tasks` returns only current user's data.
6. **Remove Vite proxy in production** — use real API URL.

## 14.5 Suggested Phase 6 Build Order

1. Express server with same REST shape as JSON Server (minimize React changes)
2. Connect React to Express URL via env variable
3. Add SQLite/Postgres + migrations for tasks table
4. Add users table + register/login routes
5. Add JWT middleware on task routes
6. Add `AuthContext` + login UI + protected `App` routes
7. Document deployment (frontend static + API server)

---

# Appendix A — Complete File Reference

| File | Lines of responsibility |
|------|-------------------------|
| `src/main.jsx` | React bootstrap |
| `src/App.jsx` | Provider stack |
| `src/App.css` | Component styles |
| `src/index.css` | Global theme tokens |
| `src/api/httpClient.js` | fetch wrapper |
| `src/features/tasks/api/tasksApi.js` | Task REST |
| `src/features/tasks/hooks/useTasks.js` | Task state machine |
| `src/features/tasks/hooks/useTaskFilters.js` | Filter state |
| `src/features/tasks/context/TasksContext.jsx` | Task provider |
| `src/features/tasks/context/TaskFiltersContext.jsx` | Filter provider |
| `src/features/tasks/constants/taskOptions.js` | Enums |
| `src/features/tasks/utils/filterTasks.js` | Filter pure fn |
| `src/features/tasks/utils/sortTasks.js` | Sort pure fn |
| `src/features/tasks/components/TaskPage.jsx` | Page layout |
| `src/features/tasks/components/TodoForm.jsx` | Create form |
| `src/features/tasks/components/TodoList.jsx` | List + DnD |
| `src/features/tasks/components/TodoItem.jsx` | Row UI |
| `src/features/tasks/components/TaskToolbar.jsx` | Filters UI |
| `src/features/tasks/components/Badge.jsx` | Label chip |
| `src/features/theme/context/ThemeContext.jsx` | Theme provider |
| `src/features/theme/components/ThemeToggle.jsx` | Theme button |
| `src/shared/components/Modal.jsx` | Dialog UI |
| `src/shared/context/ModalContext.jsx` | Modal state |
| `db.json` | Persistence |
| `vite.config.js` | Build + proxy |

---

# Appendix B — npm Commands Quick Reference

```bash
# Terminal 1 — API (required)
npm run dev:api

# Terminal 2 — React UI
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Lint
npm run lint
```

---

# Appendix C — Task Type Definition (Informal)

For interview or Phase 6 TypeScript migration:

```typescript
// Informal — not in codebase
type Task = {
  id: number | string
  text: string
  completed: boolean
  category: 'Personal' | 'Work' | 'Shopping'
  dueDate: string
  priority: 'low' | 'medium' | 'high'
  order: number
}
```

---

*End of Developer Handbook*
