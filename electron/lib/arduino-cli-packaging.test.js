import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REQUIRED_LIBS } from '../../server/avrCore.js';

const require = createRequire(import.meta.url);
const {
  getCandidatePaths,
  getChecksumKey,
  filterChecksumsForPlatform,
  EXAMPLE_LIB_DIRS,
  copyArduinoExampleLibraries,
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

describe('copyArduinoExampleLibraries', () => {
  let tmp;

  afterEach(() => {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
    tmp = null;
  });

  it('les dossiers embarqués correspondent à REQUIRED_LIBS', () => {
    const expected = REQUIRED_LIBS.map((spec) => {
      const at = spec.lastIndexOf('@');
      const name = at > 0 ? spec.slice(0, at) : spec;
      return name.replaceAll(' ', '_');
    });
    expect(EXAMPLE_LIB_DIRS).toEqual(expected);
  });

  it('refuse le package si une bibliothèque d’exemple manque', async () => {
    tmp = await mkdtemp(path.join(tmpdir(), 'ak-pkg-libs-'));
    const user = path.join(tmp, 'user');
    await mkdir(path.join(user, 'libraries', 'IRremote'), { recursive: true });
    await expect(copyArduinoExampleLibraries(path.join(tmp, 'resources'), {
      data: path.join(tmp, 'data'),
      user,
    })).rejects.toThrow(/Bibliothèques d’exemples manquantes/);
  });

  it('copie les bibliothèques d’exemples même en netinstall', async () => {
    tmp = await mkdtemp(path.join(tmpdir(), 'ak-pkg-libs-ok-'));
    const user = path.join(tmp, 'user');
    for (const dir of EXAMPLE_LIB_DIRS) {
      await mkdir(path.join(user, 'libraries', dir), { recursive: true });
      await writeFile(path.join(user, 'libraries', dir, 'library.properties'), 'name=test\n');
    }
    const resourcesDir = path.join(tmp, 'resources');
    await expect(copyArduinoExampleLibraries(resourcesDir, {
      data: path.join(tmp, 'data'),
      user,
    })).resolves.toEqual({ copied: true });
    expect(existsSync(path.join(resourcesDir, 'arduino-user', 'libraries', 'IRremote'))).toBe(true);
    expect(existsSync(path.join(resourcesDir, 'arduino-user', 'libraries', 'Keypad'))).toBe(true);
  });
});
