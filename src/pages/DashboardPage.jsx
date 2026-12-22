import {
  formatTodayHeading,
  getDeadlineBadgeInfo,
  isDueToday,
  isTaskOverdue,
  sortByDeadlineAsc,
} from '../utils/dateUtils';
import {
  AlertIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  ClockIcon,
  LayersIcon,
  PlusIcon,
} from '../components/Icons';
import { StatCard } from '../components/StatCard';
import { TaskCard } from '../components/TaskCard';
import { EmptyState } from '../components/EmptyState';

function getGreetingByHour() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage({
  tasks,
  categoriesMap,
  stats,
  settings,
  userName,
  onNavigate,
  onOpenNewTask,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
}) {
  const greeting = getGreetingByHour();
  const displayName = userName?.trim() || 'there';

  const todaysTasks = tasks
    .filter((t) => isDueToday(t))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
      return sortByDeadlineAsc(a, b);
    });

  const upcomingDeadlines = tasks
    .filter((t) => t.status === 'pending' && t.deadlineDate)
    .sort(sortByDeadlineAsc)
    .slice(0, 6);

  const overdueTodayCount = tasks.filter((t) => isTaskOverdue(t)).length;

  return (
    <>
      {/* Welcome Banner */}
      <section className="welcome-banner" aria-label="Welcome summary">
        <div>
          <div className="welcome-date">
            <CalendarIcon size={14} />
            {formatTodayHeading()}
          </div>
          <h1 className="welcome-title">
            {greeting}, {displayName}!
          </h1>
          <p className="welcome-subtitle">
            {stats.total === 0
              ? 'Your personal workspace is ready. Create your first task to start tracking deadlines.'
              : stats.pending === 0
                ? 'Everything on your list is complete. Enjoy the momentum!'
                : stats.overdue > 0
                  ? `You have ${stats.pending} pending ${stats.pending === 1 ? 'task' : 'tasks'}, including ${stats.overdue} overdue ${stats.overdue === 1 ? 'deadline' : 'deadlines'} needing attention.`
                  : `You have ${stats.pending} pending ${stats.pending === 1 ? 'task' : 'tasks'} and ${todaysTasks.filter((t) => t.status === 'pending').length} due today.`}
          </p>
        </div>
        <div className="welcome-actions">
          <button type="button" className="btn btn-banner" onClick={() => onOpenNewTask()}>
            <PlusIcon size={18} />
            Quick Add Task
          </button>
        </div>
      </section>

      {/* Summary Stat Cards */}
      <section className="stats-grid" aria-label="Task statistics">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          footnote={`${stats.categories} active categories`}
          icon={LayersIcon}
          variant="total"
          onClick={() => onNavigate('tasks', { status: 'all' })}
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          footnote={`${stats.completionRate}% completion rate`}
          icon={CheckCircleIcon}
          variant="completed"
          onClick={() => onNavigate('completed')}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          footnote={`${todaysTasks.filter((t) => t.status === 'pending').length} due today`}
          icon={ClockIcon}
          variant="pending"
          onClick={() => onNavigate('tasks', { status: 'pending' })}
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          footnote={overdueTodayCount > 0 ? 'Requires immediate focus' : 'All caught up'}
          icon={AlertIcon}
          variant="overdue"
          onClick={() => onNavigate('tasks', { status: 'overdue' })}
        />
      </section>

      {/* Task Completion Progress */}
      <section className="card progress-card" aria-label="Task completion progress">
        <div className="progress-header">
          <div>
            <h2 className="card-title">Task Completion Progress</h2>
            <p className="card-subtitle">
              Automatic summary across all tasks saved in DueDay
            </p>
          </div>
          <span className="progress-pct">{stats.completionRate}%</span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={stats.completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion progress"
        >
          <div
            className="progress-fill"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>

        <div className="progress-meta">
          <div className="progress-pills">
            <span className="progress-pill">
              <span className="dot" style={{ background: 'var(--success)' }} />
              {stats.completed} Completed
            </span>
            <span className="progress-pill">
              <span className="dot" style={{ background: 'var(--info)' }} />
              {stats.pending - stats.overdue} On Track
            </span>
            <span className="progress-pill">
              <span className="dot" style={{ background: 'var(--danger)' }} />
              {stats.overdue} Overdue
            </span>
          </div>
          <span>
            {stats.completed} / {stats.total} tasks completed
          </span>
        </div>
      </section>

      {/* Today's Tasks & Upcoming Deadlines */}
      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Today&apos;s Tasks</h2>
              <p className="card-subtitle">
                {todaysTasks.length === 0
                  ? 'No tasks scheduled for today'
                  : `${todaysTasks.length} ${todaysTasks.length === 1 ? 'task' : 'tasks'} with today's deadline`}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('tasks', { status: 'all' })}
            >
              View All
              <ChevronRightIcon size={15} />
            </button>
          </div>

          {todaysTasks.length === 0 ? (
            <EmptyState
              icon={CalendarIcon}
              title="Clear schedule today"
              description="You don't have any tasks due today. Add one to keep your day structured."
              actionLabel="Add Task for Today"
              onAction={() => onOpenNewTask()}
            />
          ) : (
            <div className="task-list">
              {todaysTasks.map((task) => (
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

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Upcoming Deadlines</h2>
              <p className="card-subtitle">Next pending items sorted by due date</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('upcoming')}
            >
              See Schedule
              <ChevronRightIcon size={15} />
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <EmptyState
              icon={ClockIcon}
              title="No upcoming deadlines"
              description="Create a task with a deadline date to see it highlighted here."
            />
          ) : (
            <div className="task-list">
              {upcomingDeadlines.map((task) => {
                const badge = getDeadlineBadgeInfo(task, settings.timeFormat);
                const category = categoriesMap[task.categoryId];
                return (
                  <div key={task.id} className="deadline-item">
                    <div className="deadline-info">
                      <span className="deadline-title">{task.title}</span>
                      <div className="deadline-sub">
                        {category && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <span
                              className="dot"
                              style={{ backgroundColor: category.color }}
                              aria-hidden="true"
                            />
                            {category.name}
                          </span>
                        )}
                        <span style={{ textTransform: 'capitalize' }}>
                          {task.priority} priority
                        </span>
                      </div>
                    </div>
                    <span className={`badge badge-deadline ${badge.variant}`}>
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
