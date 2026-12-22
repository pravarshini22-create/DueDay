import {
  formatDateTime,
  getDeadlineBadgeInfo,
  isTaskOverdue,
} from '../utils/dateUtils';
import {
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  EditIcon,
  RotateCcwIcon,
  TrashIcon,
} from './Icons';

export function TaskCard({
  task,
  category,
  timeFormat = '12h',
  showCompletionDate = false,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);
  const deadlineInfo = getDeadlineBadgeInfo(task, timeFormat);

  const priorityLabel =
    task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

  return (
    <article
      className={`task-card ${overdue ? 'is-overdue' : ''} ${
        isCompleted ? 'is-completed' : ''
      }`}
    >
      <button
        type="button"
        className={`task-check-btn ${isCompleted ? 'checked' : ''}`}
        onClick={() => onToggleStatus(task.id)}
        aria-label={
          isCompleted
            ? `Reopen "${task.title}"`
            : `Mark "${task.title}" as completed`
        }
        title={isCompleted ? 'Reopen task' : 'Mark as completed'}
      >
        {isCompleted && <CheckIcon size={14} strokeWidth={3} />}
      </button>

      <div className="task-body">
        <div className="task-title-row">
          <h3 className="task-title">{task.title}</h3>
          <div className="task-actions">
            {showCompletionDate && isCompleted ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onToggleStatus(task.id)}
                title="Reopen task"
              >
                <RotateCcwIcon size={14} />
                Reopen
              </button>
            ) : (
              <button
                type="button"
                className="icon-btn sm"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                title="Edit task"
              >
                <EditIcon size={15} />
              </button>
            )}
            <button
              type="button"
              className="icon-btn sm danger-hover"
              onClick={() => onDelete(task)}
              aria-label={`Delete "${task.title}"`}
              title="Delete task"
            >
              <TrashIcon size={15} />
            </button>
          </div>
        </div>

        {task.description && (
          <p className="task-description">{task.description}</p>
        )}

        <div className="task-meta">
          <span className={`badge badge-${task.priority}`}>
            {priorityLabel} Priority
          </span>

          {category && (
            <span className="badge badge-category">
              <span
                className="dot"
                style={{ backgroundColor: category.color }}
                aria-hidden="true"
              />
              {category.name}
            </span>
          )}

          <span className={`badge badge-deadline ${deadlineInfo.variant}`}>
            <CalendarIcon size={12} />
            {deadlineInfo.label}
          </span>

          {showCompletionDate && isCompleted && task.completedAt && (
            <span className="badge badge-completed-date">
              <CheckCircleIcon size={12} />
              Completed {formatDateTime(task.completedAt, timeFormat)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
