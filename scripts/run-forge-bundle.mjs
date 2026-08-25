import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { parseBundleMode } = require('./bundle-mode.cjs');

const mode = parseBundleMode({
  env: { ARDUINOKIDS_BUNDLE: process.argv[2] || 'netinstall' },
  argv: [],
});
const forgeCmd = process.argv[3] || 'make';
if (forgeCmd !== 'make' && forgeCmd !== 'package') {
  console.error('Usage: node scripts/run-forge-bundle.mjs <netinstall|full> <make|package>');
  process.exit(1);
}

const root = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(root, '..', 'node_modules', '.bin', 'electron-forge');
const child = spawn(bin, [forgeCmd], {
  stdio: 'inherit',
  env: { ...process.env, ARDUINOKIDS_BUNDLE: mode },
  shell: process.platform === 'win32',
});
child.on('exit', (code) => process.exit(code ?? 1));
