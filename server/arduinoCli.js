import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const EXEC_TIMEOUT_MS = 120_000;
/** Nom du dossier et du .ino identiques (exigence Arduino / arduino-cli). */
const SKETCH_BASENAME = 'ArduinoKidsSketch';
let arduinoCliPath = 'arduino-cli';

async function createTempSketchWorkspace(sketch) {
  const workdir = await mkdtemp(join(tmpdir(), 'arduinokids-'));
  const sketchDir = join(workdir, SKETCH_BASENAME);
  await mkdir(sketchDir, { recursive: true });
  const sketchInoPath = join(sketchDir, `${SKETCH_BASENAME}.ino`);
  await writeFile(sketchInoPath, sketch, 'utf8');
  return { workdir, sketchDir };
}

function runArduinoCli(args, options = {}) {
  return execFileAsync(arduinoCliPath, args, { timeout: EXEC_TIMEOUT_MS, ...options });
}

export function setArduinoCliPath(nextPath) {
  if (!nextPath || typeof nextPath !== 'string') {
    throw new Error('Chemin arduino-cli invalide');
  }
  arduinoCliPath = nextPath;
}

export async function getArduinoCliVersion() {
  const { stdout } = await runArduinoCli(['version', '--format', 'json']);
  try {
    return JSON.parse(stdout);
  } catch {
    return { raw: stdout.trim() };
  }
}

export async function listBoards() {
  const { stdout } = await runArduinoCli(['board', 'list', '--format', 'json']);
  try {
    const parsed = JSON.parse(stdout);
    return parsed || [];
  } catch {
    return [];
  }
}

export async function compileSketch({ sketch, fqbn = 'arduino:avr:uno' }) {
  const { workdir, sketchDir } = await createTempSketchWorkspace(sketch);
  try {
    const { stdout, stderr } = await runArduinoCli(['compile', '--fqbn', fqbn, sketchDir]);
    return { ok: true, stdout, stderr };
  } finally {
    await rm(workdir, { recursive: true, force: true });
  }
}

export async function uploadSketch({ sketch, fqbn = 'arduino:avr:uno', port }) {
  const { workdir, sketchDir } = await createTempSketchWorkspace(sketch);
  try {
    await runArduinoCli(['compile', '--fqbn', fqbn, sketchDir]);
    const { stdout, stderr } = await runArduinoCli([
      'upload',
      '--fqbn',
      fqbn,
      '--port',
      port,
      sketchDir,
    ]);
    return { ok: true, stdout, stderr };
  } finally {
    await rm(workdir, { recursive: true, force: true });
  }
}
