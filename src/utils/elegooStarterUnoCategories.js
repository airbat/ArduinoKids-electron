/**
 * Exemples Blockly alignés sur le tutoriel PDF / dossier code
 * « The Most Complete Starter Kit for UNO » V1.0 (Elegoo, FR2021/2023).
 * La V2.0 n’a pour l’instant que la documentation officielle.
 */
import { buildStarterV1DocsCategory, buildStarterV2DocsCategory } from './elegooStarterKitDocs.js';

function pairXml(setupType, loopType) {
  return `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="${setupType}"></block>
    </statement>
    <statement name="LOOP">
      <block type="${loopType}"></block>
    </statement>
  </block>
</xml>`;
}

export function buildElegooStarterUnoCategory({ IMG, creditCommons, creditElegoo }) {
  const U = IMG.arduinoUno;
  const lessonGroups = [
      {
        id: 'starter-uno-l02-l08',
        labelKey: 'examples.starter.unoL02L08',
        segmentKeys: [
          'examples.path.elegoo',
          'examples.path.starterKitUno',
          'examples.path.starterKitV1',
          'examples.starter.unoL02L08',
        ],
        examples: [
          {
            id: 'starter-uno-l02-blink',
            name: 'Blink',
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
            name: 'LED (PWM)',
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
            name: 'RGB LED',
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
            name: 'Entrées numériques',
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
            name: 'Buzzer actif',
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
            name: 'Buzzer passif',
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
            name: 'Tilt ball switch',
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
          'examples.path.starterKitV1',
          'examples.starter.unoL09L14',
        ],
        examples: [
          {
            id: 'starter-uno-l09-servo',
            name: 'Servomoteur',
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
            name: 'Ultrason HC-SR04',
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
            name: 'Clavier membrane',
            description:
              'Même câblage que custom_keypad.ino (lignes 9–6, colonnes 5–2). Le bloc ajoute la bibliothèque Keypad.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="serial_print">
        <value name="TEXT">
          <block type="membrane_keypad_key"></block>
        </value>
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
            name: 'DHT11',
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
            name: 'Joystick analogique',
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
            name: 'Récepteur IR',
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
          'examples.path.starterKitV1',
          'examples.starter.unoL15L21',
        ],
        examples: [
          {
            id: 'starter-uno-l15-max7219',
            name: 'Matrice MAX7219',
            description:
              'Comme MAX7219.ino : LedControl DIN=12 CS=11 CLK=10, allume les 8 lignes puis efface.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_max7219_setup', 'starter_max7219_loop'),
          },
          {
            id: 'starter-uno-l16-mpu6050',
            name: 'GY-521 / MPU-6050',
            description:
              'Lecture accélération I2C (0x68) sur le moniteur série, comme le module GY-521 du kit.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_mpu6050_setup', 'starter_mpu6050_loop'),
          },
          {
            id: 'starter-uno-l17-pir',
            name: 'HC-SR501 (PIR)',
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
            name: 'Niveau d’eau',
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
            id: 'starter-uno-l19-rtc',
            name: 'Horloge temps réel DS3231',
            description:
              'Comme DS3231_Example.ino : bibliothèque RTClib, heure sur le moniteur série.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_rtc_setup', 'starter_rtc_loop'),
          },
          {
            id: 'starter-uno-l20-sound',
            name: 'Capteur de son',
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
            name: 'RC522 RFID',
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
          'examples.path.starterKitV1',
          'examples.starter.unoL22L28',
        ],
        examples: [
          {
            id: 'starter-uno-l22-lcd',
            name: 'Écran LCD',
            description:
              'Comme HelloWorld.ino : LiquidCrystal RS=7 E=8 D4–D7=9–12, « hello, world! » et compteur de secondes.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_lcd_setup', 'starter_lcd_loop'),
          },
          {
            id: 'starter-uno-l23-thermometer',
            name: 'Thermomètre LCD',
            description:
              'Comme Thermometer.ino : LCD 16x2 + TMP36 (ou équivalent) sur A0.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_thermometer_setup', 'starter_thermometer_loop'),
          },
          {
            id: 'starter-uno-l24-595-led',
            name: '8 LED + 74HC595',
            description:
              'Comme Eight_LED_with_74HC595 : data=2, latch=4, clock=5, une LED après l’autre.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_hc595_led_setup', 'starter_hc595_led_loop'),
          },
          {
            id: 'starter-uno-l25-serial',
            name: 'Moniteur série',
            description:
              'Comme The_Serial_Monitor.ino : valeur analogique A0 affichée toutes les 200 ms.',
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
            <field name="MS">200</field>
          </block>
        </next>
      </block>
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l26-photocell',
            name: 'Photocellule',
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
            id: 'starter-uno-l27-segment',
            name: 'Afficheur 7 seg. + 595',
            description:
              'Comme _75hc.ino : 74HC595 affiche 0 à 9 (data=2, latch=4, clock=5).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_seg595_setup', 'starter_seg595_loop'),
          },
          {
            id: 'starter-uno-l28-four-digit',
            name: '4 digits 7 segments',
            description:
              'Comme Four_Digital.ino : multiplexage 1234 (digits 6–9, 595 sur 2/4/5).',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_four_digit_setup', 'starter_four_digit_loop'),
          },
        ],
      },
      {
        id: 'starter-uno-l29-l33',
        labelKey: 'examples.starter.unoL29L33',
        segmentKeys: [
          'examples.path.elegoo',
          'examples.path.starterKitUno',
          'examples.path.starterKitV1',
          'examples.starter.unoL29L33',
        ],
        examples: [
          {
            id: 'starter-uno-l29-dc-motor',
            name: 'Moteurs DC + L293D',
            description:
              'Comme DC_Motor.ino : ENABLE 5, DIRA 3, DIRB 4 — avant puis arrière.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP">
      <block type="pin_mode">
        <field name="PIN">5</field>
        <field name="MODE">OUTPUT</field>
        <next>
          <block type="pin_mode">
            <field name="PIN">3</field>
            <field name="MODE">OUTPUT</field>
            <next>
              <block type="pin_mode">
                <field name="PIN">4</field>
                <field name="MODE">OUTPUT</field>
              </block>
            </next>
          </block>
        </next>
      </block>
    </statement>
    <statement name="LOOP">
      <block type="analog_write">
        <field name="PIN">5</field>
        <field name="VALUE">180</field>
        <next>
          <block type="digital_write">
            <field name="PIN">3</field>
            <field name="STATE">HIGH</field>
            <next>
              <block type="digital_write">
                <field name="PIN">4</field>
                <field name="STATE">LOW</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">1000</field>
                    <next>
                      <block type="digital_write">
                        <field name="PIN">3</field>
                        <field name="STATE">LOW</field>
                        <next>
                          <block type="digital_write">
                            <field name="PIN">4</field>
                            <field name="STATE">HIGH</field>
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
    </statement>
  </block>
</xml>`,
          },
          {
            id: 'starter-uno-l30-relay',
            name: 'Relais',
            description:
              'Comme Relay.ino : relais sur la broche 3, allumé 1 s puis éteint 1 s.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="relay_set">
        <field name="PIN">3</field>
        <field name="STATE">ON</field>
        <next>
          <block type="wait_ms">
            <field name="MS">1000</field>
            <next>
              <block type="relay_set">
                <field name="PIN">3</field>
                <field name="STATE">OFF</field>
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
            id: 'starter-uno-l31-stepper',
            name: 'Moteur pas à pas',
            description:
              'Comme stepper_Example.ino : ULN2003 broches 8/10/9/11, un tour dans chaque sens.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_stepper_setup', 'starter_stepper_loop'),
          },
          {
            id: 'starter-uno-l32-stepper-remote',
            name: 'Pas à pas + télécommande',
            description:
              'Comme With_Remote.ino : IR sur 12, un pas de 256 à chaque code reçu.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_stepper_ir_setup', 'starter_stepper_ir_loop'),
          },
          {
            id: 'starter-uno-l33-encoder',
            name: 'Pas à pas + encodeur',
            description:
              'Comme With_Encoder.ino : CLK=2 DT=3, le moteur suit la rotation.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: pairXml('starter_encoder_setup', 'starter_encoder_loop'),
          },
          {
            id: 'starter-uno-dance-floor',
            name: 'Piste de danse (RGB)',
            description:
              'Version Blockly du projet combiné : LED RGB R=9 G=10 B=11, couleurs qui changent.',
            imageUrl: U,
            imageCredit: creditCommons,
            xml: `<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="arduino_setup_loop" x="40" y="40" deletable="false">
    <statement name="SETUP"></statement>
    <statement name="LOOP">
      <block type="rgb_led_set_color">
        <field name="PIN_R">9</field>
        <field name="PIN_G">10</field>
        <field name="PIN_B">11</field>
        <field name="R">255</field>
        <field name="G">0</field>
        <field name="B">0</field>
        <next>
          <block type="wait_ms">
            <field name="MS">400</field>
            <next>
              <block type="rgb_led_set_color">
                <field name="PIN_R">9</field>
                <field name="PIN_G">10</field>
                <field name="PIN_B">11</field>
                <field name="R">0</field>
                <field name="G">255</field>
                <field name="B">0</field>
                <next>
                  <block type="wait_ms">
                    <field name="MS">400</field>
                    <next>
                      <block type="rgb_led_set_color">
                        <field name="PIN_R">9</field>
                        <field name="PIN_G">10</field>
                        <field name="PIN_B">11</field>
                        <field name="R">0</field>
                        <field name="G">0</field>
                        <field name="B">255</field>
                        <next>
                          <block type="wait_ms">
                            <field name="MS">400</field>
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
        ],
      },
  ];

  return {
    id: 'elegoo-starter-kit-uno',
    labelKey: 'examples.group.elegooStarterKitUno',
    segmentKeys: ['examples.path.elegoo', 'examples.path.starterKitUno'],
    children: [
      {
        id: 'elegoo-starter-v1',
        labelKey: 'examples.starter.v1',
        segmentKeys: ['examples.path.starterKitV1'],
        children: [
          buildStarterV1DocsCategory({ IMG, creditElegoo }),
          ...lessonGroups,
        ],
      },
      {
        id: 'elegoo-starter-v2',
        labelKey: 'examples.starter.v2',
        segmentKeys: ['examples.path.starterKitV2'],
        children: [
          buildStarterV2DocsCategory({ IMG, creditElegoo }),
        ],
      },
    ],
  };
}
