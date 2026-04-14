# ArduinoKids — Guide projet (pour Claude / agents)

Ce depot contient:
- un **frontend React/Vite + Blockly** qui genere du code Arduino C++ en temps reel,
- un **serveur local Node/Express** qui expose des endpoints `arduino-cli` pour compiler/uploader,
- des outils de **sauvegarde projet**, **i18n**, **moniteur serie Web Serial**, **flash UI** et **tutoriel guide**.

## Objectif

- Permettre de programmer Arduino par blocs (glisser-deposer).
- Produire un sketch `setup()/loop()` lisible, copiable, telechargeable.
- Permettre un flux local de compilation/upload USB via `arduino-cli`.

## Stack technique (source de vérité)

- **Vite 8** (`vite.config.js`)
- **React 19** (`package.json`)
- **Blockly 12** (`blockly`)
- **Express 5** + `cors` (serveur local)
- Tests: `vitest`, `@testing-library/react`, `supertest`
- UI: CSS custom, icones `lucide-react`

## Commandes

```bash
npm install
npm run dev
npm run build
npm run preview
npm run lint
npm run test:run
npm run server
```

## Structure importante

- `src/App.jsx`: orchestration UI + selection des panneaux (code, moniteur, flash, tutoriel).
- `src/components/BlocklyEditor.jsx`: initialisation Blockly, chargement XML, callback de code + XML courant.
- `src/components/CodePanel.jsx`: affichage code + copie + export `.ino`.
- `src/components/SerialMonitor.jsx`: connexion Web Serial (connect/read/write/disconnect).
- `src/components/FlashPanel.jsx`: UI compile/upload vers serveur local.
- `src/components/TutorialPanel.jsx`: etapes guidees et validation par blocs requis.
- `src/components/ProjectPicker.jsx`: chargement/suppression projets sauvegardes.
- `src/storage/projects.js`: persistance projets localStorage (save/load/delete/import/export).
- `src/i18n/index.js`: dictionnaires et helper `t(locale, key)`.
- `src/api/flashApi.js`: client HTTP vers API locale.
- `src/serial/webSerial.js`: abstraction Web Serial.
- `src/tutorial/tutorials.js`: definitions tutoriels et validation.
- `src/blocks/*`: blocs, toolbox, generateurs.
- `server/app.js`: API Express.
- `server/arduinoCli.js`: wrapper `arduino-cli`.
- `server/index.js`: bootstrap serveur.

## Flux “Blocs → Code Arduino”

1. `BlocklyEditor` injecte Blockly avec toolbox i18n et enregistre les blocs.
2. `registerGenerators()` (dans `src/blocks/generators.js`) remplit `arduinoGenerator.forBlock[...]`.
3. A chaque changement (`ws.addChangeListener`), on execute:
   - `arduinoGenerator.workspaceToCode(ws)` → produit le sketch.
4. Post-traitement:
   - `ArduinoGenerator.finish(code)` ajoute `Serial.begin(9600);` si necessaire.
   - `finish(code)` injecte aussi la fonction helper `readDistanceCm(...)` si un bloc distance est present.

## Flux flash local (important)

1. Frontend (`FlashPanel`) envoie le sketch vers `POST /compile` ou `POST /upload`.
2. Serveur local appelle `arduino-cli`:
   - `compile --fqbn ...`
   - `upload --fqbn ... --port ...`
3. Les logs stdout/stderr sont renvoyes au frontend.

Endpoints disponibles:
- `GET /health`
- `GET /boards`
- `POST /compile` `{ sketch, fqbn }`
- `POST /upload` `{ sketch, fqbn, port }`

## Conventions de génération Arduino (important)

- Le bloc racine attendu est `arduino_setup_loop` qui produit:
  - `void setup() { ... }`
  - `void loop() { ... }`
- Les générateurs de **statements** retournent une chaîne **avec indentation** et `\n`.
- Les générateurs de **values** retournent un tuple Blockly: `[expression, order]`.
  - Ici l’order est souvent `0` (simple). Si vous ajoutez des expressions plus complexes, choisissez un order adapté.

## Ajouter un nouveau bloc (checklist)

1. **Définir le bloc** dans `src/blocks/arduinoBlocks.js`
   - Définir `Blockly.Blocks['mon_type'] = { init() { ... } }`
   - Choisir `setOutput(true, ...)` *ou* `setPreviousStatement(true)` + `setNextStatement(true)`
2. **L’ajouter à la toolbox** dans `src/blocks/toolbox.js`
   - Ajouter `{ kind: 'block', type: 'mon_type' }` dans la bonne catégorie
3. **Ajouter le générateur** dans `src/blocks/generators.js`
   - `arduinoGenerator.forBlock['mon_type'] = function(block) { ... }`
4. **Valider** le resultat dans l'UI
   - Le code doit rester compilable dans l’IDE Arduino (au minimum un sketch cohérent)
5. Optionnel: **ajouter un exemple** dans `src/utils/examples.js`
   - Ajouter un objet `{ id, name, description, xml }`

## Tests et validation

- `npm run lint`
- `npm run test:run`
- `npm run build`

Couverture actuelle:
- tests generation Blockly/Arduino,
- tests i18n,
- tests storage localStorage,
- tests API flash frontend,
- tests serveur express (mock services),
- tests tutoriel.

## Points sensibles / limites

- **Serial.begin automatique**: si vous générez un code contenant `Serial.` mais que vous produisez un `setup()` sans la signature exacte `void setup() {`, le `finish()` ne pourra pas injecter correctement `Serial.begin(9600);`.
- Le moniteur Web Serial requiert un navigateur compatible (Chromium) + permissions utilisateur.
- Le flash reel USB requiert `arduino-cli` installe localement + carte detectee.
- `CodePanel.jsx` utilise `dangerouslySetInnerHTML` pour le highlighting: garder l'echappement des contenus texte.
- Le bloc `led_builtin` ne force pas `pinMode(LED_BUILTIN, OUTPUT)` automatiquement.

## Standards de contribution (recommandes)

- Langue UI principale: francais, mais toutes les nouvelles chaines doivent etre i18n-ready.
- Garder les blocs:
  - Visuellement consistants (couleurs par catégorie, emojis).
  - Limités en paramètres (FieldNumber/Dropdown) pour éviter des erreurs de compilation Arduino.
- Avant PR: lint + tests + build.

