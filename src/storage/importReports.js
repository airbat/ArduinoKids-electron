export const IMPORT_REPORTS_KEY = 'arduinokids.importReports.v1';
const MAX_REPORTS = 50;
const MAX_SAMPLE_LENGTH = 200;
const MAX_SAMPLES_PER_KIND = 10;

function truncateSample(value) {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return clean.length > MAX_SAMPLE_LENGTH ? `${clean.slice(0, MAX_SAMPLE_LENGTH)}…` : clean;
}

function truncateSamples(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.slice(0, MAX_SAMPLES_PER_KIND).map(truncateSample).filter(Boolean);
}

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
      rawCodeSamples: truncateSamples(entry.report.rawCodeSamples),
      rawExpressionSamples: truncateSamples(entry.report.rawExpressionSamples),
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
