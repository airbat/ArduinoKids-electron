import * as Blockly from 'blockly/core';
import { ELEGOO_PREFIXES } from './elegooPrefixes/index.js';
import { STARTER_PREFIXES } from './starterPrefixes/index.js';

class ArduinoGenerator extends Blockly.CodeGenerator {
  constructor() {
    super('Arduino');
    this.INDENT = '  ';
  }

  scrub_(block, code, opt_thisOnly) {
    const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
    if (nextBlock && !opt_thisOnly) {
      return code + this.blockToCode(nextBlock);
    }
    return code;
  }

  // Retourne le code avec les lignes "raw" (provenant de raw_code/raw_expression)
  // masquées, afin que la détection des helpers ne se fasse que sur le code
  // réellement généré par les blocs natifs.
  _codeWithoutRaw(code) {
    return code
      // Supprime les expressions raw entre parenthèses ajoutées par raw_expression
      .replace(/\/\*\s*@@RAW_EXPR@@\s*\*\/\s*\([^\n]*\)/g, '/* raw_expr */')
      // Supprime la ligne raw_code (jusqu'à la fin de ligne)
      .replace(/\/\*\s*@@RAW@@\s*\*\/[^\n]*/g, '/* raw_code */');
  }

  _stripRawMarkers(code) {
    return code
      .replace(/\/\*\s*@@RAW@@\s*\*\/\s*/g, '')
      .replace(/\/\*\s*@@RAW_EXPR@@\s*\*\/\s*/g, '');
  }

  workspaceToCode(workspace) {
    this._usedBlockTypes = new Set();
    if (workspace && typeof workspace.getAllBlocks === 'function') {
      for (const block of workspace.getAllBlocks(false)) {
        this._usedBlockTypes.add(block.type);
      }
    }
    try {
      return super.workspaceToCode(workspace);
    } finally {
      this._usedBlockTypes = new Set();
    }
  }

  // Collect all Serial.begin if needed
  finish(code) {
    const scan = this._codeWithoutRaw(code);

    const needsSerial = scan.includes('Serial.');
    if (needsSerial && !code.includes('Serial.begin')) {
      code = code.replace('void setup() {', 'void setup() {\n  Serial.begin(9600);');
    }

    const needsDistanceHelper = scan.includes('readDistanceCm(');
    if (needsDistanceHelper && !code.includes('float readDistanceCm(')) {
      const helper = `float readDistanceCm(int trigPin, int echoPin) {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duration = pulseIn(echoPin, HIGH);
  return duration * 0.0343 / 2.0;
}

`;
      code = `${helper}${code}`;
    }

    const needsServoHelper = scan.includes('writeServoAngle(');
    if (needsServoHelper && !code.includes('void writeServoAngle(')) {
      const helper = `#include <Servo.h>

void writeServoAngle(int pin, int angle) {
  static Servo servo;
  static int attachedPin = -1;
  if (attachedPin != pin) {
    servo.attach(pin);
    attachedPin = pin;
  }
  servo.write(angle);
}

`;
      code = `${helper}${code}`;
    }

    const needsDhtHelper = scan.includes('readDhtTemperature(') || scan.includes('readDhtHumidity(');
    if (needsDhtHelper && !code.includes('static DHT*')) {
      const helper = `#include <DHT.h>

static DHT* _dht_ptr  = nullptr;
static int  _dht_pin  = -1;
static uint8_t _dht_type = 0;

static void _dhtEnsureInit(int pin, const char* model) {
  uint8_t type = (String(model) == "DHT22") ? DHT22 : DHT11;
  if (!_dht_ptr || _dht_pin != pin || _dht_type != type) {
    delete _dht_ptr;
    _dht_ptr  = new DHT(pin, type);
    _dht_pin  = pin;
    _dht_type = type;
    _dht_ptr->begin();
    delay(2000);
  }
}

float readDhtTemperature(int pin, const char* model) {
  _dhtEnsureInit(pin, model);
  return _dht_ptr->readTemperature();
}

float readDhtHumidity(int pin, const char* model) {
  _dhtEnsureInit(pin, model);
  return _dht_ptr->readHumidity();
}

`;
      code = `${helper}${code}`;
    }

    const needsIrHelper = scan.includes('readIrCommand(');
    if (needsIrHelper && !code.includes('long readIrCommand(')) {
      const helper = `#include <IRremote.h>

long readIrCommand(int pin) {
  static bool initialized = false;
  if (!initialized) {
    IrReceiver.begin(pin, ENABLE_LED_FEEDBACK);
    initialized = true;
  }
  if (IrReceiver.decode()) {
    long value = IrReceiver.decodedIRData.decodedRawData;
    IrReceiver.resume();
    return value;
  }
  return -1;
}

`;
      code = `${helper}${code}`;
    }

    const needsNfcHelper = scan.includes('readNfcCardPresent(');
    if (needsNfcHelper && !code.includes('bool readNfcCardPresent(')) {
      const helper = `#include <SPI.h>
#include <MFRC522.h>

bool readNfcCardPresent(int ssPin, int rstPin) {
  static MFRC522* reader = nullptr;
  static int configuredSs = -1;
  static int configuredRst = -1;
  if (!reader || configuredSs != ssPin || configuredRst != rstPin) {
    if (reader) delete reader;
    SPI.begin();
    reader = new MFRC522(ssPin, rstPin);
    reader->PCD_Init();
    configuredSs = ssPin;
    configuredRst = rstPin;
  }
  return reader->PICC_IsNewCardPresent() && reader->PICC_ReadCardSerial();
}

`;
      code = `${helper}${code}`;
    }

    const needsKeypadHelper = scan.includes('readMembraneKey(');
    if (needsKeypadHelper && !code.includes('String readMembraneKey(')) {
      const helper = `#include <Keypad.h>

String readMembraneKey() {
  static char keys[4][4] = {
    {'1', '2', '3', 'A'},
    {'4', '5', '6', 'B'},
    {'7', '8', '9', 'C'},
    {'*', '0', '#', 'D'}
  };
  static byte rowPins[4] = {9, 8, 7, 6};
  static byte colPins[4] = {5, 4, 3, 2};
  static Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, 4, 4);
  char key = keypad.getKey();
  if (key) return String(key);
  return "";
}

`;
      code = `${helper}${code}`;
    }


    const usedTypes = this._usedBlockTypes ?? new Set();
    for (const { marker, prefix, blockTypes = [] } of [...ELEGOO_PREFIXES, ...STARTER_PREFIXES]) {
      const neededByMarker = code.includes(marker);
      const neededByBlock = blockTypes.some((type) => usedTypes.has(type));
      if (neededByMarker || neededByBlock) code = `${prefix}${code}`;
    }
    if (code.includes('// elegoo_l298n_pins') && !code.includes('pinMode(ENA, OUTPUT)')) {
      code = code.replace(
        'void setup() {',
        `void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);`,
      );
    }
    return this._stripRawMarkers(code);
  }
}

export const arduinoGenerator = new ArduinoGenerator();
