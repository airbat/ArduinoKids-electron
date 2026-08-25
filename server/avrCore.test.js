import { describe, expect, it, vi } from 'vitest';
import {
  REQUIRED_AVR_CORE,
  REQUIRED_LIBS,
  avrCoreInstalledFromCoreList,
  ensureAvrCore,
  missingRequiredLibs,
} from './avrCore.js';

function coreListStdout() {
  return JSON.stringify({ platforms: [{ id: REQUIRED_AVR_CORE }] });
}

function libListStdout(names = REQUIRED_LIBS) {
  return JSON.stringify({
    installed_libraries: names.map((spec) => {
      const at = spec.lastIndexOf('@');
      const name = at > 0 ? spec.slice(0, at) : spec;
      const version = at > 0 ? spec.slice(at + 1) : '1.0.0';
      return { library: { name, version } };
    }),
  });
}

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

describe('missingRequiredLibs', () => {
  it('embarque Servo, extraite du cœur AVR depuis 1.8.8', () => {
    expect(REQUIRED_LIBS).toContain('Servo');
  });

  it('signale toutes les libs si la liste est vide', () => {
    expect(missingRequiredLibs('{"installed_libraries":[]}')).toEqual([...REQUIRED_LIBS]);
  });

  it('ignore les libs déjà présentes, y compris IRremote à la version demandée', () => {
    expect(missingRequiredLibs(libListStdout())).toEqual([]);
  });

  it('demande IRremote 2.8.0 si une autre version est installée', () => {
    const stdout = JSON.stringify({
      installed_libraries: [
        { library: { name: 'IRremote', version: '4.4.1' } },
        { library: { name: 'Adafruit Unified Sensor', version: '1.1.14' } },
        { library: { name: 'DHT sensor library', version: '1.4.6' } },
        { library: { name: 'MFRC522', version: '1.4.11' } },
        { library: { name: 'Keypad', version: '3.1.1' } },
        { library: { name: 'Servo', version: '1.2.1' } },
        { library: { name: 'ArduinoJson', version: '6.21.5' } },
        { library: { name: 'LiquidCrystal', version: '1.0.7' } },
        { library: { name: 'Stepper', version: '1.1.3' } },
        { library: { name: 'LedControl', version: '1.0.6' } },
        { library: { name: 'RTClib', version: '2.1.4' } },
      ],
    });
    expect(missingRequiredLibs(stdout)).toEqual(['IRremote@2.8.0']);
  });
});

describe('ensureAvrCore', () => {
  it('ne réinstalle rien si le core et les bibliothèques sont déjà là', async () => {
    const run = vi.fn(async (args) => {
      if (args[0] === 'core' && args[1] === 'list') {
        return { stdout: coreListStdout(), stderr: '' };
      }
      if (args[0] === 'lib' && args[1] === 'list') {
        return { stdout: libListStdout(), stderr: '' };
      }
      return { stdout: 'ok', stderr: '' };
    });
    await expect(ensureAvrCore(run)).resolves.toEqual({ skipped: true });
    const commands = run.mock.calls.map((call) => call[0].join(' '));
    expect(commands).toEqual([
      'core list --format json',
      'lib list --format json',
    ]);
  });

  it('installe les bibliothèques des exemples même si le core AVR est déjà là', async () => {
    const run = vi.fn(async (args) => {
      if (args[0] === 'core' && args[1] === 'list') {
        return { stdout: coreListStdout(), stderr: '' };
      }
      if (args[0] === 'lib' && args[1] === 'list') {
        return { stdout: '{"installed_libraries":[]}', stderr: '' };
      }
      return { stdout: 'ok', stderr: '' };
    });
    await expect(ensureAvrCore(run)).resolves.toEqual({ skipped: false });
    const commands = run.mock.calls.map((call) => call[0].join(' '));
    expect(commands).not.toContain(`core install ${REQUIRED_AVR_CORE}`);
    for (const lib of REQUIRED_LIBS) {
      expect(commands).toContain(`lib install ${lib}`);
    }
  });

  it('installe le core et les bibliothèques si besoin', async () => {
    const run = vi.fn(async (args) => {
      if (args[0] === 'core' && args[1] === 'list') {
        return { stdout: '{"platforms":[]}', stderr: '' };
      }
      if (args[0] === 'lib' && args[1] === 'list') {
        return { stdout: '{"installed_libraries":[]}', stderr: '' };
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
