import { useState, useRef, useCallback, useEffect } from 'react';
import BlocklyEditor from './components/BlocklyEditor';
import CodePanel from './components/CodePanel';
import ExamplePicker from './components/ExamplePicker';
import ProjectPicker from './components/ProjectPicker';
import SerialMonitor from './components/SerialMonitor';
import FlashPanel from './components/FlashPanel';
import TutorialPanel from './components/TutorialPanel';
import ImportReportModal from './components/ImportReportModal';
import ConfirmModal from './components/ConfirmModal';
import { examples } from './utils/examples';
import { Cpu, BookOpen, Trash2, ZoomIn, ZoomOut, RotateCcw, Save, FolderOpen, Upload } from 'lucide-react';
import { deleteProject, exportProjectPayload, importProjectPayload, listProjects, saveProject } from './storage/projects';
import { isFsStorageAvailable, listProjectsFs, saveProjectFs, deleteProjectFs } from './storage/projectsFs';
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
  const [panelMode, setPanelMode] = useState('code');
  const [projects, setProjects] = useState([]);
  const [currentXml, setCurrentXml] = useState(defaultExample.xml);
  const [locale, setLocale] = useState('fr');
  const [importReports, setImportReports] = useState(() => listImportReports());
  const [showImportReport, setShowImportReport] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);
  const confirmResolveRef = useRef(null);
  const workspaceRef = useRef(null);
  const importRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      if (isFsStorageAvailable()) {
        setProjects(await listProjectsFs());
      } else {
        setProjects(listProjects());
      }
    };
    load();
  }, []);

  const handleWorkspaceReady = useCallback((ws) => {
    workspaceRef.current = ws;
  }, []);

  const handleLoadExample = (ex) => setXmlToLoad(ex.xml);

  const refreshProjects = useCallback(async () => {
    if (isFsStorageAvailable()) {
      setProjects(await listProjectsFs());
    } else {
      setProjects(listProjects());
    }
  }, []);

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

  const handleSaveProject = async () => {
    const name = await openModal({
      title: 'Sauvegarder',
      message: 'Nom du projet',
      inputLabel: 'Mon projet Arduino',
      inputDefault: 'Mon projet Arduino',
    });
    if (!name) return;
    const trimmed = (typeof name === 'string' ? name : '').trim() || 'Mon projet Arduino';
    if (isFsStorageAvailable()) {
      await saveProjectFs(trimmed, currentXml);
    } else {
      saveProject(trimmed, currentXml);
    }
    await refreshProjects();
  };

  const handleLoadProject = (project) => {
    setXmlToLoad(project.xml);
  };

  const handleDeleteProject = async (projectId) => {
    if (isFsStorageAvailable()) {
      await deleteProjectFs(projectId);
    } else {
      deleteProject(projectId);
    }
    await refreshProjects();
  };

  const handleExportProject = () => {
    const payload = exportProjectPayload({
      name: 'Projet exporte',
      xml: currentXml,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    downloadBlob(`${payload.name.replace(/\s+/g, '_').toLowerCase()}.json`, blob);
  };

  const handleImportProject = async (event) => {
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
    if (!workspaceRef.current) return;
    const ok = await openModal({ title: 'Effacer', message: 'Effacer tous les blocs ?' });
    if (!ok) return;
    workspaceRef.current.clear();
    setCode('// Ajoute des blocs pour voir le code !');
  };

  const handleZoomIn = () => workspaceRef.current?.zoomCenter(1);
  const handleZoomOut = () => workspaceRef.current?.zoomCenter(-1);
  const handleResetView = () => {
    if (workspaceRef.current) {
      workspaceRef.current.setScale(0.9);
      workspaceRef.current.scrollCenter();
    }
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
          <label className="btn btn-toggle" htmlFor="locale-select">
            {t(locale, 'ui.language')}
            <select
              id="locale-select"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              style={{ marginLeft: 6, background: 'transparent', color: 'inherit', border: 'none' }}
            >
              {SUPPORTED_LOCALES.map((entry) => (
                <option key={entry} value={entry}>{entry.toUpperCase()}</option>
              ))}
            </select>
          </label>
          <button type="button" className="btn btn-example" onClick={() => setShowExamples(true)}>
            <BookOpen size={16} /> {t(locale, 'ui.examples')}
          </button>
          <button type="button" className="btn btn-toggle" onClick={handleSaveProject}>
            <Save size={16} /> {t(locale, 'ui.save')}
          </button>
          <button type="button" className="btn btn-toggle" onClick={() => { refreshProjects(); setShowProjects(true); }}>
            <FolderOpen size={16} /> {t(locale, 'ui.load')}
          </button>
          <button type="button" className="btn btn-toggle" onClick={handleExportProject}>
            <Upload size={16} /> {t(locale, 'ui.export')}
          </button>
          <button type="button" className="btn btn-toggle" onClick={() => importRef.current?.click()}>
            <Upload size={16} /> {t(locale, 'ui.import')}
          </button>
          <button
            type="button"
            className={`btn btn-toggle ${showImportReport ? 'active' : ''}`}
            onClick={() => setShowImportReport((v) => !v)}
          >
            🧾 Rapport import
          </button>
          <button type="button" className={`btn btn-toggle ${panelMode === 'serial' ? 'active' : ''}`} onClick={() => setPanelMode((m) => (m === 'serial' ? 'code' : 'serial'))}>
            📟 Moniteur
          </button>
          <button type="button" className={`btn btn-toggle ${panelMode === 'flash' ? 'active' : ''}`} onClick={() => setPanelMode((m) => (m === 'flash' ? 'code' : 'flash'))}>
            ⚡ Flash
          </button>
          <button type="button" className={`btn btn-toggle ${panelMode === 'tutorial' ? 'active' : ''}`} onClick={() => setPanelMode((m) => (m === 'tutorial' ? 'code' : 'tutorial'))}>
            🎓 Tutoriel
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json,.xml,.ino"
            style={{ display: 'none' }}
            onChange={handleImportProject}
          />
          <button type="button" className="btn btn-clear" onClick={handleClear}>
            <Trash2 size={16} /> {t(locale, 'ui.clear')}
          </button>
          <button
            type="button"
            className={`btn btn-toggle ${showPanel ? 'active' : ''}`}
            onClick={() => setShowPanel((p) => !p)}
          >
            {showPanel ? t(locale, 'ui.hideCode') : t(locale, 'ui.showCode')}
          </button>
        </div>
      </header>

      <main className="workspace">
        <div className={`editor-zone ${showPanel ? '' : 'full-width'}`}>
          <div className="zoom-controls">
            <button type="button" className="zoom-btn" onClick={handleZoomIn} aria-label="Agrandir" title="Agrandir"><ZoomIn size={16} /></button>
            <button type="button" className="zoom-btn" onClick={handleResetView} aria-label="Vue normale" title="Vue normale"><RotateCcw size={16} /></button>
            <button type="button" className="zoom-btn" onClick={handleZoomOut} aria-label="Réduire" title="Réduire"><ZoomOut size={16} /></button>
          </div>
          <BlocklyEditor
            onCodeChange={setCode}
            xmlToLoad={xmlToLoad}
            onWorkspaceReady={handleWorkspaceReady}
            onWorkspaceXmlChange={setCurrentXml}
            locale={locale}
          />
        </div>
        {showPanel && (
          <div className="code-zone">
            {panelMode === 'serial' && <SerialMonitor />}
            {panelMode === 'flash' && <FlashPanel code={code} />}
            {panelMode === 'tutorial' && <TutorialPanel currentXml={currentXml} />}
            {panelMode === 'code' && <CodePanel code={code} locale={locale} />}
          </div>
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
