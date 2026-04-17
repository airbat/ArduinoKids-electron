export const SUPPORTED_LOCALES = ['fr', 'en', 'es', 'de'];
export const DEFAULT_LOCALE = 'fr';

const dictionaries = {
  fr: {
    ui: {
      examples: 'Exemples',
      save: 'Enregistrer',
      load: 'Charger',
      export: 'Exporter',
      import: 'Importer',
      clear: 'Effacer',
      hideCode: '🙈 Cacher code',
      showCode: '👁️ Voir code',
      ready: '🟢 Pret',
      hint: 'Glisse des blocs depuis la gauche pour creer ton programme !',
      appTagline: 'Programme ton Arduino avec des blocs !',
      chooseExample: '🚀 Choisir un exemple',
      clickExample: 'Clique sur un exemple pour le charger !',
      codeTitle: 'Code Arduino (.ino)',
      copy: 'Copier',
      copied: 'Copie !',
      download: 'Telecharger',
      language: 'Langue',
      backExamples: 'Retour',
      closePicker: 'Fermer',
    },
    examples: {
      cat: {
        bases: '📘 Bases & démarrage',
        led: '💡 LED',
        displays: '🖥️ Afficheurs',
      },
      group: {
        elegooSmartCar: '🧰 ELEGOO Smart Robot Car',
        elegooStarterKitUno: '📦 ELEGOO — Starter Kit UNO (complet)',
      },
      path: {
        elegoo: 'Elegoo',
        smartCar: 'Smart Car',
        starterKitUno: 'Starter Kit UNO',
      },
      starter: {
        unoL02L08: 'Leçons 2–8 — LED, RGB, entrées, buzzers, tilt',
        unoL09L14: 'Leçons 9–14 — Servo, ultrason, keypad, DHT, joystick, IR',
        unoL15L21: 'Leçons 15–21 — Matrice, MPU, PIR, eau, son, RFID',
        unoL22L28: 'Leçons 22–28 — LCD, 595, série, photocell, afficheurs',
        unoL29L33: 'Leçons 29–33 — Moteurs, relais, pas à pas',
      },
      crumb: {
        lesson1: 'Leçon 1 — moteurs',
        lesson2: 'Leçon 2 — Bluetooth',
        lesson3: 'Leçon 3 — infrarouge',
        lesson4: 'Leçon 4 — obstacles',
        lesson5: 'Leçon 5 — suivi de ligne',
        lesson6: 'Leçon 6 — multi-fonctions',
      },
      breadcrumbHome: 'Toutes les catégories',
      displaysSoon:
        'Prochainement : exemples avec écran LCD, matrices LED… Les blocs dédiés seront ajoutés ici.',
      photoCredit: 'Photo',
      lesson1: '📗 Smart Car — Leçon 1 (moteurs)',
      lesson2: '📘 Smart Car — Leçon 2 (Bluetooth)',
      lesson3: '📙 Smart Car — Leçon 3 (infrarouge)',
      lesson4: '📕 Smart Car — Leçon 4 (obstacles)',
      lesson5: '📒 Smart Car — Leçon 5 (suivi de ligne)',
      lesson6: '🎮 Smart Car — Leçon 6 (multi-fonctions)',
    },
    toolbox: {
      program: '⚙️ Programme',
      led: '💡 LED',
      pins: '🔌 Broches',
      analog: '〰️ Analogique',
      control: '🔁 Controle',
      time: '⏱️ Temps',
      monitor: '📺 Moniteur',
      sensors: '🧪 Capteurs',
      robot: '🧰 Kit Elegoo',
    },
  },
  en: {
    ui: {
      examples: 'Examples',
      save: 'Save',
      load: 'Load',
      export: 'Export',
      import: 'Import',
      clear: 'Clear',
      hideCode: '🙈 Hide code',
      showCode: '👁️ Show code',
      ready: '🟢 Ready',
      hint: 'Drag blocks from the left to build your program!',
      appTagline: 'Program your Arduino with blocks!',
      chooseExample: '🚀 Choose an example',
      clickExample: 'Click an example to load it!',
      codeTitle: 'Arduino code (.ino)',
      copy: 'Copy',
      copied: 'Copied!',
      download: 'Download',
      language: 'Language',
      backExamples: 'Back',
      closePicker: 'Close',
    },
    examples: {
      cat: {
        bases: '📘 Basics & start',
        led: '💡 LED',
        displays: '🖥️ Displays',
      },
      group: {
        elegooSmartCar: '🧰 ELEGOO Smart Robot Car',
        elegooStarterKitUno: '📦 ELEGOO — Complete UNO Starter Kit',
      },
      path: {
        elegoo: 'Elegoo',
        smartCar: 'Smart Car',
        starterKitUno: 'UNO Starter Kit',
      },
      starter: {
        unoL02L08: 'Lessons 2–8 — LED, RGB, inputs, buzzers, tilt',
        unoL09L14: 'Lessons 9–14 — Servo, ultrasonic, keypad, DHT, joystick, IR',
        unoL15L21: 'Lessons 15–21 — Matrix, MPU, PIR, water, sound, RFID',
        unoL22L28: 'Lessons 22–28 — LCD, 595, serial, photocell, displays',
        unoL29L33: 'Lessons 29–33 — Motors, relay, stepper',
      },
      crumb: {
        lesson1: 'Lesson 1 — motors',
        lesson2: 'Lesson 2 — Bluetooth',
        lesson3: 'Lesson 3 — infrared',
        lesson4: 'Lesson 4 — obstacles',
        lesson5: 'Lesson 5 — line following',
        lesson6: 'Lesson 6 — multi-function',
      },
      breadcrumbHome: 'All categories',
      displaysSoon:
        'Coming soon: LCD screens, LED matrices… Dedicated blocks will appear here.',
      photoCredit: 'Photo',
      lesson1: '📗 Smart Car — Lesson 1 (motors)',
      lesson2: '📘 Smart Car — Lesson 2 (Bluetooth)',
      lesson3: '📙 Smart Car — Lesson 3 (infrared)',
      lesson4: '📕 Smart Car — Lesson 4 (obstacles)',
      lesson5: '📒 Smart Car — Lesson 5 (line following)',
      lesson6: '🎮 Smart Car — Lesson 6 (multi-function)',
    },
    toolbox: {
      program: '⚙️ Program',
      led: '💡 LED',
      pins: '🔌 Pins',
      analog: '〰️ Analog',
      control: '🔁 Control',
      time: '⏱️ Time',
      monitor: '📺 Monitor',
      sensors: '🧪 Sensors',
      robot: '🧰 Elegoo Kit',
    },
  },
  es: {
    ui: {
      examples: 'Ejemplos',
      save: 'Guardar',
      load: 'Cargar',
      export: 'Exportar',
      import: 'Importar',
      clear: 'Borrar',
      hideCode: '🙈 Ocultar codigo',
      showCode: '👁️ Ver codigo',
      ready: '🟢 Listo',
      hint: 'Arrastra bloques para crear tu programa!',
      appTagline: 'Programa tu Arduino con bloques!',
      chooseExample: '🚀 Elegir un ejemplo',
      clickExample: 'Haz clic en un ejemplo para cargarlo!',
      codeTitle: 'Codigo Arduino (.ino)',
      copy: 'Copiar',
      copied: 'Copiado!',
      download: 'Descargar',
      language: 'Idioma',
      backExamples: 'Atras',
      closePicker: 'Cerrar',
    },
    examples: {
      cat: {
        bases: '📘 Bases e inicio',
        led: '💡 LED',
        displays: '🖥️ Pantallas',
      },
      group: {
        elegooSmartCar: '🧰 ELEGOO Smart Robot Car',
        elegooStarterKitUno: '📦 ELEGOO — Kit inicial UNO (completo)',
      },
      path: {
        elegoo: 'Elegoo',
        smartCar: 'Smart Car',
        starterKitUno: 'Kit UNO inicial',
      },
      starter: {
        unoL02L08: 'Lecciones 2–8 — LED, RGB, entradas, zumbadores, tilt',
        unoL09L14: 'Lecciones 9–14 — Servo, ultrasonidos, teclado, DHT, joystick, IR',
        unoL15L21: 'Lecciones 15–21 — Matriz, MPU, PIR, agua, sonido, RFID',
        unoL22L28: 'Lecciones 22–28 — LCD, 595, serie, fotocelda, displays',
        unoL29L33: 'Lecciones 29–33 — Motores, rele, paso a paso',
      },
      crumb: {
        lesson1: 'Leccion 1 — motores',
        lesson2: 'Leccion 2 — Bluetooth',
        lesson3: 'Leccion 3 — infrarrojos',
        lesson4: 'Leccion 4 — obstaculos',
        lesson5: 'Leccion 5 — seguimiento de linea',
        lesson6: 'Leccion 6 — multifuncion',
      },
      breadcrumbHome: 'Todas las categorias',
      displaysSoon:
        'Pronto: pantallas LCD, matrices LED… Los bloques dedicados apareceran aqui.',
      photoCredit: 'Foto',
      lesson1: '📗 Smart Car — Lección 1 (motores)',
      lesson2: '📘 Smart Car — Lección 2 (Bluetooth)',
      lesson3: '📙 Smart Car — Lección 3 (infrarrojos)',
      lesson4: '📕 Smart Car — Lección 4 (obstáculos)',
      lesson5: '📒 Smart Car — Lección 5 (seguimiento de línea)',
      lesson6: '🎮 Smart Car — Lección 6 (multifunción)',
    },
    toolbox: {
      program: '⚙️ Programa',
      led: '💡 LED',
      pins: '🔌 Pines',
      analog: '〰️ Analogico',
      control: '🔁 Control',
      time: '⏱️ Tiempo',
      monitor: '📺 Monitor',
      sensors: '🧪 Sensores',
      robot: '🧰 Kit Elegoo',
    },
  },
  de: {
    ui: {
      examples: 'Beispiele',
      save: 'Speichern',
      load: 'Laden',
      export: 'Exportieren',
      import: 'Importieren',
      clear: 'Loschen',
      hideCode: '🙈 Code ausblenden',
      showCode: '👁️ Code anzeigen',
      ready: '🟢 Bereit',
      hint: 'Ziehe Blocke von links, um dein Programm zu bauen!',
      appTagline: 'Programmiere dein Arduino mit Blocken!',
      chooseExample: '🚀 Beispiel auswahlen',
      clickExample: 'Wahle ein Beispiel zum Laden!',
      codeTitle: 'Arduino-Code (.ino)',
      copy: 'Kopieren',
      copied: 'Kopiert!',
      download: 'Herunterladen',
      language: 'Sprache',
      backExamples: 'Zuruck',
      closePicker: 'Schliessen',
    },
    examples: {
      cat: {
        bases: '📘 Grundlagen',
        led: '💡 LED',
        displays: '🖥️ Anzeigen',
      },
      group: {
        elegooSmartCar: '🧰 ELEGOO Smart Robot Car',
        elegooStarterKitUno: '📦 ELEGOO — UNO Starter Kit (komplett)',
      },
      path: {
        elegoo: 'Elegoo',
        smartCar: 'Smart Car',
        starterKitUno: 'UNO Starter Kit',
      },
      starter: {
        unoL02L08: 'Lektionen 2–8 — LED, RGB, Eingänge, Summer, Kippschalter',
        unoL09L14: 'Lektionen 9–14 — Servo, Ultraschall, Keypad, DHT, Joystick, IR',
        unoL15L21: 'Lektionen 15–21 — Matrix, MPU, PIR, Wasser, Sound, RFID',
        unoL22L28: 'Lektionen 22–28 — LCD, 595, Serial, Fotowiderstand, Anzeigen',
        unoL29L33: 'Lektionen 29–33 — Motoren, Relais, Schrittmotor',
      },
      crumb: {
        lesson1: 'Lektion 1 — Motoren',
        lesson2: 'Lektion 2 — Bluetooth',
        lesson3: 'Lektion 3 — Infrarot',
        lesson4: 'Lektion 4 — Hindernisse',
        lesson5: 'Lektion 5 — Linienfolger',
        lesson6: 'Lektion 6 — Multifunktion',
      },
      breadcrumbHome: 'Alle Kategorien',
      displaysSoon:
        'Demnachst: LCD-Displays, LED-Matrizen… Die passenden Blocke folgen.',
      photoCredit: 'Foto',
      lesson1: '📗 Smart Car — Lektion 1 (Motoren)',
      lesson2: '📘 Smart Car — Lektion 2 (Bluetooth)',
      lesson3: '📙 Smart Car — Lektion 3 (Infrarot)',
      lesson4: '📕 Smart Car — Lektion 4 (Hindernisse)',
      lesson5: '📒 Smart Car — Lektion 5 (Linienfolger)',
      lesson6: '🎮 Smart Car — Lektion 6 (Multifunktion)',
    },
    toolbox: {
      program: '⚙️ Programm',
      led: '💡 LED',
      pins: '🔌 Pins',
      analog: '〰️ Analog',
      control: '🔁 Steuerung',
      time: '⏱️ Zeit',
      monitor: '📺 Monitor',
      sensors: '🧪 Sensoren',
      robot: '🧰 Elegoo-Kit',
    },
  },
};

export function getDictionary(locale) {
  return dictionaries[locale] || dictionaries[DEFAULT_LOCALE];
}

function lookupString(dict, keyPath) {
  const parts = keyPath.split('.');
  let cur = dict;
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[p];
  }
  return typeof cur === 'string' ? cur : undefined;
}

export function t(locale, key) {
  const dict = getDictionary(locale);
  const fromPath = lookupString(dict, key);
  if (fromPath !== undefined) return fromPath;
  const fallback = lookupString(dictionaries[DEFAULT_LOCALE], key);
  if (fallback !== undefined) return fallback;
  const [section, token] = key.split('.');
  return dict?.[section]?.[token] ?? dictionaries[DEFAULT_LOCALE]?.[section]?.[token] ?? key;
}
