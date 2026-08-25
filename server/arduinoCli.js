import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { promisify } from 'node:util';
import { asBoardList } from '../src/utils/boardList.js';

const execFileAsync = promisify(execFile);
const EXEC_TIMEOUT_MS = 120_000;
/** Nom du dossier et du .ino identiques (exigence Arduino / arduino-cli). */
const SKETCH_BASENAME = 'ArduinoKidsSketch';
let arduinoCliPath = 'arduino-cli';

/** Remplace le home utilisateur par `~` pour ne pas exposer l'arborescence locale. */
export function redactHome(text = '') {
  if (typeof text !== 'string' || !text) return text;
  const home = homedir();
  if (!home) return text;
  return text.split(home).join('~');
}

async function createTempSketchWorkspace(sketch) {
  const workdir = await mkdtemp(join(tmpdir(), 'arduinokids-'));
  const sketchDir = join(workdir, SKETCH_BASENAME);
  await mkdir(sketchDir, { recursive: true, mode: 0o700 });
  const sketchInoPath = join(sketchDir, `${SKETCH_BASENAME}.ino`);
  await writeFile(sketchInoPath, sketch, { encoding: 'utf8', mode: 0o600 });
  return { workdir, sketchDir };
}

function runArduinoCli(args, options = {}) {
  return execFileAsync(arduinoCliPath, args, { timeout: EXEC_TIMEOUT_MS, ...options });
}

async function runAndRedact(args, options) {
  try {
    const { stdout, stderr } = await runArduinoCli(args, options);
    return { stdout: redactHome(stdout), stderr: redactHome(stderr) };
  } catch (error) {
    if (error && typeof error === 'object') {
      if ('stdout' in error) error.stdout = redactHome(String(error.stdout || ''));
      if ('stderr' in error) error.stderr = redactHome(String(error.stderr || ''));
      if ('message' in error) error.message = redactHome(String(error.message));
    }
    throw error;
  }
}

export function setArduinoCliPath(nextPath) {
  if (!nextPath || typeof nextPath !== 'string') {
    throw new Error('Chemin arduino-cli invalide');
  }
  if (!isAbsolute(nextPath)) {
    throw new Error(`Chemin arduino-cli doit être absolu : ${nextPath}`);
  }
  if (!existsSync(nextPath)) {
    throw new Error(`Binaire arduino-cli introuvable : ${nextPath}`);
  }
  arduinoCliPath = nextPath;
}

export async function getArduinoCliVersion() {
  const { stdout } = await runAndRedact(['version', '--format', 'json']);
  try {
    return JSON.parse(stdout);
  } catch {
    return { raw: stdout.trim() };
  }
}

export async function listBoards() {
  const { stdout } = await runAndRedact(['board', 'list', '--format', 'json']);
  try {
    return asBoardList(JSON.parse(stdout));
  } catch {
    return [];
  }
}

export async function compileSketch({ sketch, fqbn = 'arduino:avr:uno' }) {
  const { workdir, sketchDir } = await createTempSketchWorkspace(sketch);
  try {
    const { stdout, stderr } = await runAndRedact([
      'compile',
      '--no-color',
      '--fqbn', fqbn,
      sketchDir,
    ]);
    return { ok: true, stdout, stderr };
  } finally {
    await rm(workdir, { recursive: true, force: true });
  }
}

export async function uploadSketch({ sketch, fqbn = 'arduino:avr:uno', port }) {
  const { workdir, sketchDir } = await createTempSketchWorkspace(sketch);
  try {
    await runAndRedact(['compile', '--no-color', '--fqbn', fqbn, sketchDir]);
    const { stdout, stderr } = await runAndRedact([
      'upload',
      '--no-color',
      '--fqbn', fqbn,
      '--port', port,
      sketchDir,
    ]);
    return { ok: true, stdout, stderr };
  } finally {
    await rm(workdir, { recursive: true, force: true });
  }
}
