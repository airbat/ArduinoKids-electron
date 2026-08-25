import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const {
  getCandidatePaths,
  getChecksumKey,
  filterChecksumsForPlatform,
} = require('../../scripts/arduino-cli-packaging.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

describe('arduino-cli-packaging', () => {
  it('résout les chemins canoniques linux/x64', () => {
    const candidates = getCandidatePaths('linux', 'x64');
    expect(candidates[0]).toBe(
      path.join(ROOT, 'resources/arduino-cli/linux/x64/arduino-cli'),
    );
    expect(candidates[1]).toBe(
      path.join(ROOT, 'resources/arduino-cli/linux/arduino-cli'),
    );
  });

  it('filtre les checksums pour une seule plateforme', () => {
    const all = {
      'linux/x64/arduino-cli': 'abc',
      'darwin/arm64/arduino-cli': 'def',
    };
    expect(filterChecksumsForPlatform(all, 'linux', 'x64')).toEqual({
      'linux/x64/arduino-cli': 'abc',
    });
  });

  it('génère la clé checksum attendue par le main process', () => {
    expect(getChecksumKey('win32', 'x64')).toBe('win32/x64/arduino-cli.exe');
    expect(getChecksumKey('linux', 'arm64')).toBe('linux/arm64/arduino-cli');
  });

  it('n’embarque pas le runtime AVR en netinstall', async () => {
    const { copyArduinoRuntimeIfFull } = require('../../scripts/arduino-cli-packaging.cjs');
    await expect(copyArduinoRuntimeIfFull('/tmp/ak-resources', 'netinstall')).resolves.toEqual({
      copied: false,
    });
  });

  it('refuse le bundle full sans cœur vendored', async () => {
    const { copyArduinoRuntimeIfFull } = require('../../scripts/arduino-cli-packaging.cjs');
    await expect(copyArduinoRuntimeIfFull('/tmp/ak-resources', 'full', {
      data: '/tmp/ak-missing-avr-data',
      user: '/tmp/ak-missing-avr-user',
    })).rejects.toThrow(/vendor:avr/);
  });
});
