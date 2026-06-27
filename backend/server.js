const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'todos.json');

// Middleware
app.use(cors());
app.use(express.json());

// Helper: read todos from JSON file
async function readTodos() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeTodos([]);
      return [];
    }
    throw error;
  }
}

// Helper: write todos to JSON file
async function writeTodos(todos) {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8');
}

// Helper: generate unique ID
function generateId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

// Helper: validate priority
function isValidPriority(p) {
  return ['low', 'medium', 'high'].includes(p.toLowerCase());
}

// Helper: normalize tags (string -> array)
function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map(t => t.trim()).filter(Boolean);
  if (typeof tags === 'string') return tags.split(',').map(t => t.trim()).filter(Boolean);
  return [];
}

// Helper: normalize subtasks
function normalizeSubtasks(subtasks) {
  if (!subtasks || !Array.isArray(subtasks)) return [];
  return subtasks.map(s => ({
    id: s.id || generateId(),
    text: (s.text || '').toString().trim(),
    done: typeof s.done === 'boolean' ? s.done : false,
  })).filter(s => s.text);
}

// GET /api/todos — list all
app.get('/api/todos', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const sorted = [...todos].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sorted);
  } catch (err) {
    next(err);
  }
});

// GET /api/todos/:id — get single
app.get('/api/todos/:id', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const todo = todos.find(t => t.id === req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    next(err);
  }
});

// POST /api/todos — create
app.post('/api/todos', async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, tags, subtasks } = req.body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
    }
    if (!priority || !isValidPriority(priority)) {
      return res.status(400).json({ error: 'Priority is required and must be one of: low, medium, high' });
    }

    const now = new Date().toISOString();
    const todos = await readTodos();
    const newTodo = {
      id: generateId(),
      title: title.trim(),
      description: description ? description.toString().trim() : '',
      completed: false,
      priority: priority.toLowerCase(),
      dueDate: dueDate || null,
      tags: normalizeTags(tags),
      subtasks: normalizeSubtasks(subtasks),
      createdAt: now,
      updatedAt: now,
    };

    todos.push(newTodo);
    await writeTodos(todos);
    res.status(201).json(newTodo);
  } catch (err) {
    next(err);
  }
});

// PUT /api/todos/:id — full update
app.put('/api/todos/:id', async (req, res, next) => {
  try {
    const { title, description, completed, priority, dueDate, tags, subtasks } = req.body;
    const todos = await readTodos();
    const idx = todos.findIndex(t => t.id === req.params.id);

    if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

    if (title !== undefined && (!title || typeof title !== 'string' || title.trim() === '')) {
      return res.status(400).json({ error: 'Title must be a non-empty string' });
    }
    if (priority !== undefined && !isValidPriority(priority)) {
      return res.status(400).json({ error: 'Priority must be one of: low, medium, high' });
    }
    if (completed !== undefined && typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'Completed status must be a boolean value' });
    }

    const existing = todos[idx];
    const updatedTodo = {
      ...existing,
      title: title !== undefined ? title.trim() : existing.title,
      description: description !== undefined ? description.toString().trim() : existing.description,
      completed: completed !== undefined ? completed : existing.completed,
      priority: priority !== undefined ? priority.toLowerCase() : existing.priority,
      dueDate: dueDate !== undefined ? dueDate : existing.dueDate,
      tags: tags !== undefined ? normalizeTags(tags) : (existing.tags || []),
      subtasks: subtasks !== undefined ? normalizeSubtasks(subtasks) : (existing.subtasks || []),
      updatedAt: new Date().toISOString(),
    };

    todos[idx] = updatedTodo;
    await writeTodos(todos);
    res.json(updatedTodo);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/todos/:id/toggle — toggle completed status only
app.patch('/api/todos/:id/toggle', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const idx = todos.findIndex(t => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

    todos[idx] = {
      ...todos[idx],
      completed: !todos[idx].completed,
      updatedAt: new Date().toISOString(),
    };

    await writeTodos(todos);
    res.json(todos[idx]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/todos/:id — delete
app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const idx = todos.findIndex(t => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

    const [deleted] = todos.splice(idx, 1);
    await writeTodos(todos);
    res.json({ success: true, message: 'Todo deleted successfully', deletedTodo: deleted });
  } catch (err) {
    next(err);
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
