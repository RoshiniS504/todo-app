import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, completed

  // Add Task form state
  const [isAdding, setIsAdding] = useState(false);
  const [newTodo, setNewTodo] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
  });

  // Edit Task inline state
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
  });

  // Fetch all todos from the backend
  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/todos`);
      if (!response.ok) {
        throw new Error('Failed to fetch todos from the server.');
      }
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend server. Please verify it is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // Toggle complete / incomplete status
  const handleToggleComplete = async (todo) => {
    try {
      setError(null);
      const response = await fetch(`${API_BASE}/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (!response.ok) {
        throw new Error('Failed to update completed status.');
      }
      const updated = await response.json();
      setTodos(prev => prev.map(t => t.id === updated.id ? updated : t));
    } catch (err) {
      console.error(err);
      setError('Failed to update todo status. Please check your network.');
    }
  };

  // Create a new todo item
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTodo.title.trim()) {
      setError('Title is required to create a task.');
      return;
    }

    try {
      setError(null);
      const response = await fetch(`${API_BASE}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create todo.');
      }

      const created = await response.json();
      setTodos(prev => [created, ...prev]);
      // Reset form
      setNewTodo({ title: '', description: '', priority: 'medium', dueDate: '' });
      setIsAdding(false);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to create todo. Check backend server.');
    }
  };

  // Delete a todo item
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      setError(null);
      const response = await fetch(`${API_BASE}/todos/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete todo.');
      }
      setTodos(prev => prev.filter(t => t.id !== id));
      if (editingTodoId === id) {
        setEditingTodoId(null);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to delete todo. Check backend server.');
    }
  };

  // Initiate inline edit mode
  const handleStartEdit = (todo) => {
    setEditingTodoId(todo.id);
    setEditForm({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority || 'medium',
      dueDate: todo.dueDate || '',
    });
  };

  // Save inline edit changes
  const handleSaveEdit = async (e, id) => {
    e.preventDefault();
    if (!editForm.title.trim()) {
      setError('Title cannot be empty during edit.');
      return;
    }

    try {
      setError(null);
      const response = await fetch(`${API_BASE}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update todo.');
      }

      const updated = await response.json();
      setTodos(prev => prev.map(t => t.id === id ? updated : t));
      setEditingTodoId(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to update todo.');
    }
  };

  const handleCancelEdit = () => {
    setEditingTodoId(null);
  };

  // Filter and search logic
  const filteredTodos = todos.filter(todo => {
    // Title search matching
    const matchesSearch = todo.title.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status filter matching
    let matchesStatus = true;
    if (statusFilter === 'active') {
      matchesStatus = !todo.completed;
    } else if (statusFilter === 'completed') {
      matchesStatus = todo.completed;
    }

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="glass-panel">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1>TaskStream</h1>
          <p className="subtitle">Manage your daily goals in a clean, modern interface</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setIsAdding(!isAdding)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.25rem' }}>
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          {isAdding ? 'Cancel' : 'New Task'}
        </button>
      </header>

      {/* Global Error Banner */}
      {error && (
        <div className="alert-banner">
          <span>{error}</span>
          <button onClick={() => setError(null)}>&times;</button>
        </div>
      )}

      {/* Add New Todo Form Panel */}
      {isAdding && (
        <form onSubmit={handleCreate} className="todo-form-panel">
          <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-title)' }}>Create New Task</h3>
          
          <div className="form-group">
            <label htmlFor="add-title">Task Title *</label>
            <input
              id="add-title"
              type="text"
              placeholder="e.g. Finish chemistry project"
              value={newTodo.title}
              onChange={e => setNewTodo({ ...newTodo, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="add-desc">Description</label>
            <textarea
              id="add-desc"
              placeholder="Provide a brief summary of this task..."
              value={newTodo.description}
              onChange={e => setNewTodo({ ...newTodo, description: e.target.value })}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="add-priority">Priority *</label>
              <select
                id="add-priority"
                value={newTodo.priority}
                onChange={e => setNewTodo({ ...newTodo, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="add-duedate">Due Date</label>
              <input
                id="add-duedate"
                type="date"
                value={newTodo.dueDate}
                onChange={e => setNewTodo({ ...newTodo, dueDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Task
            </button>
          </div>
        </form>
      )}

      {/* Search and Filters Controls */}
      <section className="control-panel">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search tasks by title..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
          <svg 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>

        <div className="filter-row">
          <div className="filter-tabs">
            <button 
              className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All
            </button>
            <button 
              className={`filter-tab ${statusFilter === 'active' ? 'active' : ''}`}
              onClick={() => setStatusFilter('active')}
            >
              Active
            </button>
            <button 
              className={`filter-tab ${statusFilter === 'completed' ? 'active' : ''}`}
              onClick={() => setStatusFilter('completed')}
            >
              Completed
            </button>
          </div>
          
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Showing {filteredTodos.length} of {todos.length} tasks
          </div>
        </div>
      </section>

      {/* Todo List Area */}
      <main>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Loading tasks...
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="9" x2="15" y2="9"></line>
              <line x1="9" y1="13" x2="15" y2="13"></line>
              <line x1="9" y1="17" x2="13" y2="17"></line>
            </svg>
            <h3 style={{ marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>No tasks found</h3>
            <p>
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search query or status filter.' 
                : 'Create a new task to get started on your day!'}
            </p>
          </div>
        ) : (
          <div className="todo-list">
            {filteredTodos.map(todo => {
              const isEditing = editingTodoId === todo.id;

              if (isEditing) {
                // Inline Edit Form rendering
                return (
                  <form 
                    key={todo.id} 
                    onSubmit={(e) => handleSaveEdit(e, todo.id)}
                    className="todo-card"
                    style={{ flexDirection: 'column', gap: '1rem', cursor: 'default', transform: 'none' }}
                  >
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor={`edit-title-${todo.id}`}>Task Title *</label>
                        <input
                          id={`edit-title-${todo.id}`}
                          type="text"
                          value={editForm.title}
                          onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                          required
                        />
                      </div>
                      
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor={`edit-desc-${todo.id}`}>Description</label>
                        <textarea
                          id={`edit-desc-${todo.id}`}
                          value={editForm.description}
                          onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                        />
                      </div>

                      <div className="form-grid" style={{ width: '100%' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor={`edit-priority-${todo.id}`}>Priority *</label>
                          <select
                            id={`edit-priority-${todo.id}`}
                            value={editForm.priority}
                            onChange={e => setEditForm({ ...editForm, priority: e.target.value })}
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor={`edit-duedate-${todo.id}`}>Due Date</label>
                          <input
                            id={`edit-duedate-${todo.id}`}
                            type="date"
                            value={editForm.dueDate}
                            onChange={e => setEditForm({ ...editForm, dueDate: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-end' }}>
                      <button type="button" className="btn btn-secondary btn-icon" onClick={handleCancelEdit} title="Cancel">
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary btn-icon" title="Save changes">
                        Save
                      </button>
                    </div>
                  </form>
                );
              }

              // Standard Todo card rendering
              return (
                <div key={todo.id} className={`todo-card ${todo.completed ? 'completed-card' : ''}`}>
                  <div className="todo-card-left">
                    <label className="checkbox-container">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => handleToggleComplete(todo)}
                      />
                      <span className="custom-checkbox">
                        <svg viewBox="0 0 24 24">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </span>
                    </label>

                    <div className="todo-content-wrapper">
                      <div className="todo-header-inline">
                        {/* Plain Anchor tag navigation for strict multi-page requirements */}
                        <a href={`/todo.html?id=${todo.id}`} className="todo-title">
                          {todo.title}
                        </a>
                        
                        <span className={`badge badge-${todo.priority}`}>
                          {todo.priority}
                        </span>
                        
                        {todo.completed && (
                          <span className="badge badge-completed">Completed</span>
                        )}
                      </div>

                      {todo.description && (
                        <p className="todo-description">{todo.description}</p>
                      )}

                      <div className="todo-meta">
                        {todo.dueDate && (
                          <div className="meta-item">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                              <line x1="16" y1="2" x2="16" y2="6"></line>
                              <line x1="8" y1="2" x2="8" y2="6"></line>
                              <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                            <span>Due: {new Date(todo.dueDate).toLocaleDateString(undefined, { timeZone: 'UTC' })}</span>
                          </div>
                        )}
                        <div className="meta-item">
                          <span>Created: {new Date(todo.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="todo-actions">
                    <button 
                      className="btn btn-secondary btn-icon"
                      onClick={() => handleStartEdit(todo)}
                      title="Edit inline"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                    </button>
                    
                    <button 
                      className="btn btn-danger btn-icon"
                      onClick={() => handleDelete(todo.id)}
                      title="Delete task"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
