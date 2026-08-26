import { mkdir, mkdtemp, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import {
  avrCorePresentIn,
  readBundleMode,
  resolveArduinoDirs,
  restoreRelativeToolchainSymlinks,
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

  it('copie les bibliothèques embarquées même sans cœur AVR (netinstall)', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-seed-libs-'));
    const bundledUser = join(tmp, 'bundled-user');
    const dataDir = join(tmp, 'data');
    const userDir = join(tmp, 'user');
    await mkdir(join(bundledUser, 'libraries', 'Keypad'), { recursive: true });
    await writeFile(join(bundledUser, 'libraries', 'Keypad', 'Keypad.h'), '// test\n');

    const copied = await seedFullBundleIfNeeded({
      dataDir,
      userDir,
      bundledDataDir: join(tmp, 'bundled-data-absent'),
      bundledUserDir: bundledUser,
    });
    expect(copied.data).toBe(false);
    expect(copied.user).toBe(true);
    expect(existsSync(join(userDir, 'libraries', 'Keypad', 'Keypad.h'))).toBe(true);
  });

  it('ajoute les bibliothèques manquantes si libraries/ existe déjà', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-seed-upgrade-'));
    const bundledUser = join(tmp, 'bundled-user');
    const dataDir = join(tmp, 'data');
    const userDir = join(tmp, 'user');
    await mkdir(join(bundledUser, 'libraries', 'Keypad'), { recursive: true });
    await writeFile(join(bundledUser, 'libraries', 'Keypad', 'Keypad.h'), '// keypad\n');
    await mkdir(join(userDir, 'libraries', 'AutreLib'), { recursive: true });

    const copied = await seedFullBundleIfNeeded({
      dataDir,
      userDir,
      bundledDataDir: join(tmp, 'bundled-data-absent'),
      bundledUserDir: bundledUser,
    });
    expect(copied.user).toBe(true);
    expect(existsSync(join(userDir, 'libraries', 'Keypad', 'Keypad.h'))).toBe(true);
    expect(existsSync(join(userDir, 'libraries', 'AutreLib'))).toBe(true);
  });

  it('conserve le lien relatif liblto_plugin.so à la copie du runtime', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-seed-lto-'));
    const bundledData = join(tmp, 'bundled-data');
    const pluginDir = join(
      bundledData,
      'packages', 'arduino', 'tools', 'avr-gcc', '7.3.0', 'libexec', 'gcc', 'avr', '7.3.0',
    );
    await mkdir(join(bundledData, 'packages', 'arduino', 'hardware', 'avr'), { recursive: true });
    await mkdir(pluginDir, { recursive: true });
    await writeFile(join(bundledData, 'packages', 'arduino', 'hardware', 'avr', 'platform.txt'), 'ok');
    await writeFile(join(pluginDir, 'liblto_plugin.so.0.0.0'), 'plugin');
    await symlink('liblto_plugin.so.0.0.0', join(pluginDir, 'liblto_plugin.so'));

    const dataDir = join(tmp, 'data');
    await seedFullBundleIfNeeded({
      dataDir,
      userDir: join(tmp, 'user'),
      bundledDataDir: bundledData,
      bundledUserDir: join(tmp, 'bundled-user-absent'),
    });
    const destPlugin = join(
      dataDir,
      'packages', 'arduino', 'tools', 'avr-gcc', '7.3.0', 'libexec', 'gcc', 'avr', '7.3.0',
      'liblto_plugin.so',
    );
    expect(readlinkSync(destPlugin)).toBe('liblto_plugin.so.0.0.0');
  });

  it('rétablit un lien LTO devenu absolu (copie Node sans verbatimSymlinks)', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-lto-abs-'));
    const pluginDir = join(tmp, 'libexec');
    await mkdir(pluginDir, { recursive: true });
    writeFileSync(join(pluginDir, 'liblto_plugin.so.0.0.0'), 'plugin');
    symlinkSync(join(pluginDir, 'liblto_plugin.so.0.0.0'), join(pluginDir, 'liblto_plugin.so'));
    expect(readlinkSync(join(pluginDir, 'liblto_plugin.so'))).toMatch(/^\//);
    const { restored } = restoreRelativeToolchainSymlinks(tmp);
    expect(restored).toBe(1);
    expect(readlinkSync(join(pluginDir, 'liblto_plugin.so'))).toBe('liblto_plugin.so.0.0.0');
  });

  it('écrit le yaml de config', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ak-cfg-'));
    const dirs = await writeArduinoCliConfig(tmp);
    expect(dirs.configFile.endsWith('arduino-cli.yaml')).toBe(true);
  });
});
