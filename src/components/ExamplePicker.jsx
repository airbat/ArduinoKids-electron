import { useState } from 'react';
import { ArrowLeft, ChevronRight, X } from 'lucide-react';
import { exampleCategories } from '../utils/examples';
import { t } from '../i18n';

function segmentLabels(locale, cat) {
  const keys = cat.segmentKeys ?? [cat.labelKey];
  return keys.map((k) => t(locale, k));
}

export default function ExamplePicker({ onSelect, onClose, locale = 'fr' }) {
  const [stack, setStack] = useState(() => [
    { type: 'menu', items: exampleCategories, breadcrumbLabels: [] },
  ]);

  const top = stack[stack.length - 1];

  const goInto = (cat) => {
    const parentLabels = top.breadcrumbLabels;
    const extra = segmentLabels(locale, cat);
    const nextBreadcrumb = [...parentLabels, ...extra];

    if (cat.children?.length) {
      setStack((s) => [...s, { type: 'menu', items: cat.children, breadcrumbLabels: nextBreadcrumb }]);
    } else if (cat.examples !== undefined) {
      setStack((s) => [...s, { type: 'examples', category: cat, breadcrumbLabels: nextBreadcrumb }]);
    }
  };

  const goBack = () => {
    if (stack.length <= 1) onClose();
    else setStack((s) => s.slice(0, -1));
  };

  const behind = stack.length > 1 ? stack[stack.length - 2] : null;

  return (
    <div className="example-picker-windows">
      {behind ? (
        <div className="modal-overlay example-picker-overlay-behind" aria-hidden>
          <div className="modal modal--examples modal--examples-behind">
            <div className="modal-header modal-header--examples">
              <div className="modal-header-text">
                <h2>{t(locale, 'ui.chooseExample')}</h2>
                <p className="example-breadcrumb">
                  {behind.breadcrumbLabels.length > 0
                    ? behind.breadcrumbLabels.join(' / ')
                    : t(locale, 'examples.breadcrumbHome')}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      <div className={`modal-overlay example-picker-overlay-front${behind ? ' has-behind' : ''}`} onClick={onClose}>
      <div
        className={`modal modal--examples${stack.length > 1 ? ' modal--examples-drilled' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header modal-header--examples">
          <div className="modal-header-text">
            <h2>{t(locale, 'ui.chooseExample')}</h2>
            <p className="example-breadcrumb" aria-live="polite">
              {top.breadcrumbLabels.length > 0
                ? top.breadcrumbLabels.join(' / ')
                : t(locale, 'examples.breadcrumbHome')}
            </p>
          </div>
          <div className="modal-header-actions">
            {stack.length > 1 ? (
              <button type="button" className="btn-example-back" onClick={goBack}>
                <ArrowLeft size={18} aria-hidden />
                <span>{t(locale, 'ui.backExamples')}</span>
              </button>
            ) : null}
            <button type="button" className="modal-close" onClick={onClose} aria-label={t(locale, 'ui.closePicker')}>
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="modal-body modal-body--examples">
          <p className="modal-subtitle">{t(locale, 'ui.clickExample')}</p>

          <div className="example-picker-pane" key={stack.length}>
          {top.type === 'menu' ? (
            <ul className="example-nav-list">
              {top.items.map((cat) => {
                const hasTarget = Boolean(cat.children?.length) || cat.examples !== undefined;
                const isEmptyLeaf = !cat.children?.length && Array.isArray(cat.examples) && cat.examples.length === 0;
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      className={`example-nav-row${!hasTarget || isEmptyLeaf ? ' is-disabled' : ''}`}
                      disabled={!hasTarget || isEmptyLeaf}
                      onClick={() => goInto(cat)}
                    >
                      <span className="example-nav-row-title">{t(locale, cat.labelKey)}</span>
                      <ChevronRight size={20} className="example-nav-row-chevron" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {top.type === 'examples' ? (
            top.category.examples.length === 0 ? (
              <p className="example-category-empty">
                {top.category.emptyHintKey ? t(locale, top.category.emptyHintKey) : '—'}
              </p>
            ) : (
              <div className="example-grid example-grid--with-thumb">
                {top.category.examples.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    className="example-card"
                    onClick={() => {
                      onSelect(ex);
                      onClose();
                    }}
                  >
                    {ex.imageUrl ? (
                      <div className="example-card-thumb">
                        <img
                          src={ex.imageUrl}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.closest('.example-card-thumb')?.classList.add('is-hidden');
                          }}
                        />
                        {ex.imageCredit ? (
                          <span className="example-card-credit">
                            {t(locale, 'examples.photoCredit')} : {ex.imageCredit}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="example-card-text">
                      <div className="example-name">{ex.name}</div>
                      <div className="example-desc">{ex.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : null}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
