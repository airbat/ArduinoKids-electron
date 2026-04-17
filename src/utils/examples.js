import elegooSmartCarKitAsset from '../assets/elegoo-smart-car-v3.png';
import arduinoUnoAsset from '../assets/examples/arduino-uno.png';
import arduinoCloseupAsset from '../assets/examples/arduino-closeup.jpg';
import arduinoUnoHcSr04Asset from '../assets/examples/arduino-uno-hc-sr04.png';
import lineFollowerRobotAsset from '../assets/examples/line-follower-robot.jpg';
import { buildElegooStarterUnoCategory } from './elegooStarterUnoCategories.js';

/**
 * Vignettes d’exemples : copies locales (origine Wikimedia Commons / Elegoo), aucune URL distante à l’exécution.
 */
const IMG = {
  arduinoUno: arduinoUnoAsset,
  arduinoCloseup: arduinoCloseupAsset,
  /** Montage Uno + HC-SR04 (proche du branchement didactique). */
  unoHcSr04: arduinoUnoHcSr04Asset,
  lineFollowerRobot: lineFollowerRobotAsset,
  /** Kit ELEGOO Smart Robot Car V3.0 Plus (photo produit). */
  elegooSmartCarKit: elegooSmartCarKitAsset,
};

const CREDIT_COMMONS = 'Wikimedia Commons';
const CREDIT_ELEGOO = 'Elegoo';

export const exampleCategories = [
  {
    id: 'bases',
    labelKey: 'examples.cat.bases',
    segmentKeys: ['examples.cat.bases'],
    examples: [
      {
        id: 'empty',
        name: '✨ Nouveau projet',
        description: 'Commence un nouveau projet vide',
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP"></statement>
  </block>
</xml>`,
      },
      {
        id: 'hello',
        name: '📺 Bonjour Monde',
        description: 'Affiche "Bonjour !" sur le moniteur série',
        imageUrl: IMG.arduinoCloseup,
        imageCredit: CREDIT_COMMONS,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
    </statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="text_value">
            <field name="TEXT">Bonjour !</field>
          </block>
        </value>
        <next>
          <block type="wait_ms">
            <field name="MS">2000</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
  {
    id: 'led',
    labelKey: 'examples.cat.led',
    segmentKeys: ['examples.cat.led'],
    examples: [
      {
        id: 'blink',
        name: '💡 Clignotement LED',
        description: 'Fait clignoter la LED intégrée toutes les secondes',
        imageUrl: IMG.arduinoUno,
        imageCredit: CREDIT_COMMONS,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">13</field>
        <field name="MODE">OUTPUT</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="led_builtin">
        <field name="STATE">HIGH</field>
        <next>
          <block type="wait_ms">
            <field name="MS">1000</field>
            <next>
              <block type="led_builtin">
                <field name="STATE">LOW</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">1000</field>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'repeat',
        name: '🔁 Répétition LED',
        description: 'Fait clignoter la LED 5 fois rapidement',
        imageUrl: IMG.arduinoUno,
        imageCredit: CREDIT_COMMONS,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">13</field>
        <field name="MODE">OUTPUT</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="repeat_times">
        <field name="TIMES">5</field>
        <statement name="DO">
          <block type="led_builtin">
            <field name="STATE">HIGH</field>
            <next>
              <block type="wait_ms">
                <field name="MS">200</field>
                <next>
                  <block type="led_builtin">
                    <field name="STATE">LOW</field>
                    <next>
                      <block type="wait_ms">
                        <field name="MS">200</field>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <next>
        <block type="wait_ms">
          <field name="MS">2000</field>
        </block>
      </next>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
  {
    id: 'afficheurs',
    labelKey: 'examples.cat.displays',
    segmentKeys: ['examples.cat.displays'],
    emptyHintKey: 'examples.displaysSoon',
    examples: [],
  },
  buildElegooStarterUnoCategory({ IMG, creditCommons: CREDIT_COMMONS }),
  {
    id: 'elegoo-smart-car',
    labelKey: 'examples.group.elegooSmartCar',
    segmentKeys: ['examples.path.elegoo', 'examples.path.smartCar'],
    children: [
  {
    id: 'lesson1-smart-car',
    labelKey: 'examples.lesson1',
    segmentKeys: ['examples.crumb.lesson1'],
    examples: [
      {
        id: 'elegoo-l1-auto-go',
        name: 'Leçon 1 — AUTO_GO.ino',
        description:
          'Comme le zip Elegoo : avancer, reculer, tourner gauche / droite avec pauses 1 s (PWM 255). Ouvre le moniteur série pour voir les messages dans le sketch original.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="motor_dc_pair">
        <field name="LEFT_DIR">FORWARD</field>
        <field name="RIGHT_DIR">FORWARD</field>
        <field name="SPEED">255</field>
        <next>
          <block type="wait_ms">
            <field name="MS">1000</field>
            <next>
              <block type="motor_dc_pair">
                <field name="LEFT_DIR">BACKWARD</field>
                <field name="RIGHT_DIR">BACKWARD</field>
                <field name="SPEED">255</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">1000</field>
                    <next>
                      <block type="motor_dc_pair">
                        <field name="LEFT_DIR">BACKWARD</field>
                        <field name="RIGHT_DIR">FORWARD</field>
                        <field name="SPEED">255</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">1000</field>
                            <next>
                              <block type="motor_dc_pair">
                                <field name="LEFT_DIR">FORWARD</field>
                                <field name="RIGHT_DIR">BACKWARD</field>
                                <field name="SPEED">255</field>
                                <next>
                                  <block type="wait_ms">
                                    <field name="MS">1000</field>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l1-car-control',
        name: 'Leçon 1 — car_control.ino',
        description:
          'Même séquence avec vitesse PWM 100 (CAR_SPEED du sketch Elegoo), puis arrêt moteurs (ENA/ENB à 0) — reproduis la fin du .ino avec STOP + boucle bloquée via un dernier bloc stop.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="motor_dc_pair">
        <field name="LEFT_DIR">FORWARD</field>
        <field name="RIGHT_DIR">FORWARD</field>
        <field name="SPEED">100</field>
        <next>
          <block type="wait_ms">
            <field name="MS">1000</field>
            <next>
              <block type="motor_dc_pair">
                <field name="LEFT_DIR">BACKWARD</field>
                <field name="RIGHT_DIR">BACKWARD</field>
                <field name="SPEED">100</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">1000</field>
                    <next>
                      <block type="motor_dc_pair">
                        <field name="LEFT_DIR">BACKWARD</field>
                        <field name="RIGHT_DIR">FORWARD</field>
                        <field name="SPEED">100</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">1000</field>
                            <next>
                              <block type="motor_dc_pair">
                                <field name="LEFT_DIR">FORWARD</field>
                                <field name="RIGHT_DIR">BACKWARD</field>
                                <field name="SPEED">100</field>
                                <next>
                                  <block type="wait_ms">
                                    <field name="MS">1000</field>
                                    <next>
                                      <block type="motor_dc_pair">
                                        <field name="LEFT_DIR">STOP</field>
                                        <field name="RIGHT_DIR">STOP</field>
                                        <field name="SPEED">0</field>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l1-forward-back',
        name: 'Leçon 1 — forward_back.ino',
        description:
          'Avant 500 ms, arrêt (IN à 0 avec PWM max), arrière 500 ms, arrêt — comme la table de vérité du PDF / .ino.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="motor_dc_pair">
        <field name="LEFT_DIR">FORWARD</field>
        <field name="RIGHT_DIR">FORWARD</field>
        <field name="SPEED">255</field>
        <next>
          <block type="wait_ms">
            <field name="MS">500</field>
            <next>
              <block type="motor_dc_pair">
                <field name="LEFT_DIR">STOP</field>
                <field name="RIGHT_DIR">STOP</field>
                <field name="SPEED">255</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">500</field>
                    <next>
                      <block type="motor_dc_pair">
                        <field name="LEFT_DIR">BACKWARD</field>
                        <field name="RIGHT_DIR">BACKWARD</field>
                        <field name="SPEED">255</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">500</field>
                            <next>
                              <block type="motor_dc_pair">
                                <field name="LEFT_DIR">STOP</field>
                                <field name="RIGHT_DIR">STOP</field>
                                <field name="SPEED">255</field>
                                <next>
                                  <block type="wait_ms">
                                    <field name="MS">500</field>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l1-left-wheel',
        name: 'Leçon 1 — left_wheel_rotation.ino',
        description: 'Fait tourner uniquement la roue gauche (ENA, IN1, IN2) : 4 états et pauses 500 ms.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="elegoo_l298n_left_step">
        <field name="STATE">FWD</field>
        <next>
          <block type="wait_ms">
            <field name="MS">500</field>
            <next>
              <block type="elegoo_l298n_left_step">
                <field name="STATE">STOP_LL</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">500</field>
                    <next>
                      <block type="elegoo_l298n_left_step">
                        <field name="STATE">BACK</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">500</field>
                            <next>
                              <block type="elegoo_l298n_left_step">
                                <field name="STATE">STOP_HH</field>
                                <next>
                                  <block type="wait_ms">
                                    <field name="MS">500</field>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l1-right-wheel',
        name: 'Leçon 1 — right_wheel_rotation.ino',
        description: 'Fait tourner uniquement la roue droite (ENB, IN3, IN4) : 4 états et pauses 500 ms.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="elegoo_l298n_right_step">
        <field name="STATE">FWD</field>
        <next>
          <block type="wait_ms">
            <field name="MS">500</field>
            <next>
              <block type="elegoo_l298n_right_step">
                <field name="STATE">STOP_LL</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">500</field>
                    <next>
                      <block type="elegoo_l298n_right_step">
                        <field name="STATE">BACK</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">500</field>
                            <next>
                              <block type="elegoo_l298n_right_step">
                                <field name="STATE">STOP_HH</field>
                                <next>
                                  <block type="wait_ms">
                                    <field name="MS">500</field>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l1-speed-control-hint',
        name: 'Leçon 1 — speed_control.ino (rappel)',
        description:
          'Le sketch Elegoo utilise une boucle for pour accélérer / ralentir les PWM sur ENA et ENB. Recrée-le dans l’IDE à partir du fichier du zip, ou avec le bloc « For » personnalisé et analogWrite.',
        imageUrl: IMG.arduinoUno,
        imageCredit: CREDIT_COMMONS,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">// Copie ici le contenu de loop() de speed_control.ino du kit (boucles for + analogWrite)</field>
      </block>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
  {
    id: 'lesson2-bluetooth',
    labelKey: 'examples.lesson2',
    segmentKeys: ['examples.crumb.lesson2'],
    examples: [
      {
        id: 'elegoo-l2-bluetooth-blink',
        name: 'Leçon 2 — bluetooth_blink.ino',
        description:
          'Comme le zip Elegoo : ouvre le moniteur série à 9600 bauds ; envoie la touche « a » pour basculer la LED sur la broche 13 (module BT relié comme dans le cours).',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">13</field>
        <field name="MODE">OUTPUT</field>
        <next>
          <block type="elegoo_serial_begin_9600"></block>
        </next>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_bt_lesson2_blink_loop"></block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l2-bluetooth-car',
        name: 'Leçon 2 — bluetooth_car.ino',
        description:
          'Pilotage série comme le sketch Elegoo : f avant, b arrière, l gauche, r droite, s arrêt, a LED 13. PWM 250 pour les virages (ENA/ENB). Utilise une appli BT ou le moniteur série.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="elegoo_bt_lesson2_car_setup"></block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_bt_lesson2_car_loop"></block>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
  {
    id: 'lesson3-infrared',
    labelKey: 'examples.lesson3',
    segmentKeys: ['examples.crumb.lesson3'],
    examples: [
      {
        id: 'elegoo-l3-infrared-blink',
        name: 'Leçon 3 — infrared_Blink.ino',
        description:
          'Comme le zip Elegoo : récepteur IR sur la broche 12, LED 13. Touche « 1 » de la télécommande du kit (codes 16738455 / 1386468383) pour basculer la LED. Bibliothèque IRremote 2.x comme dans le cours.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="elegoo_ir_lesson3_blink_setup"></block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_ir_lesson3_blink_loop"></block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l3-infrared-car',
        name: 'Leçon 3 — Infrared_remote_control_car.ino',
        description:
          'Pilotage par infrarouge comme le sketch Elegoo : flèches + stop (codes connus + variantes UNKNOWN_*), PWM 250 en virage, arrêt automatique si aucun signal pendant 500 ms.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="elegoo_ir_lesson3_car_setup"></block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_ir_lesson3_car_loop"></block>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
  {
    id: 'lesson4-obstacles',
    labelKey: 'examples.lesson4',
    segmentKeys: ['examples.crumb.lesson4'],
    examples: [
      {
        id: 'elegoo-l4-servo-debug',
        name: 'Leçon 4 — Servo_debug.ino',
        description:
          'Étape du zip Elegoo : servo sur la broche 3, impulsions 700–2400 µs, position 90° au démarrage. La boucle est vide pour que tu expérimentes avec d’autres blocs.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="elegoo_l4_servo_debug_setup"></block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_l4_servo_debug_loop"></block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l4-obstacle-car',
        name: 'Leçon 4 — Obstacle_Avoidance_Car.ino',
        description:
          'Voiture anti-collision du kit : HC-SR04 Trig=A5, Echo=A4, servo orientation capteur sur 3. Seuil 40 cm, même logique de mesure latérale et de recul que le sketch Elegoo (Distance_test, ÷58).',
        imageUrl: IMG.unoHcSr04,
        imageCredit: CREDIT_COMMONS,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="elegoo_l4_obstacle_car_setup"></block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_l4_obstacle_car_loop"></block>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
  {
    id: 'lesson5-line',
    labelKey: 'examples.lesson5',
    segmentKeys: ['examples.crumb.lesson5'],
    examples: [
      {
        id: 'elegoo-l5-line-tracking-car',
        name: 'Leçon 5 — Line_tracking_car.ino',
        description:
          'Comme le zip Elegoo : capteurs TCRT5000 en 10 (droite), 4 (milieu), 2 (gauche), logique inversée (!digitalRead). Moteurs L298N en PWM 250 ; milieu sur ligne → avant, sinon correction droite/gauche avec while sur le capteur.',
        imageUrl: IMG.lineFollowerRobot,
        imageCredit: CREDIT_COMMONS,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="elegoo_l5_line_track_setup"></block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_l5_line_track_loop"></block>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
  {
    id: 'lesson6-multi',
    labelKey: 'examples.lesson6',
    segmentKeys: ['examples.crumb.lesson6'],
    examples: [
      {
        id: 'elegoo-l6-rocker-control',
        name: 'Leçon 6 — Rocker_Control.ino',
        description:
          'Firmware « tout-en-un » du zip : Bluetooth (f b l r s, 1 = suivi de ligne, 2 = évitement), télécommande IR identique, modes ligne et obstacle avec servo sur 3 et SR04 A5/A4. Nécessite IRremote 2.x comme les leçons 3 et 6 du kit.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="elegoo_l6_rocker_setup"></block>
    </statement>
    <statement name="LOOP">
      <block type="elegoo_l6_rocker_loop"></block>
    </statement>
  </block>
</xml>`,
      },
      {
        id: 'elegoo-l6-smartcar-core-hint',
        name: 'Leçon 6 — SmartCar_Core (rappel)',
        description:
          'Le dossier SmartCar_Core_20210127 du zip est le firmware JSON pour l’appli : ArduinoJson, MsTimer2.cpp/h. Ouvre ce .ino dans l’IDE Arduino et ajoute les fichiers du même dossier comme dans le PDF Elegoo.',
        imageUrl: IMG.elegooSmartCarKit,
        imageCredit: CREDIT_ELEGOO,
        xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="raw_code">
        <field name="CODE">// Colle ici setup() depuis SmartCar_Core_20210127.ino + includes / fichiers ArduinoJson et MsTimer2 du zip</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">// Colle ici loop() depuis SmartCar_Core_20210127.ino du zip Leçon 6</field>
      </block>
    </statement>
  </block>
</xml>`,
      },
    ],
  },
    ],
  },
];

/** Liste plate (chargement, tests). */
function flattenExampleCategories(categories) {
  return categories.flatMap((c) => {
    if (c.children?.length) return flattenExampleCategories(c.children);
    return c.examples ?? [];
  });
}

export const examples = flattenExampleCategories(exampleCategories);
