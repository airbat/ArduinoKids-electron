# ArduinoKids — Plan de corrections audit complet

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corriger l'ensemble des vulnérabilités de sécurité, problèmes d'architecture et de qualité de code identifiés lors de l'audit du 2026-04-13.

**Architecture:** 5 sprints indépendants ordonnés par criticité. Sprint 1 = sécurité bloquante (à livrer avant toute mise à disposition). Sprint 2 = durcissement Electron. Sprint 3 = stabilité React/Blockly. Sprint 4 = architecture et stockage. Sprint 5 = qualité et maintenabilité.

**Tech Stack:** Electron 37, React 19, Vite 8, Blockly 12, Express 5, Vitest 4, Node.js ESM/CJS, arduino-cli

---

## Carte des fichiers

| Fichier | Rôle | Sprints concernés |
|---------|------|-------------------|
| `server/validation.js` | **Créer** — module de validation partagée IPC+HTTP | S1 |
| `server/arduinoCli.js` | Modifier — consomme validation partagée | S1 |
| `server/app.js` | Modifier — CORS restreint, bind 127.0.0.1, validation, rate-limit | S1 |
| `server/app.test.js` | Modifier — tests de validation et sécurité | S1 |
| `electron/main.js` | Modifier — CSP, navigation guards, enableSandbox, IPC origin check | S1, S2 |
| `electron/lib/integrity.js` | **Créer** — vérification SHA256 binaire arduino-cli | S2 |
| `electron/lib/ipcHelpers.js` | **Créer** — normalizeError testable | S5 |
| `electron/lib/ipcHelpers.test.js` | **Créer** | S5 |
| `electron/preload.js` | Modifier — exposer API projects via contextBridge | S4 |
| `src/components/CodePanel.jsx` | Modifier — remplacer HTML brut par CodeMirror | S1 |
| `src/components/BlocklyEditor.jsx` | Modifier — lifecycle locale, removeChangeListener, debounce | S3 |
| `src/components/FlashPanel.jsx` | Modifier — loading states, stderr visible, clés stables | S3 |
| `src/components/ErrorBoundary.jsx` | **Créer** — Error Boundary global | S3 |
| `src/components/ConfirmModal.jsx` | **Créer** — remplace window.confirm/prompt/alert | S4 |
| `src/main.jsx` | Modifier — wrapper ErrorBoundary | S3 |
| `src/App.jsx` | Modifier — ConfirmModal, fileExchange, callbacks stables | S3, S4 |
| `src/storage/projectsFs.js` | **Créer** — adapter IPC filesystem | S4 |
| `src/storage/projects.js` | Modifier — fallback localStorage conservé | S4 |
| `src/utils/fileExchange.js` | **Créer** — downloadBlob, readFileAsText | S4 |
| `src/blocks/generator.js` | Modifier — fix bug DHT, helpers déclaratifs | S5 |
| `index.html` | Modifier — meta CSP | S2 |
| `forge.config.cjs` | Modifier — Fuse GrantFileProtocolExtraPrivileges | S2 |
| `vite.config.js` | Modifier — chunks codemirror/lucide, sans chunkSizeWarningLimit | S5 |
| `vite.main.config.js` | Modifier — supprimer codeSplitting invalide | S1 |
| `vite.preload.config.js` | Modifier — supprimer codeSplitting invalide | S1 |
| `.gitignore` | Modifier — ajouter entrées manquantes | S1 |
| `scripts/install-linux.sh` | Modifier — set -euo pipefail, guard DEST_APP | S5 |

---

## SPRINT 1 — Sécurité critique (à corriger avant toute mise à disposition)

---

### Tâche 1 : Module de validation partagé `fqbn` / `port`

**Problème :** C-1 — fqbn et port passés sans whitelist à arduino-cli. Express ne valide rien.

**Fichiers :**
- Créer : `server/validation.js`
- Modifier : `electron/main.js` (supprimer la fonction locale, importer le module)
- Modifier : `server/app.js`
- Modifier : `server/app.test.js`

- [ ] **Étape 1.1 : Écrire les tests dans `server/app.test.js`**

```js
// Ajouter dans server/app.test.js, suite distincte
import { validateSketchPayload } from './validation.js';

describe('validateSketchPayload', () => {
  it('accepte un payload minimal valide', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'void setup(){}', fqbn: 'arduino:avr:uno' })
    ).not.toThrow();
  });

  it('refuse un fqbn commençant par --', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'void setup(){}', fqbn: '--config-file=/tmp/x' })
    ).toThrow('fqbn invalide');
  });

  it('refuse un fqbn avec espaces', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'void setup(){}', fqbn: 'arduino avr uno' })
    ).toThrow('fqbn invalide');
  });

  it('refuse un port hors whitelist', () => {
    expect(() =>
      validateSketchPayload(
        { sketch: 'void setup(){}', fqbn: 'arduino:avr:uno', port: '../../../etc/passwd' },
        true
      )
    ).toThrow('port invalide');
  });

  it('accepte /dev/ttyUSB0', () => {
    expect(() =>
      validateSketchPayload(
        { sketch: 'void setup(){}', fqbn: 'arduino:avr:uno', port: '/dev/ttyUSB0' },
        true
      )
    ).not.toThrow();
  });

  it('accepte COM3 (Windows)', () => {
    expect(() =>
      validateSketchPayload(
        { sketch: 'void setup(){}', fqbn: 'arduino:avr:uno', port: 'COM3' },
        true
      )
    ).not.toThrow();
  });

  it('refuse un sketch vide', () => {
    expect(() =>
      validateSketchPayload({ sketch: '   ', fqbn: 'arduino:avr:uno' })
    ).toThrow('sketch requis');
  });

  it('refuse un sketch > 2 Mo', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'x'.repeat(2 * 1024 * 1024 + 1), fqbn: 'arduino:avr:uno' })
    ).toThrow('sketch trop volumineux');
  });
});
```

- [ ] **Étape 1.2 : Lancer les tests — vérifier l'échec**

```bash
cd /home/airbat/Developpement/ArduinoKids-electron
npm run test:run -- server/app.test.js
```
Résultat attendu : `FAIL` — `Cannot find module './validation.js'`

- [ ] **Étape 1.3 : Créer `server/validation.js`**

```js
// server/validation.js
const MAX_SKETCH_SIZE = 2 * 1024 * 1024;

// Whitelist FQBN : lettres, chiffres, ':', '.', '-', '_'
const FQBN_RE = /^[A-Za-z0-9_:.\-]+$/;

// Whitelist port : /dev/ttyXXX ou /dev/cuXXX (Linux/macOS) ou COMn (Windows)
const PORT_RE = /^(\/dev\/(tty|cu)[A-Za-z0-9]+|COM\d+)$/;

export function validateSketchPayload(payload, requirePort = false) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Payload invalide');
  }
  const { sketch, fqbn, port } = payload;

  if (typeof sketch !== 'string' || sketch.trim().length === 0) {
    throw new Error('sketch requis');
  }
  if (sketch.length > MAX_SKETCH_SIZE) {
    throw new Error('sketch trop volumineux (max 2 Mo)');
  }

  if (fqbn != null) {
    if (typeof fqbn !== 'string' || !FQBN_RE.test(fqbn) || fqbn.startsWith('-')) {
      throw new Error('fqbn invalide — caractères autorisés : lettres, chiffres, : . - _');
    }
  }

  if (requirePort) {
    if (typeof port !== 'string' || !PORT_RE.test(port)) {
      throw new Error('port invalide — exemples : /dev/ttyUSB0, COM3');
    }
  }
}
```

- [ ] **Étape 1.4 : Remplacer la validation inline dans `electron/main.js`**

```js
// electron/main.js — ligne 1-7 : ajouter l'import
import { validateSketchPayload } from '../server/validation.js';

// Supprimer la constante MAX_SKETCH_SIZE (ligne ~7) et la fonction validateSketchPayload
// locale (lignes 40-58). L'import ci-dessus la remplace.
```

- [ ] **Étape 1.5 : Sécuriser `server/app.js`**

```js
// server/app.js — version complète
import express from 'express';
import cors from 'cors';
import * as cli from './arduinoCli.js';
import { validateSketchPayload } from './validation.js';

export function createApp(services = cli) {
  const app = express();
  app.use(cors({ origin: false }));          // Refuser les origines cross-site
  app.use(express.json({ limit: '2mb' }));

  // DNS rebinding mitigation
  app.use((req, res, next) => {
    const host = req.hostname;
    if (host !== 'localhost' && host !== '127.0.0.1') {
      return res.status(403).json({ ok: false, error: 'Accès interdit' });
    }
    next();
  });

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'arduinokids-server' });
  });

  app.get('/boards', async (_req, res) => {
    try {
      const boards = await services.listBoards();
      res.json({ ok: true, boards });
    } catch (error) {
      res.status(500).json({ ok: false, error: error.message });
    }
  });

  app.post('/compile', async (req, res) => {
    try {
      validateSketchPayload(req.body);
      const { sketch, fqbn } = req.body;
      const result = await services.compileSketch({ sketch, fqbn });
      res.json({ ok: true, ...result });
    } catch (error) {
      const isClientError = /invalide|requis|volumineux/.test(error.message);
      res.status(isClientError ? 400 : 500).json({ ok: false, error: error.message });
    }
  });

  app.post('/upload', async (req, res) => {
    try {
      validateSketchPayload(req.body, true);
      const { sketch, fqbn, port } = req.body;
      const result = await services.uploadSketch({ sketch, fqbn, port });
      res.json({ ok: true, ...result });
    } catch (error) {
      const isClientError = /invalide|requis|volumineux/.test(error.message);
      res.status(isClientError ? 400 : 500).json({ ok: false, error: error.message });
    }
  });

  return app;
}
```

- [ ] **Étape 1.6 : Binder Express sur 127.0.0.1**

```js
// server/index.js — version complète
import { createApp } from './app.js';

const PORT = process.env.PORT || 8787;
const app = createApp();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[arduinokids-server] http://127.0.0.1:${PORT}`);
});
```

- [ ] **Étape 1.7 : Lancer les tests — vérifier que tout passe**

```bash
npm run test:run -- server/app.test.js
```
Résultat attendu : toutes les assertions `validateSketchPayload` passent.

- [ ] **Étape 1.8 : Commit**

```bash
git add server/validation.js server/app.js server/index.js server/app.test.js electron/main.js
git commit -m "security: whitelist fqbn/port, sécuriser serveur Express (C-1, C-3)"
```

---

### Tâche 2 : Remplacer le rendu HTML brut dans `CodePanel` par CodeMirror

**Problème :** C-2 — injection HTML non sécurisée via regex. CodeMirror est déjà en dépendances (inutilisé).

**Fichiers :**
- Modifier : `src/components/CodePanel.jsx`

- [ ] **Étape 2.1 : Vérifier que les imports CodeMirror sont disponibles**

```bash
ls node_modules/@codemirror/lang-cpp/
ls node_modules/codemirror/
```
Résultat attendu : les deux dossiers existent.

- [ ] **Étape 2.2 : Réécrire `CodePanel.jsx` avec CodeMirror (lecture seule)**

```jsx
// src/components/CodePanel.jsx
import { useEffect, useRef, useState } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorState } from '@codemirror/state';
import { Copy, Check, Download } from 'lucide-react';
import { memo } from 'react';
import { t } from '../i18n';
import { downloadBlob } from '../utils/fileExchange';

function CodePanel({ code, locale = 'fr' }) {
  const [copied, setCopied] = useState(false);
  const editorRef = useRef(null);
  const viewRef   = useRef(null);

  // Initialiser CodeMirror une seule fois
  useEffect(() => {
    if (!editorRef.current) return;
    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        cpp(),
        oneDark,
        EditorView.editable.of(false),
        EditorView.theme({ '&': { height: '100%' } }),
      ],
    });
    const view = new EditorView({ state, parent: editorRef.current });
    viewRef.current = view;
    return () => { view.destroy(); viewRef.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // volontairement vide — mise à jour via l'effet suivant

  // Mettre à jour le document sans recréer l'éditeur
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === code) return;
    view.dispatch({ changes: { from: 0, to: current.length, insert: code } });
  }, [code]);

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(code); }
    catch {
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadBlob('mon_programme.ino', new Blob([code], { type: 'text/plain' }));
  };

  return (
    <div className="code-panel">
      <div className="code-header">
        <span className="code-title">
          <span className="code-dot" />
          {t(locale, 'ui.codeTitle')}
        </span>
        <div className="code-actions">
          <button className="icon-btn" onClick={handleCopy} title={t(locale, 'ui.copy')}>
            {copied ? <Check size={16} color="#2ecc71" /> : <Copy size={16} />}
            <span>{copied ? t(locale, 'ui.copied') : t(locale, 'ui.copy')}</span>
          </button>
          <button className="icon-btn" onClick={handleDownload} title={`${t(locale, 'ui.download')} .ino`}>
            <Download size={16} />
            <span>{t(locale, 'ui.download')}</span>
          </button>
        </div>
      </div>
      <div
        ref={editorRef}
        className="code-content"
        style={{ height: 'calc(100% - 48px)', overflow: 'auto' }}
      />
    </div>
  );
}

export default memo(CodePanel);
```

> **Note :** Ce composant importe `downloadBlob` depuis `src/utils/fileExchange.js` — créer ce fichier en Tâche 10 si ce sprint est exécuté avant S4.

- [ ] **Étape 2.3 : Lancer le dev et vérifier visuellement**

```bash
npm run dev
```
Ajouter des blocs → vérifier la coloration syntaxique C++ dans le panneau Code.

- [ ] **Étape 2.4 : Commit**

```bash
git add src/components/CodePanel.jsx
git commit -m "security: remplacer rendu HTML brut par CodeMirror dans CodePanel (C-2, M-10)"
```

---

### Tâche 3 : Nettoyer `_.git` et compléter `.gitignore` + corriger options Vite invalides

**Problèmes :** C-4 (dépôt git parasite), F-1 (.gitignore incomplet), M-16 (codeSplitting invalide).

**Fichiers :**
- Modifier : `.gitignore`
- Modifier : `vite.main.config.js`
- Modifier : `vite.preload.config.js`

- [ ] **Étape 3.1 : Inspecter `_.git` avant suppression**

```bash
cat /home/airbat/Developpement/ArduinoKids-electron/_.git/config
cat /home/airbat/Developpement/ArduinoKids-electron/_.git/COMMIT_EDITMSG
```
S'assurer qu'il ne contient pas de travail utile en cours.

- [ ] **Étape 3.2 : Supprimer `_.git`**

```bash
rm -rf /home/airbat/Developpement/ArduinoKids-electron/_.git
```

- [ ] **Étape 3.3 : Mettre à jour `.gitignore`**

```gitignore
# Dépendances
node_modules/

# Build outputs
dist/
out/
.vite/

# Binaires embarqués arduino-cli (artefacts de release, ne pas versionner)
resources/arduino-cli/

# Artefacts de dev
coverage/
.DS_Store
Thumbs.db

# Dossiers git parasites
_.git/

# Mémoire Claude Code
.remember/

# Fichiers de configuration privée
.env
.env.*
setup-github.sh
```

- [ ] **Étape 3.4 : Supprimer l'option `codeSplitting` invalide de Vite**

```js
// vite.main.config.js — supprimer la ligne "codeSplitting: false,"
// Avant :
// build: {
//   outDir: '.vite/build',
//   emptyOutDir: false,
//   codeSplitting: false,   ← supprimer cette ligne
//   rollupOptions: { ... }
// }
```

Appliquer la même correction à `vite.preload.config.js`.

- [ ] **Étape 3.5 : Commit**

```bash
git add .gitignore vite.main.config.js vite.preload.config.js
git commit -m "chore: supprimer _.git, compléter .gitignore, supprimer codeSplitting invalide (C-4, F-1, M-16)"
```

---

## SPRINT 2 — Durcissement Electron

---

### Tâche 4 : CSP + navigation guards + `app.enableSandbox()` + IPC origin check

**Problèmes :** E-1 (pas de CSP), E-2 (navigation non bloquée), M-2 (enableSandbox absent), M-3 (origine IPC), M-4 (Fuse manquant).

**Fichiers :**
- Modifier : `electron/main.js`
- Modifier : `index.html`
- Modifier : `forge.config.cjs`

- [ ] **Étape 4.1 : Activer `app.enableSandbox()` en tête de `main.js`**

```js
// electron/main.js — ajouter AVANT app.whenReady(), en haut du fichier
import { app, BrowserWindow, ipcMain, session } from 'electron';
// ... autres imports ...

app.enableSandbox(); // Force sandbox pour tous les renderers
```

- [ ] **Étape 4.2 : Ajouter `assertIpcOrigin` et l'appliquer à tous les handlers**

```js
// electron/main.js — ajouter cette fonction avant registerIpcHandlers()
function assertIpcOrigin(event) {
  const url = event.senderFrame?.url ?? '';
  const isFile = url.startsWith('file://');
  const isDev = typeof MAIN_WINDOW_VITE_DEV_SERVER_URL !== 'undefined'
    && MAIN_WINDOW_VITE_DEV_SERVER_URL
    && url.startsWith(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  if (!isFile && !isDev) {
    throw new Error(`Origine IPC non autorisée : ${url}`);
  }
}

// Dans chaque handler, ajouter assertIpcOrigin(_event) comme première ligne du try{}
// Exemple pour flash:compile :
ipcMain.handle('flash:compile', async (_event, payload) => {
  try {
    assertIpcOrigin(_event);
    validateSketchPayload(payload);
    const result = await arduinoCli.compileSketch(payload);
    return { ok: true, ...result };
  } catch (error) {
    return normalizeError(error);
  }
});
// Appliquer le même pattern aux handlers : health:arduinoCli, flash:boards, flash:upload
```

- [ ] **Étape 4.3 : Ajouter CSP, navigation guards et permissionRequestHandler dans `createWindow()`**

```js
// electron/main.js — createWindow() complète
function createWindow() {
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

  // Bloquer window.open et la navigation externe
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const devUrl = typeof MAIN_WINDOW_VITE_DEV_SERVER_URL !== 'undefined'
      ? MAIN_WINDOW_VITE_DEV_SERVER_URL : null;
    if (!url.startsWith('file://') && url !== devUrl) {
      event.preventDefault();
    }
  });

  // Injecter Content-Security-Policy sur toutes les réponses
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; worker-src blob:;",
        ],
      },
    });
  });

  // Refuser toutes les permissions sauf serial (Web Serial API)
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === 'serial');
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(appBuildRoot, 'renderer', MAIN_WINDOW_VITE_NAME, 'index.html'));
  }
}
```

- [ ] **Étape 4.4 : Ajouter la meta CSP dans `index.html`**

```html
<!-- index.html — dans <head>, avant le premier <script> -->
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:;">
```

- [ ] **Étape 4.5 : Désactiver `GrantFileProtocolExtraPrivileges` dans `forge.config.cjs`**

```js
// forge.config.cjs — dans new FusesPlugin({ ... }), ajouter :
[FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
```

- [ ] **Étape 4.6 : Tester le démarrage**

```bash
npm run dev
```
- Dans DevTools → Network → Headers, vérifier que `content-security-policy` est présent.
- Dans la console DevTools, taper `window.open('https://example.com')` — doit retourner `null`.
- Vérifier que Blockly charge normalement.

- [ ] **Étape 4.7 : Commit**

```bash
git add electron/main.js index.html forge.config.cjs
git commit -m "security: CSP, navigation guards, enableSandbox, IPC origin check, GrantFileProtocolExtraPrivileges (E-1, E-2, M-2, M-3, M-4)"
```

---

### Tâche 5 : Vérification SHA256 du binaire arduino-cli embarqué

**Problème :** E-8 — `extraResource` non protégé par l'intégrité ASAR.

**Fichiers :**
- Créer : `electron/lib/integrity.js`
- Créer : `resources/arduino-cli-checksums.json`
- Modifier : `electron/main.js`
- Modifier : `forge.config.cjs`

- [ ] **Étape 5.1 : Générer les checksums des binaires**

```bash
find /home/airbat/Developpement/ArduinoKids-electron/resources/arduino-cli \
  -type f \( -name "arduino-cli" -o -name "arduino-cli.exe" \) | while read f; do
  rel=$(echo "$f" | sed 's|.*/resources/arduino-cli/||')
  hash=$(sha256sum "$f" | cut -d' ' -f1)
  echo "\"$rel\": \"$hash\""
done
```
Créer `resources/arduino-cli-checksums.json` avec le résultat :
```json
{
  "linux/x64/arduino-cli":      "HASH_LINUX_X64",
  "darwin/x64/arduino-cli":     "HASH_DARWIN_X64",
  "win32/x64/arduino-cli.exe":  "HASH_WIN32_X64"
}
```

- [ ] **Étape 5.2 : Créer `electron/lib/integrity.js`**

```js
// electron/lib/integrity.js
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

/**
 * Vérifie le SHA256 d'un fichier.
 * @param {string} filePath  Chemin absolu
 * @param {string} expected  Hash SHA256 attendu (hex minuscules)
 */
export async function verifyBinarySha256(filePath, expected) {
  const buffer = await readFile(filePath);
  const actual = createHash('sha256').update(buffer).digest('hex');
  if (actual !== expected) {
    throw new Error(
      `Intégrité du binaire arduino-cli compromise.\n` +
      `Attendu : ${expected}\nObtenu : ${actual}\nFichier : ${filePath}`
    );
  }
}
```

- [ ] **Étape 5.3 : Intégrer dans `configureArduinoCliBinary()` dans `main.js`**

```js
// electron/main.js — modifier configureArduinoCliBinary
import { readFile } from 'node:fs/promises';
import { verifyBinarySha256 } from './lib/integrity.js';

async function configureArduinoCliBinary() {
  const bundledPath = resolveBundledArduinoCliPath();
  if (!existsSync(bundledPath)) {
    if (app.isPackaged) throw new Error(`Binaire arduino-cli introuvable: ${bundledPath}`);
    console.warn('Binaire embarqué absent, fallback sur arduino-cli système');
    return;
  }

  // Vérification d'intégrité
  const checksumFile = app.isPackaged
    ? path.join(process.resourcesPath, 'arduino-cli-checksums.json')
    : path.join(app.getAppPath(), 'resources', 'arduino-cli-checksums.json');

  if (existsSync(checksumFile)) {
    const checksums = JSON.parse(await readFile(checksumFile, 'utf8'));
    const binName = process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli';
    const key = `${process.platform}/${process.arch}/${binName}`;
    const expected = checksums[key];
    if (expected) {
      await verifyBinarySha256(bundledPath, expected);
    } else {
      console.warn(`Pas de checksum défini pour la plateforme ${key}`);
    }
  }

  arduinoCli.setArduinoCliPath(bundledPath);
}
```

- [ ] **Étape 5.4 : Référencer le JSON dans `forge.config.cjs`**

```js
// forge.config.cjs — extraResource
extraResource: [
  path.resolve(__dirname, 'resources/arduino-cli'),
  path.resolve(__dirname, 'resources/arduino-cli-checksums.json'),
],
```

- [ ] **Étape 5.5 : Tester le démarrage**

```bash
npm run dev
```
L'app doit démarrer sans message d'erreur d'intégrité.

- [ ] **Étape 5.6 : Commit**

```bash
git add electron/lib/integrity.js resources/arduino-cli-checksums.json electron/main.js forge.config.cjs
git commit -m "security: vérification SHA256 binaire arduino-cli embarqué (E-8)"
```

---

## SPRINT 3 — Stabilité React/Blockly

---

### Tâche 6 : Corriger le cycle de vie de `BlocklyEditor`

**Problèmes :** E-5 (workspace détruit sur changement locale), E-6 (listener non retiré), E-7 (régénération sans debounce).

**Fichiers :**
- Modifier : `src/components/BlocklyEditor.jsx`

- [ ] **Étape 6.1 : Lancer les tests existants — vérifier l'état de référence**

```bash
npm run test:run
```
Résultat attendu : tous passent.

- [ ] **Étape 6.2 : Réécrire `BlocklyEditor.jsx`**

```jsx
// src/components/BlocklyEditor.jsx
import { useEffect, useRef, useCallback } from 'react';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import { getToolboxConfig } from '../blocks/toolbox';
import { registerArduinoBlocks } from '../blocks/arduinoBlocks';
import { registerGenerators } from '../blocks/generators';
import { arduinoGenerator } from '../blocks/generator';

registerGenerators();

const DEBOUNCE_MS = 80;

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export default function BlocklyEditor({
  onCodeChange,
  xmlToLoad,
  onWorkspaceReady,
  onWorkspaceXmlChange,
  locale = 'fr',
}) {
  const divRef       = useRef(null);
  const workspaceRef = useRef(null);

  // Refs stables pour les callbacks parents — évitent de recréer l'effet d'init
  const onCodeChangeRef         = useRef(onCodeChange);
  const onWorkspaceXmlChangeRef = useRef(onWorkspaceXmlChange);
  useEffect(() => { onCodeChangeRef.current = onCodeChange; }, [onCodeChange]);
  useEffect(() => { onWorkspaceXmlChangeRef.current = onWorkspaceXmlChange; }, [onWorkspaceXmlChange]);

  const generateCode = useCallback((ws) => {
    try {
      const code = arduinoGenerator.workspaceToCode(ws);
      onCodeChangeRef.current(code || '// Ajoute des blocs pour voir le code !');
      if (onWorkspaceXmlChangeRef.current) {
        const xmlDom  = Blockly.Xml.workspaceToDom(ws);
        const xmlText = Blockly.Xml.domToText(xmlDom);
        onWorkspaceXmlChangeRef.current(xmlText);
      }
    } catch (e) {
      onCodeChangeRef.current(`// Erreur de génération: ${e.message}`);
    }
  }, []); // stable grâce aux refs

  // ── Init workspace UNE SEULE FOIS ──
  useEffect(() => {
    if (!divRef.current) return;

    registerArduinoBlocks('fr');

    const ws = Blockly.inject(divRef.current, {
      toolbox:    getToolboxConfig('fr'),
      scrollbars: true,
      trashcan:   true,
      zoom:       { controls: true, wheel: true, startScale: 0.9 },
      grid:       { spacing: 20, length: 3, colour: '#ccc', snap: true },
      theme:      Blockly.Themes.Zelos,
      renderer:   'zelos',
    });
    workspaceRef.current = ws;

    // Listener debounced — ignorer les events purement UI
    const debouncedGenerate = debounce(() => generateCode(ws), DEBOUNCE_MS);
    const handler = (event) => {
      if (event.isUiEvent || event.type === Blockly.Events.VIEWPORT_CHANGE) return;
      debouncedGenerate();
    };
    ws.addChangeListener(handler);

    if (onWorkspaceReady) onWorkspaceReady(ws);

    const observer = new ResizeObserver(() => Blockly.svgResize(ws));
    observer.observe(divRef.current);

    return () => {
      ws.removeChangeListener(handler); // ← nettoyage explicite
      observer.disconnect();
      ws.dispose();
      workspaceRef.current = null;
    };
  }, [generateCode, onWorkspaceReady]); // onWorkspaceReady est useCallback([]) dans App → stable

  // ── Mise à jour toolbox quand locale change — SANS recréer le workspace ──
  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws) return;
    registerArduinoBlocks(locale);
    ws.updateToolbox(getToolboxConfig(locale));
  }, [locale]);

  // ── Charger un XML ──
  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws || !xmlToLoad) return;
    try {
      ws.clear();
      const dom = Blockly.utils.xml.textToDom(xmlToLoad);
      Blockly.Xml.domToWorkspace(dom, ws);
      generateCode(ws);
    } catch (e) {
      console.error('XML load error:', e);
    }
  }, [xmlToLoad, generateCode]);

  return (
    <div
      ref={divRef}
      style={{ width: '100%', height: '100%', minHeight: '400px' }}
    />
  );
}
```

- [ ] **Étape 6.3 : Mémoïser les panneaux pour éviter les re-renders inutiles**

```jsx
// src/components/FlashPanel.jsx — changer l'export
import { memo } from 'react';
// ...
export default memo(function FlashPanel({ code }) { /* corps existant */ });

// src/components/TutorialPanel.jsx
import { memo } from 'react';
export default memo(function TutorialPanel({ currentXml }) { /* corps existant */ });

// src/components/SerialMonitor.jsx
import { memo } from 'react';
export default memo(function SerialMonitor() { /* corps existant */ });
```

- [ ] **Étape 6.4 : Lancer les tests**

```bash
npm run test:run
```
Résultat attendu : 0 régression.

- [ ] **Étape 6.5 : Tester manuellement le changement de langue**

```bash
npm run dev
```
Ajouter plusieurs blocs → changer la langue → vérifier que les blocs sont conservés.

- [ ] **Étape 6.6 : Commit**

```bash
git add src/components/BlocklyEditor.jsx src/components/FlashPanel.jsx src/components/TutorialPanel.jsx src/components/SerialMonitor.jsx
git commit -m "fix: lifecycle Blockly (locale sans dispose, removeChangeListener, debounce 80ms) (E-5, E-6, E-7)"
```

---

### Tâche 7 : Error Boundary + stderr visible dans FlashPanel + loading states

**Problèmes :** M-5 (pas d'Error Boundary), M-6 (stderr perdue), M-3 dans FlashPanel (clés `board-${idx}`).

**Fichiers :**
- Créer : `src/components/ErrorBoundary.jsx`
- Modifier : `src/main.jsx`
- Modifier : `src/components/FlashPanel.jsx`
- Modifier : `electron/main.js`

- [ ] **Étape 7.1 : Créer `ErrorBoundary.jsx`**

```jsx
// src/components/ErrorBoundary.jsx
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: '#e74c3c', fontFamily: 'monospace' }}>
          <h2>Une erreur inattendue s'est produite</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.85rem' }}>
            {this.state.error?.message}
          </pre>
          <button onClick={() => this.setState({ hasError: false, error: null })}>
            Réessayer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

- [ ] **Étape 7.2 : Wrapper App dans `main.jsx`**

```jsx
// src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
```

- [ ] **Étape 7.3 : Propager stderr dans `normalizeError` côté main**

```js
// electron/main.js — modifier normalizeError
function normalizeError(error) {
  return {
    ok:     false,
    error:  error instanceof Error ? error.message : String(error),
    stderr: error?.stderr ?? '',
    stdout: error?.stdout ?? '',
  };
}
```

- [ ] **Étape 7.4 : Améliorer `FlashPanel.jsx` (loading states, clés stables, stderr)**

```jsx
// src/components/FlashPanel.jsx — version complète
import { useState, memo } from 'react';
import { compileSketch, fetchBoards, uploadSketch } from '../api/flashApi';

function FlashPanel({ code }) {
  const [fqbn, setFqbn]         = useState('arduino:avr:uno');
  const [port, setPort]         = useState('');
  const [boards, setBoards]     = useState([]);
  const [logs, setLogs]         = useState([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const busy = isCompiling || isUploading;
  const addLog = (line) => setLogs((prev) => [...prev.slice(-200), line]);

  const handleRefreshBoards = async () => {
    try {
      const payload = await fetchBoards();
      const list = payload.boards || [];
      setBoards(list);
      if (!port && list[0]?.port?.address) setPort(list[0].port.address);
      addLog('Cartes détectées mises à jour');
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
    }
  };

  const handleCompile = async () => {
    setIsCompiling(true);
    try {
      const payload = await compileSketch({ sketch: code, fqbn });
      addLog('[OK] Compilation terminée');
      if (payload.stdout) addLog(payload.stdout);
      if (payload.stderr) addLog(payload.stderr);
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
      if (error.stderr) addLog(error.stderr);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleUpload = async () => {
    setIsUploading(true);
    try {
      const payload = await uploadSketch({ sketch: code, fqbn, port });
      addLog('[OK] Upload terminé');
      if (payload.stdout) addLog(payload.stdout);
      if (payload.stderr) addLog(payload.stderr);
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
      if (error.stderr) addLog(error.stderr);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="serial-panel">
      <h3>Flash Arduino</h3>
      <div className="serial-toolbar">
        <input className="serial-input" value={fqbn}
          onChange={(e) => setFqbn(e.target.value)}
          placeholder="FQBN ex: arduino:avr:uno" />
      </div>
      <div className="serial-toolbar">
        <input className="serial-input" value={port}
          onChange={(e) => setPort(e.target.value)}
          placeholder="Port ex: /dev/ttyUSB0" />
        <button className="btn btn-toggle" onClick={handleRefreshBoards} disabled={busy}>
          Détecter
        </button>
      </div>
      {boards.length > 0 && (
        <div className="serial-logs">
          {boards.map((board) => (
            <div key={board.port?.address ?? board.matching_boards?.[0]?.fqbn ?? Math.random()}>
              {board.port?.address || 'port inconnu'} — {board.matching_boards?.[0]?.fqbn || 'fqbn inconnu'}
            </div>
          ))}
        </div>
      )}
      <div className="serial-toolbar">
        <button className="btn btn-example" onClick={handleCompile} disabled={busy}>
          {isCompiling ? 'Compilation...' : 'Compiler'}
        </button>
        <button className="btn btn-clear" onClick={handleUpload} disabled={busy}>
          {isUploading ? 'Upload...' : 'Uploader'}
        </button>
      </div>
      <div className="serial-logs">
        {logs.map((line, index) => <div key={`log-${index}`}>{line}</div>)}
      </div>
    </div>
  );
}

export default memo(FlashPanel);
```

- [ ] **Étape 7.5 : Lancer les tests**

```bash
npm run test:run
```

- [ ] **Étape 7.6 : Commit**

```bash
git add src/components/ErrorBoundary.jsx src/main.jsx src/components/FlashPanel.jsx electron/main.js
git commit -m "fix: ErrorBoundary global, stderr FlashPanel, loading states, clés stables (M-5, M-6)"
```

---

### Tâche 8 : Remplacer `window.prompt`/`confirm`/`alert` par un modal React

**Problème :** M-20 — dialogs natifs cassent le focus Electron.

**Fichiers :**
- Créer : `src/components/ConfirmModal.jsx`
- Modifier : `src/App.jsx`

- [ ] **Étape 8.1 : Créer `src/components/ConfirmModal.jsx`**

```jsx
// src/components/ConfirmModal.jsx
import { useState } from 'react';

/**
 * Modal de confirmation/saisie remplaçant window.confirm, window.prompt, window.alert.
 * Résout via onConfirm(value|true) ou onCancel().
 */
export default function ConfirmModal({ title, message, onConfirm, onCancel, inputLabel, inputDefault }) {
  const [value, setValue] = useState(inputDefault ?? '');

  const handleConfirm = () => onConfirm(inputLabel ? value : true);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        {message && <p>{message}</p>}
        {inputLabel && (
          <input
            className="serial-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={inputLabel}
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm(); }}
          />
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
          {onCancel && (
            <button className="btn btn-toggle" onClick={onCancel}>Annuler</button>
          )}
          <button className="btn btn-example" onClick={handleConfirm}>OK</button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Étape 8.2 : Intégrer dans `App.jsx`**

```jsx
// src/App.jsx — ajouts (à intégrer dans les imports et le composant)
import ConfirmModal from './components/ConfirmModal';

// Dans le corps d'App(), ajouter :
const [confirmModal, setConfirmModal] = useState(null);

const openModal = useCallback((opts) => new Promise((resolve) => {
  setConfirmModal({ ...opts, resolve });
}), []);

const handleModalConfirm = (value) => {
  const { resolve } = confirmModal;
  setConfirmModal(null);
  resolve(value);
};
const handleModalCancel = () => {
  const { resolve } = confirmModal;
  setConfirmModal(null);
  resolve(null);
};

// Remplacer handleSaveProject :
const handleSaveProject = async () => {
  const name = await openModal({
    title: 'Sauvegarder',
    message: 'Nom du projet',
    inputLabel: 'Mon projet Arduino',
    inputDefault: 'Mon projet Arduino',
  });
  if (!name) return;
  saveProject(name.trim() || 'Mon projet Arduino', currentXml);
  refreshProjects();
};

// Remplacer handleClear :
const handleClear = async () => {
  if (!workspaceRef.current) return;
  const ok = await openModal({ title: 'Effacer', message: 'Effacer tous les blocs ?' });
  if (!ok) return;
  workspaceRef.current.clear();
  setCode('// Ajoute des blocs pour voir le code !');
};

// Remplacer window.alert dans handleImportProject :
const handleImportProject = async (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const content = await file.text();
    const project = importProjectPayload(content, { fileName: file.name });
    refreshProjects();
    setXmlToLoad(project.xml);
    if (project.importReport) {
      const savedReport = saveImportReport({
        fileName: file.name,
        importedAt: new Date().toISOString(),
        report: project.importReport,
      });
      setImportReports(listImportReports());
      setShowImportReport(true);
    }
  } catch (error) {
    await openModal({ title: 'Erreur d\'import', message: `Import impossible : ${error.message}` });
  }
};

// Dans le JSX, avant le dernier </div> de return :
{confirmModal && (
  <ConfirmModal
    title={confirmModal.title}
    message={confirmModal.message}
    inputLabel={confirmModal.inputLabel}
    inputDefault={confirmModal.inputDefault}
    onConfirm={handleModalConfirm}
    onCancel={confirmModal.inputLabel || confirmModal.message.includes('?') ? handleModalCancel : null}
  />
)}
```

- [ ] **Étape 8.3 : Tester manuellement les 3 flux**

```bash
npm run dev
```
- Cliquer "Sauvegarder" → modal avec input → saisir un nom → OK
- Cliquer "Effacer" → modal de confirmation → Annuler puis OK
- Importer un fichier JSON corrompu → modal d'erreur

- [ ] **Étape 8.4 : Commit**

```bash
git add src/components/ConfirmModal.jsx src/App.jsx
git commit -m "ux: remplacer window.prompt/confirm/alert par ConfirmModal React (M-20)"
```

---

## SPRINT 4 — Architecture et stockage

---

### Tâche 9 : Migrer le stockage projets vers le filesystem via IPC

**Problème :** E-4 — localStorage inadapté (5 Mo max, perdu si profil effacé, pas d'accès fichier).

**Fichiers :**
- Modifier : `electron/preload.js`
- Modifier : `electron/main.js`
- Créer : `src/storage/projectsFs.js`
- Modifier : `src/App.jsx`

- [ ] **Étape 9.1 : Exposer l'API projects dans `preload.js`**

```js
// electron/preload.js — version complète
import { contextBridge, ipcRenderer } from 'electron';

const CHANNELS = {
  health:         'health:arduinoCli',
  boards:         'flash:boards',
  compile:        'flash:compile',
  upload:         'flash:upload',
  projectsList:   'projects:list',
  projectsSave:   'projects:save',
  projectsDelete: 'projects:delete',
};

contextBridge.exposeInMainWorld('arduinoKids', {
  health: () => ipcRenderer.invoke(CHANNELS.health),
  flash: {
    fetchBoards:    () => ipcRenderer.invoke(CHANNELS.boards),
    compileSketch:  (payload) => ipcRenderer.invoke(CHANNELS.compile, payload),
    uploadSketch:   (payload) => ipcRenderer.invoke(CHANNELS.upload, payload),
  },
  projects: {
    list:   () => ipcRenderer.invoke(CHANNELS.projectsList),
    save:   (name, xml) => ipcRenderer.invoke(CHANNELS.projectsSave, { name, xml }),
    delete: (id)        => ipcRenderer.invoke(CHANNELS.projectsDelete, { id }),
  },
});
```

- [ ] **Étape 9.2 : Ajouter les handlers IPC projects dans `main.js`**

```js
// electron/main.js — dans registerIpcHandlers()
import { readFile as fsReadFile, writeFile as fsWriteFile, mkdir as fsMkdir } from 'node:fs/promises';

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

// Ajouter dans registerIpcHandlers() :
ipcMain.handle('projects:list', async (_event) => {
  try {
    assertIpcOrigin(_event);
    return { ok: true, projects: await readProjectsFromDisk() };
  } catch (error) { return normalizeError(error); }
});

ipcMain.handle('projects:save', async (_event, { name, xml }) => {
  try {
    assertIpcOrigin(_event);
    if (typeof name !== 'string' || !name.trim()) throw new Error('Nom de projet requis');
    if (typeof xml !== 'string' || !xml.trim())   throw new Error('XML requis');
    const projects = await readProjectsFromDisk();
    const now = new Date().toISOString();
    const existing = projects.find((p) => p.name === name.trim());
    if (existing) {
      existing.xml = xml; existing.updatedAt = now;
    } else {
      projects.unshift({
        id: `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: name.trim(), xml, createdAt: now, updatedAt: now, version: 1,
      });
    }
    await writeProjectsToDisk(projects);
    return { ok: true };
  } catch (error) { return normalizeError(error); }
});

ipcMain.handle('projects:delete', async (_event, { id }) => {
  try {
    assertIpcOrigin(_event);
    const projects = (await readProjectsFromDisk()).filter((p) => p.id !== id);
    await writeProjectsToDisk(projects);
    return { ok: true };
  } catch (error) { return normalizeError(error); }
});
```

- [ ] **Étape 9.3 : Créer `src/storage/projectsFs.js`**

```js
// src/storage/projectsFs.js
/** @returns {boolean} true si le bridge IPC projets est disponible (mode Electron) */
export function isFsStorageAvailable() {
  return Boolean(window.arduinoKids?.projects);
}

export async function listProjectsFs() {
  const payload = await window.arduinoKids.projects.list();
  if (!payload.ok) throw new Error(payload.error);
  return payload.projects;
}

export async function saveProjectFs(name, xml) {
  const payload = await window.arduinoKids.projects.save(name, xml);
  if (!payload.ok) throw new Error(payload.error);
}

export async function deleteProjectFs(id) {
  const payload = await window.arduinoKids.projects.delete(id);
  if (!payload.ok) throw new Error(payload.error);
}
```

- [ ] **Étape 9.4 : Mettre à jour `App.jsx` pour préférer le filesystem**

```jsx
// src/App.jsx — modifier la gestion des projets
import { isFsStorageAvailable, listProjectsFs, saveProjectFs, deleteProjectFs } from './storage/projectsFs';
import { listProjects, saveProject, deleteProject } from './storage/projects';

// Remplacer l'init useState projects et les handlers
const [projects, setProjects] = useState([]);

useEffect(() => {
  const load = async () => {
    if (isFsStorageAvailable()) {
      setProjects(await listProjectsFs());
    } else {
      setProjects(listProjects());
    }
  };
  load();
}, []);

const refreshProjects = useCallback(async () => {
  if (isFsStorageAvailable()) {
    setProjects(await listProjectsFs());
  } else {
    setProjects(listProjects());
  }
}, []);

// handleSaveProject (déjà modifié en T8) :
// remplacer saveProject(name, currentXml) par :
if (isFsStorageAvailable()) {
  await saveProjectFs(name.trim(), currentXml);
} else {
  saveProject(name.trim(), currentXml);
}
await refreshProjects();

// handleDeleteProject :
const handleDeleteProject = async (projectId) => {
  if (isFsStorageAvailable()) {
    await deleteProjectFs(projectId);
  } else {
    deleteProject(projectId);
  }
  await refreshProjects();
};
```

- [ ] **Étape 9.5 : Tester les deux modes**

```bash
# Mode Electron (filesystem)
npm run dev

# Mode web (localStorage fallback)
npm run dev:web
```
Dans les deux cas : créer, sauvegarder, recharger, supprimer un projet.

- [ ] **Étape 9.6 : Commit**

```bash
git add electron/preload.js electron/main.js src/storage/projectsFs.js src/App.jsx
git commit -m "feat: stockage projets sur filesystem via IPC (userData), fallback localStorage (E-4)"
```

---

### Tâche 10 : Factoriser `downloadBlob` + aria-labels + beforeEach tests

**Problèmes :** F-7 (downloadBlob dupliqué 3×), F-9 (aria-labels manquants), M-12 (tests sans clear).

**Fichiers :**
- Créer : `src/utils/fileExchange.js`
- Modifier : `src/App.jsx`, `src/components/CodePanel.jsx`, `src/components/ImportReportModal.jsx`
- Modifier : `src/App.test.jsx`

- [ ] **Étape 10.1 : Créer `src/utils/fileExchange.js`**

```js
// src/utils/fileExchange.js
/**
 * Déclenche le téléchargement d'un Blob dans le navigateur.
 * @param {string} filename  Nom du fichier
 * @param {Blob} blob
 */
export function downloadBlob(filename, blob) {
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href     = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
```

- [ ] **Étape 10.2 : Mettre à jour les 3 consommateurs**

```js
// src/App.jsx — handleExportProject
import { downloadBlob } from './utils/fileExchange';
const handleExportProject = () => {
  const payload = exportProjectPayload({ name: 'Projet exporte', xml: currentXml });
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  downloadBlob(`${payload.name.replace(/\s+/g, '_').toLowerCase()}.json`, blob);
};

// src/components/CodePanel.jsx — handleDownload (déjà fait en T2)
// src/components/ImportReportModal.jsx — remplacer la duplication par downloadBlob
```

- [ ] **Étape 10.3 : Ajouter `aria-label` sur les boutons zoom**

```jsx
// src/App.jsx — section zoom-controls
<button className="zoom-btn" onClick={handleZoomIn}    aria-label="Agrandir"    title="Agrandir">    <ZoomIn size={16} /></button>
<button className="zoom-btn" onClick={handleResetView} aria-label="Vue normale" title="Vue normale"><RotateCcw size={16} /></button>
<button className="zoom-btn" onClick={handleZoomOut}   aria-label="Réduire"     title="Réduire">     <ZoomOut size={16} /></button>
```

- [ ] **Étape 10.4 : Ajouter `beforeEach` dans `App.test.jsx`**

```js
// src/App.test.jsx — ajouter avant les tests existants
beforeEach(() => {
  localStorage.clear();
});
```

- [ ] **Étape 10.5 : Lancer les tests**

```bash
npm run test:run
```
Résultat attendu : 0 régression.

- [ ] **Étape 10.6 : Commit**

```bash
git add src/utils/fileExchange.js src/App.jsx src/components/CodePanel.jsx src/components/ImportReportModal.jsx src/App.test.jsx
git commit -m "refactor: factoriser downloadBlob, aria-labels zoom, beforeEach localStorage (F-7, F-9, M-12)"
```

---

## SPRINT 5 — Qualité et maintenabilité

---

### Tâche 11 : Corriger le bug DHT11 + documenter relay active-low

**Problèmes :** M-8 (objet DHT recréé à chaque appel), E-5 dans generators (relay inversion non documentée).

**Fichiers :**
- Modifier : `src/blocks/generator.js`
- Modifier : `src/blocks/generator.test.js`
- Modifier : `src/blocks/generators.js`

- [ ] **Étape 11.1 : Écrire le test qui expose le bug DHT**

```js
// src/blocks/generator.test.js — ajouter
import { arduinoGenerator } from './generator.js';

describe('finish() — helpers C++', () => {
  it('readDhtTemperature génère un objet DHT statique global, pas local', () => {
    const code = 'void setup(){}\nvoid loop(){\n  float t = readDhtTemperature(2, 11);\n}';
    const finished = arduinoGenerator.finish(code);
    // L'objet DHT doit être déclaré comme pointeur statique global
    expect(finished).toMatch(/static DHT\*/);
    // La fonction ne doit pas contenir "DHT dht(" (déclaration locale)
    expect(finished).not.toMatch(/DHT dht\(/);
  });
});
```

- [ ] **Étape 11.2 : Lancer — vérifier l'échec**

```bash
npm run test:run -- src/blocks/generator.test.js
```
Résultat attendu : `FAIL` car le helper actuel déclare `DHT dht(pin, type)` en local.

- [ ] **Étape 11.3 : Corriger le helper DHT dans `generator.js`**

Remplacer le bloc `needsDhtHelper` dans `finish()` :

```js
// src/blocks/generator.js — dans finish(), remplacer le helper readDhtTemperature
const needsDhtHelper = code.includes('readDhtTemperature(') || code.includes('readDhtHumidity(');
if (needsDhtHelper && !code.includes('static DHT*')) {
  const helper = `#include <DHT.h>

static DHT* _dht_ptr  = nullptr;
static int  _dht_pin  = -1;
static int  _dht_type = 0;

static void _dhtEnsureInit(int pin, int type) {
  if (!_dht_ptr || _dht_pin != pin || _dht_type != type) {
    delete _dht_ptr;
    _dht_ptr  = new DHT(pin, type);
    _dht_pin  = pin;
    _dht_type = type;
    _dht_ptr->begin();
    delay(2000);
  }
}

float readDhtTemperature(int pin, int type) {
  _dhtEnsureInit(pin, type);
  return _dht_ptr->readTemperature();
}

float readDhtHumidity(int pin, int type) {
  _dhtEnsureInit(pin, type);
  return _dht_ptr->readHumidity();
}

`;
  code = `${helper}${code}`;
}
```

- [ ] **Étape 11.4 : Lancer les tests — vérifier que tout passe**

```bash
npm run test:run -- src/blocks/generator.test.js
```

- [ ] **Étape 11.5 : Documenter l'inversion du relais dans `generators.js`**

Trouver le bloc `relay_set` et ajouter un commentaire dans le code généré :

```js
// src/blocks/generators.js — dans le générateur relay_set
const level = state === 'ON' ? 'LOW' : 'HIGH'; // relais actif au niveau bas (active-low)
return `digitalWrite(${pin}, ${level}); // relais ${state} (active-low : ON=LOW)\n`;
```

- [ ] **Étape 11.6 : Commit**

```bash
git add src/blocks/generator.js src/blocks/generator.test.js src/blocks/generators.js
git commit -m "fix: bug DHT objet statique global, doc relay active-low (M-8)"
```

---

### Tâche 12 : Extraire `normalizeError` dans un module testable + tests IPC

**Problème :** M-14 — code critique de `main.js` non testé.

**Fichiers :**
- Créer : `electron/lib/ipcHelpers.js`
- Créer : `electron/lib/ipcHelpers.test.js`
- Modifier : `electron/main.js`

- [ ] **Étape 12.1 : Écrire les tests**

```js
// electron/lib/ipcHelpers.test.js
import { describe, it, expect } from 'vitest';
import { normalizeError } from './ipcHelpers.js';

describe('normalizeError', () => {
  it('extrait le message d\'une Error', () => {
    expect(normalizeError(new Error('boom'))).toEqual({
      ok: false, error: 'boom', stderr: '', stdout: '',
    });
  });

  it('convertit une string en message d\'erreur', () => {
    expect(normalizeError('oops')).toEqual({
      ok: false, error: 'oops', stderr: '', stdout: '',
    });
  });

  it('propage stderr si présente sur l\'objet error', () => {
    const err = Object.assign(new Error('fail'), { stderr: 'compile error line 3' });
    expect(normalizeError(err).stderr).toBe('compile error line 3');
  });

  it('retourne stderr vide si absente', () => {
    expect(normalizeError(new Error('x')).stderr).toBe('');
  });
});
```

- [ ] **Étape 12.2 : Lancer — vérifier l'échec**

```bash
npm run test:run -- electron/lib/ipcHelpers.test.js
```
Résultat attendu : `FAIL` — module introuvable.

- [ ] **Étape 12.3 : Créer `electron/lib/ipcHelpers.js`**

```js
// electron/lib/ipcHelpers.js
export function normalizeError(error) {
  return {
    ok:     false,
    error:  error instanceof Error ? error.message : String(error),
    stderr: error?.stderr ?? '',
    stdout: error?.stdout ?? '',
  };
}
```

- [ ] **Étape 12.4 : Mettre à jour `electron/main.js` pour importer depuis le module**

```js
// electron/main.js
import { normalizeError } from './lib/ipcHelpers.js';
// Supprimer la définition locale de normalizeError
```

- [ ] **Étape 12.5 : Lancer tous les tests**

```bash
npm run test:run
```
Résultat attendu : 0 échec.

- [ ] **Étape 12.6 : Commit**

```bash
git add electron/lib/ipcHelpers.js electron/lib/ipcHelpers.test.js electron/main.js
git commit -m "test: extraire normalizeError testable, couvrir les cas erreur IPC (M-14)"
```

---

### Tâche 13 : Optimiser la configuration Vite

**Problèmes :** M-15 (chunkSizeWarningLimit masque les vrais warnings), F-8 (codemirror/lucide non chunked).

**Fichiers :**
- Modifier : `vite.config.js`

- [ ] **Étape 13.1 : Réécrire `vite.config.js`**

```js
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Suppression de chunkSizeWarningLimit — laisser la limite par défaut 500 kB
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/blockly'))            return 'blockly';
          if (id.includes('node_modules/react'))              return 'react';
          if (id.includes('node_modules/codemirror') ||
              id.includes('node_modules/@codemirror'))        return 'codemirror';
          if (id.includes('node_modules/lucide-react'))       return 'lucide';
        },
      },
    },
  },
});
```

- [ ] **Étape 13.2 : Vérifier la taille des chunks**

```bash
npm run build:web 2>&1 | grep -E "(chunk|kB|warning)"
```
Identifier les chunks restants > 500 kB. Si blockly > 500 kB (attendu), c'est normal.

- [ ] **Étape 13.3 : Commit**

```bash
git add vite.config.js
git commit -m "perf: chunks Vite codemirror+lucide séparés, supprimer chunkSizeWarningLimit (M-15)"
```

---

### Tâche 14 : Corriger `scripts/install-linux.sh`

**Problème :** F-14 — `set -e` incomplet, DEST_APP non validé avant `rm -rf`.

**Fichiers :**
- Modifier : `scripts/install-linux.sh`

- [ ] **Étape 14.1 : Lire le script**

```bash
head -5 /home/airbat/Developpement/ArduinoKids-electron/scripts/install-linux.sh
grep -n "DEST_APP\|rm -rf\|rsync" /home/airbat/Developpement/ArduinoKids-electron/scripts/install-linux.sh
```

- [ ] **Étape 14.2 : Remplacer `set -e` par `set -euo pipefail` et ajouter la garde DEST_APP**

Localiser la ligne `set -e` et la remplacer par :
```bash
set -euo pipefail
```

Localiser le `rm -rf "${DEST_APP}"` et ajouter avant lui :
```bash
# Sécurité : valider DEST_APP avant toute suppression récursive
if [[ ! "${DEST_APP:-}" =~ ^(/opt/arduinokids|.*/\.local/share/arduinokids)$ ]]; then
  echo "Erreur : DEST_APP invalide ou vide : '${DEST_APP:-}'" >&2
  exit 1
fi
```

- [ ] **Étape 14.3 : Commit**

```bash
git add scripts/install-linux.sh
git commit -m "fix: set -euo pipefail + guard DEST_APP dans install-linux.sh (F-14)"
```

---

## Checklist de validation finale

Après l'exécution de tous les sprints :

- [ ] `npm run test:run` — 0 tests en échec
- [ ] `npm run lint` — 0 erreurs ESLint
- [ ] `npm run build:web` — build réussi, aucun chunk > 1 Mo sauf `blockly`
- [ ] `npm run dev` — Electron démarre sans erreur dans la console
- [ ] Changer de langue → les blocs Blockly sont conservés (test E-5)
- [ ] Ajouter des blocs → le panneau code se met à jour (pas de lag perceptible)
- [ ] DevTools → Network → Headers → `content-security-policy` présent sur les réponses
- [ ] Console DevTools → `window.open('https://example.com')` → retourne `null`
- [ ] Compiler un sketch → les erreurs de compilation apparaissent dans les logs (test M-6)
- [ ] Sauvegarder un projet → le fichier apparaît dans `~/.config/arduinokids/` (Linux) ou `%APPDATA%\arduinokids\` (Windows)
- [ ] `npm audit` — 0 vulnérabilités critiques ou élevées

---

## Récapitulatif

| Sprint | Tâches | Commits | Problèmes résolus |
|--------|--------|---------|-------------------|
| S1 — Sécurité critique | T1, T2, T3 | 4 | C-1, C-2, C-3, C-4, F-1, M-10, M-16 |
| S2 — Durcissement Electron | T4, T5 | 2 | E-1, E-2, E-8, M-2, M-3, M-4 |
| S3 — Stabilité React/Blockly | T6, T7, T8 | 3 | E-5, E-6, E-7, M-5, M-6, M-20 |
| S4 — Architecture/stockage | T9, T10 | 2 | E-4, F-7, F-9, M-12 |
| S5 — Qualité/maintenabilité | T11, T12, T13, T14 | 4 | M-8, M-14, M-15, F-14 |
| **Total** | **14 tâches** | **15 commits** | **25 problèmes** |
