/**
 * Exemples Blockly alignés sur le tutoriel PDF / dossier code
 * « The Most Complete Starter Kit for UNO » (Elegoo, FR2021/2023).
 */

function hintXml(relativePathUnderFrCode) {
  const p = `Français/code/${relativePathUnderFrCode}`;
  return `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="raw_code">
        <field name="CODE">// Colle setup() depuis ${p}</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">// Colle loop() depuis ${p}</field>
      </block>
    </statement>
  </block>
</xml>`;
}

export function buildElegooStarterUnoCategory({ IMG, creditCommons }) {
  const U = IMG.arduinoUno;

  return {
    id: 'elegoo-starter-kit-uno',
    labelKey: 'examples.group.elegooStarterKitUno',
    segmentKeys: ['examples.path.elegoo', 'examples.path.starterKitUno'],
    children: [
      {
        id: 'starter-uno-l02-l08',
        labelKey: 'examples.starter.unoL02L08',
        segmentKeys: [
          'examples.path.elegoo',
          'examples.path.starterKitUno',
          'examples.starter.unoL02L08',
        ],
        examples: [
          {
            id: 'starter-uno-l02-blink',
            name: 'Leçon 2 — Blink',
            description:
              'Comme le PDF : LED intégrée (broche 13), clignotement 1 s. Équivalent du sketch Fichier → Exemples → 01.Basics → Blink.',
            imageUrl: U,
            imageCredit: creditCommons,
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
            id: 'starter-uno-l03-led-pwm',
            name: 'Leçon 3 — LED (PWM)',
            description:
              'Le PDF montre une LED sur breadboard avec résistances ;ici version simplifiée : PWM sur une broche (ex. 9) pour faire varier la luminosité (0 / 128 / 255). Adapte le branchement au schéma du livret.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">9</field>
        <field name="MODE">OUTPUT</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="analog_write">
        <field name="PIN">9</field>
        <field name="VALUE">255</field>
        <next>
          <block type="wait_ms">
            <field name="MS">1500</field>
            <next>
              <block type="analog_write">
                <field name="PIN">9</field>
                <field name="VALUE">80</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">1500</field>
                    <next>
                      <block type="analog_write">
                        <field name="PIN">9</field>
                        <field name="VALUE">0</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">1500</field>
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
            id: 'starter-uno-l04-rgb',
            name: 'Leçon 4 — RGB LED',
            description:
              'Broches du kit : R=6, G=5, B=3 (cathode commune + PWM). Enchaîne rouge → vert → bleu comme l’idée du fade du dossier RGB_LED.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="rgb_led_set_color">
        <field name="PIN_R">6</field>
        <field name="PIN_G">5</field>
        <field name="PIN_B">3</field>
        <field name="R">255</field>
        <field name="G">0</field>
        <field name="B">0</field>
        <next>
          <block type="wait_ms">
            <field name="MS">2000</field>
            <next>
              <block type="rgb_led_set_color">
                <field name="PIN_R">6</field>
                <field name="PIN_G">5</field>
                <field name="PIN_B">3</field>
                <field name="R">0</field>
                <field name="G">255</field>
                <field name="B">0</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">2000</field>
                    <next>
                      <block type="rgb_led_set_color">
                        <field name="PIN_R">6</field>
                        <field name="PIN_G">5</field>
                        <field name="PIN_B">3</field>
                        <field name="R">0</field>
                        <field name="G">0</field>
                        <field name="B">255</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">2000</field>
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
            id: 'starter-uno-l05-digital-inputs',
            name: 'Leçon 5 — Entrées numériques',
            description:
              'Comme Digital_Inputs.ino : LED broche 5, boutons en 9 et 8 avec INPUT_PULLUP (appui = LOW).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">5</field>
        <field name="MODE">OUTPUT</field>
        <next>
          <block type="raw_code">
            <field name="CODE">pinMode(9, INPUT_PULLUP); pinMode(8, INPUT_PULLUP)</field>
          </block>
        </next>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">if (digitalRead(9) == LOW) digitalWrite(5, HIGH)</field>
        <next>
          <block type="raw_code">
            <field name="CODE">if (digitalRead(8) == LOW) digitalWrite(5, LOW)</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l06-active-buzzer',
            name: 'Leçon 6 — Buzzer actif',
            description:
              'Version simplifiée du sketch active.ino : buzzer sur 12, train de bips avec digitalWrite (le PDF utilise des durées variables).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">12</field>
        <field name="MODE">OUTPUT</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="repeat_times">
        <field name="TIMES">8</field>
        <statement name="DO">
          <block type="digital_write">
            <field name="PIN">12</field>
            <field name="STATE">HIGH</field>
            <next>
              <block type="wait_ms">
                <field name="MS">150</field>
                <next>
                  <block type="digital_write">
                    <field name="PIN">12</field>
                    <field name="STATE">LOW</field>
                    <next>
                      <block type="wait_ms">
                        <field name="MS">150</field>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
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
          {
            id: 'starter-uno-l07-passive-buzzer',
            name: 'Leçon 7 — Buzzer passif',
            description:
              'Comme passive_buzzer.ino : note sur la broche 8 avec tone() (fichier pitches.h dans le zip pour une mélodie complète).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="buzzer_tone">
        <field name="PIN">8</field>
        <field name="FREQ">523</field>
        <field name="DURATION">400</field>
        <next>
          <block type="wait_ms">
            <field name="MS">600</field>
            <next>
              <block type="buzzer_tone">
                <field name="PIN">8</field>
                <field name="FREQ">659</field>
                <field name="DURATION">400</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">600</field>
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
            id: 'starter-uno-l08-tilt',
            name: 'Leçon 8 — Tilt ball switch',
            description:
              'Comme Ball_Switch.ino : capteur sur 2 (pull-up interne), LED 13 selon l’inclinaison.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">13</field>
        <field name="MODE">OUTPUT</field>
        <next>
          <block type="pin_mode">
            <field name="PIN">2</field>
            <field name="MODE">INPUT</field>
            <next>
              <block type="raw_code">
                <field name="CODE">digitalWrite(2, HIGH)</field>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="if_then_else">
        <value name="CONDITION">
          <block type="raw_expression">
            <field name="EXPR">digitalRead(2) == LOW</field>
          </block>
        </value>
        <statement name="DO">
          <block type="led_builtin">
            <field name="STATE">HIGH</field>
          </block>
        </statement>
        <statement name="ELSE">
          <block type="led_builtin">
            <field name="STATE">LOW</field>
          </block>
        </statement>
      </block>
    </statement>
  </block>
</xml>`,
          },
        ],
      },
      {
        id: 'starter-uno-l09-l14',
        labelKey: 'examples.starter.unoL09L14',
        segmentKeys: [
          'examples.path.elegoo',
          'examples.path.starterKitUno',
          'examples.starter.unoL09L14',
        ],
        examples: [
          {
            id: 'starter-uno-l09-servo',
            name: 'Leçon 9 — Servomoteur',
            description:
              'Comme servo.ino : balayage simplifié 0° → 90° → 180° sur la broche 9 (délai entre positions).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="servo_write">
        <field name="PIN">9</field>
        <field name="ANGLE">0</field>
        <next>
          <block type="wait_ms">
            <field name="MS">800</field>
            <next>
              <block type="servo_write">
                <field name="PIN">9</field>
                <field name="ANGLE">90</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">800</field>
                    <next>
                      <block type="servo_write">
                        <field name="PIN">9</field>
                        <field name="ANGLE">180</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">800</field>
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
            id: 'starter-uno-l10-ultrasonic',
            name: 'Leçon 10 — Ultrason HC-SR04',
            description:
              'Le dossier FR utilise la lib SR04 (Trig=12, Echo=11). Ici : même câblage et formule readDistanceCm du générateur.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="sensor_distance_cm">
            <field name="TRIG">12</field>
            <field name="ECHO">11</field>
          </block>
        </value>
        <next>
          <block type="wait_ms">
            <field name="MS">1000</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l11-keypad',
            name: 'Leçon 11 — Clavier membrane',
            description:
              'Même câblage que custom_keypad.ino (lignes 9–6, colonnes 5–2). Le bloc ajoute la bibliothèque Keypad.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">{ String k = readMembraneKey(); if (k.length() > 0) Serial.println(k); }</field>
        <next>
          <block type="wait_ms">
            <field name="MS">30</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l12-dht11',
            name: 'Leçon 12 — DHT11',
            description:
              'Le zip FR utilise dht_nonblocking ; ce projet génère DHT.h sur la broche 2 (sonde du kit).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="sensor_dht_read">
            <field name="MODEL">DHT11</field>
            <field name="PIN">2</field>
            <field name="METRIC">TEMP</field>
          </block>
        </value>
        <next>
          <block type="wait_ms">
            <field name="MS">3000</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l13-joystick',
            name: 'Leçon 13 — Joystick analogique',
            description:
              'Comme Analog_Joystick.ino : SW sur 2 (pull-up), X=A0, Y=A1, valeurs sur le moniteur série.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">2</field>
        <field name="MODE">INPUT</field>
        <next>
          <block type="raw_code">
            <field name="CODE">digitalWrite(2, HIGH)</field>
          </block>
        </next>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="joystick_axis">
            <field name="AXIS">X</field>
            <field name="PIN">0</field>
          </block>
        </value>
        <next>
          <block type="serial_print">
            <value name="TEXT">
              <block type="joystick_axis">
                <field name="AXIS">Y</field>
                <field name="PIN">1</field>
              </block>
            </value>
            <next>
              <block type="wait_ms">
                <field name="MS">500</field>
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
            id: 'starter-uno-l14-ir',
            name: 'Leçon 14 — Récepteur IR',
            description:
              'Le dossier FR utilise IRremote 3.x (IrReceiver) ;ici readIrCommand() sur la broche 11 comme base pour afficher un code.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="sensor_ir_receiver_value">
            <field name="PIN">11</field>
          </block>
        </value>
        <next>
          <block type="wait_ms">
            <field name="MS">200</field>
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
        id: 'starter-uno-l15-l21',
        labelKey: 'examples.starter.unoL15L21',
        segmentKeys: [
          'examples.path.elegoo',
          'examples.path.starterKitUno',
          'examples.starter.unoL15L21',
        ],
        examples: [
          {
            id: 'starter-uno-l15-max7219-hint',
            name: 'Leçon 15 — Matrice MAX7219 (IDE)',
            description:
              'Colle le sketch du zip : Français/code/Lesson 15 MAX7219 LED Dot Matrix Module/MAX7219/MAX7219.ino (bibliothèque LedControl).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="raw_code">
        <field name="CODE">// Colle ici setup() de MAX7219.ino du kit + #includes</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">// Colle ici loop() de MAX7219.ino</field>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l16-mpu6050-hint',
            name: 'Leçon 16 — GY-521 / MPU-6050 (IDE)',
            description:
              'Dossier Français/code/Lesson 16 GY-521 Module/MPU-6050/ (accéléro + gyro). Le zip 2023 propose aussi QMI-8658 dans un autre dossier.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="raw_code">
        <field name="CODE">// Colle setup() de MPU-6050.ino + lib Wire / MPU6050</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">// Colle loop() MPU-6050.ino</field>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l17-pir',
            name: 'Leçon 17 — HC-SR501 (PIR)',
            description:
              'Comme HC-SR501.ino : sortie PIR sur 7, LED 13 suit la détection.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">13</field>
        <field name="MODE">OUTPUT</field>
        <next>
          <block type="pin_mode">
            <field name="PIN">7</field>
            <field name="MODE">INPUT</field>
          </block>
        </next>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">digitalWrite(13, digitalRead(7))</field>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l18-water',
            name: 'Leçon 18 — Niveau d’eau',
            description:
              'Capteur analogique sur A0 (Water_level.ino du zip compare les variations ;ici lecture simple sur le moniteur).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="sensor_water_level">
            <field name="PIN">0</field>
          </block>
        </value>
        <next>
          <block type="wait_ms">
            <field name="MS">500</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l19-rtc-hint',
            name: 'Leçon 19 — Horloge temps réel DS3231 (IDE)',
            description:
              'DS3231_Example.ino dans Lesson 19 Real Time Clock Module (bibliothèque RTClib ou équivalent du zip).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 19 Real Time Clock Module/DS3231_Example/DS3231_Example.ino'),
          },
          {
            id: 'starter-uno-l20-sound',
            name: 'Leçon 20 — Capteur de son',
            description:
              'Comme analog_signal_output.ino : signal analogique sur A0.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="analog_read">
            <field name="PIN">0</field>
          </block>
        </value>
        <next>
          <block type="wait_ms">
            <field name="MS">100</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l21-rfid',
            name: 'Leçon 21 — RC522 RFID',
            description:
              'MFRC522 SS=10, RST=9 (table du MF-RC522_RFID.ino). Affiche un message si une carte est détectée.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="if_then">
        <value name="CONDITION">
          <block type="sensor_nfc_present">
            <field name="SS_PIN">10</field>
            <field name="RST_PIN">9</field>
          </block>
        </value>
        <statement name="DO">
          <block type="serial_print">
            <value name="TEXT">
              <block type="text_value">
                <field name="TEXT">Carte detectee</field>
              </block>
            </value>
            <next>
              <block type="wait_ms">
                <field name="MS">1000</field>
              </block>
            </next>
          </block>
        </statement>
        <next>
          <block type="wait_ms">
            <field name="MS">300</field>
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
        id: 'starter-uno-l22-l28',
        labelKey: 'examples.starter.unoL22L28',
        segmentKeys: [
          'examples.path.elegoo',
          'examples.path.starterKitUno',
          'examples.starter.unoL22L28',
        ],
        examples: [
          {
            id: 'starter-uno-l22-lcd-hint',
            name: 'Leçon 22 — Écran LCD (IDE)',
            description:
              'HelloWorld.ino dans Lesson 22 LCD Display — bibliothèque LiquidCrystal, brochage selon PDF.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 22 LCD Display/HelloWorld/HelloWorld.ino'),
          },
          {
            id: 'starter-uno-l23-thermometer-hint',
            name: 'Leçon 23 — Thermomètre (IDE)',
            description:
              'Thermometer.ino : LCD + capteur de température du kit (voir schéma du PDF).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 23 Thermometer/Thermometer/Thermometer.ino'),
          },
          {
            id: 'starter-uno-l24-595-led-hint',
            name: 'Leçon 24 — 8 LED + 74HC595 (IDE)',
            description:
              'Eight_LED_with_74HC595_Flash_LED.ino — registre à décalage.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml(
              'Lesson 24 Eight LED with 74HC595/Eight_LED_with_74HC595_Flash_LED/Eight_LED_with_74HC595_Flash_LED.ino',
            ),
          },
          {
            id: 'starter-uno-l25-serial-hint',
            name: 'Leçon 25 — Moniteur série (IDE)',
            description:
              'The_Serial_Monitor.ino : interactions entrée/sortie série comme dans le PDF.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 25 The Serial Monitor/The_Serial_Monitor/The_Serial_Monitor.ino'),
          },
          {
            id: 'starter-uno-l26-photocell',
            name: 'Leçon 26 — Photocellule',
            description:
              'Le sketch du zip combine photorésistance + 74HC595 ; ici lecture analogique A0 seule pour débuter.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="sensor_photo_resistor">
            <field name="PIN">0</field>
          </block>
        </value>
        <next>
          <block type="wait_ms">
            <field name="MS">200</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l27-segment-hint',
            name: 'Leçon 27 — Afficheur 7 seg. + 595 (IDE)',
            description:
              '_75hc.ino dans Lesson 27 74HC595 And Segment Display.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 27 74HC595 And Segment Display/_75hc/_75hc.ino'),
          },
          {
            id: 'starter-uno-l28-four-digit-hint',
            name: 'Leçon 28 — 4 digits 7 segments (IDE)',
            description:
              'Four_Digital.ino — affichage multiplexé selon le PDF.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 28 Four Digital Seven Segment Display/Four_Digital/Four_Digital.ino'),
          },
        ],
      },
      {
        id: 'starter-uno-l29-l33',
        labelKey: 'examples.starter.unoL29L33',
        segmentKeys: [
          'examples.path.elegoo',
          'examples.path.starterKitUno',
          'examples.starter.unoL29L33',
        ],
        examples: [
          {
            id: 'starter-uno-l29-dc-motor-hint',
            name: 'Leçon 29 — Moteurs DC + L293D (IDE)',
            description:
              'DC_Motor.ino : broches ENABLE 5, DIRA 3, DIRB 4 — recopie depuis le zip.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 29 DC Motors/DC_Motor/DC_Motor.ino'),
          },
          {
            id: 'starter-uno-l30-relay-hint',
            name: 'Leçon 30 — Relais (IDE)',
            description:
              'Relay.ino du kit (commande moteur via relais selon le tutoriel).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 30 Relay/Relay/Relay.ino'),
          },
          {
            id: 'starter-uno-l31-stepper-hint',
            name: 'Leçon 31 — Moteur pas à pas (IDE)',
            description: 'stepper_Example.ino — pilote ULN2003 du kit.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml('Lesson 31 Stepper Motor/stepper_Example/stepper_Example.ino'),
          },
          {
            id: 'starter-uno-l32-stepper-remote-hint',
            name: 'Leçon 32 — Pas à pas + télécommande (IDE)',
            description: 'With_Remote.ino + récepteur IR.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml(
              'Lesson 32 Controlling Stepper Motor With Remote/With_Remote/With_Remote.ino',
            ),
          },
          {
            id: 'starter-uno-l33-encoder-hint',
            name: 'Leçon 33 — Pas à pas + encodeur (IDE)',
            description: 'With_Encoder.ino dans le dossier Leçon 33.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: hintXml(
              'Lesson 33 Controlling Stepper Motor With Rotary Encoder/With_Encoder/With_Encoder.ino',
            ),
          },
          {
            id: 'starter-uno-dance-floor-hint',
            name: 'Exemple — Piste de danse (IDE)',
            description:
              'Projet combiné du PDF « Exemple de la piste de dance » : ouvre le .ino correspondant dans le dossier code du zip.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="raw_code">
        <field name="CODE">// Cherche le sketch « piste de dance / dance floor » dans Français/code du kit et colle setup()</field>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="raw_code">
        <field name="CODE">// Colle loop() du même projet</field>
      </block>
    </statement>
  </block>
</xml>`,
          },
        ],
      },
    ],
  };
}
