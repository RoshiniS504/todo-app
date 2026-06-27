# Todo Backend API Documentation

This directory contains the Express-based Node.js backend. It persists todo items in a local JSON file (`todos.json`).

## Server Port
By default, the server runs on port `5000`. You can change this using the `PORT` environment variable.

---

## API Endpoints

### 1. List All Todos
Retrieve a list of all todo items, ordered by creation date descending (newest first).

* **URL**: `/api/todos`
* **Method**: `GET`
* **Headers**: None
* **Request Body**: None
* **Response Status**: `200 OK`
* **Response Body Shape**: Array of Todo objects
* **Example curl**:
  ```bash
  curl -X GET http://localhost:5000/api/todos
  ```
* **Example Response**:
  ```json
  [
    {
      "id": "l9w2hsz8-2j4ka8d",
      "title": "Buy Groceries",
      "description": "Milk, eggs, and bread",
      "completed": false,
      "priority": "medium",
      "dueDate": "2026-06-30",
      "createdAt": "2026-06-27T12:00:00.000Z"
    }
  ]
  ```

---

### 2. Get Single Todo
Retrieve details for a single todo item by ID.

* **URL**: `/api/todos/:id`
* **Method**: `GET`
* **Url Params**: `id` (string)
* **Request Body**: None
* **Response Status**: `200 OK` / `404 Not Found` (if ID does not exist)
* **Response Body Shape**: Todo object or Error object
* **Example curl**:
  ```bash
  curl -X GET http://localhost:5000/api/todos/l9w2hsz8-2j4ka8d
  ```
* **Example Response (200 OK)**:
  ```json
  {
    "id": "l9w2hsz8-2j4ka8d",
    "title": "Buy Groceries",
    "description": "Milk, eggs, and bread",
    "completed": false,
    "priority": "medium",
    "dueDate": "2026-06-30",
    "createdAt": "2026-06-27T12:00:00.000Z"
  }
  ```
* **Example Response (404 Not Found)**:
  ```json
  {
    "error": "Todo not found"
  }
  ```

---

### 3. Create Todo
Create a new todo item.

* **URL**: `/api/todos`
* **Method**: `POST`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
  * `title` (string, required, non-empty)
  * `description` (string, optional)
  * `priority` (string, required, must be `low`, `medium`, or `high`)
  * `dueDate` (string, optional, date format YYYY-MM-DD)
* **Response Status**: `201 Created` / `400 Bad Request` (on validation failure)
* **Example curl**:
  ```bash
  curl -X POST http://localhost:5000/api/todos \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Read a book\", \"description\": \"Finish the biography\", \"priority\": \"high\", \"dueDate\": \"2026-07-05\"}"
  ```
* **Example Response (201 Created)**:
  ```json
  {
    "id": "l9w2j8t1-3d6fk1v",
    "title": "Read a book",
    "description": "Finish the biography",
    "completed": false,
    "priority": "high",
    "dueDate": "2026-07-05",
    "createdAt": "2026-06-27T12:49:13.123Z"
  }
  ```
* **Example Response (400 Bad Request)**:
  ```json
  {
    "error": "Title is required and must be a non-empty string"
  }
  ```

---

### 4. Update Todo
Update an existing todo item's details. Partial updates are supported (only passed fields are modified).

* **URL**: `/api/todos/:id`
* **Method**: `PUT`
* **Url Params**: `id` (string)
* **Headers**: `Content-Type: application/json`
* **Request Body**:
  * `title` (string, optional, non-empty)
  * `description` (string, optional)
  * `completed` (boolean, optional)
  * `priority` (string, must be `low`, `medium`, or `high`, optional)
  * `dueDate` (string, optional)
* **Response Status**: `200 OK` / `400 Bad Request` / `404 Not Found`
* **Example curl**:
  ```bash
  curl -X PUT http://localhost:5000/api/todos/l9w2j8t1-3d6fk1v \
    -H "Content-Type: application/json" \
    -d "{\"completed\": true, \"priority\": \"low\"}"
  ```
* **Example Response (200 OK)**:
  ```json
  {
    "id": "l9w2j8t1-3d6fk1v",
    "title": "Read a book",
    "description": "Finish the biography",
    "completed": true,
    "priority": "low",
    "dueDate": "2026-07-05",
    "createdAt": "2026-06-27T12:49:13.123Z"
  }
  ```

---

### 5. Delete Todo
Remove a todo item from storage.

* **URL**: `/api/todos/:id`
* **Method**: `DELETE`
* **Url Params**: `id` (string)
* **Request Body**: None
* **Response Status**: `200 OK` / `404 Not Found`
* **Example curl**:
  ```bash
  curl -X DELETE http://localhost:5000/api/todos/l9w2j8t1-3d6fk1v
  ```
* **Example Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Todo deleted successfully",
    "deletedTodo": {
      "id": "l9w2j8t1-3d6fk1v",
      "title": "Read a book",
      "description": "Finish the biography",
      "completed": true,
      "priority": "low",
      "dueDate": "2026-07-05",
      "createdAt": "2026-06-27T12:49:13.123Z"
    }
  }
  ```
