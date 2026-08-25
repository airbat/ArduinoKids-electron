import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { rmSync } from 'node:fs';
import {
  avrCorePresentIn,
  readBundleMode,
  resolveArduinoDirs,
  seedFullBundleIfNeeded,
  writeArduinoCliConfig,
} from './arduinoRuntime.js';

let tmp;

afterEach(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
  tmp = null;
});

describe('arduinoRuntime', () => {
  it('place la config CLI sous userData', () => {
    const dirs = resolveArduinoDirs('/tmp/user-data');
    expect(dirs.configFile).toBe('/tmp/user-data/arduino-cli.yaml');
    expect(dirs.dataDir).toBe('/tmp/user-data/arduino-data');
  });

  it('lit bundle-mode.json, netinstall par défaut', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-bundle-'));
    expect(readBundleMode(tmp)).toBe('netinstall');
    await writeFile(join(tmp, 'bundle-mode.json'), JSON.stringify({ mode: 'full' }));
    expect(readBundleMode(tmp)).toBe('full');
  });

  it('copie le runtime full si le core est absent de userData', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-seed-'));
    const bundledData = join(tmp, 'bundled-data');
    const bundledUser = join(tmp, 'bundled-user');
    const dataDir = join(tmp, 'data');
    const userDir = join(tmp, 'user');
    await mkdir(join(bundledData, 'packages', 'arduino', 'hardware', 'avr'), { recursive: true });
    await mkdir(join(bundledUser, 'libraries', 'IRremote'), { recursive: true });
    await writeFile(join(bundledData, 'packages', 'arduino', 'hardware', 'avr', 'platform.txt'), 'ok');

    const copied = await seedFullBundleIfNeeded({
      dataDir,
      userDir,
      bundledDataDir: bundledData,
      bundledUserDir: bundledUser,
    });
    expect(copied.data).toBe(true);
    expect(copied.user).toBe(true);
    expect(avrCorePresentIn(dataDir)).toBe(true);
  });

  it('écrit le yaml de config', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-cfg-'));
    const dirs = await writeArduinoCliConfig(tmp);
    expect(dirs.configFile.endsWith('arduino-cli.yaml')).toBe(true);
  });
});
