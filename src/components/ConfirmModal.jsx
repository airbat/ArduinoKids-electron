import { useState } from 'react';

/**
 * Modal de confirmation/saisie remplaçant window.confirm, window.prompt, window.alert.
 */
export default function ConfirmModal({ title, message, onConfirm, onCancel, inputLabel, inputDefault }) {
  const [value, setValue] = useState(inputDefault ?? '');

  const handleConfirm = () => onConfirm(inputLabel ? value : true);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div className="modal modal--confirm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="confirm-modal-title">{title}</h2>
        </div>
        <div className="modal-body">
          {message && <p className="confirm-modal-message">{message}</p>}
          {inputLabel && (
            <input
              className="serial-input confirm-modal-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={inputLabel}
              aria-label={inputLabel}
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm(); }}
            />
          )}
          <div className="modal-actions">
            {onCancel && (
              <button type="button" className="btn btn-toggle" onClick={onCancel}>Annuler</button>
            )}
            <button type="button" className="btn btn-example" onClick={handleConfirm} aria-label="Confirmer">OK</button>
          </div>
        </div>
      </div>
    </div>
  );
}
