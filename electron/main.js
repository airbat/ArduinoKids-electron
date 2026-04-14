import { app, BrowserWindow, ipcMain, session } from 'electron';
import { existsSync } from 'node:fs';
import { access, readFile as fsReadFile, writeFile as fsWriteFile, mkdir as fsMkdir } from 'node:fs/promises';
import path from 'node:path';
import * as arduinoCli from '../server/arduinoCli.js';
import { validateSketchPayload } from '../server/validation.js';
import { verifyBinarySha256 } from './lib/integrity.js';
import { normalizeError } from './lib/ipcHelpers.js';

app.enableSandbox();

function getAppBuildRoot() {
  return path.join(app.getAppPath(), '.vite');
}

function resolveBundledArduinoCliPath() {
  const binaryName = process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli';
  const resourceRoot = app.isPackaged ? process.resourcesPath : path.join(app.getAppPath(), 'resources');
  return path.join(resourceRoot, 'arduino-cli', process.platform, process.arch, binaryName);
}

async function configureArduinoCliBinary() {
  const bundledPath = resolveBundledArduinoCliPath();
  if (!existsSync(bundledPath)) {
    if (app.isPackaged) {
      throw new Error(`Binaire arduino-cli introuvable: ${bundledPath}`);
    }
    console.warn(`Binaire embarque absent, fallback sur arduino-cli systeme: ${bundledPath}`);
    return;
  }

  const checksumFile = app.isPackaged
    ? path.join(process.resourcesPath, 'arduino-cli-checksums.json')
    : path.join(app.getAppPath(), 'resources', 'arduino-cli-checksums.json');

  if (existsSync(checksumFile)) {
    const checksums = JSON.parse(await fsReadFile(checksumFile, 'utf8'));
    const binName = process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli';
    const key = `${process.platform}/${process.arch}/${binName}`;
    const expected = checksums[key];
    if (expected) {
      await verifyBinarySha256(bundledPath, expected);
    } else {
      console.warn(`Pas de checksum defini pour la plateforme ${key}`);
    }
  }

  try {
    await access(bundledPath);
    arduinoCli.setArduinoCliPath(bundledPath);
  } catch {
    if (app.isPackaged) {
      throw new Error(`Binaire arduino-cli non accessible: ${bundledPath}`);
    }
    console.warn(`Binaire embarque non accessible, fallback sur arduino-cli systeme: ${bundledPath}`);
  }
}

function assertIpcOrigin(event) {
  const url = event.senderFrame?.url ?? '';
  const isFile = url.startsWith('file://');
  const devUrl = typeof MAIN_WINDOW_VITE_DEV_SERVER_URL !== 'undefined'
    && MAIN_WINDOW_VITE_DEV_SERVER_URL
    && url.startsWith(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  if (!isFile && !devUrl) {
    throw new Error(`Origine IPC non autorisee : ${url}`);
  }
}

function getProjectsFilePath() {
  return path.join(app.getPath('userData'), 'arduinokids-projects.json');
}

async function readProjectsFromDisk() {
  try {
    const raw = await fsReadFile(getProjectsFilePath(), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeProjectsToDisk(projects) {
  const filePath = getProjectsFilePath();
  await fsMkdir(path.dirname(filePath), { recursive: true });
  await fsWriteFile(filePath, JSON.stringify(projects, null, 2), 'utf8');
}

function registerIpcHandlers() {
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
      return { ok: true, projects: await readProjectsFromDisk() };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('projects:save', async (event, { name, xml }) => {
    try {
      assertIpcOrigin(event);
      if (typeof name !== 'string' || !name.trim()) throw new Error('Nom de projet requis');
      if (typeof xml !== 'string' || !xml.trim()) throw new Error('XML requis');
      const projects = await readProjectsFromDisk();
      const now = new Date().toISOString();
      const existing = projects.find((p) => p.name === name.trim());
      if (existing) {
        existing.xml = xml;
        existing.updatedAt = now;
      } else {
        projects.unshift({
          id: `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: name.trim(),
          xml,
          createdAt: now,
          updatedAt: now,
          version: 1,
        });
      }
      await writeProjectsToDisk(projects);
      return { ok: true };
    } catch (error) {
      return normalizeError(error);
    }
  });

  ipcMain.handle('projects:delete', async (event, { id }) => {
    try {
      assertIpcOrigin(event);
      const projects = (await readProjectsFromDisk()).filter((p) => p.id !== id);
      await writeProjectsToDisk(projects);
      return { ok: true };
    } catch (error) {
      return normalizeError(error);
    }
  });
}

let securityHeadersAttached = false;

function attachSecurityHeadersOnce() {
  if (securityHeadersAttached) return;
  securityHeadersAttached = true;
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    'img-src \'self\' data: blob:',
    "connect-src 'self' ws: wss: http://127.0.0.1:* http://localhost:*",
    'font-src \'self\' data:',
    'worker-src blob:',
  ].join('; ');
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === 'serial');
  });
}

function createWindow() {
  attachSecurityHeadersOnce();

  const appBuildRoot = getAppBuildRoot();
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(appBuildRoot, 'build', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const devUrl = typeof MAIN_WINDOW_VITE_DEV_SERVER_URL !== 'undefined'
      ? MAIN_WINDOW_VITE_DEV_SERVER_URL
      : null;
    if (!url.startsWith('file://') && url !== devUrl) {
      event.preventDefault();
    }
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(appBuildRoot, 'renderer', MAIN_WINDOW_VITE_NAME, 'index.html'));
  }
}

app.whenReady().then(async () => {
  await configureArduinoCliBinary();
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
}).catch((error) => {
  console.error('Erreur de demarrage Electron:', error);
  app.exit(1);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
