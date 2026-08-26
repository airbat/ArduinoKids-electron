import { existsSync, readdirSync, readFileSync, readlinkSync, symlinkSync, unlinkSync } from 'node:fs';
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { basename, isAbsolute, join } from 'node:path';
import { arduinoCliYaml } from '../../server/arduinoCliConfig.js';

const AVR_REL = join('packages', 'arduino', 'hardware', 'avr');
/** Sans verbatimSymlinks, Node transforme liblto_plugin.so → chemin absolu (avr-gcc-ar casse). */
const COPY_TOOLCHAIN = Object.freeze({ recursive: true, verbatimSymlinks: true });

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
    await cp(bundledDataDir, dataDir, COPY_TOOLCHAIN);
    copied.data = true;
  }
  const bundledLibRoot = bundledUserDir && join(bundledUserDir, 'libraries');
  if (bundledLibRoot && existsSync(bundledLibRoot)) {
    const destLibRoot = join(userDir, 'libraries');
    await mkdir(destLibRoot, { recursive: true });
    for (const name of readdirSync(bundledLibRoot)) {
      const dest = join(destLibRoot, name);
      if (!existsSync(dest)) {
        await cp(join(bundledLibRoot, name), dest, COPY_TOOLCHAIN);
        copied.user = true;
      }
    }
  }
  restoreRelativeToolchainSymlinks(dataDir);
  return copied;
}

/**
 * Node `fs.cp` sans verbatimSymlinks convertit `liblto_plugin.so -> liblto_plugin.so.0.0.0`
 * en un lien absolu hors du préfixe gcc : avr-gcc-ar répond alors
 * « Cannot find plugin 'liblto_plugin.so' ».
 */
export function restoreRelativeToolchainSymlinks(rootDir) {
  if (!rootDir || !existsSync(rootDir)) return { restored: 0 };
  let restored = 0;
  const stack = [rootDir];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
        continue;
      }
      if (!entry.isSymbolicLink()) continue;
      let target;
      try {
        target = readlinkSync(full);
      } catch {
        continue;
      }
      if (!isAbsolute(target)) continue;
      const localName = basename(target);
      const localFile = join(dir, localName);
      if (localName === entry.name || !existsSync(localFile)) continue;
      unlinkSync(full);
      symlinkSync(localName, full);
      restored += 1;
    }
  }
  return { restored };
}

export async function writeArduinoCliConfig(userDataDir) {
  const dirs = resolveArduinoDirs(userDataDir);
  await mkdir(dirs.dataDir, { recursive: true });
  await mkdir(dirs.userDir, { recursive: true });
  await mkdir(dirs.downloadsDir, { recursive: true });
  await writeFile(dirs.configFile, arduinoCliYaml(dirs), 'utf8');
  return dirs;
}
