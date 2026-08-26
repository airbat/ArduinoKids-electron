const fs = require('node:fs/promises');
const path = require('node:path');
const { parseBundleMode, BUNDLE_MODE_FILE } = require('./bundle-mode.cjs');

const BIN_ROOT = path.resolve(__dirname, '..', 'resources', 'arduino-cli');
const CHECKSUMS_FILE = path.resolve(__dirname, '..', 'resources', 'arduino-cli-checksums.json');

function getBinaryName(platform) {
  return platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli';
}

function getChecksumKey(platform, arch) {
  return `${platform}/${arch}/${getBinaryName(platform)}`;
}

/** Chemins candidats pour un binaire (structure canonique + emplacements legacy). */
function getCandidatePaths(platform, arch) {
  const binName = getBinaryName(platform);
  const candidates = [
    path.join(BIN_ROOT, platform, arch, binName),
  ];

  if (platform === 'linux' && arch === 'x64') {
    candidates.push(path.join(BIN_ROOT, platform, binName));
  }
  if (platform === 'win32' && arch === 'x64') {
    candidates.push(path.join(BIN_ROOT, platform, binName));
  }

  return candidates;
}

async function fileExists(filePath) {
  try {
    const st = await fs.stat(filePath);
    return st.isFile() && st.size > 0;
  } catch {
    return false;
  }
}

async function resolveSourceBinary(platform, arch) {
  for (const candidate of getCandidatePaths(platform, arch)) {
    if (await fileExists(candidate)) {
      return candidate;
    }
  }
  return null;
}

async function readAllChecksums() {
  try {
    const raw = await fs.readFile(CHECKSUMS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function filterChecksumsForPlatform(allChecksums, platform, arch) {
  const key = getChecksumKey(platform, arch);
  if (!allChecksums[key]) {
    return {};
  }
  return { [key]: allChecksums[key] };
}

/**
 * Copie le binaire arduino-cli de la plateforme/arch cible dans resources/ du package.
 * @param {string} resourcesDir  Dossier resources/ à côté de app.asar
 * @param {string} platform
 * @param {string} arch
 */
async function copyArduinoCliForPlatform(resourcesDir, platform, arch) {
  const src = await resolveSourceBinary(platform, arch);
  if (!src) {
    const binName = getBinaryName(platform);
    throw new Error(
      `Binaire arduino-cli introuvable pour ${platform}/${arch}. `
      + `Attendu : resources/arduino-cli/${platform}/${arch}/${binName}`,
    );
  }

  const binName = getBinaryName(platform);
  const destDir = path.join(resourcesDir, 'arduino-cli', platform, arch);
  const dest = path.join(destDir, binName);

  await fs.mkdir(destDir, { recursive: true });
  await fs.copyFile(src, dest);
  if (platform !== 'win32') {
    await fs.chmod(dest, 0o755);
  }

  const allChecksums = await readAllChecksums();
  const filtered = filterChecksumsForPlatform(allChecksums, platform, arch);
  const key = getChecksumKey(platform, arch);

  if (!filtered[key]) {
    throw new Error(
      `Aucun checksum pour ${key} dans resources/arduino-cli-checksums.json. `
      + 'Lancez npm run compute:cli-checksums avant le build.',
    );
  }

  await fs.writeFile(
    path.join(resourcesDir, 'arduino-cli-checksums.json'),
    `${JSON.stringify(filtered, null, 2)}\n`,
    'utf8',
  );

  return { src, dest, key };
}

function getArduinoRuntimeRoots() {
  const root = path.resolve(__dirname, '..', 'resources');
  return {
    data: path.join(root, 'arduino-data'),
    user: path.join(root, 'arduino-user'),
  };
}

function avrCorePresentIn(dataDir) {
  return path.join(dataDir, 'packages', 'arduino', 'hardware', 'avr');
}

const EXAMPLE_LIB_DIRS = Object.freeze([
  'IRremote',
  'Adafruit_Unified_Sensor',
  'DHT_sensor_library',
  'MFRC522',
  'Keypad',
  'Servo',
  'ArduinoJson',
  'LiquidCrystal',
  'Stepper',
  'LedControl',
  'RTClib',
]);

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function writeBundleModeFile(resourcesDir, mode) {
  await fs.writeFile(
    path.join(resourcesDir, BUNDLE_MODE_FILE),
    `${JSON.stringify({ mode }, null, 2)}\n`,
    'utf8',
  );
}

async function copyArduinoRuntimeIfFull(resourcesDir, mode, roots = getArduinoRuntimeRoots()) {
  if (mode !== 'full') return { copied: false };
  const { data } = roots;
  const avrMarker = avrCorePresentIn(data);
  if (!(await pathExists(avrMarker))) {
    throw new Error(
      'Bundle full : cœur arduino:avr introuvable. Lancez `npm run vendor:avr` puis `npm run make:full`.',
    );
  }
  await fs.cp(data, path.join(resourcesDir, 'arduino-data'), { recursive: true, verbatimSymlinks: true });
  return { copied: true };
}

async function copyArduinoExampleLibraries(resourcesDir, roots = getArduinoRuntimeRoots()) {
  const libRoot = path.join(roots.user, 'libraries');
  const missing = [];
  for (const dir of EXAMPLE_LIB_DIRS) {
    if (!(await pathExists(path.join(libRoot, dir)))) missing.push(dir);
  }
  if (missing.length) {
    throw new Error(
      `Bibliothèques d’exemples manquantes (${missing.join(', ')}). `
      + 'Lancez `npm run vendor:libs` (ou `npm run vendor:avr`) avant le package.',
    );
  }
  await fs.cp(roots.user, path.join(resourcesDir, 'arduino-user'), { recursive: true, verbatimSymlinks: true });
  return { copied: true };
}

/**
 * Binaire CLI + marqueur netinstall/full + libs d’exemples + runtime AVR si full.
 */
async function copyArduinoResourcesForPlatform(resourcesDir, platform, arch, mode = parseBundleMode()) {
  const cli = await copyArduinoCliForPlatform(resourcesDir, platform, arch);
  await writeBundleModeFile(resourcesDir, mode);
  const runtime = await copyArduinoRuntimeIfFull(resourcesDir, mode);
  const libs = await copyArduinoExampleLibraries(resourcesDir);
  return { ...cli, mode, runtimeCopied: runtime.copied, libsCopied: libs.copied };
}

const PLATFORM_ARCHES = [
  ['darwin', 'x64'],
  ['darwin', 'arm64'],
  ['linux', 'x64'],
  ['linux', 'arm64'],
  ['win32', 'x64'],
];

async function listAvailableBinaries() {
  const results = [];
  for (const [platform, arch] of PLATFORM_ARCHES) {
    const src = await resolveSourceBinary(platform, arch);
    if (src) {
      results.push({ platform, arch, src, key: getChecksumKey(platform, arch) });
    }
  }
  return results;
}

module.exports = {
  BIN_ROOT,
  CHECKSUMS_FILE,
  PLATFORM_ARCHES,
  getBinaryName,
  getChecksumKey,
  getCandidatePaths,
  resolveSourceBinary,
  listAvailableBinaries,
  copyArduinoCliForPlatform,
  copyArduinoResourcesForPlatform,
  copyArduinoRuntimeIfFull,
  copyArduinoExampleLibraries,
  EXAMPLE_LIB_DIRS,
  writeBundleModeFile,
  getArduinoRuntimeRoots,
  filterChecksumsForPlatform,
};
