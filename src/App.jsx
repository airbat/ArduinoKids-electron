import { useState, useRef, useCallback, useEffect } from 'react';
import BlocklyEditor from './components/BlocklyEditor';
import CodePanel from './components/CodePanel';
import ExamplePicker from './components/ExamplePicker';
import ProjectPicker from './components/ProjectPicker';
import SerialMonitor from './components/SerialMonitor';
import FlashPanel from './components/FlashPanel';
import BoardPanel from './components/BoardPanel';
import TutorialPanel from './components/TutorialPanel';
import SidePanel from './components/SidePanel';
import ImportReportModal from './components/ImportReportModal';
import ConfirmModal from './components/ConfirmModal';
import { examples } from './utils/examples';
import {
  BookOpen,
  ChevronDown,
  Cpu,
  FileText,
  FolderOpen,
  PanelRightOpen,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { exportProjectPayload, importProjectPayload } from './storage/projects';
import { useProjects } from './hooks/useProjects';
import { useBoardConnection } from './hooks/useBoardConnection';
import { clearImportReports, listImportReports, saveImportReport } from './storage/importReports';
import { SUPPORTED_LOCALES, t } from './i18n';
import { downloadBlob } from './utils/fileExchange';
import './App.css';

export default function App() {
  const defaultExample = examples.find((entry) => entry.id === 'empty') || examples[0];
  const [code, setCode] = useState('// Ajoute des blocs pour voir le code !');
  const [xmlToLoad, setXmlToLoad] = useState(defaultExample.xml);
  const [showExamples, setShowExamples] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [showPanel, setShowPanel] = useState(true);
  const [sideTab, setSideTab] = useState('code');
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [workspaceResetKey, setWorkspaceResetKey] = useState(0);
  const { projects, save: persistProject, remove: removeProject, refresh: refreshProjects } = useProjects();
  const board = useBoardConnection();
  const [currentXml, setCurrentXml] = useState(defaultExample.xml);
  const [locale, setLocale] = useState('fr');
  const [importReports, setImportReports] = useState(() => listImportReports());
  const [showImportReport, setShowImportReport] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);
  const confirmResolveRef = useRef(null);
  const importRef = useRef(null);
  const fileMenuRef = useRef(null);

  const handleLoadExample = (ex) => setXmlToLoad(ex.xml);

  const openModal = useCallback((opts) => new Promise((resolve) => {
    confirmResolveRef.current = resolve;
    setConfirmModal({ ...opts });
  }), []);

  const handleModalConfirm = (value) => {
    const resolve = confirmResolveRef.current;
    confirmResolveRef.current = null;
    setConfirmModal(null);
    if (resolve) resolve(value);
  };

  const handleModalCancel = () => {
    const resolve = confirmResolveRef.current;
    confirmResolveRef.current = null;
    setConfirmModal(null);
    if (resolve) resolve(null);
  };

  useEffect(() => {
    if (!fileMenuOpen) return undefined;
    const close = (event) => {
      if (fileMenuRef.current && !fileMenuRef.current.contains(event.target)) {
        setFileMenuOpen(false);
      }
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [fileMenuOpen]);

  const closeFileMenu = () => setFileMenuOpen(false);

  const handleSaveProject = async () => {
    closeFileMenu();
    const name = await openModal({
      title: 'Sauvegarder',
      message: 'Nom du projet',
      inputLabel: 'Mon projet Arduino',
      inputDefault: 'Mon projet Arduino',
    });
    if (!name) return;
    const trimmed = (typeof name === 'string' ? name : '').trim() || 'Mon projet Arduino';
    await persistProject(trimmed, currentXml);
  };

  const handleLoadProject = (project) => {
    setXmlToLoad(project.xml);
  };

  const handleDeleteProject = async (projectId) => {
    await removeProject(projectId);
  };

  const handleExportProject = () => {
    closeFileMenu();
    const payload = exportProjectPayload({
      name: 'Projet exporte',
      xml: currentXml,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    downloadBlob(`${payload.name.replace(/\s+/g, '_').toLowerCase()}.json`, blob);
  };

  const handleImportProject = async (event) => {
    closeFileMenu();
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const content = await file.text();
      const project = importProjectPayload(content, { fileName: file.name });
      await refreshProjects();
      setXmlToLoad(project.xml);
      if (project.importReport) {
        const savedReport = saveImportReport({
          fileName: file.name,
          importedAt: new Date().toISOString(),
          report: project.importReport,
        });
        setImportReports((prev) => [savedReport, ...prev].slice(0, 50));
        setShowImportReport(true);
      }
    } catch (error) {
      await openModal({ title: 'Erreur d\'import', message: `Import impossible : ${error.message}` });
    }
  };

  const handleClear = async () => {
    const ok = await openModal({ title: 'Effacer', message: 'Effacer tous les blocs ?' });
    if (!ok) return;
    setXmlToLoad(defaultExample.xml);
    setCurrentXml(defaultExample.xml);
    setWorkspaceResetKey((key) => key + 1);
  };

  const openSidePanel = (tab) => {
    setSideTab(tab);
    setShowPanel(true);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <div className="logo"><Cpu size={28} strokeWidth={1.5} /></div>
          <div className="brand-text">
            <span className="brand-name">Arduino<span className="brand-accent">Kids</span></span>
            <span className="brand-tagline">{t(locale, 'ui.appTagline')}</span>
          </div>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-example" onClick={() => setShowExamples(true)}>
            <BookOpen size={16} aria-hidden />
            {t(locale, 'ui.examples')}
          </button>

          <div className="header-menu" ref={fileMenuRef}>
            <button
              type="button"
              className={`btn btn-toggle ${fileMenuOpen ? 'active' : ''}`}
              aria-expanded={fileMenuOpen}
              aria-haspopup="menu"
              onClick={() => setFileMenuOpen((open) => !open)}
            >
              {t(locale, 'ui.fileMenu')}
              <ChevronDown size={16} aria-hidden />
            </button>
            {fileMenuOpen && (
              <div className="header-menu-dropdown" role="menu">
                <button type="button" role="menuitem" className="header-menu-item" onClick={handleSaveProject}>
                  <Save size={16} aria-hidden />
                  {t(locale, 'ui.save')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="header-menu-item"
                  onClick={() => { closeFileMenu(); refreshProjects(); setShowProjects(true); }}
                >
                  <FolderOpen size={16} aria-hidden />
                  {t(locale, 'ui.load')}
                </button>
                <button type="button" role="menuitem" className="header-menu-item" onClick={handleExportProject}>
                  <Upload size={16} aria-hidden />
                  {t(locale, 'ui.export')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="header-menu-item"
                  onClick={() => { closeFileMenu(); importRef.current?.click(); }}
                >
                  <Upload size={16} aria-hidden />
                  {t(locale, 'ui.import')}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`btn btn-toggle ${showImportReport ? 'active' : ''}`}
            onClick={() => setShowImportReport((v) => !v)}
            aria-label={t(locale, 'ui.importReport')}
            title={t(locale, 'ui.importReport')}
          >
            <FileText size={16} aria-hidden />
            <span className="btn-label-short">{t(locale, 'ui.importReportShort')}</span>
          </button>

          <button
            type="button"
            className="btn btn-clear"
            onClick={handleClear}
            aria-label={t(locale, 'ui.clearWorkspace')}
            title={t(locale, 'ui.clearWorkspace')}
          >
            <Trash2 size={16} aria-hidden />
            {t(locale, 'ui.clear')}
          </button>

          <label className="btn btn-toggle locale-select" htmlFor="locale-select">
            {t(locale, 'ui.language')}
            <select
              id="locale-select"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              aria-label={t(locale, 'ui.language')}
            >
              {SUPPORTED_LOCALES.map((entry) => (
                <option key={entry} value={entry}>{entry.toUpperCase()}</option>
              ))}
            </select>
          </label>

          <input
            ref={importRef}
            type="file"
            accept=".json,.xml,.ino"
            className="sr-only"
            onChange={handleImportProject}
          />
        </div>
      </header>

      <main className="workspace">
        <div className={`editor-zone ${showPanel ? '' : 'full-width'}`}>
          <BlocklyEditor
            onCodeChange={setCode}
            xmlToLoad={xmlToLoad}
            workspaceResetKey={workspaceResetKey}
            onWorkspaceXmlChange={setCurrentXml}
            locale={locale}
          />
        </div>

        {showPanel ? (
          <SidePanel
            activeTab={sideTab}
            onTabChange={setSideTab}
            onClose={() => setShowPanel(false)}
            locale={locale}
          >
            {sideTab === 'board' && (
              <BoardPanel
                fqbn={board.fqbn}
                onFqbnChange={board.setFqbn}
                port={board.port}
                boards={board.boards}
                status={board.status}
                detecting={board.detecting}
                onDetect={board.detect}
                onSelectBoard={board.selectBoard}
              />
            )}
            {sideTab === 'serial' && (
              <SerialMonitor port={board.port} usbFilter={board.usbFilter} />
            )}
            {sideTab === 'flash' && (
              <FlashPanel code={code} fqbn={board.fqbn} port={board.port} />
            )}
            {sideTab === 'tutorial' && <TutorialPanel currentXml={currentXml} />}
            {sideTab === 'code' && <CodePanel code={code} locale={locale} />}
          </SidePanel>
        ) : (
          <button
            type="button"
            className="side-panel-reopen"
            onClick={() => openSidePanel('code')}
            aria-label={t(locale, 'ui.showPanel')}
            title={t(locale, 'ui.showPanel')}
          >
            <PanelRightOpen size={20} strokeWidth={2} />
          </button>
        )}
      </main>

      <footer className="status-bar">
        <span>{t(locale, 'ui.ready')}</span>
        <span>{t(locale, 'ui.hint')}</span>
        <span>ArduinoKids v1.0</span>
      </footer>

      {showExamples && (
        <ExamplePicker
          onSelect={handleLoadExample}
          onClose={() => setShowExamples(false)}
          locale={locale}
        />
      )}

      {showProjects && (
        <ProjectPicker
          projects={projects}
          onSelect={handleLoadProject}
          onDelete={handleDeleteProject}
          onClose={() => setShowProjects(false)}
        />
      )}

      {showImportReport && importReports.length > 0 && (
        <ImportReportModal
          reports={importReports}
          onClose={() => setShowImportReport(false)}
          onClearHistory={() => {
            clearImportReports();
            setImportReports([]);
            setShowImportReport(false);
          }}
        />
      )}

      {confirmModal && (
        <ConfirmModal
          title={confirmModal.title}
          message={confirmModal.message}
          inputLabel={confirmModal.inputLabel}
          inputDefault={confirmModal.inputDefault}
          onConfirm={handleModalConfirm}
          onCancel={
            confirmModal.inputLabel || (confirmModal.message && confirmModal.message.includes('?'))
              ? handleModalCancel
              : null
          }
        />
      )}
    </div>
  );
}
