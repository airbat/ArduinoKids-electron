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
      aria-label={title}
      onClick={onCancel}
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        {message && <p>{message}</p>}
        {inputLabel && (
          <input
            className="serial-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={inputLabel}
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm(); }}
          />
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
          {onCancel && (
            <button type="button" className="btn btn-toggle" onClick={onCancel}>Annuler</button>
          )}
          <button type="button" className="btn btn-example" onClick={handleConfirm} aria-label="Modal OK">OK</button>
        </div>
      </div>
    </div>
  );
}
