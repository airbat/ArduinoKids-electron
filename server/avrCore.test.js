import { describe, expect, it, vi } from 'vitest';
import {
  REQUIRED_AVR_CORE,
  REQUIRED_LIBS,
  avrCoreInstalledFromCoreList,
  ensureAvrCore,
} from './avrCore.js';

describe('avrCoreInstalledFromCoreList', () => {
  it('détecte arduino:avr dans le JSON actuel', () => {
    expect(avrCoreInstalledFromCoreList(JSON.stringify({
      platforms: [{ id: 'arduino:avr', installed: '1.8.6' }],
    }))).toBe(true);
  });

  it('signale l’absence de plateforme', () => {
    expect(avrCoreInstalledFromCoreList('{"platforms":[]}')).toBe(false);
    expect(avrCoreInstalledFromCoreList('not json')).toBe(false);
  });
});

describe('ensureAvrCore', () => {
  it('ne réinstalle pas si le core est déjà là', async () => {
    const run = vi.fn(async () => ({
      stdout: JSON.stringify({ platforms: [{ id: REQUIRED_AVR_CORE }] }),
      stderr: '',
    }));
    await expect(ensureAvrCore(run)).resolves.toEqual({ skipped: true });
    expect(run).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith(['core', 'list', '--format', 'json']);
  });

  it('installe le core et les bibliothèques si besoin', async () => {
    const run = vi.fn(async (args) => {
      if (args[0] === 'core' && args[1] === 'list') {
        return { stdout: '{"platforms":[]}', stderr: '' };
      }
      return { stdout: 'ok', stderr: '' };
    });
    await expect(ensureAvrCore(run)).resolves.toEqual({ skipped: false });
    const commands = run.mock.calls.map((call) => call[0].join(' '));
    expect(commands).toContain(`core install ${REQUIRED_AVR_CORE}`);
    expect(commands.some((line) => line.startsWith('lib install '))).toBe(true);
    expect(REQUIRED_LIBS.length).toBeGreaterThan(0);
  });
});
