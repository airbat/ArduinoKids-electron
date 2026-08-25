export const REQUIRED_AVR_CORE = 'arduino:avr';

/** Libs hors core AVR, utilisées par les leçons Elegoo / blocs capteurs. */
export const REQUIRED_LIBS = Object.freeze([
  'IRremote@2.8.0',
  'Adafruit Unified Sensor',
  'DHT sensor library',
  'MFRC522',
  'Keypad',
]);

export const CORE_INSTALL_TIMEOUT_MS = 600_000;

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
  const listed = await run(['core', 'list', '--format', 'json']);
  if (avrCoreInstalledFromCoreList(listed?.stdout || '')) {
    return { skipped: true };
  }
  const timeout = CORE_INSTALL_TIMEOUT_MS;
  await run(['core', 'update-index'], { timeout });
  await run(['core', 'install', REQUIRED_AVR_CORE], { timeout });
  for (const lib of REQUIRED_LIBS) {
    await run(['lib', 'install', lib], { timeout });
  }
  return { skipped: false };
}
