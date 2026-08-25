import { app, BrowserWindow, ipcMain, session, protocol, net } from 'electron';
import { existsSync } from 'node:fs';
import { access, readFile as fsReadFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as arduinoCli from '../server/arduinoCli.js';
import { serialMonitor } from '../server/serialMonitor.js';
import { validateSketchPayload } from '../server/validation.js';
import { verifyBinarySha256 } from './lib/integrity.js';
import { createAssertIpcOrigin, registerIpcHandlers } from './lib/ipcHandlers.js';
import { createProjectsStore } from './lib/projectsStore.js';
import {
  readBundleMode,
  seedFullBundleIfNeeded,
  writeArduinoCliConfig,
} from './lib/arduinoRuntime.js';

app.enableSandbox();

const APP_PROTOCOL = 'app';
const DEFAULT_RENDERER_NAME = 'main_window';

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_PROTOCOL,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

const ALLOWED_SERIAL_PERMISSIONS = new Set(['serial']);

function getRendererName() {
  return typeof MAIN_WINDOW_VITE_NAME !== 'undefined' ? MAIN_WINDOW_VITE_NAME : DEFAULT_RENDERER_NAME;
}

/** Chemins .vite/ — en production les assets sont dans app.asar.unpacked. */
function resolveVitePath(...segments) {
  if (!app.isPackaged) {
    return path.join(app.getAppPath(), '.vite', ...segments);
  }
  return path.join(
    path.dirname(app.getAppPath()),
    'app.asar.unpacked',
    '.vite',
    ...segments,
  );
}

function getDevUrl() {
  return typeof MAIN_WINDOW_VITE_DEV_SERVER_URL !== 'undefined'
    ? MAIN_WINDOW_VITE_DEV_SERVER_URL || ''
    : '';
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

  if (!existsSync(checksumFile)) {
    if (app.isPackaged) {
      throw new Error(`Fichier de checksums manquant: ${checksumFile}`);
    }
    console.warn(`Fichier de checksums introuvable en dev: ${checksumFile}`);
  } else {
    const checksums = JSON.parse(await fsReadFile(checksumFile, 'utf8'));
    const binName = process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli';
    const key = `${process.platform}/${process.arch}/${binName}`;
    const expected = checksums[key];
    if (expected) {
      await verifyBinarySha256(bundledPath, expected);
    } else if (app.isPackaged) {
      throw new Error(`Aucun checksum défini pour la plateforme ${key} en build packagé`);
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

async function configureArduinoRuntime() {
  const dirs = await writeArduinoCliConfig(app.getPath('userData'));
  const resourceRoot = app.isPackaged
    ? process.resourcesPath
    : path.join(app.getAppPath(), 'resources');
  if (readBundleMode(resourceRoot) === 'full') {
    await seedFullBundleIfNeeded({
      dataDir: dirs.dataDir,
      userDir: dirs.userDir,
      bundledDataDir: path.join(resourceRoot, 'arduino-data'),
      bundledUserDir: path.join(resourceRoot, 'arduino-user'),
    });
  }
  arduinoCli.setArduinoCliConfigFile(dirs.configFile);
}

let securityHeadersAttached = false;

function attachSecurityHeadersOnce() {
  if (securityHeadersAttached) return;
  securityHeadersAttached = true;

  const devUrl = getDevUrl();
  const isDev = !app.isPackaged && devUrl;

  // En dev, Vite injecte du HMR via WebSocket ; garder connect-src souple uniquement en dev.
  const connectSrc = isDev
    ? "connect-src 'self' ws: wss: http://127.0.0.1:* http://localhost:*"
    : "connect-src 'self'";
  // Vite charge ses modules dev avec inline → garder unsafe-inline uniquement en dev.
  const scriptSrc = isDev ? "script-src 'self' 'unsafe-inline'" : "script-src 'self'";

  const csp = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    connectSrc,
    "font-src 'self' data:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
        'X-Content-Type-Options': ['nosniff'],
        'Referrer-Policy': ['no-referrer'],
      },
    });
  });

  function isAllowedOrigin(url) {
    if (!url) return false;
    if (url.startsWith(`${APP_PROTOCOL}://`)) return true;
    if (url.startsWith('file://')) return true;
    if (isDev) {
      try {
        return new URL(url).origin === new URL(devUrl).origin;
      } catch {
        return false;
      }
    }
    return false;
  }

  const permissionGuard = (requestingOrigin, permission) =>
    ALLOWED_SERIAL_PERMISSIONS.has(permission) && isAllowedOrigin(requestingOrigin);

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const origin = details?.requestingUrl || webContents?.getURL?.() || '';
    callback(permissionGuard(origin, permission));
  });

  if (typeof session.defaultSession.setPermissionCheckHandler === 'function') {
    session.defaultSession.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
      return permissionGuard(requestingOrigin, permission);
    });
  }

  if (typeof session.defaultSession.setDevicePermissionHandler === 'function') {
    session.defaultSession.setDevicePermissionHandler((details) => {
      if (details.deviceType !== 'serial') return false;
      return isAllowedOrigin(details.origin);
    });
  }
}

function hardenWebContents(contents) {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));

  contents.on('will-navigate', (event, url) => {
    const devUrl = getDevUrl();
    if (url.startsWith('file://') || url.startsWith(`${APP_PROTOCOL}://`)) return;
    try {
      const target = new URL(url).origin;
      if (!app.isPackaged && devUrl && target === new URL(devUrl).origin) return;
    } catch { /* fallthrough */ }
    event.preventDefault();
  });

  contents.on('will-attach-webview', (event) => {
    event.preventDefault();
  });
}

async function registerRendererProtocol(rendererName) {
  const rendererRoot = path.resolve(resolveVitePath('renderer', rendererName));
  await protocol.handle(APP_PROTOCOL, (request) => {
    const { pathname } = new URL(request.url);
    const relativePath = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html';
    const filePath = path.normalize(path.join(rendererRoot, relativePath));
    if (!filePath.startsWith(rendererRoot)) {
      return new Response('Forbidden', { status: 403 });
    }
    return net.fetch(pathToFileURL(filePath).href);
  });
}

function createWindow() {
  attachSecurityHeadersOnce();

  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: resolveVitePath('build', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
      spellcheck: false,
    },
  });

  hardenWebContents(mainWindow.webContents);

  const devUrl = getDevUrl();
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadURL(`${APP_PROTOCOL}://./index.html`);
  }
}

app.on('web-contents-created', (_event, contents) => {
  hardenWebContents(contents);
});

app.whenReady().then(async () => {
  await configureArduinoCliBinary();
  await configureArduinoRuntime();

  if (!getDevUrl()) {
    await registerRendererProtocol(getRendererName());
  }

  const projectsStore = createProjectsStore({ userDataDir: app.getPath('userData') });
  const assertIpcOrigin = createAssertIpcOrigin({
    devUrl: getDevUrl(),
    isPackaged: app.isPackaged,
  });

  registerIpcHandlers({
    ipcMain,
    assertIpcOrigin,
    arduinoCli,
    validateSketchPayload,
    projectsStore,
    serialMonitor,
  });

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
  serialMonitor.stop();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

export function _homeForRedaction() {
  return os.homedir();
}
