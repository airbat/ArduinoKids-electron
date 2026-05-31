# ArduinoKids — Guide projet (pour Claude / agents)

Ce depot contient une application Electron (packagée) et son mode développement web :

- un **frontend React/Vite + Blockly** qui genere du code Arduino C++ en temps reel,
- un **main process Electron** (`electron/**`) qui expose `arduino-cli` et le stockage des projets au renderer via **IPC sécurisé** — c'est le chemin utilisé en production,
- un **serveur local Node/Express** (`server/**`) **uniquement pour le mode développement web** (`npm run server`), pas embarqué dans le binaire packagé,
- des outils de **sauvegarde projet** (filesystem via IPC en Electron, `localStorage` en web), **i18n**, **moniteur serie Web Serial**, **flash UI** et **tutoriel guide**.

## Objectif

- Permettre de programmer Arduino par blocs (glisser-deposer).
- Produire un sketch `setup()/loop()` lisible, copiable, telechargeable.
- Permettre un flux local de compilation/upload USB via `arduino-cli`.

## Stack technique (source de vérité)

- **Electron** + **electron-forge** (packaging)
- **Vite 8** (`vite.config.js`)
- **React 19** (`package.json`)
- **Blockly 12** (`blockly`)
- **Express 5** + `cors` (serveur local pour dev web uniquement)
- Tests: `vitest`, `@testing-library/react`, `supertest`
- UI: CSS custom, polices self-hosted (`@fontsource/nunito`, `@fontsource/jetbrains-mono`), icones `lucide-react`
- Sécurité : CSP stricte, `contextIsolation`, `sandbox`, vérification d'intégrité SHA‑256 du binaire `arduino-cli`, IPC filtré par origine.

## Commandes

```bash
npm install
npm run dev                 # mode Electron (renderer Vite + main Electron)
npm run build
npm run lint
npm run test:run
npm run server              # serveur Express local (dev web uniquement)
npm run compute:cli-checksums   # met à jour resources/arduino-cli-checksums.json
```

Le hook `prepack` exécute automatiquement `compute:cli-checksums` avant un `npm pack` ou build Forge.

## Structure importante

### Main process Electron
- `electron/main.js` : fenêtre, CSP, durcissement `webContents`, permission handlers serial, intégration IPC.
- `electron/preload.js` : exposition contrôlée via `contextBridge`.
- `electron/lib/ipcHandlers.js` : `createAssertIpcOrigin` + `registerIpcHandlers` (injection de dépendances, testable).
- `electron/lib/projectsStore.js` : stockage projets filesystem (atomique, bornes, validation XML).
- `electron/lib/integrity.js` : vérification SHA‑256 de `arduino-cli`.
- `electron/lib/ipcHelpers.js` : `normalizeError` pour renvoyer des erreurs propres au renderer.

### Renderer
- `src/App.jsx` : orchestration UI, projets, i18n, tutoriels.
- `src/components/BlocklyEditor.jsx` : init Blockly, thème ArduinoKids, chargement XML via `assertSafeBlocklyXml`.
- `src/components/CodePanel.jsx` : affichage code + copie + export `.ino`.
- `src/components/SerialMonitor.jsx` : Web Serial (select baudrate + select EOL + cleanup).
- `src/components/FlashPanel.jsx` : UI compile/upload.
- `src/components/TutorialPanel.jsx` : étapes guidées.
- `src/components/ProjectPicker.jsx` : liste/suppr projets.
- `src/components/ConfirmModal.jsx` : modal accessible (createPortal + focus trap + Escape).
- `src/storage/projects.js` : persistance `localStorage` (fallback web + cache).
- `src/storage/projectsFs.js` : pont IPC vers `projectsStore` + migration one‑shot localStorage → FS.
- `src/storage/importReports.js` : rapports d'import (samples tronqués).
- `src/importers/inoToBlocks.js` : parser `.ino` → XML (plafond `MAX_INO_SIZE`).
- `src/blocks/xmlGuard.js` : `assertSafeBlocklyXml` (bornes, anti‑DOCTYPE/ENTITY, xmlns).
- `src/blocks/arduinoBlocks.js` : définitions de blocs + validators (`raw_code`, `raw_expression`).
- `src/blocks/generator.js` : `ArduinoGenerator` + injection de helpers C++ via marqueurs `@@RAW@@`.
- `src/blocks/generators.js` : générateurs par bloc.
- `src/blocks/toolbox.js` : toolbox i18n (libellés de catégories traduits ; **TODO BLK‑07** : i18n des libellés de blocs eux‑mêmes dans `arduinoBlocks.js` / `generators.js` — actuellement codés en français en dur).
- `src/i18n/index.js` : dictionnaires + `t(locale, key)`.
- `src/api/flashApi.js` : client HTTP (pour mode dev web).
- `src/serial/webSerial.js` : wrapper Web Serial (pipes awaited, whitelist baud).
- `src/tutorial/tutorials.js` : définitions tutoriels et validation.

### Serveur dev web (facultatif, legacy)
Le dossier `server/` n'est pas embarqué dans le binaire Electron. Il sert
uniquement au mode développement web (`npm run server`) qui n'est plus le mode
de fonctionnement principal. Il est conservé parce que :

- `server/arduinoCli.js` et `server/validation.js` sont aussi importés par
  `electron/main.js` (wrapper unique `arduino-cli`, validations partagées) ;
- les tests `server/app.test.js` couvrent encore le contrat HTTP utile pour
  le mode web debug.

Fichiers :
- `server/app.js` / `server/index.js` : Express API (uniquement `npm run server`).
- `server/arduinoCli.js` : wrapper `arduino-cli` (redaction `$HOME` → `~`, `--no-color`, `mkdtemp` mode 0o700, validation `setArduinoCliPath`).
- `server/validation.js` : `validateSketchPayload` (FQBN/port/sketch).

À terme, ces deux derniers modules pourront être déplacés sous
`electron/lib/` si le mode web dev est définitivement abandonné.

### Scripts
- `scripts/compute-cli-checksums.mjs` : génère `resources/arduino-cli-checksums.json`.

## Flux "Blocs → Code Arduino"

1. `BlocklyEditor` injecte Blockly avec toolbox i18n et enregistre les blocs.
2. `registerGenerators()` remplit `arduinoGenerator.forBlock[...]`.
3. À chaque changement (`ws.addChangeListener`), `arduinoGenerator.workspaceToCode(ws)` produit le sketch.
4. Post-traitement dans `finish(code)` :
   - ajoute `Serial.begin(9600);` si besoin,
   - injecte les helpers C++ (distance, servo, DHT, IR, NFC, keypad),
   - la détection des helpers ignore les lignes issues de `raw_code`/`raw_expression` grâce aux marqueurs `@@RAW@@` / `@@RAW_EXPR@@` (puis retirés du code final).

## Flux flash local

### En Electron (production)
1. Frontend appelle `window.arduinoKids.flash.compile(...)` / `.upload(...)` (IPC).
2. Main process valide l'origine, `validateSketchPayload` contrôle le contenu.
3. `server/arduinoCli.js` exécute `arduino-cli` via `execFile` avec `--no-color`, puis redaction de `$HOME` dans stdout/stderr.

### En dev web
1. Frontend envoie le sketch à `POST /compile` ou `POST /upload`.
2. Le serveur Express appelle `arduino-cli` de la même façon.
3. Endpoints : `GET /health`, `GET /boards`, `POST /compile`, `POST /upload`.

## Stockage projets

- **Electron** : FS via IPC `projects:list|save|delete`. Fichier : `<userData>/arduinokids-projects.json` (atomique). Limites : 100 projets, nom ≤ 120 car., XML ≤ 512 KB.
- **Web** : `localStorage` (clé `arduinokids.projects.v1`), nom borné à 80 car. (`MAX_PROJECT_NAME_LENGTH`).
- **Migration** : au 1er démarrage Electron, `migrateLocalStorageToFs()` copie les projets locaux vers le FS (flag `arduinokids.projects.fsMigration.v1`).

## Sécurité

- CSP HTTP (Electron) + meta (web) : `default-src 'self'`, pas d'`unsafe-inline` côté script en prod.
- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, `webviewTag: false`.
- `assertIpcOrigin` : rejette toute origine autre que `file://` ou l'URL exacte du dev server.
- Hardening global : `setWindowOpenHandler` deny, `will-navigate` filtré, `will-attach-webview` refusé.
- Permissions : `setPermissionRequestHandler` / `setDevicePermissionHandler` limitent l'accès `serial` aux origines autorisées.
- Imports : `assertSafeBlocklyXml` refuse `DOCTYPE`/`ENTITY` et borne la taille, `MAX_INO_SIZE` borne `.ino`.
- Blocs : `raw_code` / `raw_expression` ont des validators (longueur, ASCII imprimable, pas de `;` dans expr).
- Binaire : `configureArduinoCliBinary` vérifie SHA‑256 au démarrage en prod.

Voir [`SECURITY.md`](./SECURITY.md) et [`THREAT_MODEL.md`](./THREAT_MODEL.md).

## Ajouter un nouveau bloc (checklist)

1. **Définir le bloc** dans `src/blocks/arduinoBlocks.js` (couleur, fields, statement/output).
2. **L'ajouter à la toolbox** dans `src/blocks/toolbox.js`.
3. **Ajouter le générateur** dans `src/blocks/generators.js`.
4. Optionnel : **ajouter un exemple** dans `src/utils/examples.js`.
5. Lint + tests : `npm run lint && npm run test:run`.

## Tests et validation

- `npm run lint`
- `npm run test:run`
- `npm run build`

Couverture actuelle :
- génération Blockly/Arduino (y compris tests `@@RAW@@`),
- parser `.ino` (y compris cas pathologiques + limite `MAX_INO_SIZE`),
- garde-fou XML Blockly (`xmlGuard`),
- i18n,
- stockage `localStorage` et stockage Electron FS (`projectsStore`),
- handlers IPC (`ipcHandlers`, mock) et `createAssertIpcOrigin`,
- Web Serial (support + refus si non connecté),
- API flash frontend,
- serveur Express (mock services),
- tutoriels.

## Points sensibles / limites

- **Moniteur Web Serial** : nécessite Chromium + permission utilisateur ; `select` pour baudrate (pas de nombre arbitraire).
- **Flash réel USB** : requiert `arduino-cli` installé (ou embarqué via `resources/arduino-cli/...`) + carte détectée.
- **`raw_code` / `raw_expression`** : bornés, mono‑ligne, ASCII imprimable. Pour ajouter un helper C++ qui serait par ailleurs présent dans le texte d'un `raw_code`, utiliser l'un des marqueurs explicites.
- **Checksums arduino-cli** : en build packagé, l'absence d'entrée dans `resources/arduino-cli-checksums.json` échoue au démarrage (sécurité). En dev, c'est un warning.

## Standards de contribution

- Langue UI principale : français, toutes les nouvelles chaînes doivent être i18n‑ready (voir `src/i18n/index.js`).
- Blocs : couleurs par catégorie, emojis, paramètres limités (éviter les FieldTextInput libres sauf `raw_code`/`raw_expression` qui sont bornés).
- Avant PR : `npm run lint && npm run test:run && npm run build`.
