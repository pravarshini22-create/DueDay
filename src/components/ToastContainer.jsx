import { CheckCircleIcon, CloseIcon, InfoIcon, AlertIcon } from './Icons';

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div
      className="toast-region"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertIcon
            : toast.type === 'info'
              ? InfoIcon
              : CheckCircleIcon;

        return (
          <div
            key={toast.id}
            className={`toast ${toast.type || 'success'}`}
            role="status"
          >
            <span className="toast-icon">
              <Icon size={18} />
            </span>
            <span className="toast-text">{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <CloseIcon size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
