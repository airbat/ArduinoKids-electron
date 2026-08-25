import { describe, expect, it, vi } from 'vitest';
import { createAssertIpcOrigin, registerIpcHandlers } from './ipcHandlers.js';

function evt(url) {
  return { senderFrame: { url } };
}

describe('createAssertIpcOrigin', () => {
  it('accepte file:// (packaged)', () => {
    const guard = createAssertIpcOrigin({ devUrl: '', isPackaged: true });
    expect(() => guard(evt('file:///app.html'))).not.toThrow();
  });

  it('accepte app:// (packaged)', () => {
    const guard = createAssertIpcOrigin({ devUrl: '', isPackaged: true });
    expect(() => guard(evt('app://./index.html'))).not.toThrow();
  });

  it('refuse une origine http en packaged', () => {
    const guard = createAssertIpcOrigin({ devUrl: '', isPackaged: true });
    expect(() => guard(evt('http://localhost:5173/'))).toThrow(/Origine IPC/);
  });

  it('accepte l origine exacte du dev server en dev', () => {
    const guard = createAssertIpcOrigin({ devUrl: 'http://localhost:5173', isPackaged: false });
    expect(() => guard(evt('http://localhost:5173/index.html'))).not.toThrow();
  });

  it('refuse une origine différente du dev server en dev', () => {
    const guard = createAssertIpcOrigin({ devUrl: 'http://localhost:5173', isPackaged: false });
    expect(() => guard(evt('http://evil.example/'))).toThrow(/Origine IPC/);
  });

  it('refuse si devUrl est vide en dev', () => {
    const guard = createAssertIpcOrigin({ devUrl: '', isPackaged: false });
    expect(() => guard(evt('http://localhost:5173/'))).toThrow(/dev URL/);
  });

  it('refuse une senderFrame absente', () => {
    const guard = createAssertIpcOrigin({ devUrl: '', isPackaged: true });
    expect(() => guard({})).toThrow(/Origine IPC/);
  });
});

function makeIpcMainRecorder() {
  const handlers = new Map();
  return {
    ipcMain: {
      handle(channel, fn) { handlers.set(channel, fn); },
    },
    handlers,
    call(channel, payload) {
      return handlers.get(channel)(evt('file:///x.html'), payload);
    },
  };
}

describe('registerIpcHandlers', () => {
  const deps = () => {
    const arduinoCli = {
      getArduinoCliVersion: vi.fn(async () => ({ Application: 'arduino-cli', VersionString: '1.2.3' })),
      listBoards: vi.fn(async () => [{ port: { address: '/dev/ttyUSB0' } }]),
      compileSketch: vi.fn(async () => ({ stdout: 'ok', stderr: '' })),
      uploadSketch: vi.fn(async () => ({ stdout: 'done', stderr: '' })),
    };
    const projectsStore = {
      list: vi.fn(async () => []),
      save: vi.fn(async () => ({ ok: true })),
      remove: vi.fn(async () => ({ ok: true })),
    };
    const validateSketchPayload = vi.fn((payload, requirePort) => {
      if (!payload?.sketch) throw new Error('sketch requis');
      if (requirePort && !payload.port) throw new Error('port invalide');
    });
    return { arduinoCli, projectsStore, validateSketchPayload };
  };

  it('health:arduinoCli renvoie ok + version', async () => {
    const rec = makeIpcMainRecorder();
    const d = deps();
    registerIpcHandlers({
      ipcMain: rec.ipcMain,
      assertIpcOrigin: () => {},
      ...d,
    });
    const res = await rec.call('health:arduinoCli');
    expect(res.ok).toBe(true);
    expect(res.version.VersionString).toBe('1.2.3');
  });

  it('projects:save propage la validation du store', async () => {
    const rec = makeIpcMainRecorder();
    const d = deps();
    d.projectsStore.save = vi.fn(async () => { throw new Error('Nom trop long'); });
    registerIpcHandlers({
      ipcMain: rec.ipcMain,
      assertIpcOrigin: () => {},
      ...d,
    });
    const res = await rec.call('projects:save', { name: 'x'.repeat(500), xml: '<xml/>' });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/trop long/);
  });

  it('flash:compile renvoie une erreur normalisée si validation échoue', async () => {
    const rec = makeIpcMainRecorder();
    const d = deps();
    registerIpcHandlers({
      ipcMain: rec.ipcMain,
      assertIpcOrigin: () => {},
      ...d,
    });
    const res = await rec.call('flash:compile', { sketch: '' });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/sketch/);
    expect(d.arduinoCli.compileSketch).not.toHaveBeenCalled();
  });

  it('assertIpcOrigin qui throw bloque l appel avant tout traitement', async () => {
    const rec = makeIpcMainRecorder();
    const d = deps();
    registerIpcHandlers({
      ipcMain: rec.ipcMain,
      assertIpcOrigin: () => { throw new Error('Origine IPC interdite'); },
      ...d,
    });
    const res = await rec.call('flash:upload', { sketch: 'void loop(){}', port: '/dev/ttyUSB0' });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/interdite/);
    expect(d.arduinoCli.uploadSketch).not.toHaveBeenCalled();
  });

  it('serial:connect démarre le monitor après validation', async () => {
    const rec = makeIpcMainRecorder();
    const d = deps();
    const serialMonitor = {
      start: vi.fn(async () => {}),
      stop: vi.fn(),
      write: vi.fn(),
    };
    registerIpcHandlers({
      ipcMain: rec.ipcMain,
      assertIpcOrigin: () => {},
      ...d,
      serialMonitor,
    });
    const event = {
      senderFrame: { url: 'file:///x.html' },
      sender: { isDestroyed: () => false, send: vi.fn() },
    };
    const res = await rec.handlers.get('serial:connect')(event, {
      port: '/dev/ttyACM0',
      baudRate: 9600,
    });
    expect(res.ok).toBe(true);
    expect(serialMonitor.start).toHaveBeenCalledWith(expect.objectContaining({
      port: '/dev/ttyACM0',
      baudRate: 9600,
    }));
  });
});
