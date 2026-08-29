/**
 * Documentation officielle du kit ELEGOO Smart Robot Car V3.0 Plus
 * (manuels, leçons, datasheets). Fichiers : public/docs/elegoo-smart-car-v3/
 * (© Elegoo, hors licence GPL du code).
 */

function docUrl(fileName) {
  const base = import.meta.env.BASE_URL ?? './';
  const root = base.endsWith('/') ? base : `${base}/`;
  return `${root}docs/elegoo-smart-car-v3/${fileName}`;
}

export function buildElegooSmartCarDocsCategory({ IMG, creditElegoo }) {
  const kit = IMG.elegooSmartCarKit;
  const parts = docUrl('ELEGOO-Smart-Robot-Car-Kit-Parts-and-Names.png');
  const wiring = docUrl('wire-connect.png');

  const pdf = (id, fileName, name, description) => ({
    id,
    name,
    description,
    imageUrl: kit,
    imageCredit: creditElegoo,
    docUrl: docUrl(fileName),
  });

  return {
    id: 'elegoo-smart-car-docs',
    labelKey: 'examples.docs',
    segmentKeys: ['examples.crumb.docs'],
    children: [
      {
        id: 'elegoo-smart-car-docs-manuals',
        labelKey: 'examples.docsManuals',
        segmentKeys: ['examples.crumb.manuals'],
        examples: [
          pdf(
            'doc-manual-fr',
            'ELEGOO-User-Manual-FR-20200116.pdf',
            'Manuel utilisateur (FR)',
            'Manuel officiel Smart Robot Car Kit V3.0 Plus (français, 2020-01-16).',
          ),
          pdf(
            'doc-manual-en',
            'ELEGOO-User-Manual-EN-20200116.pdf',
            'User Manual (EN)',
            'Official Smart Robot Car Kit V3.0 Plus user manual (English, 2020-01-16).',
          ),
          pdf(
            'doc-troubleshooting',
            'ELEGOO-Smart-Car-Troubleshooting.pdf',
            'Dépannage',
            'Guide officiel de dépannage (Smart car Trouble shooting).',
          ),
        ],
      },
      {
        id: 'elegoo-smart-car-docs-lessons',
        labelKey: 'examples.docsLessons',
        segmentKeys: ['examples.crumb.lessons'],
        examples: [
          pdf('doc-lesson-0-win-fr', 'ELEGOO-Lesson-0-Windows-FR.pdf', 'Leçon 0 — Windows (FR)', 'Installation de l’environnement de développement (Windows).'),
          pdf('doc-lesson-0-mac-fr', 'ELEGOO-Lesson-0-Mac-FR.pdf', 'Leçon 0 — Mac (FR)', 'Installation de l’environnement de développement (Mac).'),
          pdf('doc-lesson-0-win-en', 'ELEGOO-Lesson-0-Windows-EN.pdf', 'Lesson 0 — Windows (EN)', 'Setting up the development environment (Windows).'),
          pdf('doc-lesson-0-mac-en', 'ELEGOO-Lesson-0-Mac-EN.pdf', 'Lesson 0 — Mac (EN)', 'Setting up the development environment (Mac).'),
          pdf('doc-lesson-1-fr', 'ELEGOO-Lesson-1-FR.pdf', 'Leçon 1 — Faire bouger la voiture (FR)', 'Leçon officielle : moteurs et déplacements.'),
          pdf('doc-lesson-1-en', 'ELEGOO-Lesson-1-EN.pdf', 'Lesson 1 — Make The Car Move (EN)', 'Official lesson: motors and movement.'),
          pdf('doc-lesson-2-fr', 'ELEGOO-Lesson-2-FR.pdf', 'Leçon 2 — Voiture Bluetooth (FR)', 'Leçon officielle : contrôle Bluetooth.'),
          pdf('doc-lesson-2-en', 'ELEGOO-Lesson-2-EN.pdf', 'Lesson 2 — Bluetooth Car (EN)', 'Official lesson: Bluetooth control.'),
          pdf('doc-lesson-3-fr', 'ELEGOO-Lesson-3-FR.pdf', 'Leçon 3 — Contrôle infrarouge (FR)', 'Leçon officielle : télécommande IR.'),
          pdf('doc-lesson-3-en', 'ELEGOO-Lesson-3-EN.pdf', 'Lesson 3 — Infrared Remote (EN)', 'Official lesson: IR remote control.'),
          pdf('doc-lesson-3-faq', 'ELEGOO-Lesson-3-FAQ-IRremote.pdf', 'FAQ IRremote', 'FAQ officielle de la bibliothèque IRremote.'),
          pdf('doc-lesson-4-fr', 'ELEGOO-Lesson-4-FR.pdf', 'Leçon 4 — Éviter les obstacles (FR)', 'Leçon officielle : ultrason et servo.'),
          pdf('doc-lesson-4-en', 'ELEGOO-Lesson-4-EN.pdf', 'Lesson 4 — Obstacle Avoidance (EN)', 'Official lesson: ultrasonic and servo.'),
          pdf('doc-lesson-5-fr', 'ELEGOO-Lesson-5-FR.pdf', 'Leçon 5 — Suivi de ligne (FR)', 'Leçon officielle : capteurs de ligne.'),
          pdf('doc-lesson-5-en', 'ELEGOO-Lesson-5-EN.pdf', 'Lesson 5 — Line Tracking (EN)', 'Official lesson: line tracking sensors.'),
          pdf('doc-lesson-6-fr', 'ELEGOO-Lesson-6-FR.pdf', 'Leçon 6 — Multi-fonctions (FR)', 'Leçon officielle : SmartCar multi-fonctions.'),
          pdf('doc-lesson-6-en', 'ELEGOO-Lesson-6-EN.pdf', 'Lesson 6 — Multi-function (EN)', 'Official lesson: SmartCar multi-function.'),
        ],
      },
      {
        id: 'elegoo-smart-car-docs-datasheets',
        labelKey: 'examples.docsDatasheets',
        segmentKeys: ['examples.crumb.datasheets'],
        examples: [
          {
            id: 'doc-parts-names',
            name: 'Pièces et noms du kit',
            description: 'Plan officiel des pièces du Smart Robot Car Kit V3.0 Plus.',
            imageUrl: parts,
            imageCredit: creditElegoo,
            docUrl: parts,
          },
          {
            id: 'doc-wire-connect',
            name: 'Schéma de câblage',
            description: 'Schéma officiel de branchement (wire connect.png).',
            imageUrl: wiring,
            imageCredit: creditElegoo,
            docUrl: wiring,
          },
          {
            id: 'doc-wire-table',
            name: 'Tableau de câblage',
            description: 'Table officielle Arduino UNO → shield → modules (Wire connect table v3.0 Plus).',
            imageUrl: wiring,
            imageCredit: creditElegoo,
            docUrl: docUrl('wire-connect-table.html'),
          },
          pdf('doc-shield', 'ELEGOO-Smart-Car-Shield-V3.0-Plus.pdf', 'Shield Smart Car V3.0 Plus', 'Datasheet du shield IO du kit.'),
          pdf('doc-uno-pinout', 'ELEGOO-UNO-PinOut.pdf', 'Brochage UNO', 'Plan des broches de la carte ELEGOO UNO.'),
          pdf('doc-uno-r3', 'ELEGOO-UNO-R3-Board.pdf', 'Carte UNO R3', 'Datasheet de la carte ELEGOO UNO R3.'),
          pdf('doc-l298-tutorial', 'ELEGOO-L298-Arduino-Tutorial.pdf', 'Tutoriel L298', 'Tutoriel officiel du pont en H L298.'),
          pdf('doc-l298-driver', 'ELEGOO-L298-Dual-Full-Bridge-Driver.pdf', 'Driver L298', 'Datasheet du L298 Dual Full-Bridge.'),
          pdf('doc-hcsr04', 'ELEGOO-HC-SR04-Ultrasonic-Sensor-Module.pdf', 'Module ultrason HC-SR04', 'Datasheet du capteur de distance à ultrasons.'),
          pdf('doc-sg90', 'ELEGOO-SG90-9g-Servo-Motor.pdf', 'Servo SG90', 'Datasheet du servo 9 g utilisé pour le capteur.'),
          pdf('doc-line-track', 'ELEGOO-Line-Tracking-Intergration-Module.pdf', 'Module suivi de ligne', 'Datasheet du module TCRT5000 (3 capteurs).'),
          pdf('doc-ir-remote', 'ELEGOO-IR-Remote-Controller.pdf', 'Télécommande IR', 'Datasheet de la télécommande infrarouge du kit.'),
          pdf('doc-bt16', 'ELEGOO-BT16-Bluetooth-UART-Module.pdf', 'Module Bluetooth BT16', 'Datasheet du module Bluetooth UART.'),
        ],
      },
    ],
  };
}
