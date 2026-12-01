export function ConfirmModal({ open, title, message, confirmLabel = 'Delete', busy = false, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div className="modal-box">
        <h3 id="confirm-modal-title">{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-light" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SuccessPopup({ open, title = 'Success', message, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="success-popup-title">
      <div className="modal-box modal-success">
        <div className="success-badge">&#10003;</div>
        <h3 id="success-popup-title">{title}</h3>
        <p>{message}</p>
        <div className="modal-actions center">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
