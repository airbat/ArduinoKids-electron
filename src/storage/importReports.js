export const IMPORT_REPORTS_KEY = 'arduinokids.importReports.v1';
const MAX_REPORTS = 50;

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function normalizeReport(entry) {
  if (!entry || typeof entry !== 'object') return null;
  if (!entry.report || typeof entry.report !== 'object') return null;
  return {
    id: entry.id || `import-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    fileName: entry.fileName || 'sketch.ino',
    importedAt: entry.importedAt || nowIso(),
    report: {
      totalBlocks: Number(entry.report.totalBlocks || 0),
      nativeBlocks: Number(entry.report.nativeBlocks || 0),
      rawCodeBlocks: Number(entry.report.rawCodeBlocks || 0),
      rawExpressionBlocks: Number(entry.report.rawExpressionBlocks || 0),
      nativeCoverage: Number(entry.report.nativeCoverage || 0),
      rawCodeSamples: Array.isArray(entry.report.rawCodeSamples) ? entry.report.rawCodeSamples : [],
      rawExpressionSamples: Array.isArray(entry.report.rawExpressionSamples) ? entry.report.rawExpressionSamples : [],
    },
  };
}

function writeReports(reports) {
  localStorage.setItem(IMPORT_REPORTS_KEY, JSON.stringify(reports));
}

export function listImportReports() {
  const raw = localStorage.getItem(IMPORT_REPORTS_KEY);
  if (!raw) return [];
  const parsed = safeParse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.map(normalizeReport).filter(Boolean);
}

export function saveImportReport(entry) {
  const normalized = normalizeReport(entry);
  if (!normalized) {
    throw new Error('Rapport d import invalide');
  }
  const next = [normalized, ...listImportReports()].slice(0, MAX_REPORTS);
  writeReports(next);
  return normalized;
}

export function clearImportReports() {
  localStorage.removeItem(IMPORT_REPORTS_KEY);
}
