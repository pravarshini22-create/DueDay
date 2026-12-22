import { useEffect, useRef, useState } from 'react';
import { toDateKey } from '../utils/dateUtils';
import { CloseIcon } from './Icons';

function TaskModalForm({
  mode,
  initialTask,
  prefillDate,
  categories,
  defaultPriority,
  defaultCategoryId,
  onSave,
  onClose,
}) {
  const titleInputRef = useRef(null);

  const isEdit = mode === 'edit' && Boolean(initialTask);
  const validDefaultCat = categories.some((c) => c.id === defaultCategoryId)
    ? defaultCategoryId
    : categories[0]?.id || '';

  const [title, setTitle] = useState(isEdit ? initialTask.title || '' : '');
  const [description, setDescription] = useState(
    isEdit ? initialTask.description || '' : ''
  );
  const [categoryId, setCategoryId] = useState(
    isEdit ? initialTask.categoryId || '' : validDefaultCat
  );
  const [deadlineDate, setDeadlineDate] = useState(
    isEdit ? initialTask.deadlineDate || '' : prefillDate || toDateKey(new Date())
  );
  const [deadlineTime, setDeadlineTime] = useState(
    isEdit ? initialTask.deadlineTime || '' : '18:00'
  );
  const [priority, setPriority] = useState(
    isEdit ? initialTask.priority || 'medium' : defaultPriority || 'medium'
  );
  const [status, setStatus] = useState(
    isEdit ? initialTask.status || 'pending' : 'pending'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    const id = requestAnimationFrame(() => titleInputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    onSave({
      id: isEdit ? initialTask.id : undefined,
      title: trimmedTitle,
      description: description.trim(),
      categoryId,
      deadlineDate,
      deadlineTime,
      priority,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'contents' }}>
      <div className="dialog-body">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="task-title-input" className="field-label">
              Task Title <span className="field-required">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              className="input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Prepare quarterly budget review"
              maxLength={140}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'task-title-error' : undefined}
            />
            {error && (
              <span id="task-title-error" className="field-error" role="alert">
                {error}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="task-desc-input" className="field-label">
              Description
            </label>
            <textarea
              id="task-desc-input"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful notes, checklist items, or context..."
              rows={3}
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="task-category-select" className="field-label">
                Category
              </label>
              <select
                id="task-category-select"
                className="select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="task-priority-select" className="field-label">
                Priority
              </label>
              <select
                id="task-priority-select"
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="task-date-input" className="field-label">
                Deadline Date
              </label>
              <input
                id="task-date-input"
                type="date"
                className="input"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="task-time-input" className="field-label">
                Deadline Time
              </label>
              <input
                id="task-time-input"
                type="time"
                className="input"
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
              />
            </div>
          </div>

          {isEdit && (
            <div className="field">
              <label htmlFor="task-status-select" className="field-label">
                Status
              </label>
              <select
                id="task-status-select"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="dialog-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {isEdit ? 'Save Changes' : 'Add Task'}
        </button>
      </div>
    </form>
  );
}

export function TaskModal({
  isOpen,
  mode,
  initialTask,
  prefillDate,
  categories,
  defaultPriority = 'medium',
  defaultCategoryId = '',
  onSave,
  onClose,
}) {
  const dialogRef = useRef(null);

  // Open / close native modal dialog cleanly
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (event) => {
      const r = dialog.getBoundingClientRect();
      return (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const formKey = `${mode}-${initialTask?.id || 'new'}-${prefillDate || 'today'}`;

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby="task-modal-title"
      closedby="any"
      onClose={handleClose}
    >
      <div className="dialog-header">
        <h1 id="task-modal-title" className="dialog-title">
          {mode === 'edit' ? 'Edit Task' : 'Create New Task'}
        </h1>
        <button
          type="button"
          className="icon-btn sm"
          onClick={handleClose}
          aria-label="Close modal"
        >
          <CloseIcon size={17} />
        </button>
      </div>

      {isOpen && (
        <TaskModalForm
          key={formKey}
          mode={mode}
          initialTask={initialTask}
          prefillDate={prefillDate}
          categories={categories}
          defaultPriority={defaultPriority}
          defaultCategoryId={defaultCategoryId}
          onSave={onSave}
          onClose={handleClose}
        />
      )}
    </dialog>
  );
}
