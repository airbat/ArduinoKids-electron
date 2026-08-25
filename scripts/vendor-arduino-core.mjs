import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REQUIRED_AVR_CORE, REQUIRED_LIBS } from '../server/avrCore.js';
import { arduinoCliYaml } from '../server/arduinoCliConfig.js';

const require = createRequire(import.meta.url);
const { resolveSourceBinary, getArduinoRuntimeRoots } = require('./arduino-cli-packaging.cjs');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = await resolveSourceBinary(process.platform, process.arch);
if (!cli) {
  throw new Error('Binaire arduino-cli introuvable. Placez-le dans resources/arduino-cli/<os>/<arch>/.');
}

const { data, user } = getArduinoRuntimeRoots();
const downloads = path.join(root, 'resources', 'arduino-downloads');
const yamlPath = path.join(root, 'resources', 'arduino-cli-vendor.yaml');

const libsOnly = process.argv.includes('--libs-only');

await mkdir(data, { recursive: true });
await mkdir(user, { recursive: true });
await mkdir(downloads, { recursive: true });
await writeFile(yamlPath, arduinoCliYaml({
  dataDir: data,
  userDir: user,
  downloadsDir: downloads,
}), 'utf8');

function run(args) {
  return new Promise((resolve, reject) => {
    const label = libsOnly ? 'vendor:libs' : 'vendor:avr';
    console.log(`[${label}] arduino-cli ${args.join(' ')}`);
    const child = spawn(cli, ['--config-file', yamlPath, ...args], { stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`arduino-cli ${args.join(' ')} a échoué (code ${code})`));
    });
  });
}

if (!libsOnly) {
  await run(['core', 'update-index']);
  await run(['core', 'install', REQUIRED_AVR_CORE]);
} else {
  await run(['lib', 'update-index']);
}
for (const lib of REQUIRED_LIBS) {
  await run(['lib', 'install', lib]);
}
console.log(libsOnly
  ? '[vendor:libs] Terminé. Vous pouvez lancer npm run make / npm run package.'
  : '[vendor:avr] Terminé. Vous pouvez lancer npm run make:full');
