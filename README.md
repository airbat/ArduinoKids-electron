# 🤖 ArduinoKids

**Programme ton Arduino avec des blocs !**

ArduinoKids est une application web educative qui permet de programmer une carte Arduino en glissant-deposant des blocs visuels, sans ecrire de code C++ a la main.

## ✨ Fonctionnalités

- 🧩 **Programmation par blocs (Blockly)** avec generation de code Arduino en temps reel
- 💾 **Sauvegarde/chargement de projets** en local (`localStorage`)
- 📤 **Export/Import de projets** (JSON/XML)
- 🌍 **Multi-langues**: FR, EN, ES, DE
- 🧪 **Blocs capteurs**: lumiere, temperature (LM35/TMP36), distance (HC-SR04)
- 📟 **Moniteur serie Web Serial** (lecture/ecriture de lignes)
- ⚡ **Flux de flash local** via serveur Node + `arduino-cli` (`compile` / `upload`)
- 🎓 **Mode tutoriel guide** (Blink, bouton, capteur lumiere)
- 🧪 **Suite de tests** (Vitest + Testing Library + tests serveur)

## 🧱 Blocs disponibles

| Catégorie | Blocs |
|-----------|-------|
| ⚙️ Programme | Structure setup/loop |
| 💡 LED | LED integree ON/OFF |
| 🔌 Broches | pinMode, digitalWrite, digitalRead, bouton |
| 〰️ Analogique | analogWrite (PWM), analogRead |
| 🔁 Controle | Repeter N fois, Si...alors |
| ⏱️ Temps | Attendre (ms) |
| 📺 Moniteur | Serial.println, texte, nombre |
| 🧪 Capteurs | Lumiere, temperature, distance |

## 🛠️ Stack technique

- **Frontend**: React 19 + Vite 8 + Blockly 12
- **Backend local**: Node.js + Express (endpoints `/health`, `/boards`, `/compile`, `/upload`)
- **CLI**: `arduino-cli` pour compiler et uploader en USB
- **Web Serial API**: moniteur serie dans le navigateur (Chromium recommande)
- **Tests**: Vitest, Testing Library, Supertest

## 🚀 Démarrage rapide

```bash
# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Lancer le serveur local arduino-cli
npm run server

# Build de production
npm run build

# Qualite
npm run lint
npm run test:run
```

## 📁 Structure du projet

```
server/
├── app.js               # API Express
├── arduinoCli.js        # Integration arduino-cli
└── index.js             # Demarrage serveur local

src/
├── blocks/
│   ├── arduinoBlocks.js   # Définition des blocs personnalisés
│   ├── generator.js       # Classe ArduinoGenerator (base)
│   ├── generators.js      # Blocs → code Arduino C++
│   └── toolbox.js         # Configuration de la boîte à outils
├── api/
│   └── flashApi.js        # Client HTTP vers serveur local
├── components/
│   ├── BlocklyEditor.jsx  # Éditeur Blockly (React wrapper)
│   ├── CodePanel.jsx      # Panneau d'affichage du code
│   ├── ExamplePicker.jsx  # Modal de selection d'exemples
│   ├── FlashPanel.jsx     # UI compile/upload
│   ├── SerialMonitor.jsx  # UI moniteur serie
│   ├── TutorialPanel.jsx  # UI tutoriel guide
│   └── ProjectPicker.jsx  # Modal de projets sauvegardes
├── i18n/
│   └── index.js           # Dictionnaires FR/EN/ES/DE
├── serial/
│   └── webSerial.js       # Abstraction Web Serial API
├── storage/
│   └── projects.js        # Persistance localStorage
├── tutorial/
│   └── tutorials.js       # Definitions et validation tutoriels
├── utils/
│   └── examples.js        # Projets exemple (XML Blockly)
├── App.jsx
└── App.css
```

## ⚠️ Limites actuelles

- Le **flash complet** passe par `arduino-cli` cote serveur local (pas un uploader binaire 100% navigateur).
- Le **moniteur Web Serial** depend d'un navigateur compatible (Chromium) et des permissions utilisateur.
- Les tests E2E "hardware reel" (UNO/Nano branches) restent manuels.

## 📄 Licence

MIT — Baptiste / BGWS Web Services
