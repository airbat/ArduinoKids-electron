export const REQUIRED_AVR_CORE = 'arduino:avr';

/** Libs hors core AVR 1.8.8 (Servo n’y est plus embarquée). */
export const REQUIRED_LIBS = Object.freeze([
  'IRremote@2.8.0',
  'Adafruit Unified Sensor',
  'DHT sensor library',
  'MFRC522',
  'Keypad',
  'Servo',
  'ArduinoJson@6.21.5',
  'LiquidCrystal',
  'Stepper',
  'LedControl',
  'RTClib',
]);

export const CORE_INSTALL_TIMEOUT_MS = 600_000;

function parseLibInstallSpec(spec) {
  const at = spec.lastIndexOf('@');
  if (at > 0) return { name: spec.slice(0, at), version: spec.slice(at + 1) };
  return { name: spec, version: null };
}

function parseInstalledLibs(stdout) {
  if (!stdout || typeof stdout !== 'string') return [];
  let data;
  try {
    data = JSON.parse(stdout);
  } catch {
    return [];
  }
  const entries = Array.isArray(data)
    ? data
    : (data.installed_libraries || data.libraries || []);
  if (!Array.isArray(entries)) return [];
  return entries.flatMap((entry) => {
    const lib = entry?.library || entry;
    if (!lib || typeof lib !== 'object' || typeof lib.name !== 'string') return [];
    return [{ name: lib.name, version: lib.version || null }];
  });
}

/** Specs de REQUIRED_LIBS absentes (ou mauvaise version, ex. IRremote@2.8.0). */
export function missingRequiredLibs(stdout, required = REQUIRED_LIBS) {
  const installed = parseInstalledLibs(stdout);
  return required.filter((spec) => {
    const { name, version } = parseLibInstallSpec(spec);
    const found = installed.find((lib) => lib.name === name);
    if (!found) return true;
    return Boolean(version && found.version !== version);
  });
}

export function avrCoreInstalledFromCoreList(stdout) {
  if (!stdout || typeof stdout !== 'string') return false;
  let data;
  try {
    data = JSON.parse(stdout);
  } catch {
    return false;
  }
  const platforms = Array.isArray(data)
    ? data
    : (data.platforms || data.installed_platforms || []);
  if (!Array.isArray(platforms)) return false;
  return platforms.some((platform) => {
    if (!platform || typeof platform !== 'object') return false;
    const id = platform.id
      || platform.ID
      || [platform.package, platform.architecture].filter(Boolean).join(':');
    return id === REQUIRED_AVR_CORE;
  });
}

export async function ensureAvrCore(run) {
  const timeout = CORE_INSTALL_TIMEOUT_MS;
  const listed = await run(['core', 'list', '--format', 'json']);
  const coreOk = avrCoreInstalledFromCoreList(listed?.stdout || '');
  if (!coreOk) {
    await run(['core', 'update-index'], { timeout });
    await run(['core', 'install', REQUIRED_AVR_CORE], { timeout });
  }
  const libListed = await run(['lib', 'list', '--format', 'json']);
  const missing = missingRequiredLibs(libListed?.stdout || '');
  for (const lib of missing) {
    await run(['lib', 'install', lib], { timeout });
  }
  return { skipped: coreOk && missing.length === 0 };
}
