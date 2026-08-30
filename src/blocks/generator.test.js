import { beforeAll, describe, expect, it } from 'vitest';
import * as Blockly from 'blockly/core';
import { registerArduinoBlocks } from './arduinoBlocks';
import { arduinoGenerator } from './generator';
import { registerGenerators } from './generators';
import { ELEGOO_PREFIXES } from './elegooPrefixes/index.js';
import { examples } from '../utils/examples';

function generateFromXml(xmlText) {
  const workspace = new Blockly.Workspace();
  try {
    const dom = Blockly.utils.xml.textToDom(xmlText);
    Blockly.Xml.domToWorkspace(dom, workspace);
    return arduinoGenerator.workspaceToCode(workspace);
  } finally {
    workspace.dispose();
  }
}

beforeAll(() => {
  registerArduinoBlocks('fr');
  registerGenerators();
});

describe('Arduino generator', () => {
  it('genere setup/loop par defaut', () => {
    const code = generateFromXml(examples.find((ex) => ex.id === 'empty').xml);
    expect(code).toContain('void setup() {');
    expect(code).toContain('void loop() {');
  });

  it('ajoute Serial.begin quand Serial.println est utilise', () => {
    const code = generateFromXml(examples.find((ex) => ex.id === 'hello').xml);
    expect(code).toContain('Serial.println("Bonjour !");');
    expect(code).toContain('Serial.begin(9600);');
  });

  it('genere du code non vide pour chaque exemple', () => {
    for (const example of examples) {
      const code = generateFromXml(example.xml);
      expect(code.trim().length).toBeGreaterThan(0);
      expect(code).toContain('void setup() {');
      expect(code).toContain('void loop() {');
    }
  });

  it('genere les expressions capteurs', () => {
    const xml = `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
        <statement name="LOOP">
          <block type="serial_print">
            <value name="TEXT">
              <block type="sensor_light">
                <field name="PIN">1</field>
              </block>
            </value>
            <next>
              <block type="serial_print">
                <value name="TEXT">
                  <block type="sensor_temperature_c">
                    <field name="PIN">0</field>
                    <field name="MODEL">TMP36</field>
                  </block>
                </value>
                <next>
                  <block type="serial_print">
                    <value name="TEXT">
                      <block type="sensor_distance_cm">
                        <field name="TRIG">9</field>
                        <field name="ECHO">10</field>
                      </block>
                    </value>
                    <next>
                      <block type="if_then">
                        <value name="CONDITION">
                          <block type="sensor_distance_less_than">
                            <field name="TRIG">9</field>
                            <field name="ECHO">10</field>
                            <field name="THRESHOLD">15</field>
                          </block>
                        </value>
                        <statement name="DO">
                          <block type="serial_print">
                            <value name="TEXT">
                              <block type="text_value">
                                <field name="TEXT">Obstacle proche</field>
                              </block>
                            </value>
                          </block>
                        </statement>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
    </xml>`;
    const code = generateFromXml(xml);
    expect(code).toContain('analogRead(A1)');
    expect(code).toContain('analogRead(A0)');
    expect(code).toContain('readDistanceCm(9, 10)');
    expect(code).toContain('(readDistanceCm(9, 10) < 15)');
    expect(code).toContain('float readDistanceCm(int trigPin, int echoPin)');
  });

  it('genere Ax pour broches analogiques en numerique et analogRead', () => {
    const xml = `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
        <statement name="SETUP">
          <block type="pin_mode">
            <field name="PIN">A4</field>
            <field name="MODE">OUTPUT</field>
          </block>
        </statement>
        <statement name="LOOP">
          <block type="digital_write">
            <field name="PIN">A5</field>
            <field name="STATE">HIGH</field>
            <next>
              <block type="serial_print">
                <value name="TEXT">
                  <block type="analog_read">
                    <field name="PIN">A2</field>
                  </block>
                </value>
              </block>
            </next>
          </block>
        </statement>
      </block>
    </xml>`;
    const code = generateFromXml(xml);
    expect(code).toContain('pinMode(A4, OUTPUT)');
    expect(code).toContain('digitalWrite(A5, HIGH)');
    expect(code).toContain('analogRead(A2)');
    expect(code).not.toContain('analogRead(AA');
  });

  it('genere les fonctions robot utiles aux kits Elegoo', () => {
    const xml = `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
        <statement name="LOOP">
          <block type="motor_dc_pair">
            <field name="LEFT_DIR">FORWARD</field>
            <field name="RIGHT_DIR">BACKWARD</field>
            <field name="SPEED">180</field>
            <next>
              <block type="servo_write">
                <field name="PIN">9</field>
                <field name="ANGLE">90</field>
                <next>
                  <block type="buzzer_tone">
                    <field name="PIN">3</field>
                    <field name="FREQ">1000</field>
                    <field name="DURATION">150</field>
                    <next>
                      <block type="rgb_led_set_color">
                        <field name="PIN_R">9</field>
                        <field name="PIN_G">10</field>
                        <field name="PIN_B">11</field>
                        <field name="R">255</field>
                        <field name="G">20</field>
                        <field name="B">0</field>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
    </xml>`;
    const code = generateFromXml(xml);
    expect(code).toContain('#define ENA 5');
    expect(code).toContain('analogWrite(ENA, 180)');
    expect(code).toContain('digitalWrite(IN1, HIGH)');
    expect(code).toContain('digitalWrite(IN2, LOW)');
    expect(code).toContain('digitalWrite(IN3, HIGH)');
    expect(code).toContain('digitalWrite(IN4, LOW)');
    expect(code).toContain('writeServoAngle(9, 90)');
    expect(code).toContain('void writeServoAngle(int pin, int angle)');
    expect(code).toContain('#include <Servo.h>');
    expect(code).toContain('tone(3, 1000, 150)');
    expect(code).toContain('analogWrite(9, 255)');
    expect(code).toContain('analogWrite(10, 20)');
    expect(code).toContain('analogWrite(11, 0)');
  });

  it('genere les nouveaux capteurs et modules elegoo', () => {
    const xml = `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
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
              <block type="serial_print">
                <value name="TEXT">
                  <block type="sensor_ir_receiver_value">
                    <field name="PIN">11</field>
                  </block>
                </value>
                <next>
                  <block type="if_then">
                    <value name="CONDITION">
                      <block type="sensor_nfc_present">
                        <field name="SS_PIN">10</field>
                        <field name="RST_PIN">9</field>
                      </block>
                    </value>
                    <statement name="DO">
                      <block type="relay_set">
                        <field name="PIN">7</field>
                        <field name="STATE">ON</field>
                        <next>
                          <block type="laser_emit">
                            <field name="PIN">6</field>
                            <field name="STATE">ON</field>
                          </block>
                        </next>
                      </block>
                    </statement>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
    </xml>`;
    const code = generateFromXml(xml);
    expect(code).toContain('readDhtTemperature(2, "DHT11")');
    expect(code).toContain('readIrCommand(11)');
    expect(code).toContain('readNfcCardPresent(10, 9)');
    expect(code).toContain('#include <DHT.h>');
    expect(code).toContain('#include <IRremote.h>');
    expect(code).toContain('#include <MFRC522.h>');
    expect(code).toContain('digitalWrite(7, LOW)');
    expect(code).toContain('digitalWrite(6, HIGH)');
  });

  it('suit le tableau officiel Elegoo V3.0 Plus (L298N + polarité AUTO_GO)', () => {
    const xml = `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
        <statement name="LOOP">
          <block type="motor_dc_pair">
            <field name="LEFT_DIR">FORWARD</field>
            <field name="RIGHT_DIR">FORWARD</field>
            <field name="SPEED">255</field>
          </block>
        </statement>
      </block>
    </xml>`;
    const code = generateFromXml(xml);
    expect(code).toContain('#define ENA 5');
    expect(code).toContain('#define ENB 6');
    expect(code).toContain('#define IN1 7');
    expect(code).toContain('#define IN2 8');
    expect(code).toContain('#define IN3 9');
    expect(code).toContain('#define IN4 11');
    const forward = code.slice(code.indexOf('analogWrite(ENA, 255)'));
    expect(forward).toMatch(/digitalWrite\(IN1, HIGH\)[\s\S]*digitalWrite\(IN2, LOW\)/);
    expect(forward).toMatch(/digitalWrite\(IN3, LOW\)[\s\S]*digitalWrite\(IN4, HIGH\)/);
  });

  it('ne redéclare pas les broches L298N si plusieurs blocs moteur sont chaînés', () => {
    for (const id of ['elegoo-l1-auto-go', 'elegoo-l1-left-wheel', 'elegoo-l1-right-wheel']) {
      const code = generateFromXml(examples.find((ex) => ex.id === id).xml);
      expect(code.split('#define ENA 5').length - 1, id).toBe(1);
      expect(code.split('pinMode(ENA, OUTPUT)').length - 1, id).toBe(1);
      expect(code, id).not.toMatch(/const int ENA\b/);
      expect(code, id).not.toMatch(/const int ENB\b/);
    }
  });

  it('genere la lecon 2 Bluetooth (blink + voiture)', () => {
    const blinkXml = examples.find((ex) => ex.id === 'elegoo-l2-bluetooth-blink').xml;
    const blink = generateFromXml(blinkXml);
    expect(blink).toContain('Serial.begin(9600);');
    expect(blink).toContain("if (getstr == 'a')");
    expect(blink).toContain('digitalWrite(13, elegooBtLed);');

    const carXml = examples.find((ex) => ex.id === 'elegoo-l2-bluetooth-car').xml;
    const car = generateFromXml(carXml);
    expect(car).toContain("case 'f':");
    expect(car).toContain('const unsigned char carSpeed = 250;');
    expect(car).toContain("Serial.println(\"Forward\");");
    expect(car).toContain('digitalWrite(13, elegooCarLed);');
  });

  it('genere la lecon 3 infrarouge (blink + voiture)', () => {
    const blinkXml = examples.find((ex) => ex.id === 'elegoo-l3-infrared-blink').xml;
    const blink = generateFromXml(blinkXml);
    expect(blink).toContain('#include <IRremote.h>');
    expect(blink).toContain('// elegoo_ir_lesson3_blink');
    expect(blink).toContain('irrecv.enableIRIn()');
    expect(blink).toContain('digitalWrite(LED, state);');

    const carXml = examples.find((ex) => ex.id === 'elegoo-l3-infrared-car').xml;
    const car = generateFromXml(carXml);
    expect(car).toContain('// elegoo_ir_lesson3_car');
    expect(car).toContain('Serial.println("go forward!");');
    expect(car).toContain('if (millis() - preMillis > 500)');
  });

  it('genere la lecon 4 obstacles (servo debug + voiture)', () => {
    const dbgXml = examples.find((ex) => ex.id === 'elegoo-l4-servo-debug').xml;
    const dbg = generateFromXml(dbgXml);
    expect(dbg).toContain('// elegoo_lesson4_servo_debug');
    expect(dbg).toContain('myservo.attach(3, minAngle, maxAngle)');
    expect(dbg).toContain('int maxAngle = 2400;');

    const obsXml = examples.find((ex) => ex.id === 'elegoo-l4-obstacle-car').xml;
    const obs = generateFromXml(obsXml);
    expect(obs).toContain('// elegoo_lesson4_obstacle_car');
    expect(obs).toContain('int Trig = A5;');
    expect(obs).toContain('Fdistance = Fdistance / 58;');
    expect(obs).toContain('if (middleDistance <= 40)');
  });

  it('genere la lecon 5 suivi de ligne', () => {
    const xml = examples.find((ex) => ex.id === 'elegoo-l5-line-tracking-car').xml;
    const code = generateFromXml(xml);
    expect(code).toContain('// elegoo_lesson5_line_track');
    expect(code).toContain('#define LT_M !digitalRead(4)');
    expect(code).toContain('Serial.println("go forward!");');
    expect(code).toContain('while (LT_R)');
  });

  it('genere la lecon 6 Rocker_Control', () => {
    const xml = examples.find((ex) => ex.id === 'elegoo-l6-rocker-control').xml;
    const code = generateFromXml(xml);
    expect(code).toContain('// elegoo_lesson6_rocker');
    expect(code).toContain('void line_teacking_mode()');
    expect(code).toContain("case '1': func_mode = LineTeacking;");
    expect(code).toContain('servo.attach(3,500,2400)');
  });

  it('readDhtTemperature utilise un DHT statique global, pas une instance locale', () => {
    const code = 'void setup(){}\nvoid loop(){\n  float t = readDhtTemperature(2, "DHT11");\n}';
    const finished = arduinoGenerator.finish(code);
    expect(finished).toMatch(/static DHT\*/);
    expect(finished).not.toMatch(/DHT dht\(/);
  });

  it('inclut les bibliothèques des exemples starter kit (servo, DHT, IR, RFID, keypad)', () => {
    const cases = [
      { id: 'starter-uno-l09-servo', includes: ['#include <Servo.h>'] },
      { id: 'starter-uno-l11-keypad', includes: ['#include <Keypad.h>', 'readMembraneKey()'] },
      { id: 'starter-uno-l12-dht11', includes: ['#include <DHT.h>'] },
      { id: 'starter-uno-l14-ir', includes: ['#include <IRremote.h>'] },
      { id: 'starter-uno-l21-rfid', includes: ['#include <MFRC522.h>'] },
      { id: 'starter-uno-l15-max7219', includes: ['#include "LedControl.h"', 'lc.setRow'] },
      { id: 'starter-uno-l16-mpu6050', includes: ['Wire.beginTransmission(MPU)'] },
      { id: 'starter-uno-l19-rtc', includes: ['#include "RTClib.h"', 'rtc.now()'] },
      { id: 'starter-uno-l22-lcd', includes: ['#include <LiquidCrystal.h>', 'hello, world!'] },
      { id: 'starter-uno-l31-stepper', includes: ['#include <Stepper.h>', 'myStepper.step'] },
    ];
    for (const { id, includes } of cases) {
      const xml = examples.find((ex) => ex.id === id).xml;
      const code = generateFromXml(xml);
      for (const snippet of includes) {
        expect(code, `${id} doit inclure ${snippet}`).toContain(snippet);
      }
    }
  });

  it('aucun exemple ne demande de coller un fichier du zip', () => {
    const pasteRe = /Colle |Copie ici|recopie depuis|Français\/code|colle setup\(\)|colle loop\(\)/i;
    for (const example of examples) {
      expect(example.xml, `${example.id} xml`).not.toMatch(pasteRe);
      expect(example.description, `${example.id} description`).not.toMatch(pasteRe);
    }
  });

  it('génère speed_control.ino (PWM ENA/ENB)', () => {
    const xml = examples.find((ex) => ex.id === 'elegoo-l1-speed-control').xml;
    const code = generateFromXml(xml);
    expect(code).toContain('analogWrite(ENA');
    expect(code).toContain('analogWrite(ENB');
    expect(code).toContain('carspeed');
  });

  it('génère SmartCar_Core (JSON appli Elegoo)', () => {
    const xml = examples.find((ex) => ex.id === 'elegoo-l6-smartcar-core').xml;
    const code = generateFromXml(xml);
    expect(code).toContain('#include <ArduinoJson.h>');
    expect(code).toContain('getBTData_Plus');
    expect(code).toContain('deserializeJson');
    expect(code).toContain('// elegoo_lesson6_smartcar_core');
  });

  it('raw_code ne déclenche pas l injection d un helper (via @@RAW@@)', () => {
    // Un utilisateur pourrait coller dans raw_code un texte qui contient
    // le nom d'un helper (sans vouloir l'invoquer). Le marqueur @@RAW@@
    // doit empêcher l'injection du helper correspondant.
    const xml = `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
        <statement name="LOOP">
          <block type="raw_code">
            <field name="CODE">// readDhtTemperature(2, "DHT11") doc</field>
          </block>
        </statement>
      </block>
    </xml>`;
    const code = generateFromXml(xml);
    expect(code).not.toContain('static DHT*');
    expect(code).not.toContain('#include <DHT.h>');
    // Et il ne doit plus contenir de marqueur @@RAW@@ dans le code final.
    expect(code).not.toContain('@@RAW@@');
    expect(code).not.toContain('@@RAW_EXPR@@');
  });

  it('raw_code réel (non-helper) passe bien tel quel sans marqueur résiduel', () => {
    const xml = `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
        <statement name="LOOP">
          <block type="raw_code">
            <field name="CODE">customInstruction()</field>
          </block>
        </statement>
      </block>
    </xml>`;
    const code = generateFromXml(xml);
    expect(code).toContain('customInstruction();');
    expect(code).not.toContain('@@RAW@@');
  });

  it('injecte les définitions Elegoo quand on n’ajoute que le bloc setup ou que le bloc boucle', () => {
    const cases = [
      {
        setup: 'elegoo_l1_speed_control_setup',
        loop: 'elegoo_l1_speed_control_loop',
        mustContain: ['#define ENA 5', 'unsigned char carspeed'],
      },
      {
        setup: 'elegoo_ir_lesson3_blink_setup',
        loop: 'elegoo_ir_lesson3_blink_loop',
        mustContain: ['#include <IRremote.h>', '#define LED', 'IRrecv irrecv'],
      },
      {
        setup: 'elegoo_ir_lesson3_car_setup',
        loop: 'elegoo_ir_lesson3_car_loop',
        mustContain: ['#include <IRremote.h>', 'void forward()', 'unsigned long preMillis'],
      },
      {
        setup: 'elegoo_l4_servo_debug_setup',
        loop: 'elegoo_l4_servo_debug_loop',
        mustContain: [
          '#include <Servo.h>',
          'Servo myservo',
          'int minAngle = 700',
          'int maxAngle = 2400',
        ],
      },
      {
        setup: 'elegoo_l4_obstacle_car_setup',
        loop: 'elegoo_l4_obstacle_car_loop',
        mustContain: ['Servo myservo', 'int Echo = A4', 'int Distance_test()'],
      },
      {
        setup: 'elegoo_l5_line_track_setup',
        loop: 'elegoo_l5_line_track_loop',
        mustContain: ['#define LT_M', 'void forward()', '#define carSpeed 250'],
      },
      {
        setup: 'elegoo_l6_rocker_setup',
        loop: 'elegoo_l6_rocker_loop',
        mustContain: ['Servo servo', 'void line_teacking_mode()', 'void getBTData()'],
      },
      {
        setup: 'elegoo_l6_smartcar_core_setup',
        loop: 'elegoo_l6_smartcar_core_loop',
        mustContain: ['#include <ArduinoJson.h>', 'void getBTData_Plus()', 'deserializeJson'],
      },
    ];

    const xmlWith = (slot, type) => `<xml xmlns="https://developers.google.com/blockly/xml">
      <block type="arduino_setup_loop" x="40" y="40" deletable="false">
        <statement name="${slot}">
          <block type="${type}"></block>
        </statement>
      </block>
    </xml>`;

    for (const { setup, loop, mustContain } of cases) {
      const setupCode = generateFromXml(xmlWith('SETUP', setup));
      const loopCode = generateFromXml(xmlWith('LOOP', loop));
      for (const snippet of mustContain) {
        expect(setupCode, `${setup} doit définir ${snippet}`).toContain(snippet);
        expect(loopCode, `${loop} doit définir ${snippet}`).toContain(snippet);
      }
    }
  });

  it('enregistre tous les blocs Elegoo à préfixe dans ELEGOO_PREFIXES.blockTypes', () => {
    const covered = new Set(ELEGOO_PREFIXES.flatMap((entry) => entry.blockTypes));
    const selfContained = /^elegoo_(serial_|bt_lesson2_)/;
    const prefixBlocks = Object.keys(arduinoGenerator.forBlock).filter((type) =>
      type.startsWith('elegoo_') && !selfContained.test(type)
    );
    expect(prefixBlocks.length).toBeGreaterThan(0);
    for (const type of prefixBlocks) {
      expect(covered.has(type), `${type} doit être listé dans ELEGOO_PREFIXES`).toBe(true);
    }
  });

  it('n injecte le préfixe servo debug qu’une seule fois si setup et boucle sont présents', () => {
    const xml = examples.find((ex) => ex.id === 'elegoo-l4-servo-debug').xml;
    const code = generateFromXml(xml);
    expect(code.split('Servo myservo').length - 1).toBe(1);
    expect(code.split('#include <Servo.h>').length - 1).toBe(1);
  });
});
