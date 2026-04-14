import * as Blockly from 'blockly/core';
import { ELEGOO_L6_ROCKER_PREFIX } from './elegooLesson6RockerPrefix.js';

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

  // Collect all Serial.begin if needed
  finish(code) {
    const needsSerial = code.includes('Serial.');
    if (needsSerial && !code.includes('Serial.begin')) {
      code = code.replace('void setup() {', 'void setup() {\n  Serial.begin(9600);');
    }

    const needsDistanceHelper = code.includes('readDistanceCm(');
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

    const needsServoHelper = code.includes('writeServoAngle(');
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

    const needsDhtHelper = code.includes('readDhtTemperature(') || code.includes('readDhtHumidity(');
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

    const needsIrHelper = code.includes('readIrCommand(');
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

    const needsNfcHelper = code.includes('readNfcCardPresent(');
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

    const needsKeypadHelper = code.includes('readMembraneKey(');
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

    /** Leçon 3 Elegoo : API IRrecv + decode_results (bibliothèque IRremote 2.x comme le zip du kit). */
    const elegooIrL3CarPrefix = `// Elegoo Smart Car — Leçon 3 Infrared_remote_control_car.ino (IRrecv classique)
#include <IRremote.h>

#define F 16736925UL
#define B 16754775UL
#define L 16720605UL
#define R 16761405UL
#define S 16712445UL
#define UNKNOWN_F 5316027UL
#define UNKNOWN_B 2747854299UL
#define UNKNOWN_L 1386468383UL
#define UNKNOWN_R 553536955UL
#define UNKNOWN_S 3622325019UL
#define RECV_PIN 12
#define ENA 5
#define ENB 6
#define IN1 7
#define IN2 8
#define IN3 9
#define IN4 11
#define carSpeed 250

IRrecv irrecv(RECV_PIN);
decode_results results;
unsigned long val;
unsigned long preMillis;

void forward() {
  digitalWrite(ENA, HIGH);
  digitalWrite(ENB, HIGH);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  Serial.println("go forward!");
}

void back() {
  digitalWrite(ENA, HIGH);
  digitalWrite(ENB, HIGH);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  Serial.println("go back!");
}

void left() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  Serial.println("go left!");
}

void right() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  Serial.println("go right!");
}

void stop() {
  digitalWrite(ENA, LOW);
  digitalWrite(ENB, LOW);
  Serial.println("STOP!");
}

`;

    const elegooIrL3BlinkPrefix = `// Elegoo Smart Car — Leçon 3 infrared_Blink.ino (IRrecv classique)
#include <IRremote.h>

#define RECV_PIN  12
#define LED       13
#define L         16738455UL
#define UNKNOWN_L 1386468383UL

unsigned long val;

IRrecv irrecv(RECV_PIN);
decode_results results;

`;

    if (code.includes('// elegoo_ir_lesson3_car')) {
      code = `${elegooIrL3CarPrefix}${code}`;
    }
    if (code.includes('// elegoo_ir_lesson3_blink')) {
      code = `${elegooIrL3BlinkPrefix}${code}`;
    }

    /** Leçon 4 Elegoo : Servo_debug.ino + Obstacle_Avoidance_Car.ino (HC-SR04 A5/A4, servo 3). */
    const elegooL4ServoDebugPrefix = `// Elegoo Smart Car — Leçon 4 Servo_debug.ino
#include <Servo.h>
Servo myservo;
int minAngle = 700;
int maxAngle = 2400;

`;

    const elegooL4ObstacleCarPrefix = `// Elegoo Smart Car — Leçon 4 Obstacle_Avoidance_Car.ino
#include <Servo.h>
Servo myservo;

int Echo = A4;
int Trig = A5;

#define ENA 5
#define ENB 6
#define IN1 7
#define IN2 8
#define IN3 9
#define IN4 11
#define carSpeed 250
int rightDistance = 0, leftDistance = 0, middleDistance = 0;

void forward() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  Serial.println("Forward");
}

void back() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  Serial.println("Back");
}

void left() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  Serial.println("Left");
}

void right() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  Serial.println("Right");
}

void stop() {
  digitalWrite(ENA, LOW);
  digitalWrite(ENB, LOW);
  Serial.println("Stop!");
}

int Distance_test() {
  digitalWrite(Trig, LOW);
  delayMicroseconds(2);
  digitalWrite(Trig, HIGH);
  delayMicroseconds(20);
  digitalWrite(Trig, LOW);
  float Fdistance = pulseIn(Echo, HIGH);
  Fdistance = Fdistance / 58;
  return (int)Fdistance;
}

`;

    if (code.includes('// elegoo_lesson4_obstacle_car')) {
      code = `${elegooL4ObstacleCarPrefix}${code}`;
    }
    if (code.includes('// elegoo_lesson4_servo_debug')) {
      code = `${elegooL4ServoDebugPrefix}${code}`;
    }

    /** Leçon 5 Elegoo : Line_tracking_car.ino (capteurs ligne 10 / 4 / 2). */
    const elegooL5LineTrackPrefix = `// Elegoo Smart Car — Leçon 5 Line_tracking_car.ino
#define LT_R !digitalRead(10)
#define LT_M !digitalRead(4)
#define LT_L !digitalRead(2)

#define ENA 5
#define ENB 6
#define IN1 7
#define IN2 8
#define IN3 9
#define IN4 11

#define carSpeed 250

void forward() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  Serial.println("go forward!");
}

void back() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  Serial.println("go back!");
}

void left() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  Serial.println("go left!");
}

void right() {
  analogWrite(ENA, carSpeed);
  analogWrite(ENB, carSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  Serial.println("go right!");
}

void stop() {
  digitalWrite(ENA, LOW);
  digitalWrite(ENB, LOW);
  Serial.println("Stop!");
}

`;

    if (code.includes('// elegoo_lesson5_line_track')) {
      code = `${elegooL5LineTrackPrefix}${code}`;
    }

    if (code.includes('// elegoo_lesson6_rocker')) {
      code = `${ELEGOO_L6_ROCKER_PREFIX}${code}`;
    }

    return code;
  }
}

export const arduinoGenerator = new ArduinoGenerator();
