import { useMemo } from 'react';
import {
  isTaskOverdue,
  PRIORITY_ORDER,
  sortByDeadlineAsc,
  sortByDeadlineDesc,
} from '../utils/dateUtils';
import { ListChecksIcon, PlusIcon, SearchIcon } from '../components/Icons';
import { TaskCard } from '../components/TaskCard';
import { EmptyState } from '../components/EmptyState';

export function AllTasksPage({
  tasks,
  categories,
  categoriesMap,
  filters,
  onFiltersChange,
  settings,
  onOpenNewTask,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
}) {
  const { search, status, priority, categoryId, sortBy } = filters;

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = tasks.filter((task) => {
      if (q) {
        const catName = categoriesMap[task.categoryId]?.name?.toLowerCase() || '';
        const matches =
          task.title.toLowerCase().includes(q) ||
          (task.description && task.description.toLowerCase().includes(q)) ||
          catName.includes(q);
        if (!matches) return false;
      }

      if (status === 'pending' && task.status !== 'pending') return false;
      if (status === 'completed' && task.status !== 'completed') return false;
      if (status === 'overdue' && !isTaskOverdue(task)) return false;

      if (priority !== 'all' && task.priority !== priority) return false;
      if (categoryId !== 'all') {
        if (categoryId === 'uncategorized') {
          if (task.categoryId) return false;
        } else if (task.categoryId !== categoryId) {
          return false;
        }
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline-asc') return sortByDeadlineAsc(a, b);
      if (sortBy === 'deadline-desc') return sortByDeadlineDesc(a, b);
      if (sortBy === 'priority') {
        const diff = (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9);
        return diff !== 0 ? diff : sortByDeadlineAsc(a, b);
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });
  }, [tasks, categoriesMap, search, status, priority, categoryId, sortBy]);

  const hasActiveFilters =
    search.trim() !== '' ||
    status !== 'all' ||
    priority !== 'all' ||
    categoryId !== 'all';

  const resetFilters = () => {
    onFiltersChange({
      ...filters,
      search: '',
      status: 'all',
      priority: 'all',
      categoryId: 'all',
    });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">All Tasks</h1>
          <p className="page-subheading">
            Manage every task in one place with instant search, filters, and deadline sorting.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => onOpenNewTask()}>
          <PlusIcon size={18} />
          Add Task
        </button>
      </div>

      {/* Filters Toolbar */}
      <section className="card" style={{ padding: '16px 18px' }} aria-label="Filter and sort tasks">
        <div className="filter-bar">
          <div className="search-input-wrap">
            <span className="search-icon">
              <SearchIcon size={16} />
            </span>
            <input
              type="search"
              className="input"
              value={search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Search by title, notes, or category..."
              aria-label="Search tasks"
            />
          </div>

          <select
            className="select"
            value={status}
            onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>

          <select
            className="select"
            value={priority}
            onChange={(e) => onFiltersChange({ ...filters, priority: e.target.value })}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            className="select"
            value={categoryId}
            onChange={(e) => onFiltersChange({ ...filters, categoryId: e.target.value })}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
            <option value="uncategorized">Uncategorized</option>
          </select>

          <select
            className="select"
            value={sortBy}
            onChange={(e) => onFiltersChange({ ...filters, sortBy: e.target.value })}
            aria-label="Sort tasks"
          >
            <option value="deadline-asc">Deadline: Soonest</option>
            <option value="deadline-desc">Deadline: Latest</option>
            <option value="priority">Priority: High to Low</option>
            <option value="newest">Recently Created</option>
          </select>
        </div>

        <div className="filter-summary-row" style={{ marginTop: '12px' }}>
          <span>
            Showing <strong>{filteredTasks.length}</strong> of{' '}
            <strong>{tasks.length}</strong> {tasks.length === 1 ? 'task' : 'tasks'}
          </span>
          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Task Results */}
      <section className="card">
        {filteredTasks.length === 0 ? (
          tasks.length === 0 ? (
            <EmptyState
              icon={ListChecksIcon}
              title="No tasks yet"
              description="Start organizing your work by creating your first task with a deadline and priority."
              actionLabel="Create First Task"
              onAction={() => onOpenNewTask()}
            />
          ) : (
            <EmptyState
              icon={SearchIcon}
              title="No matching tasks"
              description="Try adjusting your search keywords or clearing active filters."
              actionLabel="Clear Filters"
              onAction={resetFilters}
            />
          )
        ) : (
          <div className="task-list">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                category={categoriesMap[task.categoryId]}
                timeFormat={settings.timeFormat}
                onToggleStatus={onToggleStatus}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
