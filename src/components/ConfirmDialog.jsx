import { useEffect, useRef } from 'react';
import { AlertIcon } from './Icons';

export function ConfirmDialog({
  isOpen,
  title = 'Confirm action',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      // Put initial focus on the safe Cancel action for destructive confirmations
      requestAnimationFrame(() => cancelBtnRef.current?.focus());
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onCancel();
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog sm"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onClose={handleClose}
    >
      <div className="dialog-body">
        <div className="confirm-icon">
          <AlertIcon size={22} />
        </div>
        <h1
          id="confirm-dialog-title"
          className="dialog-title"
          style={{ marginBottom: '8px' }}
        >
          {title}
        </h1>
        <p id="confirm-dialog-desc" className="confirm-message">
          {message}
        </p>
      </div>
      <div className="dialog-footer">
        <button
          ref={cancelBtnRef}
          type="button"
          className="btn btn-secondary"
          onClick={handleClose}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}


