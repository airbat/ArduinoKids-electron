import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function useFocusTrap(containerRef, isActive) {
  useEffect(() => {
    if (!isActive) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;
    const previouslyFocused = document.activeElement;
    const focusables = () => Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
      .filter((el) => !el.hasAttribute('aria-hidden'));

    const initial = focusables()[0];
    if (initial instanceof HTMLElement) initial.focus();

    const handleKey = (event) => {
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    container.addEventListener('keydown', handleKey);
    return () => {
      container.removeEventListener('keydown', handleKey);
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, isActive]);
}

/**
 * Modal accessible remplaçant window.confirm/prompt/alert :
 * - rendu via createPortal (hors de l'arbre applicatif)
 * - focus trap + restauration du focus
 * - Escape ferme la modale
 */
export default function ConfirmModal({ title, message, onConfirm, onCancel, inputLabel, inputDefault }) {
  const [value, setValue] = useState(inputDefault ?? '');
  const containerRef = useRef(null);

  useFocusTrap(containerRef, true);

  const handleConfirm = useCallback(() => {
    onConfirm(inputLabel ? value : true);
  }, [inputLabel, onConfirm, value]);

  const handleCancel = useCallback(() => {
    if (onCancel) onCancel();
  }, [onCancel]);

  useEffect(() => {
    const handler = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleCancel();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [handleCancel]);

  const body = (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={handleCancel}
    >
      <div
        ref={containerRef}
        className="modal modal--confirm"
        onClick={(e) => e.stopPropagation()}
      >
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
              <button type="button" className="btn btn-toggle" onClick={handleCancel}>Annuler</button>
            )}
            <button type="button" className="btn btn-example" onClick={handleConfirm} aria-label="Confirmer">OK</button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(body, document.body);
}
