import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import { createSerialMonitor } from './serialMonitor.js';

function fakeProc() {
  const proc = new EventEmitter();
  proc.stdout = new EventEmitter();
  proc.stderr = new EventEmitter();
  proc.stdin = new EventEmitter();
  proc.stdin.write = vi.fn();
  proc.stdin.destroyed = false;
  proc.kill = vi.fn(() => {
    proc.emit('exit', 0);
  });
  return proc;
}

describe('createSerialMonitor', () => {
  it('démarre le monitor et relaie les lignes stdout', async () => {
    const proc = fakeProc();
    const spawnFn = vi.fn(() => proc);
    const onData = vi.fn();
    const monitor = createSerialMonitor({
      spawnFn,
      getCliPath: () => '/usr/bin/arduino-cli',
      readyMs: 20,
      redact: (text) => text,
    });

    const started = monitor.start({ port: '/dev/ttyACM0', baudRate: 9600, onData });
    proc.stdout.emit('data', Buffer.from('hello\nworld\n'));
    await started;

    expect(spawnFn).toHaveBeenCalledWith(
      '/usr/bin/arduino-cli',
      expect.arrayContaining(['monitor', '--port', '/dev/ttyACM0', '--quiet']),
      expect.any(Object),
    );
    expect(onData).toHaveBeenCalledWith('hello');
    expect(onData).toHaveBeenCalledWith('world');
    expect(monitor.isOpen()).toBe(true);

    monitor.write('ping\n');
    expect(proc.stdin.write).toHaveBeenCalledWith('ping\n');
    monitor.stop();
  });

  it('échoue si le process quitte avant d’être prêt', async () => {
    const proc = fakeProc();
    const monitor = createSerialMonitor({
      spawnFn: () => proc,
      getCliPath: () => 'arduino-cli',
      readyMs: 200,
      maxRestarts: 0,
      redact: (text) => text,
    });

    const pending = monitor.start({ port: '/dev/ttyACM0', baudRate: 9600 });
    proc.stderr.emit('data', Buffer.from("can't open device"));
    proc.emit('exit', 1);

    await expect(pending).rejects.toThrow(/can't open device/);
    expect(monitor.isOpen()).toBe(false);
  });

  it('absorbe une erreur stdin sans faire planter le process', async () => {
    const proc = fakeProc();
    const monitor = createSerialMonitor({
      spawnFn: () => proc,
      getCliPath: () => 'arduino-cli',
      readyMs: 20,
      redact: (text) => text,
    });
    const started = monitor.start({ port: '/dev/ttyACM0', baudRate: 9600 });
    proc.stdout.emit('data', Buffer.from('ok\n'));
    await started;

    expect(() => proc.stdin.emit('error', new Error('destroyed'))).not.toThrow();
    proc.stdin.destroyed = true;
    expect(() => monitor.write('x')).toThrow(/connecté/i);
    monitor.stop();
  });

  it('n’est pas prêt si le banner stdout arrive puis le process quitte', async () => {
    const proc = fakeProc();
    const onClose = vi.fn();
    const monitor = createSerialMonitor({
      spawnFn: () => proc,
      getCliPath: () => 'arduino-cli',
      readyMs: 200,
      maxRestarts: 0,
      redact: (text) => text,
    });

    const pending = monitor.start({
      port: '/dev/ttyACM0',
      baudRate: 9600,
      onClose,
    });
    proc.stdout.emit('data', Buffer.from('Connecting to /dev/ttyACM0. Press CTRL-C to exit.\n'));
    proc.emit('exit', 0);

    await expect(pending).rejects.toThrow(/Monitor arrêté/);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('relance le monitor si le process quitte après la connexion', async () => {
    const proc1 = fakeProc();
    const proc2 = fakeProc();
    const spawnFn = vi.fn()
      .mockReturnValueOnce(proc1)
      .mockReturnValueOnce(proc2);
    const onClose = vi.fn();
    const monitor = createSerialMonitor({
      spawnFn,
      getCliPath: () => 'arduino-cli',
      readyMs: 15,
      restartMs: 5,
      maxRestarts: 3,
      redact: (text) => text,
    });

    await monitor.start({ port: '/dev/ttyACM0', baudRate: 9600, onClose });
    proc1.emit('exit', 0);
    await vi.waitFor(() => expect(spawnFn).toHaveBeenCalledTimes(2));
    expect(onClose).not.toHaveBeenCalled();
    expect(monitor.isOpen()).toBe(true);
    monitor.stop();
  });
});
