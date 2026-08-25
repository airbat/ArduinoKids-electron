/**
 * Leçon 6 Elegoo : SmartCar_Core — firmware JSON pour l’appli BLE TOOL.
 * ArduinoJson 6.x (Library Manager) à la place du header local du zip.
 */
export const ELEGOO_L6_SMARTCAR_CORE_PREFIX = `// Elegoo Smart Car — Leçon 6 SmartCar_Core (appli JSON)
#include <IRremote.h>
#include <Servo.h>
#include <ArduinoJson.h>

#define f 16736925UL
#define b 16754775UL
#define l 16720605UL
#define r 16761405UL
#define s 16712445UL
#define KEY1 16738455UL
#define KEY2 16750695UL

#define RECV_PIN 12
#define ECHO_PIN A4
#define TRIG_PIN A5
#define ENA 5
#define ENB 6
#define IN1 7
#define IN2 8
#define IN3 9
#define IN4 11
#define LineTeacking_Pin_Right 10
#define LineTeacking_Pin_Middle 4
#define LineTeacking_Pin_Left 2
#define LineTeacking_Read_Right !digitalRead(10)
#define LineTeacking_Read_Middle !digitalRead(4)
#define LineTeacking_Read_Left !digitalRead(2)
#define carSpeed 180

Servo servo;
IRrecv irrecv(RECV_PIN);
decode_results results;
unsigned long IR_PreMillis;
unsigned long LT_PreMillis;
String CommandSerialNumber;
uint8_t DIY_MotorSelection = 0;
uint8_t DIY_MotorDirection = 0;
uint16_t DIY_MotorSpeed = 0;
uint8_t DIY_CarDirection = 0;
uint8_t DIY_CarSpeed = 0;
uint16_t DIY_CarTimer = 0;
unsigned long DIY_CarControl_Millis = 0;
uint8_t DIY_CarDirectionxxx = 0;
uint8_t DIY_CarSpeedxxx = 0;
uint16_t DIY_Distance = 0;

enum FUNCTIONMODE {
  IDLE,
  LineTeacking,
  ObstaclesAvoidance,
  Bluetooth,
  IRremote,
  DIY_MotorControl,
  DIY_CarControl,
  DIY_CarControlxxx,
  DIY_ClearAllFunctions
} func_mode = IDLE;

enum MOTIONMODE {
  STOP,
  FORWARD,
  BACK,
  LEFT,
  RIGHT
} mov_mode = STOP;

void getBTData_Plus();
void getIRData();

void delays(unsigned long t) {
  for (unsigned long i = 0; i < t; i++) {
    getBTData_Plus();
    getIRData();
    delay(1);
  }
}

unsigned int getDistance(void) {
  static unsigned int tempda = 30;
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned int tempda_x = (unsigned int)pulseIn(ECHO_PIN, HIGH) / 58;
  if (tempda_x < 150) tempda = tempda_x;
  else tempda = 30;
  return tempda;
}

void forward(bool debug, int16_t in_carSpeed) {
  analogWrite(ENA, in_carSpeed);
  analogWrite(ENB, in_carSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  if (debug) Serial.println("Go forward!");
}

void back(bool debug, int16_t in_carSpeed) {
  analogWrite(ENA, in_carSpeed);
  analogWrite(ENB, in_carSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  if (debug) Serial.println("Go back!");
}

void left(bool debug, int16_t in_carSpeed) {
  analogWrite(ENA, 250);
  analogWrite(ENB, 250);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  if (debug) Serial.println("Go left!");
}

void right(bool debug, int16_t in_carSpeed) {
  analogWrite(ENA, 250);
  analogWrite(ENB, 250);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  if (debug) Serial.println("Go right!");
}

void stop(bool debug = false) {
  digitalWrite(ENA, LOW);
  digitalWrite(ENB, LOW);
  if (debug) Serial.println("Stop!");
}

void DIY_UltrasoundModuleStatus_Plus(uint8_t is_get) {
  if (1 == is_get) {
    Serial.print('{' + CommandSerialNumber + (DIY_Distance <= 40 ? "_true}" : "_false}"));
  } else if (2 == is_get) {
    Serial.print('{' + CommandSerialNumber + '_' + String(DIY_Distance) + '}');
  }
}

void DIY_TraceModuleStatus_Plus(uint8_t is_get) {
  bool hit = false;
  if (0 == is_get) hit = LineTeacking_Read_Left;
  else if (1 == is_get) hit = LineTeacking_Read_Middle;
  else if (2 == is_get) hit = LineTeacking_Read_Right;
  Serial.print('{' + CommandSerialNumber + (hit ? "_true}" : "_false}"));
}

void getBTData_Plus(void) {
  String comdata = "";
  while ((Serial.available() > 0) && (false == comdata.endsWith("}"))) {
    comdata += char(Serial.read());
    delay(6);
  }
  if ((comdata.length() > 0) && comdata.endsWith("}")) {
    StaticJsonDocument<200> doc;
    DeserializationError error = deserializeJson(doc, comdata);
    if (!error) {
      int control_mode_N = doc["N"];
      char buf[8];
      uint8_t temp = doc["H"];
      sprintf(buf, "%d", temp);
      CommandSerialNumber = buf;
      switch (control_mode_N) {
        case 21:
          DIY_UltrasoundModuleStatus_Plus(doc["D1"]);
          break;
        case 22:
          DIY_TraceModuleStatus_Plus(doc["D1"]);
          break;
        case 1:
          func_mode = DIY_MotorControl;
          DIY_MotorSelection = doc["D1"];
          DIY_MotorDirection = doc["D2"];
          DIY_MotorSpeed = doc["D3"];
          Serial.print('{' + CommandSerialNumber + "_ok}");
          break;
        case 4:
          func_mode = DIY_CarControl;
          DIY_CarDirection = doc["D1"];
          DIY_CarSpeed = doc["D2"];
          DIY_CarTimer = doc["T"];
          DIY_CarControl_Millis = millis();
          break;
        case 40:
          func_mode = DIY_CarControlxxx;
          DIY_CarDirectionxxx = doc["D1"];
          DIY_CarSpeedxxx = doc["D2"];
          Serial.print('{' + CommandSerialNumber + "_ok}");
          break;
        case 5:
          func_mode = DIY_ClearAllFunctions;
          Serial.print('{' + CommandSerialNumber + "_ok}");
          break;
        case 3:
          if (1 == doc["D1"]) func_mode = LineTeacking;
          else if (2 == doc["D1"]) func_mode = ObstaclesAvoidance;
          Serial.print('{' + CommandSerialNumber + "_ok}");
          break;
        case 2:
          func_mode = Bluetooth;
          if (1 == doc["D1"]) mov_mode = LEFT;
          else if (2 == doc["D1"]) mov_mode = RIGHT;
          else if (3 == doc["D1"]) mov_mode = FORWARD;
          else if (4 == doc["D1"]) mov_mode = BACK;
          else if (5 == doc["D1"]) mov_mode = STOP;
          Serial.print('{' + CommandSerialNumber + "_ok}");
          break;
        default:
          break;
      }
    }
  } else if (comdata != "") {
    if (comdata.equals("f")) { func_mode = DIY_CarControlxxx; DIY_CarDirectionxxx = 3; DIY_CarSpeedxxx = carSpeed; }
    else if (comdata.equals("b")) { func_mode = DIY_CarControlxxx; DIY_CarDirectionxxx = 4; DIY_CarSpeedxxx = carSpeed; }
    else if (comdata.equals("l")) { func_mode = DIY_CarControlxxx; DIY_CarDirectionxxx = 1; DIY_CarSpeedxxx = 180; }
    else if (comdata.equals("r")) { func_mode = DIY_CarControlxxx; DIY_CarDirectionxxx = 2; DIY_CarSpeedxxx = 180; }
    else if (comdata.equals("s")) { func_mode = Bluetooth; mov_mode = STOP; }
    else if (comdata.equals("1")) func_mode = LineTeacking;
    else if (comdata.equals("2")) func_mode = ObstaclesAvoidance;
  }
}

void getIRData(void) {
  if (irrecv.decode(&results)) {
    IR_PreMillis = millis();
    switch (results.value) {
      case f: func_mode = IRremote; mov_mode = FORWARD; break;
      case b: func_mode = IRremote; mov_mode = BACK; break;
      case l: func_mode = IRremote; mov_mode = LEFT; break;
      case r: func_mode = IRremote; mov_mode = RIGHT; break;
      case s: func_mode = IRremote; mov_mode = STOP; break;
      case KEY1: func_mode = LineTeacking; break;
      case KEY2: func_mode = ObstaclesAvoidance; break;
      default: break;
    }
    irrecv.resume();
  }
}

void bluetooth_mode() {
  if (func_mode != Bluetooth) return;
  switch (mov_mode) {
    case FORWARD: forward(false, carSpeed); break;
    case BACK: back(false, carSpeed); break;
    case LEFT: left(false, carSpeed); break;
    case RIGHT: right(false, carSpeed); break;
    case STOP: stop(); break;
    default: break;
  }
}

void irremote_mode(void) {
  if (func_mode != IRremote) return;
  switch (mov_mode) {
    case FORWARD: forward(false, carSpeed); break;
    case BACK: back(false, carSpeed); break;
    case LEFT: left(false, carSpeed); break;
    case RIGHT: right(false, carSpeed); break;
    case STOP: stop(); break;
    default: break;
  }
  if (millis() - IR_PreMillis > 500) {
    mov_mode = STOP;
    IR_PreMillis = millis();
  }
}

void line_teacking_mode(void) {
  if (func_mode != LineTeacking) return;
  if (LineTeacking_Read_Middle) {
    forward(false, carSpeed);
    LT_PreMillis = millis();
  } else if (LineTeacking_Read_Right) {
    right(false, carSpeed);
    while (LineTeacking_Read_Right) {
      getBTData_Plus();
      getIRData();
    }
    LT_PreMillis = millis();
  } else if (LineTeacking_Read_Left) {
    left(false, carSpeed);
    while (LineTeacking_Read_Left) {
      getBTData_Plus();
      getIRData();
    }
    LT_PreMillis = millis();
  } else if (millis() - LT_PreMillis > 150) {
    stop();
  }
}

static boolean function_xxx(long xd, long sd, long ed) {
  return sd <= xd && xd <= ed;
}

void obstacles_avoidance_mode(void) {
  static uint16_t ULTRASONIC_Get = 0;
  static unsigned long ULTRASONIC_time = 0;
  static boolean stateCar = false;
  static boolean CarED = false;
  static uint8_t switc_ctrl = 0x00;
  static boolean timestamp = true;
  if (func_mode == ObstaclesAvoidance) {
    servo.attach(3);
    if (millis() - ULTRASONIC_time > 100) {
      ULTRASONIC_Get = getDistance();
      ULTRASONIC_time = millis();
      stateCar = function_xxx(ULTRASONIC_Get, 0, 25);
      if (stateCar) stop();
    }
    if (false == CarED) {
      if (stateCar == true) {
        timestamp = true;
        CarED = true;
        switc_ctrl = 0x00;
        stop();
        servo.write(30);
        delays(500);
        if (function_xxx(getDistance(), 0, 25)) switc_ctrl |= 0x01;
        else switc_ctrl &= (~0x01);
        servo.write(150);
        delays(500);
        if (function_xxx(getDistance(), 0, 25)) switc_ctrl |= 0x02;
        else switc_ctrl &= (~0x02);
        servo.write(90);
        delays(500);
        if (function_xxx(getDistance(), 0, 25)) switc_ctrl |= 0x04;
        else switc_ctrl &= (~0x04);
      } else {
        forward(false, 180);
        CarED = false;
      }
    }
    if (true == CarED) {
      static unsigned long MotorRL_time;
      if (timestamp == true || millis() - MotorRL_time > 420) {
        timestamp = false;
        MotorRL_time = millis();
      }
      if (function_xxx((millis() - MotorRL_time), 0, 400)) {
        switch (switc_ctrl) {
          case 0:
          case 1:
            left(false, 150);
            break;
          case 2:
            right(false, 150);
            break;
          case 3:
            forward(false, 150);
            break;
          case 4:
          case 5:
            left(false, 150);
            break;
          case 6:
            right(false, 100);
            break;
          case 7:
            back(false, 150);
            break;
        }
      } else {
        CarED = false;
      }
    }
  } else {
    servo.detach();
    ULTRASONIC_Get = 0;
    ULTRASONIC_time = 0;
  }
}

void DIY_MotorControl_Plus(uint8_t is_MotorSelection, uint8_t is_MotorDirection, uint8_t is_MotorSpeed) {
  static boolean MotorControl = false;
  if (func_mode == DIY_MotorControl) {
    MotorControl = true;
    if (is_MotorSelection == 1 || is_MotorSelection == 0) {
      if (is_MotorDirection == 1) {
        analogWrite(ENA, is_MotorSpeed);
        digitalWrite(IN1, HIGH);
        digitalWrite(IN2, LOW);
      } else if (is_MotorDirection == 2) {
        analogWrite(ENA, is_MotorSpeed);
        digitalWrite(IN1, LOW);
        digitalWrite(IN2, HIGH);
      } else if (is_MotorDirection == 0) {
        digitalWrite(ENA, LOW);
      }
    }
    if (is_MotorSelection == 2 || is_MotorSelection == 0) {
      if (is_MotorDirection == 1) {
        analogWrite(ENB, is_MotorSpeed);
        digitalWrite(IN3, LOW);
        digitalWrite(IN4, HIGH);
      } else if (is_MotorDirection == 2) {
        analogWrite(ENB, is_MotorSpeed);
        digitalWrite(IN3, HIGH);
        digitalWrite(IN4, LOW);
      } else if (is_MotorDirection == 0) {
        digitalWrite(ENB, LOW);
      }
    }
  } else if (MotorControl == true) {
    MotorControl = false;
    digitalWrite(ENA, LOW);
    digitalWrite(ENB, LOW);
  }
}

void DIY_CarControl_Plus(uint8_t is_CarDirection, uint8_t is_CarSpeed, uint8_t is_Timer) {
  static boolean CarControl = false;
  static boolean CarControl_TE = false;
  static boolean CarControl_return = false;
  if (func_mode == DIY_CarControl) {
    CarControl = true;
    if (is_Timer != 0) {
      if ((millis() - DIY_CarControl_Millis) > (is_Timer * 1000UL)) {
        CarControl_TE = true;
        digitalWrite(ENA, LOW);
        digitalWrite(ENB, LOW);
        if (CarControl_return == false) {
          Serial.print('{' + CommandSerialNumber + "_ok}");
          CarControl_return = true;
        }
      } else {
        CarControl_TE = false;
        CarControl_return = false;
      }
    }
    if (CarControl_TE == false) {
      switch (is_CarDirection) {
        case 1: left(false, is_CarSpeed); break;
        case 2: right(false, is_CarSpeed); break;
        case 3: forward(false, is_CarSpeed); break;
        case 4: back(false, is_CarSpeed); break;
        default: break;
      }
    }
  } else if (CarControl == true) {
    CarControl_return = false;
    CarControl = false;
    digitalWrite(ENA, LOW);
    digitalWrite(ENB, LOW);
    DIY_CarControl_Millis = 0;
  }
}

void DIY_CarControl_Plusxxx(uint8_t is_CarDirection, uint8_t is_CarSpeed) {
  static boolean CarControl = false;
  if (func_mode == DIY_CarControlxxx) {
    CarControl = true;
    switch (is_CarDirection) {
      case 1: left(false, is_CarSpeed); break;
      case 2: right(false, is_CarSpeed); break;
      case 3: forward(false, is_CarSpeed); break;
      case 4: back(false, is_CarSpeed); break;
      default: break;
    }
  } else if (CarControl == true) {
    CarControl = false;
    digitalWrite(ENA, LOW);
    digitalWrite(ENB, LOW);
  }
}

void DIY_ClearAllFunctionsXXX(void) {
  if (func_mode != DIY_ClearAllFunctions) return;
  mov_mode = STOP;
  func_mode = IDLE;
  digitalWrite(ENA, LOW);
  digitalWrite(ENB, LOW);
  DIY_MotorSelection = 0;
  DIY_MotorDirection = 0;
  DIY_MotorSpeed = 0;
  DIY_CarDirection = 0;
  DIY_CarSpeed = 0;
  DIY_CarTimer = 0;
  DIY_CarControl_Millis = 0;
}

void getDistance_xx(void) {
  DIY_Distance = getDistance();
}

`;
