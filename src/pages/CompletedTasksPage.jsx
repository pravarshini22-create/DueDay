import { useMemo, useState } from 'react';
import { CheckCircleIcon, SearchIcon } from '../components/Icons';
import { TaskCard } from '../components/TaskCard';
import { EmptyState } from '../components/EmptyState';

export function CompletedTasksPage({
  tasks,
  categoriesMap,
  settings,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onNavigate,
}) {
  const [search, setSearch] = useState('');

  const completedTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => t.status === 'completed')
      .filter((t) => {
        if (!q) return true;
        const catName = categoriesMap[t.categoryId]?.name?.toLowerCase() || '';
        return (
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          catName.includes(q)
        );
      })
      .sort((a, b) => {
        const ta = a.completedAt ? new Date(a.completedAt).getTime() : 0;
        const tb = b.completedAt ? new Date(b.completedAt).getTime() : 0;
        return tb - ta;
      });
  }, [tasks, categoriesMap, search]);

  const totalCompleted = tasks.filter((t) => t.status === 'completed').length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Completed Tasks</h1>
          <p className="page-subheading">
            {totalCompleted} {totalCompleted === 1 ? 'task' : 'tasks'} finished. You can reopen any item to move it back to Pending.
          </p>
        </div>

        {totalCompleted > 0 && (
          <div className="search-input-wrap" style={{ width: '260px', maxWidth: '100%' }}>
            <span className="search-icon">
              <SearchIcon size={16} />
            </span>
            <input
              type="search"
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search completed tasks..."
              aria-label="Search completed tasks"
            />
          </div>
        )}
      </div>

      <section className="card">
        {totalCompleted === 0 ? (
          <EmptyState
            icon={CheckCircleIcon}
            title="No completed tasks yet"
            description="Check off tasks from your Dashboard or All Tasks view to track your accomplishments here."
            actionLabel="Go to All Tasks"
            onAction={() => onNavigate('tasks')}
          />
        ) : completedTasks.length === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title="No matching completed tasks"
            description="No completed tasks match your current search query."
            actionLabel="Clear Search"
            onAction={() => setSearch('')}
          />
        ) : (
          <div className="task-list">
            {completedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                category={categoriesMap[task.categoryId]}
                timeFormat={settings.timeFormat}
                showCompletionDate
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
