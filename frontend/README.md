# Todo Frontend Documentation

This is a React-based frontend built on top of Vite. The application uses a multi-page setup instead of a single-page app (SPA) router, executing a full page reload when navigating between the list and detail pages.

## Multi-Page Architecture

Vite is configured with multiple entry points in `vite.config.js` via Rollup inputs:
* `/index.html` (mounts `src/index.jsx` -> `src/App.jsx`) serving the Todo List.
* `/todo.html` (mounts `src/todo.jsx` -> `src/TodoDetailApp.jsx`) serving the Todo Details view.

Navigation is driven by native HTML anchor elements (`<a href="...">`) rather than a client-side React router (like `react-router-dom`), forcing full-page reloads.

---

## Pages and Features

### 1. Todo List Page (`index.html`)
The main dashboard serves as the list view, fetching all items from the server.
* **Add Todo**: Features a toggleable submission form providing name, description, priority rating, and due date.
* **Inline Toggle**: Instantly complete or activate tasks using the checkbox.
* **Inline Edit**: Quickly update a task inline within the card list, avoiding navigation for simple changes.
* **Delete Tasks**: Remove elements instantly with a confirmations dialog warning.
* **Filter Options**: Switch status filters between "All", "Active", and "Completed".
* **Search Integration**: Type titles to filter the view dynamically.
* **Navigation Links**: Task headers wrap in native link points to `todo.html?id=<id>` causing full redirection.

### 2. Task Details Page (`todo.html`)
Activated when viewing details of a specific item.
* **ID Extraction**: Obtains the `id` from the URL string (`new URLSearchParams(window.location.search).get('id')`).
* **Visual Information**: Renders clean detail parameters, including created timestamp and custom UTC-corrected due dates.
* **Fully Editable**: Clicking "Edit Task" transforms the card into a form to update title, details description, priority, date, or toggling completion.
* **Deletion Control**: Delete tasks directly from the detail view; successfully doing so triggers immediate redirection back to `index.html`.
* **Return Navigation**: Includes a clear "Back to list" link navigating back to `index.html`.
