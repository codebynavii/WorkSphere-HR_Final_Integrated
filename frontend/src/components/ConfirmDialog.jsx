import Modal from './Modal';

export default function ConfirmDialog({
  show, onClose, onConfirm, title = 'Please confirm', message,
  confirmLabel = 'Confirm', confirmVariant = 'danger', loading = false,
}) {
  return (
    <Modal
      show={show}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button type="button" className="btn btn-ws-outline" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-${confirmVariant}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="mb-0 text-muted">{message}</p>
    </Modal>
  );
}
