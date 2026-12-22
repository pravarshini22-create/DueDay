import { useMemo } from 'react';
import {
  getDayDifference,
  isTaskOverdue,
  sortByDeadlineAsc,
} from '../utils/dateUtils';
import { AlertIcon, ClockIcon, PlusIcon } from '../components/Icons';
import { TaskCard } from '../components/TaskCard';
import { EmptyState } from '../components/EmptyState';

export function UpcomingTasksPage({
  tasks,
  categoriesMap,
  settings,
  onOpenNewTask,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
}) {
  const groups = useMemo(() => {
    const overdue = [];
    const today = [];
    const tomorrow = [];
    const thisWeek = [];
    const later = [];

    const pending = tasks
      .filter((t) => t.status === 'pending')
      .sort(sortByDeadlineAsc);

    for (const task of pending) {
      if (isTaskOverdue(task)) {
        overdue.push(task);
        continue;
      }
      if (!task.deadlineDate) {
        later.push(task);
        continue;
      }
      const diff = getDayDifference(task.deadlineDate);
      if (diff === 0) {
        today.push(task);
      } else if (diff === 1) {
        tomorrow.push(task);
      } else if (diff !== null && diff >= 2 && diff <= 7) {
        thisWeek.push(task);
      } else {
        later.push(task);
      }
    }

    return { overdue, today, tomorrow, thisWeek, later };
  }, [tasks]);

  const sections = [
    {
      key: 'today',
      title: 'Today',
      subtitle: 'Tasks due before the end of today',
      items: groups.today,
      emptyText: 'Nothing else due today.',
    },
    {
      key: 'tomorrow',
      title: 'Tomorrow',
      subtitle: 'Get a head start on tomorrow’s deadlines',
      items: groups.tomorrow,
      emptyText: 'No tasks scheduled for tomorrow.',
    },
    {
      key: 'thisWeek',
      title: 'This Week',
      subtitle: 'Approaching deadlines within the next 7 days',
      items: groups.thisWeek,
      emptyText: 'No deadlines coming up in the next week.',
    },
    {
      key: 'later',
      title: 'Later',
      subtitle: 'Tasks due beyond 7 days or without a set date',
      items: groups.later,
      emptyText: 'No long-term tasks queued right now.',
    },
  ];

  const totalPending =
    groups.overdue.length +
    groups.today.length +
    groups.tomorrow.length +
    groups.thisWeek.length +
    groups.later.length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Upcoming Tasks</h1>
          <p className="page-subheading">
            Pending tasks grouped chronologically so approaching deadlines stand out.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => onOpenNewTask()}>
          <PlusIcon size={18} />
          Add Task
        </button>
      </div>

      {totalPending === 0 ? (
        <section className="card">
          <EmptyState
            icon={ClockIcon}
            title="You are completely caught up!"
            description="There are no pending tasks with upcoming deadlines. Add a new task to stay organized."
            actionLabel="Add Upcoming Task"
            onAction={() => onOpenNewTask()}
          />
        </section>
      ) : (
        <>
          {groups.overdue.length > 0 && (
            <section className="card group-section" style={{ borderColor: 'var(--danger-border)' }}>
              <div className="group-header">
                <div className="group-title-wrap">
                  <AlertIcon size={19} style={{ color: 'var(--danger)' }} />
                  <h2 className="group-title" style={{ color: 'var(--danger)' }}>
                    Overdue
                  </h2>
                  <span className="group-count danger">{groups.overdue.length}</span>
                </div>
                <span className="card-subtitle">Past their scheduled deadline</span>
              </div>
              <div className="task-list">
                {groups.overdue.map((task) => (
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
            </section>
          )}

          {sections.map((section) => (
            <section key={section.key} className="card group-section">
              <div className="group-header">
                <div className="group-title-wrap">
                  <h2 className="group-title">{section.title}</h2>
                  <span className="group-count">{section.items.length}</span>
                </div>
                <span className="card-subtitle">{section.subtitle}</span>
              </div>

              {section.items.length === 0 ? (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '6px 0' }}>
                  {section.emptyText}
                </p>
              ) : (
                <div className="task-list">
                  {section.items.map((task) => (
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
          ))}
        </>
      )}
    </>
  );
}
