import { ListChecksIcon } from './Icons';

export function EmptyState({
  icon: Icon = ListChecksIcon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={22} />
      </div>
      <div className="empty-title">{title}</div>
      {description && <p className="empty-description">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onAction}
          style={{ marginTop: '6px' }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
