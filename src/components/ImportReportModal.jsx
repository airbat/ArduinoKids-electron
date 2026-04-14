import { X } from 'lucide-react';
import { downloadBlob } from '../utils/fileExchange';

function formatList(items) {
  if (!items || items.length === 0) return 'Aucun';
  return items.join('\n');
}

export default function ImportReportModal({ reports, onClose, onClearHistory }) {
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    reports,
  };

  const handleCopy = async () => {
    const text = JSON.stringify(exportPayload, null, 2);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard errors silently.
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    downloadBlob(`import-report-${Date.now()}.json`, blob);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal import-report-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Rapport d&apos;import .ino</h2>
          <div className="import-report-actions">
            <button className="icon-btn" onClick={handleCopy}>Copier le rapport</button>
            <button className="icon-btn" onClick={handleExportJson}>Exporter JSON</button>
            <button className="icon-btn" onClick={() => onClearHistory?.()}>Vider historique</button>
            <button className="modal-close" onClick={onClose}><X size={20} /></button>
          </div>
        </div>
        <div className="modal-body">
          <p className="modal-subtitle">
            Historique des derniers imports: conversion en blocs natifs et code brut restant.
          </p>
          {reports.map((entry) => (
            <div className="import-report-card" key={entry.id}>
              <div className="import-report-title">{entry.fileName}</div>
              <div className="import-report-date">
                {entry.importedAt ? new Date(entry.importedAt).toLocaleString() : 'Date inconnue'}
              </div>
              <div className="import-report-stats">
                <span>Total: {entry.report.totalBlocks}</span>
                <span>Natifs: {entry.report.nativeBlocks}</span>
                <span>Code brut: {entry.report.rawCodeBlocks}</span>
                <span>Expr brutes: {entry.report.rawExpressionBlocks}</span>
                <span>Couverture: {entry.report.nativeCoverage}%</span>
              </div>
              <div className="import-report-section">
                <strong>Code brut</strong>
                <pre>{formatList(entry.report.rawCodeSamples)}</pre>
              </div>
              <div className="import-report-section">
                <strong>Expressions brutes</strong>
                <pre>{formatList(entry.report.rawExpressionSamples)}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
