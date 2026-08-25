import { normalizeError } from './ipcHelpers.js';
import { validateSerialConnect, validateSerialWrite } from '../../server/validation.js';

/**
 * Crée un `assertIpcOrigin` lié à la config Electron en cours.
 * Accepte file:// (prod) ou l'URL exacte du dev server Vite.
 * En dev sans URL définie, rejette pour ne jamais laisser passer une origine vide.
 */
export function createAssertIpcOrigin({ devUrl, isPackaged }) {
  return function assertIpcOrigin(event) {
    const url = event?.senderFrame?.url ?? '';
    if (url.startsWith('file://') || url.startsWith('app://')) return;

    if (!isPackaged) {
      if (typeof devUrl !== 'string' || !devUrl) {
        throw new Error('Origine IPC refusée : dev URL indéterminée');
      }
      try {
        const senderOrigin = new URL(url).origin;
        const expected = new URL(devUrl).origin;
        if (senderOrigin === expected) return;
      } catch { /* fallthrough */ }
    }

    throw new Error(`Origine IPC non autorisée : ${url}`);
  };
}

/**
 * Enregistre tous les handlers IPC arduinoKids sur l'objet ipcMain fourni.
 * Dépendances injectées pour faciliter les tests.
 */
export function registerIpcHandlers({
  ipcMain,
  assertIpcOrigin,
  arduinoCli,
  validateSketchPayload,
  projectsStore,
  serialMonitor,
}) {
  ipcMain.handle('health:arduinoCli', async (event) => {
    try {
      assertIpcOrigin(event);
      const version = await arduinoCli.getArduinoCliVersion();
      return { ok: true, version };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('flash:boards', async (event) => {
    try {
      assertIpcOrigin(event);
      const boards = await arduinoCli.listBoards();
      return { ok: true, boards };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('flash:compile', async (event, payload) => {
    try {
      assertIpcOrigin(event);
      validateSketchPayload(payload);
      const result = await arduinoCli.compileSketch(payload);
      return { ok: true, ...result };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('flash:upload', async (event, payload) => {
    try {
      assertIpcOrigin(event);
      validateSketchPayload(payload, true);
      const result = await arduinoCli.uploadSketch(payload);
      return { ok: true, ...result };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('projects:list', async (event) => {
    try {
      assertIpcOrigin(event);
      const projects = await projectsStore.list();
      return { ok: true, projects };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('projects:save', async (event, args) => {
    try {
      assertIpcOrigin(event);
      const { name, xml } = args || {};
      return await projectsStore.save({ name, xml });
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('projects:delete', async (event, args) => {
    try {
      assertIpcOrigin(event);
      const { id } = args || {};
      return await projectsStore.remove({ id });
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('serial:connect', async (event, payload) => {
    try {
      assertIpcOrigin(event);
      if (!serialMonitor) throw new Error('Monitor série indisponible');
      validateSerialConnect(payload);
      const sender = event.sender;
      await serialMonitor.start({
        port: payload.port,
        baudRate: payload.baudRate,
        onData: (line) => {
          if (sender && !sender.isDestroyed?.()) sender.send('serial:data', line);
        },
        onClose: () => {
          if (sender && !sender.isDestroyed?.()) sender.send('serial:closed');
        },
      });
      return { ok: true };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('serial:write', async (event, payload) => {
    try {
      assertIpcOrigin(event);
      if (!serialMonitor) throw new Error('Monitor série indisponible');
      validateSerialWrite(payload);
      serialMonitor.write(payload.text);
      return { ok: true };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('serial:disconnect', async (event) => {
    try {
      assertIpcOrigin(event);
      serialMonitor?.stop();
      return { ok: true };
    } catch (error) {
      return normalizeError(error);
    }
  });
}
