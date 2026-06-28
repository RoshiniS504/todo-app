# TaskStream – Full‑Stack Multi‑Page Todo Application

TaskStream is a premium full‑stack Todo application featuring a glass‑morphic dark‑mode interface. It uses a native multi‑page React architecture powered by Vite and a Node.js + Express backend with file‑based JSON storage.

---

## Tech Stack
- **Frontend**: React v18, Vite, HTML5, vanilla CSS (glass‑morphic design system)
- **Backend**: Node.js, Express, CORS
- **Database**: Local JSON file (`todos.json`)
- **Package Management**: npm

---

## Folder Structure
```
/todo-app
  /backend
    ├─ package.json      # Backend dependencies & scripts
    ├─ server.js         # Express server & routes
    ├─ todos.json        # Local data store
    └─ README.md        # API documentation
  /frontend
    ├─ package.json      # Frontend dependencies & scripts
    ├─ vite.config.js    # Vite multi‑page configuration
    ├─ index.html        # Todo list page
    ├─ todo.html         # Todo detail page
    └─ src/
        ├─ index.jsx     # Entry for index.html (mounts App.jsx)
        ├─ todo.jsx      # Entry for todo.html (mounts TodoDetailApp.jsx)
        ├─ App.jsx       # List page component
        ├─ TodoDetailApp.jsx # Detail page component
        └─ index.css     # Styling and design tokens
  .gitignore
  README.md
```

---

## Installation & Setup
1. **Prerequisite** – Ensure Node.js (v14 or newer) is installed.
2. **Backend**
   - Open a terminal in the project root and change to the `backend` folder.
   - Install required packages: `npm install`.
   - Start the server: `npm run dev`. It listens on port 5000 and reloads on changes.
3. **Frontend**
   - Open another terminal and change to the `frontend` folder.
   - Install frontend packages: `npm install`.
   - Launch the Vite development server: `npm run dev`. The app will be served at `http://localhost:5173`.
4. Open the displayed URL in your browser to explore the Todo application.

---

## Assumptions & Design Decisions
- **Single‑User** – No authentication; all users share the same JSON store.
- **Storage** – Data persisted in a local JSON file using Node’s async `fs.promises` API.
- **Bootstrapping** – If `todos.json` is missing, the server creates an empty array on start‑up.
- **Multi‑Page Navigation** – Vite builds two separate HTML pages; navigation uses native `<a>` links for full‑page reloads.
- **Self‑Contained UI** – All icons are inline SVGs, avoiding external icon libraries.
- **Validation** – Title is required; priority must be `low`, `medium`, or `high`; dates are stored in UTC.

---

## Features Implemented
### Backend (API)
- JSON file persistence
- Auto‑sorting by creation date (newest first)
- Robust input validation
- Standard REST endpoints: `GET /api/todos`, `GET /api/todos/:id`, `POST /api/todos`, `PUT /api/todos/:id`, `DELETE /api/todos/:id`
- Proper HTTP status codes and error handling
- Unique ID generation

### Frontend – Todo List (`index.html`)
- Glass‑morphic dark‑mode UI
- Real‑time fetching and display of tasks
- Inline completion toggles synced to the server
- Status tabs (All, Active, Completed) and live search
- Priority badges and formatted dates
- Collapsible task creation form
- Inline editing with cancel support
- Delete with confirmation dialogs
- Subtle hover animations and transitions
- Empty‑state illustrations
- Live task count updates
- Connection loss alerts
- Navigation links to detail page

### Frontend – Todo Detail (`todo.html`)
- ID‑based routing via query parameter
- Full task detail view with editable fields
- Delete button with confirmation and auto‑redirect
- Back‑to‑list navigation
- Validation of edits and not‑found handling

---

*This README is intentionally written in a human‑friendly style without code fences or back‑ticks for commands.*

TaskStream is a premium, full-stack Todo application featuring a beautiful glassmorphic dark-mode interface. The project implements a native multi-page React architecture on the frontend powered by Vite, and a Node.js + Express API backend using file-based JSON storage.

---

## Tech Stack

* **Frontend**: React (v18), Vite, HTML5, Vanilla CSS3 (Custom Glassmorphism design system)
* **Backend**: Node.js, Express, CORS
* **Database**: Local JSON storage (`todos.json` via Node `fs` module)
* **Package Management**: npm

---

## Folder Structure

```text
/todo-app
  /backend
    ├── package.json      # Backend dependencies & run scripts
    ├── server.js         # Express app server and REST routing
    ├── todos.json        # Local file database
    └── README.md         # API documentation
  /frontend
    ├── package.json      # Frontend dependencies & scripts
    ├── vite.config.js    # Vite multi-page Rollup config
    ├── index.html        # Main page entry (Todo List)
    ├── todo.html         # Detail page entry (Todo Detail)
    ├── src/
    │   ├── index.jsx     # index.html React entry mounting App.jsx
    │   ├── todo.jsx      # todo.html React entry mounting TodoDetailApp.jsx
    │   ├── App.jsx       # Todo List Page Component
    │   ├── TodoDetailApp.jsx # Todo Detail Page Component
    │   └── index.css     # Premium styling system & custom variables
    └── README.md         # Frontend routing & pages documentation
  ├── .gitignore          # Standard repository ignores
  └── README.md           # Project documentation (this file)
```

---

## Installation & Setup

To get the application up and running on your local machine, follow these simple steps:

- **Prerequisite**: Ensure Node.js (v14 or newer) is installed on your system.
- **Backend**:
  - Open a terminal in the project root and change to the `backend` folder.
  - Install the required packages (`npm install`).
  - Launch the server with `npm run dev`; it will listen on port 5000 and automatically reload on changes.
- **Frontend**:
  - Open another terminal and switch to the `frontend` directory.
  - Install the frontend dependencies (`npm install`).
  - Start the Vite development server (`npm run dev`); the app will be served at `http://localhost:5173`.
- Once both servers are running, open the provided URL in your browser to explore the Todo application.

---

## Assumptions & Design Decisions

* **Single-User Architecture**: The application assumes a single-user local environment with no authentication or multi-tenant separation. All users share the same JSON store.
* **Storage Engine**: Persisted data is written to a local JSON file (`todos.json`). To ensure clean reading and writing, the app uses Node's async `fs.promises` API.
* **Bootstrapping**: If `todos.json` is missing on server start, it automatically bootstraps itself with an empty array `[]` to prevent system crashes.
* **Multi-Page Navigation**: Rather than loading a client-side single-page router, we configure Vite to compile two separate HTML files. Navigation between pages is done using native `<a>` elements to trigger full-page reloads, ensuring compliance with strict multi-page requirements.
* **Standalone UI Assets**: All icons in the React codebase are written as inline vector SVGs to prevent dependency on external icon libraries and ensure rapid load times.
* **Validation Directives**: 
  - Todo `title` is strictly validated. Whitespace-only or blank titles are rejected with a `400 Bad Request` status.
  - Priority levels must fall within the predefined range: `low`, `medium`, or `high`.
  - Date boundaries are preserved in UTC format dynamically to avoid local browser timezone conversion shifts.

---

## Features Implemented

Here is a complete list of every feature built into the TaskStream application:

### Backend (API) Features
1. **JSON Database Persistence**: Automatic reading and writing of task arrays to `todos.json`.
2. **Auto-Sorting**: Incoming requests to fetch all tasks return them automatically sorted by `createdAt` timestamp descending (newest first).
3. **Bootstrapping Logic**: Gracefully handles missing database files by generating an empty database shell.
4. **CORS Enabling**: Configured CORS middleware to allow resource sharing across dev ports.
5. **REST API Endpoints**:
   - `GET /api/todos` (retrieves full list)
   - `GET /api/todos/:id` (retrieves single item)
   - `POST /api/todos` (adds a new item)
   - `PUT /api/todos/:id` (modifies an existing item)
   - `DELETE /api/todos/:id` (removes an item)
6. **Robust Input Validation**:
   - Title presence validation (ensures titles are not empty).
   - Priority validity checking (rejects anything other than low, medium, or high).
   - Status type verification (ensures `completed` is a boolean).
7. **HTTP Status Code Conformity**: Uses appropriate responses (200 for OK, 201 for Created, 400 for Bad Input, 404 for Not Found, 500 for Internal Errors).
8. **Structured Error Handler**: Returns structured JSON error payloads (e.g. `{ error: "message" }`) instead of HTML stack traces.
9. **Dynamic ID Generation**: Creates unique alphanumeric keys combining current timestamps and random hashes.

### Frontend Page 1: Todo List (`index.html`)
10. **Aesthetic Premium Interface**: Sleek radial dark mode backgrounds with blurred glassmorphism control cards.
11. **Fetch & Display**: Automatic fetching of tasks from the server during component mounting.
12. **Inline Completion Checkboxes**: Checkbox toggle that syncs directly to the server database.
13. **Active/Completed Styles**: Tasks marked completed show distinct visual cues (struck-through headings, reduced card opacity, and completed badges).
14. **Dynamic Control Panel**:
    - Status filtering tabs ("All", "Active", "Completed").
    - Interactive text search bar filtering titles in real-time.
15. **Task Metadata Info**: Displays priority status and formatted creation/due dates on individual cards.
16. **Task Form Toggle**: Collapsible task creation panel with fields for title, detailed description, priority selector, and date.
17. **Inline Editing System**: Tapping edit converts a card directly into an inline form, allowing on-the-fly modification and saving without leaving the list page.
18. **Cancel Editing Handler**: Cancel buttons in edit mode instantly discard edits and return to original values.
19. **Delete Triggers**: Immediate deletion triggers from the main page complete with double-confirmation dialog boxes.
20. **Animated Transitions**: Subtle hover transitions on task cards and interactive controls.
21. **Visual Empty States**: Clear and helpful empty illustration messages when lists are empty or filters return zero matches.
22. **Interactive Counts**: Live metrics updating users on filtered matches versus total tasks.
23. **Global Connection Alerts**: Beautiful top-aligned warning banners that activate if the backend server becomes unreachable.
24. **Native Navigation Links**: Clicking on a task title redirects to `todo.html?id=<id>` through a native link.

### Frontend Page 2: Todo Details (`todo.html`)
25. **Dynamic ID Parameter Resolution**: Parses the `id` from the search query window.
26. **Detailed View Panel**: Displays comprehensive fields including the full description, priority levels, status, exact creation time, and clean due dates.
27. **Direct Page Edit Mode**: Swaps standard views with editing forms to adjust all details.
28. **Detail Deletion Buttons**: Tapping delete prompts a verification alert and completes the delete API transaction.
29. **Auto-Redirection**: Automatically redirects the browser back to `index.html` after a task is deleted from its detail page.
30. **Return Paths**: Clear "Back to list" button that reloads the browser to return to `index.html`.
31. **Detail Validation Checks**: Rejects updates with blank titles directly inside the editing form.
32. **Task Not Found Error Screens**: Gracefully displays error panels with a home return path if a user inputs an invalid query ID.
