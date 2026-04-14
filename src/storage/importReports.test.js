import { beforeEach, describe, expect, it } from 'vitest';
import {
  IMPORT_REPORTS_KEY,
  clearImportReports,
  listImportReports,
  saveImportReport,
} from './importReports';

describe('import reports storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('sauvegarde et liste un rapport', () => {
    saveImportReport({
      fileName: 'blink.ino',
      report: {
        totalBlocks: 10,
        nativeBlocks: 8,
        rawCodeBlocks: 1,
        rawExpressionBlocks: 1,
        nativeCoverage: 80,
        rawCodeSamples: ['customCall();'],
        rawExpressionSamples: ['a ? b : c'],
      },
    });
    const reports = listImportReports();
    expect(reports).toHaveLength(1);
    expect(reports[0].fileName).toBe('blink.ino');
    expect(reports[0].report.nativeBlocks).toBe(8);
  });

  it('vide l historique', () => {
    saveImportReport({
      fileName: 'x.ino',
      report: { totalBlocks: 1, nativeBlocks: 1, rawCodeBlocks: 0, rawExpressionBlocks: 0, nativeCoverage: 100 },
    });
    clearImportReports();
    expect(listImportReports()).toHaveLength(0);
    expect(localStorage.getItem(IMPORT_REPORTS_KEY)).toBeNull();
  });
});
