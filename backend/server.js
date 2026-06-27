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

// Helper function to read todos from JSON file
async function readTodos() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, create it with empty array
    if (error.code === 'ENOENT') {
      await writeTodos([]);
      return [];
    }
    throw error;
  }
}

// Helper function to write todos to JSON file
async function writeTodos(todos) {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8');
}

// Helper to generate unique ID
function generateId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

// GET /api/todos - List all todos
app.get('/api/todos', async (req, res, next) => {
  try {
    const todos = await readTodos();
    // Return todos sorted by createdAt descending
    const sortedTodos = [...todos].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sortedTodos);
  } catch (error) {
    next(error);
  }
});

// GET /api/todos/:id - Get single todo
app.get('/api/todos/:id', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const todo = todos.find(t => t.id === req.params.id);
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.json(todo);
  } catch (error) {
    next(error);
  }
});

// POST /api/todos - Create a new todo
app.post('/api/todos', async (req, res, next) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    // Input Validation
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
    }
    const validPriorities = ['low', 'medium', 'high'];
    if (!priority || !validPriorities.includes(priority.toLowerCase())) {
      return res.status(400).json({ error: 'Priority is required and must be one of: low, medium, high' });
    }

    const todos = await readTodos();
    const newTodo = {
      id: generateId(),
      title: title.trim(),
      description: description ? description.toString().trim() : '',
      completed: false,
      priority: priority.toLowerCase(),
      dueDate: dueDate || null,
      createdAt: new Date().toISOString()
    };

    todos.push(newTodo);
    await writeTodos(todos);

    res.status(201).json(newTodo);
  } catch (error) {
    next(error);
  }
});

// PUT /api/todos/:id - Update an existing todo
app.put('/api/todos/:id', async (req, res, next) => {
  try {
    const { title, description, completed, priority, dueDate } = req.body;
    const todos = await readTodos();
    const todoIndex = todos.findIndex(t => t.id === req.params.id);

    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    // Input Validation
    if (title !== undefined && (!title || typeof title !== 'string' || title.trim() === '')) {
      return res.status(400).json({ error: 'Title must be a non-empty string' });
    }
    if (priority !== undefined) {
      const validPriorities = ['low', 'medium', 'high'];
      if (!validPriorities.includes(priority.toLowerCase())) {
        return res.status(400).json({ error: 'Priority must be one of: low, medium, high' });
      }
    }
    if (completed !== undefined && typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'Completed status must be a boolean value' });
    }

    const updatedTodo = {
      ...todos[todoIndex],
      title: title !== undefined ? title.trim() : todos[todoIndex].title,
      description: description !== undefined ? description.toString().trim() : todos[todoIndex].description,
      completed: completed !== undefined ? completed : todos[todoIndex].completed,
      priority: priority !== undefined ? priority.toLowerCase() : todos[todoIndex].priority,
      dueDate: dueDate !== undefined ? dueDate : todos[todoIndex].dueDate
    };

    todos[todoIndex] = updatedTodo;
    await writeTodos(todos);

    res.json(updatedTodo);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/todos/:id - Delete a todo
app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    const todos = await readTodos();
    const todoIndex = todos.findIndex(t => t.id === req.params.id);

    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    const deletedTodo = todos.splice(todoIndex, 1)[0];
    await writeTodos(todos);

    res.json({ success: true, message: 'Todo deleted successfully', deletedTodo });
  } catch (error) {
    next(error);
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
