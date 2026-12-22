import { useState } from 'react';
import { CATEGORY_COLORS } from '../utils/seedData';
import { ChevronRightIcon, EditIcon, FolderIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { EmptyState } from '../components/EmptyState';

export function CategoriesPage({
  categories,
  tasks,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onViewCategoryTasks,
}) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a category name.');
      return;
    }

    const duplicate = categories.some(
      (cat) => cat.name.toLowerCase() === trimmed.toLowerCase() && cat.id !== editingId
    );
    if (duplicate) {
      setError('A category with this name already exists.');
      return;
    }

    if (editingId) {
      onUpdateCategory(editingId, { name: trimmed, color });
    } else {
      onAddCategory({ name: trimmed, color });
    }

    setName('');
    setColor(CATEGORY_COLORS[0]);
    setEditingId(null);
    setError('');
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setColor(cat.color);
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setColor(CATEGORY_COLORS[0]);
    setError('');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Categories</h1>
          <p className="page-subheading">
            Create color-coded categories and track task progress across each area of life.
          </p>
        </div>
      </div>

      {/* Create / Edit Category Form */}
      <section className="card">
        <div className="card-header" style={{ marginBottom: '12px' }}>
          <h2 className="card-title">
            {editingId ? 'Edit Category' : 'Create New Category'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="category-form-row">
            <div className="field" style={{ flex: '1 1 240px' }}>
              <label htmlFor="category-name-input" className="field-label">
                Category Name
              </label>
              <input
                id="category-name-input"
                type="text"
                className="input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g., Projects, Errands, Learning"
                maxLength={40}
              />
            </div>

            <div className="field">
              <span className="field-label">Color</span>
              <div className="color-swatches" role="radiogroup" aria-label="Category color">
                {CATEGORY_COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    className={`color-swatch-btn ${color === swatch ? 'selected' : ''}`}
                    style={{ backgroundColor: swatch }}
                    onClick={() => setColor(swatch)}
                    aria-label={`Select color ${swatch}`}
                    aria-checked={color === swatch}
                    role="radio"
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
              <button type="submit" className="btn btn-primary">
                <PlusIcon size={17} />
                {editingId ? 'Save Category' : 'Add Category'}
              </button>
            </div>
          </div>

          {error && (
            <p className="field-error" role="alert" style={{ marginTop: '8px' }}>
              {error}
            </p>
          )}
        </form>
      </section>

      {/* Category Cards */}
      {categories.length === 0 ? (
        <section className="card">
          <EmptyState
            icon={FolderIcon}
            title="No categories created"
            description="Add your first category above to start grouping tasks cleanly."
          />
        </section>
      ) : (
        <section className="categories-grid" aria-label="Category list">
          {categories.map((cat) => {
            const catTasks = tasks.filter((t) => t.categoryId === cat.id);
            const completed = catTasks.filter((t) => t.status === 'completed').length;
            const pending = catTasks.length - completed;
            const pct = catTasks.length > 0 ? Math.round((completed / catTasks.length) * 100) : 0;

            return (
              <article key={cat.id} className="category-card">
                <div className="category-card-top">
                  <div className="category-name-wrap">
                    <span
                      className="category-swatch-badge"
                      style={{ backgroundColor: cat.color }}
                    >
                      <FolderIcon size={17} />
                    </span>
                    <div className="category-name">{cat.name}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      type="button"
                      className="icon-btn sm"
                      onClick={() => startEdit(cat)}
                      aria-label={`Edit category ${cat.name}`}
                      title="Edit category"
                    >
                      <EditIcon size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn sm danger-hover"
                      onClick={() => onDeleteCategory(cat)}
                      aria-label={`Delete category ${cat.name}`}
                      title="Delete category"
                    >
                      <TrashIcon size={15} />
                    </button>
                  </div>
                </div>

                <div className="category-counts">
                  <div className="category-stat">
                    <strong>{catTasks.length}</strong>
                    <span>Total</span>
                  </div>
                  <div className="category-stat">
                    <strong>{pending}</strong>
                    <span>Pending</span>
                  </div>
                  <div className="category-stat">
                    <strong>{completed}</strong>
                    <span>Done</span>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                      marginBottom: '6px',
                    }}
                  >
                    <span>Progress</span>
                    <strong>{pct}%</strong>
                  </div>
                  <div
                    className="progress-track"
                    style={{ height: '8px' }}
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${cat.name} completion`}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: '9999px',
                        backgroundColor: cat.color,
                        transition: 'width 280ms ease',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onViewCategoryTasks(cat.id)}
                >
                  View Tasks
                  <ChevronRightIcon size={15} />
                </button>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
