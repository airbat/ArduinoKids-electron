# Modèle de menaces (ArduinoKids Electron)

Document léger — objectif : rendre explicites les hypothèses de sécurité pour le main process Electron, le renderer et les interactions avec `arduino-cli`.

## Périmètre

| Composant | Emplacement | Rôle |
|-----------|-------------|------|
| Main Electron | `electron/main.js`, `electron/lib/*` | CSP, IPC, contrôle permissions serial, intégrité `arduino-cli` |
| Renderer React | `src/**` | UI Blockly, génération code, import/export, moniteur série |
| Importeur `.ino` | `src/importers/inoToBlocks.js` | Parser .ino → XML Blockly |
| Storage FS | `electron/lib/projectsStore.js` | Persistance projets sur disque utilisateur |
| CLI wrapper | `server/arduinoCli.js` | Compile/upload via `arduino-cli` |
| Serveur dev web | `server/app.js`, `server/index.js` | Mode web développement uniquement |

## Acteurs et hypothèses

- **Utilisateur local** : confiance totale (enfant ou formateur). C'est l'acteur principal.
- **Fichiers chargés** (`.ino`, XML Blockly, projets exportés) : **source hostile possible** (partage entre pairs, copier‑coller depuis Internet).
- **Carte Arduino connectée en USB** : confiance modérée (réponse série non structurée, pas un vecteur d'attaque privilégié).
- **`arduino-cli` embarqué** : confiance **conditionnée** à la vérification d'intégrité (SHA‑256) au démarrage.
- **Réseau** : l'application packagée ne doit contacter aucun service distant.

## Menaces identifiées (STRIDE simplifié)

| Id | Menace | Composant | Contre-mesure |
|----|--------|-----------|---------------|
| T1 | Charger un XML Blockly contenant `DOCTYPE`/`ENTITY` (XXE / billion laughs) | Importer XML, storage | `assertSafeBlocklyXml` + `sanitizeXml` dans `projectsStore` |
| T2 | Injecter du code C++ via `raw_code` / `raw_expression` | Renderer | Validators de champ : longueur, charset ASCII, pas de `;` dans raw_expression |
| T3 | Explosion du parser sur un `.ino` très gros ou pathologique | Importer `.ino` | `MAX_INO_SIZE` + tests pathologiques |
| T4 | Une page hors origine autorisée appelle IPC (`projects:save`, `flash:upload`) | IPC | `assertIpcOrigin` (file:// ou origine exacte du dev server) |
| T5 | Charger une page externe via fenêtre popup ou `will-navigate` | Main | `setWindowOpenHandler` + `will-navigate` filtré + `will-attach-webview` refusé |
| T6 | `arduino-cli` remplacé par un binaire malveillant | Main | Checksums SHA‑256 vérifiés au démarrage (`resources/arduino-cli-checksums.json`) |
| T7 | Injection shell via arguments `arduino-cli` | CLI wrapper | `execFile` (pas de shell) + validation FQBN/port |
| T8 | Fuite de chemins locaux dans `stderr` renvoyé au renderer | CLI wrapper | Remplacement `$HOME` → `~` avant renvoi |
| T9 | Écritures concurrentes corrompent le fichier projets | `projectsStore` | Écriture atomique via fichier `.tmp` + `rename` |
| T10 | Saturation localStorage par samples d'imports | `importReports` | Tronquage samples (200 car., max 10 par import) |
| T11 | Fuite vers le réseau depuis le renderer | Main | CSP stricte (`connect-src 'self'` + dev server seulement en dev) |
| T12 | Accès série non voulu depuis une origine inattendue | Main | `setPermissionRequestHandler` + `setDevicePermissionHandler` filtrés |

## Hors scope (accepté)

- Un attaquant ayant un accès shell au poste peut remplacer les données ; les mesures ci‑dessus protègent du chargement de contenus malveillants reçus par d'autres canaux (USB stick, partage, email).
- L'intégrité des bibliothèques Arduino installées par `arduino-cli` n'est pas vérifiée ici ; c'est la responsabilité de l'index Arduino.

## Revue

Ce document doit être relu lors :

- de tout changement touchant `electron/main.js`, `electron/preload.js` ou `electron/lib/ipcHandlers.js` ;
- d'un nouveau flux IPC (nouveau channel `xxx:yyy`) ;
- d'un import de format externe (p. ex. ajout d'un nouvel importeur) ;
- d'un changement du binaire `arduino-cli` embarqué.
