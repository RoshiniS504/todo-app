import React, { useState, useEffect, useCallback } from 'react';

const API_BASE = 'http://localhost:5000/api';

// ─── Helper: is a todo overdue? ───────────────────────────────────────────────
function isOverdue(todo) {
  if (!todo.dueDate || todo.completed) return false;
  const due = new Date(todo.dueDate);
  due.setUTCHours(23, 59, 59, 999);
  return due < new Date();
}

// ─── Helper: priority sort weight ─────────────────────────────────────────────
const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };

export default function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Filter / Sort state ──
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');   // all | active | completed
  const [priorityFilter, setPriorityFilter] = useState('all'); // all | high | medium | low
  const [sortBy, setSortBy] = useState('newest');            // newest | oldest | dueDate | priority

  // ── Add form ──
  const [isAdding, setIsAdding] = useState(false);
  const [newTodo, setNewTodo] = useState({ title: '', description: '', priority: 'medium', dueDate: '', tags: '', completed: false });

  // ── Inline edit ──
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', tags: '', completed: false });

  // ─── Fetch all todos ───────────────────────────────────────────────────────
  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/todos`);
      if (!res.ok) throw new Error('Failed to fetch todos.');
      setTodos(await res.json());
    } catch (e) {
      setError('Cannot reach the backend server on port 5000.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  // ─── Keyboard shortcut: press "N" to open Add form ────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        setIsAdding(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ─── Toggle complete via PATCH ─────────────────────────────────────────────
  const handleToggle = async (todo) => {
    try {
      const res = await fetch(`${API_BASE}/todos/${todo.id}/toggle`, { method: 'PATCH' });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setTodos(prev => prev.map(t => t.id === updated.id ? updated : t));
    } catch {
      setError('Failed to update task status.');
    }
  };

  // ─── Create ────────────────────────────────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTodo.title.trim()) { setError('Title is required.'); return; }
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newTodo, tags: newTodo.tags }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      const created = await res.json();
      setTodos(prev => [created, ...prev]);
      setNewTodo({ title: '', description: '', priority: 'medium', dueDate: '', tags: '', completed: false });
      setIsAdding(false);
    } catch (e) {
      setError(e.message || 'Failed to create task.');
    }
  };

  // ─── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      const res = await fetch(`${API_BASE}/todos/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setTodos(prev => prev.filter(t => t.id !== id));
      if (editingId === id) setEditingId(null);
    } catch {
      setError('Failed to delete task.');
    }
  };

  // ─── Clear all completed ───────────────────────────────────────────────────
  const handleClearCompleted = async () => {
    const completed = todos.filter(t => t.completed);
    if (!completed.length) return;
    if (!window.confirm(`Delete all ${completed.length} completed task(s)?`)) return;
    try {
      await Promise.all(completed.map(t =>
        fetch(`${API_BASE}/todos/${t.id}`, { method: 'DELETE' })
      ));
      setTodos(prev => prev.filter(t => !t.completed));
    } catch {
      setError('Some tasks could not be deleted.');
    }
  };

  // ─── Start inline edit ─────────────────────────────────────────────────────
  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditForm({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority || 'medium',
      dueDate: todo.dueDate || '',
      tags: (todo.tags || []).join(', '),
      completed: todo.completed || false,
    });
  };

  // ─── Save inline edit ──────────────────────────────────────────────────────
  const handleSaveEdit = async (e, id) => {
    e.preventDefault();
    if (!editForm.title.trim()) { setError('Title cannot be empty.'); return; }
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      const updated = await res.json();
      setTodos(prev => prev.map(t => t.id === id ? updated : t));
      setEditingId(null);
    } catch (e) {
      setError(e.message || 'Failed to update task.');
    }
  };

  // ─── Filter + Sort ─────────────────────────────────────────────────────────
  const filtered = todos.filter(t => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      t.title.toLowerCase().includes(search) ||
      (t.description || '').toLowerCase().includes(search);
    const matchesStatus =
      statusFilter === 'all' ? true :
      statusFilter === 'active' ? !t.completed :
      t.completed;
    const matchesPriority =
      priorityFilter === 'all' ? true : t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'priority') return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    return new Date(b.createdAt) - new Date(a.createdAt); // newest
  });

  // ─── Tab counts ───────────────────────────────────────────────────────────
  const counts = {
    all: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
  };

  return (
    <div className="glass-panel">
      {/* ── Header ── */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1>TaskStream</h1>
          <p className="subtitle">Manage your daily goals in a clean, modern interface</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsAdding(v => !v)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          {isAdding ? 'Cancel' : <><span>New Task</span><span className="kbd-hint">N</span></>}
        </button>
      </header>

      {/* ── Error Banner ── */}
      {error && (
        <div className="alert-banner">
          <span>{error}</span>
          <button onClick={() => setError(null)}>&times;</button>
        </div>
      )}

      {/* ── Add Todo Form ── */}
      {isAdding && (
        <form onSubmit={handleCreate} className="todo-form-panel">
          <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-title)' }}>Create New Task</h3>

          <div className="form-group">
            <label htmlFor="add-title">Task Title *</label>
            <input id="add-title" type="text" placeholder="e.g. Finish chemistry project"
              value={newTodo.title} onChange={e => setNewTodo({ ...newTodo, title: e.target.value })} autoFocus required />
          </div>

          <div className="form-group">
            <label htmlFor="add-desc">Description</label>
            <textarea id="add-desc" placeholder="Brief summary of this task..."
              value={newTodo.description} onChange={e => setNewTodo({ ...newTodo, description: e.target.value })} />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="add-priority">Priority *</label>
              <select id="add-priority" value={newTodo.priority} onChange={e => setNewTodo({ ...newTodo, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="add-duedate">Due Date</label>
              <input id="add-duedate" type="date" value={newTodo.dueDate} onChange={e => setNewTodo({ ...newTodo, dueDate: e.target.value })} />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="add-tags">Tags <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(comma-separated)</span></label>
            <input id="add-tags" type="text" placeholder="e.g. work, urgent, personal"
              value={newTodo.tags} onChange={e => setNewTodo({ ...newTodo, tags: e.target.value })} />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Task</button>
          </div>
        </form>
      )}

      {/* ── Controls: Search + Sort + Filters ── */}
      <section className="control-panel">
        {/* Search bar */}
        <div className="search-bar">
          <input type="text" placeholder="Search by title or description..."
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }} />
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>

        {/* Status filter tabs + Sort */}
        <div className="filter-row">
          <div className="filter-tabs">
            {['all', 'active', 'completed'].map(s => (
              <button key={s} className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
                <span className="tab-count">{counts[s]}</span>
              </button>
            ))}
          </div>

          <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="newest">↓ Newest first</option>
            <option value="oldest">↑ Oldest first</option>
            <option value="dueDate">📅 Due date</option>
            <option value="priority">🔥 Priority</option>
          </select>
        </div>

        {/* Priority filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Priority:</span>
          <div className="priority-filter-tabs">
            {['all', 'high', 'medium', 'low'].map(p => (
              <button key={p}
                className={`priority-filter-btn ${priorityFilter === p ? `active-${p}` : ''}`}
                onClick={() => setPriorityFilter(p)}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {sorted.length} of {todos.length} tasks
          </span>
        </div>
      </section>

      {/* ── Clear Completed button ── */}
      {counts.completed > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
          <button className="btn-ghost" onClick={handleClearCompleted}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.3rem' }}>
              <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            Clear completed ({counts.completed})
          </button>
        </div>
      )}

      {/* ── Todo List ── */}
      <main>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading tasks...</div>
        ) : sorted.length === 0 ? (
          <div className="empty-state">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="9" x2="15" y2="9" /><line x1="9" y1="13" x2="15" y2="13" /><line x1="9" y1="17" x2="13" y2="17" />
            </svg>
            <h3 style={{ marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>No tasks found</h3>
            <p>{searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
              ? 'Try adjusting your filters or search term.'
              : 'Press N or click "New Task" to add your first task!'}</p>
          </div>
        ) : (
          <div className="todo-list">
            {sorted.map(todo => {
              const overdue = isOverdue(todo);
              const isEditing = editingId === todo.id;
              const subtasks = todo.subtasks || [];
              const doneSubs = subtasks.filter(s => s.done).length;

              if (isEditing) {
                return (
                  <form key={todo.id} onSubmit={e => handleSaveEdit(e, todo.id)}
                    className="todo-card" style={{ flexDirection: 'column', gap: '0.85rem', transform: 'none' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor={`et-${todo.id}`}>Title *</label>
                        <input id={`et-${todo.id}`} value={editForm.title}
                          onChange={e => setEditForm({ ...editForm, title: e.target.value })} required />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor={`ed-${todo.id}`}>Description</label>
                        <textarea id={`ed-${todo.id}`} value={editForm.description}
                          onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                      </div>
                      <div className="form-grid" style={{ width: '100%' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor={`ep-${todo.id}`}>Priority</label>
                          <select id={`ep-${todo.id}`} value={editForm.priority}
                            onChange={e => setEditForm({ ...editForm, priority: e.target.value })}>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor={`edt-${todo.id}`}>Due Date</label>
                          <input id={`edt-${todo.id}`} type="date" value={editForm.dueDate}
                            onChange={e => setEditForm({ ...editForm, dueDate: e.target.value })} />
                        </div>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor={`etg-${todo.id}`}>Tags (comma-separated)</label>
                        <input id={`etg-${todo.id}`} value={editForm.tags}
                          onChange={e => setEditForm({ ...editForm, tags: e.target.value })} placeholder="work, urgent..." />
                      </div>
                      {/* Completed toggle inside inline edit */}
                      <label className="checkbox-container" style={{ gap: '0.5rem' }}>
                        <input type="checkbox" checked={editForm.completed}
                          onChange={e => setEditForm({ ...editForm, completed: e.target.checked })} />
                        <span className="custom-checkbox">
                          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                        </span>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Mark as completed</span>
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-end' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
                      <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                  </form>
                );
              }

              return (
                <div key={todo.id}
                  className={`todo-card ${todo.completed ? 'completed-card' : ''} ${overdue ? 'overdue-card' : ''}`}>
                  <div className="todo-card-left">
                    <label className="checkbox-container">
                      <input type="checkbox" checked={todo.completed} onChange={() => handleToggle(todo)} />
                      <span className="custom-checkbox">
                        <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                      </span>
                    </label>

                    <div className="todo-content-wrapper">
                      <div className="todo-header-inline">
                        <a href={`/todo.html?id=${todo.id}`} className="todo-title">{todo.title}</a>
                        <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
                        {overdue && <span className="badge badge-overdue">Overdue</span>}
                        {todo.completed && <span className="badge badge-completed">Done</span>}
                      </div>

                      {todo.description && (
                        <p className="todo-description">{todo.description}</p>
                      )}

                      {/* Tags */}
                      {(todo.tags || []).length > 0 && (
                        <div className="tags-row">
                          {todo.tags.map(tag => (
                            <span key={tag} className="tag-pill"># {tag}</span>
                          ))}
                        </div>
                      )}

                      {/* Subtask progress */}
                      {subtasks.length > 0 && (
                        <div className="subtask-progress-wrap">
                          <div className="subtask-progress-bar">
                            <div className="subtask-progress-fill"
                              style={{ width: `${Math.round((doneSubs / subtasks.length) * 100)}%` }} />
                          </div>
                          <span className="subtask-progress-label">{doneSubs}/{subtasks.length} subtasks</span>
                        </div>
                      )}

                      <div className="todo-meta">
                        {todo.dueDate && (
                          <div className="meta-item">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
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
                    <button className="btn btn-secondary btn-icon" onClick={() => handleStartEdit(todo)} title="Edit">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button className="btn btn-danger btn-icon" onClick={() => handleDelete(todo.id)} title="Delete">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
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
