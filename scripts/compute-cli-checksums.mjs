#!/usr/bin/env node
/**
 * Génère resources/arduino-cli-checksums.json à partir des binaires présents dans
 * resources/arduino-cli/<platform>/<arch>/arduino-cli[.exe].
 *
 * Clé du fichier : "<platform>/<arch>/<binaryName>" → SHA-256 hex minuscules.
 *
 * Utilisé en `prepack` / `prebuild` pour verrouiller l'intégrité des binaires
 * embarqués dans le paquet Electron.
 */
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const {
  CHECKSUMS_FILE,
  listAvailableBinaries,
  PLATFORM_ARCHES,
  getChecksumKey,
} = require('./arduino-cli-packaging.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function sha256(filePath) {
  const buf = await readFile(filePath);
  return createHash('sha256').update(buf).digest('hex');
}

async function main() {
  const checksums = {};
  const available = await listAvailableBinaries();

  for (const { src, key } of available) {
    checksums[key] = await sha256(src);
    console.log(`  ${key} → ${checksums[key]}`);
  }

  await writeFile(CHECKSUMS_FILE, `${JSON.stringify(checksums, null, 2)}\n`, 'utf8');
  console.log(`\n✓ ${available.length} binaire(s) hashé(s) → ${path.relative(ROOT, CHECKSUMS_FILE)}`);

  const missing = PLATFORM_ARCHES.filter(
    ([platform, arch]) => !available.some((b) => b.platform === platform && b.arch === arch),
  );
  if (missing.length > 0) {
    console.warn(
      `⚠ Plateformes sans binaire : ${missing.map(([p, a]) => `${p}/${a}`).join(', ')}`,
    );
  }

  if (available.length === 0) {
    const msg =
      'Aucun binaire arduino-cli trouvé dans resources/arduino-cli/. '
      + 'Placez les binaires puis relancez npm run compute:cli-checksums.';
    console.warn(`⚠ ${msg}`);
    if (process.env.npm_lifecycle_event === 'prebuild') {
      console.error('\nÉchec prebuild : impossible de packager sans binaire embarqué.');
      process.exit(1);
    }
  }

  const hostKey = getChecksumKey(process.platform, process.arch);
  if (process.env.npm_lifecycle_event === 'prebuild' && !checksums[hostKey]) {
    console.error(
      `\nÉchec prebuild : aucun binaire pour la plateforme hôte ${hostKey}. `
      + 'Ajoutez le binaire correspondant avant npm run build.',
    );
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Erreur lors du calcul des checksums :', error);
  process.exit(1);
});
