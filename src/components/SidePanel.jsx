import { Code2, Cpu, GraduationCap, PanelRightClose, Terminal, Zap } from 'lucide-react';
import { t } from '../i18n';

const TABS = [
  { id: 'code', icon: Code2, labelKey: 'ui.tabCode' },
  { id: 'board', icon: Cpu, labelKey: 'ui.tabBoard' },
  { id: 'serial', icon: Terminal, labelKey: 'ui.tabSerial' },
  { id: 'flash', icon: Zap, labelKey: 'ui.tabFlash' },
  { id: 'tutorial', icon: GraduationCap, labelKey: 'ui.tabTutorial' },
];

export default function SidePanel({ activeTab, onTabChange, onClose, locale, children }) {
  return (
    <aside className="side-panel" aria-label={t(locale, 'ui.sidePanel')}>
      <nav className="side-panel-tabs" role="tablist" aria-label={t(locale, 'ui.sidePanelTabs')}>
        {TABS.map(({ id, icon: Icon, labelKey }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`side-tab-${id}`}
            aria-selected={activeTab === id}
            aria-controls={`side-panel-${id}`}
            className={`side-panel-tab ${activeTab === id ? 'is-active' : ''}`}
            onClick={() => onTabChange(id)}
          >
            <Icon size={17} strokeWidth={2} aria-hidden />
            <span>{t(locale, labelKey)}</span>
          </button>
        ))}
        <button
          type="button"
          className="side-panel-close"
          onClick={onClose}
          aria-label={t(locale, 'ui.hidePanel')}
          title={t(locale, 'ui.hidePanel')}
        >
          <PanelRightClose size={18} strokeWidth={2} />
        </button>
      </nav>
      <div
        className="side-panel-body"
        role="tabpanel"
        id={`side-panel-${activeTab}`}
        aria-labelledby={`side-tab-${activeTab}`}
      >
        {children}
      </div>
    </aside>
  );
}
