import { spawn } from 'node:child_process';
import { getArduinoCliBinaryPath, redactHome } from './arduinoCli.js';

const DEFAULT_READY_MS = 400;
const DEFAULT_RESTART_MS = 300;
const DEFAULT_MAX_RESTARTS = 8;
const STDERR_MAX = 4096;

export function createSerialMonitor({
  spawnFn = spawn,
  getCliPath = getArduinoCliBinaryPath,
  readyMs = DEFAULT_READY_MS,
  restartMs = DEFAULT_RESTART_MS,
  maxRestarts = DEFAULT_MAX_RESTARTS,
  redact = redactHome,
} = {}) {
  let child = null;
  let stopping = false;
  let readyTimer = null;
  let restartTimer = null;
  let onAbort = null;

  function clearTimers() {
    clearTimeout(readyTimer);
    clearTimeout(restartTimer);
    readyTimer = null;
    restartTimer = null;
  }

  function killChild() {
    if (!child) return;
    const proc = child;
    child = null;
    try { proc.kill('SIGTERM'); } catch { /* ignore */ }
  }

  function stop() {
    stopping = true;
    clearTimers();
    const abort = onAbort;
    onAbort = null;
    abort?.();
    killChild();
  }

  function start({ port, baudRate, onData, onClose }) {
    stop();
    stopping = false;

    let stderrBuf = '';
    let stdoutBuf = '';
    let settled = false;
    let opened = false;
    let restarts = 0;

    return new Promise((resolve, reject) => {
      const settleOk = () => {
        if (settled) return;
        settled = true;
        opened = true;
        restarts = 0;
        clearTimeout(readyTimer);
        onAbort = null;
        resolve();
      };
      const settleErr = (error) => {
        if (settled) return;
        settled = true;
        clearTimers();
        onAbort = null;
        killChild();
        reject(error);
      };

      onAbort = () => settleErr(new Error('Monitor arrêté'));

      const scheduleRelaunch = (error) => {
        clearTimeout(readyTimer);
        if (stopping) return;
        if (restarts >= maxRestarts) {
          if (!settled) {
            settleErr(error);
            return;
          }
          onClose?.();
          return;
        }
        restarts += 1;
        restartTimer = setTimeout(launch, restartMs);
      };

      function launch() {
        if (stopping) return;
        stderrBuf = '';
        stdoutBuf = '';
        const args = [
          '--no-color',
          'monitor',
          '--port', port,
          '--config', `baudrate=${Number(baudRate)}`,
          '--quiet',
        ];
        const proc = spawnFn(getCliPath(), args, { stdio: ['pipe', 'pipe', 'pipe'] });
        child = proc;

        proc.stdin?.on('error', () => { /* stream détruit après exit — évite un crash Node */ });
        proc.stdout?.on('data', (chunk) => {
          stdoutBuf += chunk.toString('utf8');
          const parts = stdoutBuf.split(/\r?\n/);
          stdoutBuf = parts.pop() || '';
          for (const line of parts) onData?.(line);
        });
        proc.stderr?.on('data', (chunk) => {
          stderrBuf += chunk.toString('utf8');
          if (stderrBuf.length > STDERR_MAX) stderrBuf = stderrBuf.slice(-STDERR_MAX);
        });
        proc.on('error', (error) => {
          settleErr(new Error(redact(error.message || String(error))));
        });
        proc.on('exit', (code) => {
          if (child === proc) child = null;
          if (stopping) {
            if (opened) onClose?.();
            return;
          }
          const detail = redact(stderrBuf.trim()) || `Monitor arrêté (code ${code})`;
          scheduleRelaunch(new Error(detail));
        });

        clearTimeout(readyTimer);
        readyTimer = setTimeout(settleOk, readyMs);
      }

      launch();
    });
  }

  function write(text) {
    if (!child?.stdin || child.stdin.destroyed) {
      throw new Error('Pas de port série connecté');
    }
    child.stdin.write(text);
  }

  function isOpen() {
    return child != null;
  }

  return { start, stop, write, isOpen };
}

export const serialMonitor = createSerialMonitor();
