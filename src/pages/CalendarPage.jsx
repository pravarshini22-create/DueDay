import { useMemo, useState } from 'react';
import {
  buildCalendarDays,
  formatDate,
  sortByDeadlineAsc,
  toDateKey,
} from '../utils/dateUtils';
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from '../components/Icons';
import { TaskCard } from '../components/TaskCard';
import { EmptyState } from '../components/EmptyState';

export function CalendarPage({
  tasks,
  categoriesMap,
  settings,
  onOpenNewTask,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(today));

  const weekdays =
    settings.weekStartsOn === 'monday'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarDays = useMemo(
    () => buildCalendarDays(viewYear, viewMonth, settings.weekStartsOn),
    [viewYear, viewMonth, settings.weekStartsOn]
  );

  // Group tasks by deadline YYYY-MM-DD key
  const tasksByDate = useMemo(() => {
    const map = {};
    for (const task of tasks) {
      if (!task.deadlineDate) continue;
      if (!map[task.deadlineDate]) map[task.deadlineDate] = [];
      map[task.deadlineDate].push(task);
    }
    for (const key of Object.keys(map)) {
      map[key].sort(sortByDeadlineAsc);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate[selectedDateKey] || [];

  const monthHeading = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toDateKey(now));
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Calendar</h1>
          <p className="page-subheading">
            Browse deadlines across the month and click any date to inspect or add tasks.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onOpenNewTask(selectedDateKey)}
        >
          <PlusIcon size={18} />
          Add Task on {formatDate(selectedDateKey, { includeYear: false, friendly: true })}
        </button>
      </div>

      <div className="calendar-layout">
        {/* Monthly Grid */}
        <section className="card" aria-label="Monthly task calendar">
          <div className="calendar-toolbar">
            <h2 className="calendar-month-title">{monthHeading}</h2>
            <div className="calendar-nav">
              <button type="button" className="btn btn-secondary btn-sm" onClick={goToday}>
                Today
              </button>
              <button
                type="button"
                className="icon-btn sm"
                onClick={goPrevMonth}
                aria-label="Previous month"
                title="Previous month"
              >
                <ChevronLeftIcon size={17} />
              </button>
              <button
                type="button"
                className="icon-btn sm"
                onClick={goNextMonth}
                aria-label="Next month"
                title="Next month"
              >
                <ChevronRightIcon size={17} />
              </button>
            </div>
          </div>

          <div className="calendar-grid" role="grid" aria-label={monthHeading}>
            {weekdays.map((day) => (
              <div key={day} className="calendar-weekday">
                {day}
              </div>
            ))}

            {calendarDays.map((cell) => {
              const dayTasks = tasksByDate[cell.dateKey] || [];
              const isSelected = cell.dateKey === selectedDateKey;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  className={`calendar-day ${!cell.isCurrentMonth ? 'outside' : ''} ${
                    cell.isToday ? 'is-today' : ''
                  } ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  aria-label={`${formatDate(cell.dateKey)}, ${dayTasks.length} ${
                    dayTasks.length === 1 ? 'task' : 'tasks'
                  }`}
                  aria-pressed={isSelected}
                >
                  <div className="calendar-day-num">
                    <span>{cell.dayNumber}</span>
                    {dayTasks.length > 0 && (
                      <span className="calendar-dot-count">{dayTasks.length}</span>
                    )}
                  </div>

                  {dayTasks.length > 0 && (
                    <div className="calendar-task-chips">
                      {dayTasks.slice(0, 2).map((t) => (
                        <span
                          key={t.id}
                          className={`calendar-chip ${t.priority} ${
                            t.status === 'completed' ? 'completed' : ''
                          }`}
                        >
                          {t.title}
                        </span>
                      ))}
                      {dayTasks.length > 2 && (
                        <span className="calendar-more">+{dayTasks.length - 2} more</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Date Side Panel */}
        <section className="card" aria-label="Tasks for selected date">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {formatDate(selectedDateKey, { includeYear: true, friendly: true })}
              </h2>
              <p className="card-subtitle">
                {selectedDayTasks.length === 0
                  ? 'No deadlines on this date'
                  : `${selectedDayTasks.length} ${selectedDayTasks.length === 1 ? 'task' : 'tasks'} due`}
              </p>
            </div>
            <button
              type="button"
              className="icon-btn sm"
              onClick={() => onOpenNewTask(selectedDateKey)}
              aria-label="Add task for selected date"
              title="Add task for this date"
            >
              <PlusIcon size={17} />
            </button>
          </div>

          {selectedDayTasks.length === 0 ? (
            <EmptyState
              icon={CalendarIcon}
              title="Nothing scheduled"
              description="No tasks are due on this date. Click below to plan ahead."
              actionLabel="Add Task"
              onAction={() => onOpenNewTask(selectedDateKey)}
            />
          ) : (
            <div className="task-list">
              {selectedDayTasks.map((task) => (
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
      </div>
    </>
  );
}
