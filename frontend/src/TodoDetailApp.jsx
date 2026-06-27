import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

function isOverdue(todo) {
  if (!todo.dueDate || todo.completed) return false;
  const due = new Date(todo.dueDate);
  due.setUTCHours(23, 59, 59, 999);
  return due < new Date();
}

function generateSubId() {
  return 'sub-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export default function TodoDetailApp() {
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [todoId, setTodoId] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '', description: '', priority: 'medium',
    dueDate: '', completed: false, tags: '',
  });

  // Subtask management (live, saved on each change)
  const [subtasks, setSubtasks] = useState([]);
  const [newSubText, setNewSubText] = useState('');
  const [savingSubtasks, setSavingSubtasks] = useState(false);

  // ─── Fetch todo on mount ───────────────────────────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) {
      setError('No task ID found in the URL.');
      setLoading(false);
      return;
    }
    setTodoId(id);

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/todos/${id}`);
        if (res.status === 404) throw new Error('Task not found. It may have been deleted.');
        if (!res.ok) throw new Error('Failed to load task details.');
        const data = await res.json();
        setTodo(data);
        setSubtasks(data.subtasks || []);
        setEditForm({
          title: data.title,
          description: data.description || '',
          priority: data.priority || 'medium',
          dueDate: data.dueDate || '',
          completed: data.completed || false,
          tags: (data.tags || []).join(', '),
        });
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ─── Persist subtasks to backend ──────────────────────────────────────────
  const persistSubtasks = async (updated) => {
    setSavingSubtasks(true);
    try {
      const res = await fetch(`${API_BASE}/todos/${todoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subtasks: updated }),
      });
      if (!res.ok) throw new Error();
      const saved = await res.json();
      setTodo(saved);
      setSubtasks(saved.subtasks || []);
    } catch {
      setError('Failed to save subtask changes.');
    } finally {
      setSavingSubtasks(false);
    }
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubText.trim()) return;
    const updated = [...subtasks, { id: generateSubId(), text: newSubText.trim(), done: false }];
    setNewSubText('');
    await persistSubtasks(updated);
  };

  const handleToggleSubtask = async (subId) => {
    const updated = subtasks.map(s => s.id === subId ? { ...s, done: !s.done } : s);
    setSubtasks(updated); // optimistic
    await persistSubtasks(updated);
  };

  const handleDeleteSubtask = async (subId) => {
    const updated = subtasks.filter(s => s.id !== subId);
    setSubtasks(updated); // optimistic
    await persistSubtasks(updated);
  };

  // ─── Save main edit form ───────────────────────────────────────────────────
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim()) { setError('Title cannot be empty.'); return; }
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/todos/${todoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editForm, subtasks }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      const updated = await res.json();
      setTodo(updated);
      setSubtasks(updated.subtasks || []);
      setIsEditing(false);
    } catch (e) {
      setError(e.message || 'Failed to save changes.');
    }
  };

  // ─── Toggle completed via PATCH ────────────────────────────────────────────
  const handleToggleComplete = async () => {
    try {
      const res = await fetch(`${API_BASE}/todos/${todoId}/toggle`, { method: 'PATCH' });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setTodo(updated);
      setSubtasks(updated.subtasks || []);
    } catch {
      setError('Failed to toggle completion status.');
    }
  };

  // ─── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!window.confirm('Permanently delete this task?')) return;
    try {
      const res = await fetch(`${API_BASE}/todos/${todoId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      window.location.href = 'index.html';
    } catch {
      setError('Failed to delete task.');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (todo) {
      setEditForm({
        title: todo.title,
        description: todo.description || '',
        priority: todo.priority || 'medium',
        dueDate: todo.dueDate || '',
        completed: todo.completed || false,
        tags: (todo.tags || []).join(', '),
      });
    }
  };

  // ─── Loading / Error states ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
        <h2 style={{ color: 'var(--text-secondary)' }}>Loading task details...</h2>
      </div>
    );
  }

  if (!todo) {
    return (
      <div className="glass-panel">
        <h1>Error</h1>
        <div className="alert-banner" style={{ margin: '1.5rem 0' }}>
          <span>{error || 'Task not found.'}</span>
        </div>
        <a href="index.html" className="btn btn-secondary">← Back to list</a>
      </div>
    );
  }

  const overdue = isOverdue(todo);
  const tags = todo.tags || [];
  const doneSubs = subtasks.filter(s => s.done).length;

  return (
    <div className="glass-panel">
      {/* ── Header ── */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--panel-border)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
        <div>
          <a href="index.html" className="btn btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem', marginBottom: '0.85rem', display: 'inline-flex' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.35rem' }}>
              <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
            </svg>
            Back to list
          </a>
          <h1 style={{ fontSize: '2rem', marginBottom: 0 }}>Task Details</h1>
        </div>
      </header>

      {error && (
        <div className="alert-banner" style={{ marginBottom: '1.5rem' }}>
          <span>{error}</span>
          <button onClick={() => setError(null)}>&times;</button>
        </div>
      )}

      {/* ── Overdue banner ── */}
      {overdue && (
        <div className="overdue-banner">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          This task is overdue! It was due on{' '}
          <strong>{new Date(todo.dueDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</strong>.
        </div>
      )}

      {isEditing ? (
        /* ── Edit Form ── */
        <form onSubmit={handleSaveEdit} className="detail-grid">
          <div className="detail-card">
            <h3 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-title)' }}>Edit Task</h3>

            <div className="form-group">
              <label htmlFor="edit-title">Title *</label>
              <input id="edit-title" value={editForm.title}
                onChange={e => setEditForm({ ...editForm, title: e.target.value })} required autoFocus />
            </div>

            <div className="form-group">
              <label htmlFor="edit-desc">Description</label>
              <textarea id="edit-desc" value={editForm.description} rows="5"
                onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="edit-priority">Priority</label>
                <select id="edit-priority" value={editForm.priority}
                  onChange={e => setEditForm({ ...editForm, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="edit-due">Due Date</label>
                <input id="edit-due" type="date" value={editForm.dueDate}
                  onChange={e => setEditForm({ ...editForm, dueDate: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="edit-tags">Tags (comma-separated)</label>
              <input id="edit-tags" value={editForm.tags}
                onChange={e => setEditForm({ ...editForm, tags: e.target.value })}
                placeholder="work, urgent, personal..." />
            </div>

            <label className="checkbox-container" style={{ gap: '0.65rem', marginBottom: '1.5rem' }}>
              <input type="checkbox" checked={editForm.completed}
                onChange={e => setEditForm({ ...editForm, completed: e.target.checked })} />
              <span className="custom-checkbox">
                <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
              </span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Mark task as completed</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--panel-border)', paddingTop: '1.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Changes</button>
            </div>
          </div>
        </form>
      ) : (
        /* ── View Mode ── */
        <div className="detail-grid">
          <div className="detail-card">
            {/* Title + badges */}
            <div className="detail-header">
              <h2 className="detail-title">{todo.title}</h2>
              <div className="detail-badges">
                <span className={`badge badge-${todo.priority}`}>{todo.priority} priority</span>
                <span className={`badge badge-${todo.completed ? 'completed' : overdue ? 'overdue' : 'pending'}`}>
                  {todo.completed ? 'Completed' : overdue ? 'Overdue' : 'Pending'}
                </span>
              </div>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="section-title">Tags</div>
                <div className="tags-row">
                  {tags.map(tag => <span key={tag} className="tag-pill"># {tag}</span>)}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="meta-label" style={{ marginBottom: '0.5rem' }}>Description</div>
            {todo.description ? (
              <p className="detail-description">{todo.description}</p>
            ) : (
              <p className="detail-description" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No description provided.
              </p>
            )}

            {/* Metadata grid */}
            <div className="detail-metadata-section" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
              <div className="meta-field">
                <span className="meta-label">Due Date</span>
                <span className="meta-value" style={overdue ? { color: 'var(--overdue)' } : {}}>
                  {todo.dueDate
                    ? new Date(todo.dueDate).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
                    : 'No due date'}
                </span>
              </div>
              <div className="meta-field">
                <span className="meta-label">Status</span>
                <span className="meta-value">{todo.completed ? '✅ Completed' : '⏳ Pending'}</span>
              </div>
              <div className="meta-field">
                <span className="meta-label">Created</span>
                <span className="meta-value">
                  {new Date(todo.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="meta-field">
                <span className="meta-label">Last Updated</span>
                <span className="meta-value">
                  {new Date(todo.updatedAt || todo.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* Subtasks section */}
            <div style={{ borderTop: '1px solid var(--panel-border)', paddingTop: '1.5rem', marginBottom: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <div className="section-title" style={{ marginBottom: 0 }}>
                  Subtasks {subtasks.length > 0 && `(${doneSubs}/${subtasks.length} done)`}
                </div>
                {savingSubtasks && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Saving...</span>}
              </div>

              {/* Progress bar */}
              {subtasks.length > 0 && (
                <div className="subtask-progress-wrap" style={{ marginBottom: '0.85rem' }}>
                  <div className="subtask-progress-bar">
                    <div className="subtask-progress-fill"
                      style={{ width: `${Math.round((doneSubs / subtasks.length) * 100)}%` }} />
                  </div>
                  <span className="subtask-progress-label">
                    {Math.round((doneSubs / subtasks.length) * 100)}%
                  </span>
                </div>
              )}

              {/* Subtask list */}
              {subtasks.length > 0 ? (
                <div className="subtask-list">
                  {subtasks.map(sub => (
                    <div key={sub.id} className={`subtask-item ${sub.done ? 'done' : ''}`}>
                      <div
                        className={`subtask-checkbox ${sub.done ? 'checked' : ''}`}
                        onClick={() => handleToggleSubtask(sub.id)}
                        role="checkbox"
                        aria-checked={sub.done}
                        tabIndex={0}
                        onKeyDown={e => e.key === 'Enter' && handleToggleSubtask(sub.id)}
                      >
                        <svg viewBox="0 0 24 24" width="10" height="10">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                      <span className="subtask-text">{sub.text}</span>
                      <button className="btn-ghost btn-icon" onClick={() => handleDeleteSubtask(sub.id)} title="Remove subtask">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontStyle: 'italic' }}>
                  No subtasks yet. Add one below.
                </p>
              )}

              {/* Add subtask input */}
              <form onSubmit={handleAddSubtask} className="subtask-add-row">
                <input
                  type="text"
                  value={newSubText}
                  onChange={e => setNewSubText(e.target.value)}
                  placeholder="Add a subtask..."
                />
                <button type="submit" className="btn btn-secondary" style={{ padding: '0.6rem 1rem', whiteSpace: 'nowrap' }}>
                  + Add
                </button>
              </form>
            </div>

            {/* Action buttons */}
            <div className="detail-actions">
              <button className="btn btn-danger" onClick={handleDelete}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                Delete Task
              </button>

              <div className="detail-action-group">
                <button className="btn btn-secondary" onClick={handleToggleComplete}>
                  {todo.completed ? (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                      Mark Pending
                    </>
                  ) : (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Mark Complete
                    </>
                  )}
                </button>
                <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit Task
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
