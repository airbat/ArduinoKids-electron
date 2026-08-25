import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { arduinoCliYaml } from '../../server/arduinoCliConfig.js';

const AVR_REL = join('packages', 'arduino', 'hardware', 'avr');

export function resolveArduinoDirs(userDataDir) {
  return {
    dataDir: join(userDataDir, 'arduino-data'),
    userDir: join(userDataDir, 'arduino-user'),
    downloadsDir: join(userDataDir, 'arduino-downloads'),
    configFile: join(userDataDir, 'arduino-cli.yaml'),
  };
}

export function avrCorePresentIn(dataDir) {
  return typeof dataDir === 'string' && existsSync(join(dataDir, AVR_REL));
}

export function readBundleMode(resourcesDir) {
  try {
    const raw = JSON.parse(readFileSync(join(resourcesDir, 'bundle-mode.json'), 'utf8'));
    return raw?.mode === 'full' ? 'full' : 'netinstall';
  } catch {
    return 'netinstall';
  }
}

export async function seedFullBundleIfNeeded({ dataDir, userDir, bundledDataDir, bundledUserDir }) {
  const copied = { data: false, user: false };
  if (bundledDataDir && avrCorePresentIn(bundledDataDir) && !avrCorePresentIn(dataDir)) {
    await mkdir(dataDir, { recursive: true });
    await cp(bundledDataDir, dataDir, { recursive: true });
    copied.data = true;
  }
  const bundledLibRoot = bundledUserDir && join(bundledUserDir, 'libraries');
  if (bundledLibRoot && existsSync(bundledLibRoot)) {
    const destLibRoot = join(userDir, 'libraries');
    await mkdir(destLibRoot, { recursive: true });
    for (const name of readdirSync(bundledLibRoot)) {
      const dest = join(destLibRoot, name);
      if (!existsSync(dest)) {
        await cp(join(bundledLibRoot, name), dest, { recursive: true });
        copied.user = true;
      }
    }
  }
  return copied;
}

export async function writeArduinoCliConfig(userDataDir) {
  const dirs = resolveArduinoDirs(userDataDir);
  await mkdir(dirs.dataDir, { recursive: true });
  await mkdir(dirs.userDir, { recursive: true });
  await mkdir(dirs.downloadsDir, { recursive: true });
  await writeFile(dirs.configFile, arduinoCliYaml(dirs), 'utf8');
  return dirs;
}
