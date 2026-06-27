import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

export default function TodoDetailApp() {
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [todoId, setTodoId] = useState(null);

  // Edit form states
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    completed: false,
  });

  // Extract ID from query params and fetch todo details
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    
    if (!id) {
      setError('No task ID specified in the URL query parameter.');
      setLoading(false);
      return;
    }

    setTodoId(id);

    const fetchTodoDetails = async () => {
      try {
        setError(null);
        const response = await fetch(`${API_BASE}/todos/${id}`);
        if (response.status === 404) {
          throw new Error('The requested todo task could not be found.');
        }
        if (!response.ok) {
          throw new Error('Failed to retrieve task details from the backend.');
        }
        const data = await response.json();
        setTodo(data);
        // Initialize edit form
        setEditForm({
          title: data.title,
          description: data.description || '',
          priority: data.priority || 'medium',
          dueDate: data.dueDate || '',
          completed: data.completed || false,
        });
      } catch (err) {
        console.error(err);
        setError(err.message || 'An error occurred while fetching details.');
      } finally {
        setLoading(false);
      }
    };

    fetchTodoDetails();
  }, []);

  // Handle saving details edits
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim()) {
      setError('Title cannot be empty.');
      return;
    }

    try {
      setError(null);
      const response = await fetch(`${API_BASE}/todos/${todoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update task.');
      }

      const updated = await response.json();
      setTodo(updated);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during save.');
    }
  };

  // Handle delete on detail page
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to permanently delete this task?')) return;

    try {
      setError(null);
      const response = await fetch(`${API_BASE}/todos/${todoId}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete task.');
      }
      // Redirect back to list
      window.location.href = 'index.html';
    } catch (err) {
      console.error(err);
      setError('Failed to delete task. Make sure the backend server is reachable.');
    }
  };

  // Cancel edit
  const handleCancel = () => {
    setIsEditing(false);
    if (todo) {
      setEditForm({
        title: todo.title,
        description: todo.description || '',
        priority: todo.priority || 'medium',
        dueDate: todo.dueDate || '',
        completed: todo.completed || false,
      });
    }
  };

  if (loading) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
        <h2>Loading Task Details...</h2>
      </div>
    );
  }

  if (error || !todo) {
    return (
      <div className="glass-panel">
        <h1>Error</h1>
        <div className="alert-banner" style={{ margin: '1.5rem 0' }}>
          <span>{error || 'An unexpected error occurred.'}</span>
        </div>
        <a href="index.html" className="btn btn-secondary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.5rem' }}>
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back to list
        </a>
      </div>
    );
  }

  return (
    <div className="glass-panel">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--panel-border)', paddingBottom: '1.5rem' }}>
        <div>
          <a href="index.html" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', marginBottom: '1rem' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.35rem' }}>
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Back to list
          </a>
          <h1 style={{ fontSize: '2.2rem', marginBottom: 0 }}>Task Details</h1>
        </div>
      </header>

      {isEditing ? (
        // Editing Mode Form
        <form onSubmit={handleSaveEdit} className="detail-grid" style={{ marginTop: '2rem' }}>
          <div className="detail-card">
            <h3 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-title)' }}>Edit Task Details</h3>

            <div className="form-group">
              <label htmlFor="edit-detail-title">Task Title *</label>
              <input
                id="edit-detail-title"
                type="text"
                value={editForm.title}
                onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-detail-desc">Description</label>
              <textarea
                id="edit-detail-desc"
                value={editForm.description}
                onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                rows="6"
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="edit-detail-priority">Priority *</label>
                <select
                  id="edit-detail-priority"
                  value={editForm.priority}
                  onChange={e => setEditForm({ ...editForm, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="edit-detail-duedate">Due Date</label>
                <input
                  id="edit-detail-duedate"
                  type="date"
                  value={editForm.dueDate}
                  onChange={e => setEditForm({ ...editForm, dueDate: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem', marginTop: '1rem' }}>
              <label className="checkbox-container">
                <input
                  type="checkbox"
                  checked={editForm.completed}
                  onChange={e => setEditForm({ ...editForm, completed: e.target.checked })}
                />
                <span className="custom-checkbox">
                  <svg viewBox="0 0 24 24">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </span>
              </label>
              <label style={{ cursor: 'pointer' }}>Mark task as completed</label>
            </div>

            <div className="detail-actions" style={{ borderTop: '1px solid var(--panel-border)', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        </form>
      ) : (
        // Standard View Mode
        <div className="detail-grid">
          <div className="detail-card">
            <div className="detail-header">
              <h2 className="detail-title">{todo.title}</h2>
              <div className="detail-badges">
                <span className={`badge badge-${todo.priority}`}>
                  {todo.priority} Priority
                </span>
                <span className={`badge badge-${todo.completed ? 'completed' : 'pending'}`}>
                  {todo.completed ? 'Completed' : 'Pending'}
                </span>
              </div>
            </div>

            <div className="meta-label" style={{ marginBottom: '0.5rem' }}>Task Description</div>
            {todo.description ? (
              <p className="detail-description">{todo.description}</p>
            ) : (
              <p className="detail-description" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No description provided for this task.
              </p>
            )}

            <div className="detail-metadata-section">
              <div className="meta-field">
                <span className="meta-label">Due Date</span>
                <span className="meta-value">
                  {todo.dueDate 
                    ? new Date(todo.dueDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) 
                    : 'No due date set'}
                </span>
              </div>

              <div className="meta-field">
                <span className="meta-label">Created On</span>
                <span className="meta-value">
                  {new Date(todo.createdAt).toLocaleString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            <div className="detail-actions">
              <button className="btn btn-danger" onClick={handleDelete}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.35rem' }}>
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                Delete Task
              </button>

              <div className="detail-action-group">
                <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.35rem' }}>
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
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
