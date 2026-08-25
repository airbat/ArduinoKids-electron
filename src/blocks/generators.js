import { arduinoGenerator } from './generator';
import { codeAnalogReadArgument, codePinExpression } from './pinFields';

export function registerGenerators() {

  arduinoGenerator.forBlock['arduino_setup_loop'] = function(block) {
    const setup = arduinoGenerator.statementToCode(block, 'SETUP');
    const loop  = arduinoGenerator.statementToCode(block, 'LOOP');
    return `void setup() {\n${setup || '  // rien à faire au démarrage\n'}}\n\nvoid loop() {\n${loop || '  // rien à faire en boucle\n'}}`;
  };

  arduinoGenerator.forBlock['led_builtin'] = function(block) {
    const state = block.getFieldValue('STATE');
    return `  digitalWrite(LED_BUILTIN, ${state});\n`;
  };

  arduinoGenerator.forBlock['wait_ms'] = function(block) {
    const ms = block.getFieldValue('MS');
    return `  delay(${ms});\n`;
  };

  arduinoGenerator.forBlock['digital_write'] = function(block) {
    const pin   = codePinExpression(block.getFieldValue('PIN'));
    const state = block.getFieldValue('STATE');
    return `  digitalWrite(${pin}, ${state});\n`;
  };

  arduinoGenerator.forBlock['pin_mode'] = function(block) {
    const pin  = codePinExpression(block.getFieldValue('PIN'));
    const mode = block.getFieldValue('MODE');
    return `  pinMode(${pin}, ${mode});\n`;
  };

  arduinoGenerator.forBlock['digital_read'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`digitalRead(${pin})`, 0];
  };

  arduinoGenerator.forBlock['analog_write'] = function(block) {
    const pin   = codePinExpression(block.getFieldValue('PIN'));
    const value = block.getFieldValue('VALUE');
    return `  analogWrite(${pin}, ${value});\n`;
  };

  arduinoGenerator.forBlock['analog_read'] = function(block) {
    const ap = codeAnalogReadArgument(block.getFieldValue('PIN'));
    return [`analogRead(${ap})`, 0];
  };

  arduinoGenerator.forBlock['serial_print'] = function(block) {
    const text = arduinoGenerator.valueToCode(block, 'TEXT', 0) || '""';
    return `  Serial.println(${text});\n`;
  };

  arduinoGenerator.forBlock['repeat_times'] = function(block) {
    const times = block.getFieldValue('TIMES');
    const body  = arduinoGenerator.statementToCode(block, 'DO');
    return `  for (int i = 0; i < ${times}; i++) {\n${body}  }\n`;
  };

  arduinoGenerator.forBlock['if_then'] = function(block) {
    const cond = arduinoGenerator.valueToCode(block, 'CONDITION', 0) || 'false';
    const body = arduinoGenerator.statementToCode(block, 'DO');
    return `  if (${cond}) {\n${body}  }\n`;
  };

  arduinoGenerator.forBlock['if_then_else'] = function(block) {
    const cond = arduinoGenerator.valueToCode(block, 'CONDITION', 0) || 'false';
    const doBody = arduinoGenerator.statementToCode(block, 'DO');
    const elseBody = arduinoGenerator.statementToCode(block, 'ELSE');
    return `  if (${cond}) {\n${doBody}  } else {\n${elseBody}  }\n`;
  };

  arduinoGenerator.forBlock['while_do'] = function(block) {
    const cond = arduinoGenerator.valueToCode(block, 'CONDITION', 0) || 'false';
    const body = arduinoGenerator.statementToCode(block, 'DO');
    return `  while (${cond}) {\n${body}  }\n`;
  };

  arduinoGenerator.forBlock['for_custom'] = function(block) {
    const init = (block.getFieldValue('INIT') || 'int i = 0').trim();
    const cond = (block.getFieldValue('COND') || 'i < 10').trim();
    const step = (block.getFieldValue('STEP') || 'i++').trim();
    const body = arduinoGenerator.statementToCode(block, 'DO');
    return `  for (${init}; ${cond}; ${step}) {\n${body}  }\n`;
  };

  arduinoGenerator.forBlock['variable_declare'] = function(block) {
    const type = (block.getFieldValue('TYPE') || 'int').trim();
    const name = (block.getFieldValue('NAME') || 'x').trim();
    const value = (block.getFieldValue('VALUE') || '0').trim();
    return `  ${type} ${name} = ${value};\n`;
  };

  arduinoGenerator.forBlock['variable_set'] = function(block) {
    const name = (block.getFieldValue('NAME') || 'x').trim();
    const value = (block.getFieldValue('VALUE') || '0').trim();
    return `  ${name} = ${value};\n`;
  };

  arduinoGenerator.forBlock['variable_get'] = function(block) {
    const name = (block.getFieldValue('NAME') || 'x').trim();
    return [name, 0];
  };

  arduinoGenerator.forBlock['text_value'] = function(block) {
    const text = block.getFieldValue('TEXT').replace(/"/g, '\\"');
    return [`"${text}"`, 0];
  };

  arduinoGenerator.forBlock['number_value'] = function(block) {
    return [block.getFieldValue('NUM'), 0];
  };

  arduinoGenerator.forBlock['raw_code'] = function(block) {
    const code = (block.getFieldValue('CODE') || '').trim();
    if (!code) return '';
    // Le marqueur /* @@RAW@@ */ permet à ArduinoGenerator.finish() d'exclure
    // ces lignes de la détection des helpers C++ (éviter qu'un mot dans un
    // raw_code déclenche l'injection d'un helper inutile).
    return `  /* @@RAW@@ */ ${code.endsWith(';') ? code : `${code};`}\n`;
  };

  arduinoGenerator.forBlock['raw_expression'] = function(block) {
    const expr = (block.getFieldValue('EXPR') || 'true').trim();
    return [`/* @@RAW_EXPR@@ */ (${expr})`, 0];
  };

  arduinoGenerator.forBlock['button_pressed'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`(digitalRead(${pin}) == HIGH)`, 0];
  };

  arduinoGenerator.forBlock['sensor_light'] = function(block) {
    const ap = codeAnalogReadArgument(block.getFieldValue('PIN'));
    return [`analogRead(${ap})`, 0];
  };

  arduinoGenerator.forBlock['sensor_temperature_c'] = function(block) {
    const ap = codeAnalogReadArgument(block.getFieldValue('PIN'));
    const model = block.getFieldValue('MODEL');
    if (model === 'TMP36') {
      return [`((analogRead(${ap}) * 5.0 / 1023.0) - 0.5) * 100.0`, 0];
    }
    return [`(analogRead(${ap}) * 5.0 / 1023.0) * 100.0`, 0];
  };

  arduinoGenerator.forBlock['sensor_distance_cm'] = function(block) {
    const trig = codePinExpression(block.getFieldValue('TRIG'));
    const echo = codePinExpression(block.getFieldValue('ECHO'));
    return [`readDistanceCm(${trig}, ${echo})`, 0];
  };

  arduinoGenerator.forBlock['sensor_distance_less_than'] = function(block) {
    const trig = codePinExpression(block.getFieldValue('TRIG'));
    const echo = codePinExpression(block.getFieldValue('ECHO'));
    const threshold = block.getFieldValue('THRESHOLD');
    return [`(readDistanceCm(${trig}, ${echo}) < ${threshold})`, 0];
  };

  arduinoGenerator.forBlock['sensor_line_tracker'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`(digitalRead(${pin}) == LOW)`, 0];
  };

  arduinoGenerator.forBlock['sensor_ir_obstacle'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`(digitalRead(${pin}) == LOW)`, 0];
  };

  arduinoGenerator.forBlock['sensor_tilt_switch'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`(digitalRead(${pin}) == HIGH)`, 0];
  };

  arduinoGenerator.forBlock['sensor_shock'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`(digitalRead(${pin}) == HIGH)`, 0];
  };

  arduinoGenerator.forBlock['sensor_photo_resistor'] = function(block) {
    const ap = codeAnalogReadArgument(block.getFieldValue('PIN'));
    return [`analogRead(${ap})`, 0];
  };

  arduinoGenerator.forBlock['sensor_water_level'] = function(block) {
    const ap = codeAnalogReadArgument(block.getFieldValue('PIN'));
    return [`analogRead(${ap})`, 0];
  };

  arduinoGenerator.forBlock['sensor_dht_read'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    const model = block.getFieldValue('MODEL');
    const metric = block.getFieldValue('METRIC');
    if (metric === 'HUM') {
      return [`readDhtHumidity(${pin}, "${model}")`, 0];
    }
    return [`readDhtTemperature(${pin}, "${model}")`, 0];
  };

  arduinoGenerator.forBlock['sensor_ir_receiver_value'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`readIrCommand(${pin})`, 0];
  };

  arduinoGenerator.forBlock['sensor_nfc_present'] = function(block) {
    const ss = codePinExpression(block.getFieldValue('SS_PIN'));
    const rst = codePinExpression(block.getFieldValue('RST_PIN'));
    return [`readNfcCardPresent(${ss}, ${rst})`, 0];
  };

  arduinoGenerator.forBlock['motor_dc_pair'] = function(block) {
    const leftDir = block.getFieldValue('LEFT_DIR');
    const rightDir = block.getFieldValue('RIGHT_DIR');
    const speed = block.getFieldValue('SPEED');
    const mapDir = (dir, in1, in2) => {
      if (dir === 'FORWARD') return `digitalWrite(${in1}, HIGH);\n  digitalWrite(${in2}, LOW);\n`;
      if (dir === 'BACKWARD') return `digitalWrite(${in1}, LOW);\n  digitalWrite(${in2}, HIGH);\n`;
      return `digitalWrite(${in1}, LOW);\n  digitalWrite(${in2}, LOW);\n`;
    };

    return `  // L298N — Elegoo Smart Robot Car V3 (Leçon 1)\n  const int ENA = 5, ENB = 6, IN1 = 7, IN2 = 8, IN3 = 9, IN4 = 11;\n  pinMode(ENA, OUTPUT); pinMode(ENB, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);\n  analogWrite(ENA, ${speed});\n  analogWrite(ENB, ${speed});\n  ${mapDir(leftDir, 'IN1', 'IN2')}  ${mapDir(rightDir, 'IN3', 'IN4')}`;
  };

  arduinoGenerator.forBlock['elegoo_l1_speed_control_setup'] = function() {
    return `  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
`;
  };

  arduinoGenerator.forBlock['elegoo_l1_speed_control_loop'] = function() {
    return `  // elegoo_lesson1_speed
  for (carspeed = 0; carspeed <= 255; carspeed += 5) {
    analogWrite(ENA, carspeed);
    analogWrite(ENB, carspeed);
    digitalWrite(IN1, HIGH);
    digitalWrite(IN2, LOW);
    digitalWrite(IN3, LOW);
    digitalWrite(IN4, HIGH);
    delay(20);
  }
  delay(1000);
  for (carspeed = 255; carspeed > 0; carspeed -= 5) {
    analogWrite(ENA, carspeed);
    analogWrite(ENB, carspeed);
    digitalWrite(IN1, LOW);
    digitalWrite(IN2, HIGH);
    digitalWrite(IN3, HIGH);
    digitalWrite(IN4, LOW);
    delay(20);
  }
  delay(1000);
`;
  };

  arduinoGenerator.forBlock['elegoo_l298n_left_step'] = function(block) {
    const state = block.getFieldValue('STATE');
    let move = '';
    if (state === 'FWD') {
      move = '  digitalWrite(ENA, HIGH);\n  digitalWrite(IN1, HIGH);\n  digitalWrite(IN2, LOW);\n';
    } else if (state === 'STOP_LL') {
      move = '  digitalWrite(ENA, HIGH);\n  digitalWrite(IN1, LOW);\n  digitalWrite(IN2, LOW);\n';
    } else if (state === 'BACK') {
      move = '  digitalWrite(ENA, HIGH);\n  digitalWrite(IN1, LOW);\n  digitalWrite(IN2, HIGH);\n';
    } else {
      move = '  digitalWrite(ENA, HIGH);\n  digitalWrite(IN1, HIGH);\n  digitalWrite(IN2, HIGH);\n';
    }
    return `  // Roue gauche — Leçon 1 Elegoo V3 (left_wheel_rotation.ino)\n  const int ENA = 5, IN1 = 7, IN2 = 8;\n  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);\n${move}`;
  };

  arduinoGenerator.forBlock['elegoo_l298n_right_step'] = function(block) {
    const state = block.getFieldValue('STATE');
    let move = '';
    if (state === 'FWD') {
      move = '  digitalWrite(ENB, HIGH);\n  digitalWrite(IN3, LOW);\n  digitalWrite(IN4, HIGH);\n';
    } else if (state === 'STOP_LL') {
      move = '  digitalWrite(ENB, HIGH);\n  digitalWrite(IN3, LOW);\n  digitalWrite(IN4, LOW);\n';
    } else if (state === 'BACK') {
      move = '  digitalWrite(ENB, HIGH);\n  digitalWrite(IN3, HIGH);\n  digitalWrite(IN4, LOW);\n';
    } else {
      move = '  digitalWrite(ENB, HIGH);\n  digitalWrite(IN3, HIGH);\n  digitalWrite(IN4, HIGH);\n';
    }
    return `  // Roue droite — Leçon 1 Elegoo V3 (right_wheel_rotation.ino)\n  const int ENB = 6, IN3 = 9, IN4 = 11;\n  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);\n${move}`;
  };

  arduinoGenerator.forBlock['elegoo_serial_begin_9600'] = function() {
    return '  Serial.begin(9600);\n';
  };

  arduinoGenerator.forBlock['elegoo_bt_lesson2_blink_loop'] = function() {
    return `  if (Serial.available()) {
    static bool elegooBtLed = LOW;
    char getstr = Serial.read();
    Serial.print(getstr);
    if (getstr == 'a') {
      elegooBtLed = !elegooBtLed;
      digitalWrite(13, elegooBtLed);
    }
  }
`;
  };

  arduinoGenerator.forBlock['elegoo_bt_lesson2_car_setup'] = function() {
    return `  Serial.begin(9600);
  pinMode(13, OUTPUT);
  pinMode(7, OUTPUT);
  pinMode(8, OUTPUT);
  pinMode(9, OUTPUT);
  pinMode(11, OUTPUT);
  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);
  digitalWrite(5, LOW);
  digitalWrite(6, LOW);
`;
  };

  arduinoGenerator.forBlock['elegoo_bt_lesson2_car_loop'] = function() {
    return `  char getstr = Serial.read();
  Serial.print(getstr);
  const int ENA = 5, ENB = 6, IN1 = 7, IN2 = 8, IN3 = 9, IN4 = 11;
  const unsigned char carSpeed = 250;
  switch (getstr) {
    case 'f':
      digitalWrite(ENA, HIGH);
      digitalWrite(ENB, HIGH);
      digitalWrite(IN1, HIGH);
      digitalWrite(IN2, LOW);
      digitalWrite(IN3, LOW);
      digitalWrite(IN4, HIGH);
      Serial.println("Forward");
      break;
    case 'b':
      digitalWrite(ENA, HIGH);
      digitalWrite(ENB, HIGH);
      digitalWrite(IN1, LOW);
      digitalWrite(IN2, HIGH);
      digitalWrite(IN3, HIGH);
      digitalWrite(IN4, LOW);
      Serial.println("Back");
      break;
    case 'l':
      analogWrite(ENA, carSpeed);
      analogWrite(ENB, carSpeed);
      digitalWrite(IN1, LOW);
      digitalWrite(IN2, HIGH);
      digitalWrite(IN3, LOW);
      digitalWrite(IN4, HIGH);
      Serial.println("Left");
      break;
    case 'r':
      analogWrite(ENA, carSpeed);
      analogWrite(ENB, carSpeed);
      digitalWrite(IN1, HIGH);
      digitalWrite(IN2, LOW);
      digitalWrite(IN3, HIGH);
      digitalWrite(IN4, LOW);
      Serial.println("Right");
      break;
    case 's':
      digitalWrite(ENA, LOW);
      digitalWrite(ENB, LOW);
      Serial.println("Stop!");
      break;
    case 'a': {
      static bool elegooCarLed = LOW;
      elegooCarLed = !elegooCarLed;
      digitalWrite(13, elegooCarLed);
      Serial.println("Light");
      break;
    }
    default:
      break;
  }
`;
  };

  arduinoGenerator.forBlock['elegoo_ir_lesson3_blink_setup'] = function() {
    return `  pinMode(LED, OUTPUT);
  Serial.begin(9600);
  irrecv.enableIRIn();
`;
  };

  arduinoGenerator.forBlock['elegoo_ir_lesson3_blink_loop'] = function() {
    return `  // elegoo_ir_lesson3_blink
  if (irrecv.decode(&results)) {
    val = results.value;
    Serial.println(val);
    irrecv.resume();
    delay(150);
    if (val == L || val == UNKNOWN_L) {
      static bool state = LOW;
      state = !state;
      digitalWrite(LED, state);
    }
  }
`;
  };

  arduinoGenerator.forBlock['elegoo_ir_lesson3_car_setup'] = function() {
    return `  Serial.begin(9600);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  stop();
  irrecv.enableIRIn();
`;
  };

  arduinoGenerator.forBlock['elegoo_ir_lesson3_car_loop'] = function() {
    return `  // elegoo_ir_lesson3_car
  if (irrecv.decode(&results)) {
    preMillis = millis();
    val = results.value;
    Serial.println(val);
    irrecv.resume();
    switch (val) {
      case F:
      case UNKNOWN_F:
        forward();
        break;
      case B:
      case UNKNOWN_B:
        back();
        break;
      case L:
      case UNKNOWN_L:
        left();
        break;
      case R:
      case UNKNOWN_R:
        right();
        break;
      case S:
      case UNKNOWN_S:
        stop();
        break;
      default:
        break;
    }
  } else {
    if (millis() - preMillis > 500) {
      stop();
      preMillis = millis();
    }
  }
`;
  };

  arduinoGenerator.forBlock['elegoo_l4_servo_debug_setup'] = function() {
    return `  myservo.attach(3, minAngle, maxAngle);
  myservo.write(90);
`;
  };

  arduinoGenerator.forBlock['elegoo_l4_servo_debug_loop'] = function() {
    return `  // elegoo_lesson4_servo_debug
`;
  };

  arduinoGenerator.forBlock['elegoo_l4_obstacle_car_setup'] = function() {
    return `  myservo.attach(3, 700, 2400);
  Serial.begin(9600);
  pinMode(Echo, INPUT);
  pinMode(Trig, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  stop();
`;
  };

  arduinoGenerator.forBlock['elegoo_l4_obstacle_car_loop'] = function() {
    return `  // elegoo_lesson4_obstacle_car
  myservo.write(90);
  delay(500);
  middleDistance = Distance_test();

  if (middleDistance <= 40) {
    stop();
    delay(500);
    myservo.write(10);
    delay(1000);
    rightDistance = Distance_test();

    delay(500);
    myservo.write(90);
    delay(1000);
    myservo.write(180);
    delay(1000);
    leftDistance = Distance_test();

    delay(500);
    myservo.write(90);
    delay(1000);
    if (rightDistance > leftDistance) {
      right();
      delay(360);
    } else if (rightDistance < leftDistance) {
      left();
      delay(360);
    } else if ((rightDistance <= 40) || (leftDistance <= 40)) {
      back();
      delay(180);
    } else {
      forward();
    }
  } else {
    forward();
  }
`;
  };

  arduinoGenerator.forBlock['elegoo_l5_line_track_setup'] = function() {
    return `  Serial.begin(9600);
  pinMode(10, INPUT);
  pinMode(4, INPUT);
  pinMode(2, INPUT);
`;
  };

  arduinoGenerator.forBlock['elegoo_l5_line_track_loop'] = function() {
    return `  // elegoo_lesson5_line_track
  if (LT_M) {
    forward();
  } else if (LT_R) {
    right();
    while (LT_R)
      ;
  } else if (LT_L) {
    left();
    while (LT_L)
      ;
  }
`;
  };

  arduinoGenerator.forBlock['elegoo_l6_rocker_setup'] = function() {
    return `  Serial.begin(9600);
  servo.attach(3,500,2400);// 500: 0 degree  2400: 180 degree
  servo.write(90);
  irrecv.enableIRIn();
  pinMode(ECHO_PIN, INPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(LineTeacking_Pin_Right, INPUT);
  pinMode(LineTeacking_Pin_Middle, INPUT);
  pinMode(LineTeacking_Pin_Left, INPUT);
`;
  };

  arduinoGenerator.forBlock['elegoo_l6_rocker_loop'] = function() {
    return `  // elegoo_lesson6_rocker
  getBTData();
  getIRData();
  bluetooth_mode();
  irremote_mode();
  line_teacking_mode();
  obstacles_avoidance_mode();
`;
  };

  arduinoGenerator.forBlock['elegoo_l6_smartcar_core_setup'] = function() {
    return `  Serial.begin(9600);
  servo.attach(3, 500, 2400);
  servo.write(90);
  irrecv.enableIRIn();
  pinMode(ECHO_PIN, INPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(LineTeacking_Pin_Right, INPUT);
  pinMode(LineTeacking_Pin_Middle, INPUT);
  pinMode(LineTeacking_Pin_Left, INPUT);
`;
  };

  arduinoGenerator.forBlock['elegoo_l6_smartcar_core_loop'] = function() {
    return `  // elegoo_lesson6_smartcar_core
  getBTData_Plus();
  getIRData();
  getDistance_xx();
  bluetooth_mode();
  irremote_mode();
  line_teacking_mode();
  obstacles_avoidance_mode();
  DIY_MotorControl_Plus(DIY_MotorSelection, DIY_MotorDirection, DIY_MotorSpeed);
  DIY_CarControl_Plus(DIY_CarDirection, DIY_CarSpeed, DIY_CarTimer);
  DIY_CarControl_Plusxxx(DIY_CarDirectionxxx, DIY_CarSpeedxxx);
  DIY_ClearAllFunctionsXXX();
`;
  };

  arduinoGenerator.forBlock['starter_max7219_setup'] = function() {
    return `  lc.shutdown(0, false);
  lc.setIntensity(0, 8);
  lc.clearDisplay(0);
`;
  };
  arduinoGenerator.forBlock['starter_max7219_loop'] = function() {
    return `  // starter_max7219
  for (int row = 0; row < 8; row++) {
    lc.setRow(0, row, B11111111);
    delay(80);
  }
  delay(200);
  lc.clearDisplay(0);
  delay(200);
`;
  };

  arduinoGenerator.forBlock['starter_mpu6050_setup'] = function() {
    return `  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(MPU);
  Wire.write(0x6B);
  Wire.write(0);
  Wire.endTransmission(true);
`;
  };
  arduinoGenerator.forBlock['starter_mpu6050_loop'] = function() {
    return `  // starter_mpu6050
  Wire.beginTransmission(MPU);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(MPU, 6, true);
  int16_t acX = Wire.read() << 8 | Wire.read();
  int16_t acY = Wire.read() << 8 | Wire.read();
  int16_t acZ = Wire.read() << 8 | Wire.read();
  Serial.print(acX);
  Serial.print(" ");
  Serial.print(acY);
  Serial.print(" ");
  Serial.println(acZ);
  delay(500);
`;
  };

  arduinoGenerator.forBlock['starter_rtc_setup'] = function() {
    return `  Serial.begin(9600);
  if (!rtc.begin()) {
    Serial.println("RTC introuvable");
    while (1) delay(10);
  }
`;
  };
  arduinoGenerator.forBlock['starter_rtc_loop'] = function() {
    return `  // starter_rtc
  DateTime now = rtc.now();
  Serial.print(now.hour());
  Serial.print(":");
  Serial.print(now.minute());
  Serial.print(":");
  Serial.println(now.second());
  delay(1000);
`;
  };

  arduinoGenerator.forBlock['starter_lcd_setup'] = function() {
    return `  lcd.begin(16, 2);
  lcd.print("hello, world!");
`;
  };
  arduinoGenerator.forBlock['starter_lcd_loop'] = function() {
    return `  // starter_lcd
  lcd.setCursor(0, 1);
  lcd.print(millis() / 1000);
`;
  };

  arduinoGenerator.forBlock['starter_thermometer_setup'] = function() {
    return `  lcd.begin(16, 2);
`;
  };
  arduinoGenerator.forBlock['starter_thermometer_loop'] = function() {
    return `  // starter_thermometer
  int reading = analogRead(A0);
  float volts = reading * 5.0 / 1024.0;
  float tempC = (volts - 0.5) * 100.0;
  lcd.setCursor(0, 0);
  lcd.print("Temp: ");
  lcd.print(tempC);
  lcd.print(" C   ");
  delay(500);
`;
  };

  arduinoGenerator.forBlock['starter_hc595_led_setup'] = function() {
    return `  pinMode(latchPin, OUTPUT);
  pinMode(clockPin, OUTPUT);
  pinMode(dataPin, OUTPUT);
`;
  };
  arduinoGenerator.forBlock['starter_hc595_led_loop'] = function() {
    return `  // starter_hc595_led
  for (int i = 0; i < 8; i++) {
    digitalWrite(latchPin, LOW);
    shiftOut(dataPin, clockPin, MSBFIRST, 1 << i);
    digitalWrite(latchPin, HIGH);
    delay(150);
  }
`;
  };

  arduinoGenerator.forBlock['starter_seg595_setup'] = function() {
    return `  pinMode(latchPin, OUTPUT);
  pinMode(clockPin, OUTPUT);
  pinMode(dataPin, OUTPUT);
`;
  };
  arduinoGenerator.forBlock['starter_seg595_loop'] = function() {
    return `  // starter_seg595
  for (int i = 0; i < 10; i++) {
    digitalWrite(latchPin, LOW);
    shiftOut(dataPin, clockPin, MSBFIRST, digits[i]);
    digitalWrite(latchPin, HIGH);
    delay(400);
  }
`;
  };

  arduinoGenerator.forBlock['starter_four_digit_setup'] = function() {
    return `  pinMode(latchPin, OUTPUT);
  pinMode(clockPin, OUTPUT);
  pinMode(dataPin, OUTPUT);
  pinMode(d1, OUTPUT);
  pinMode(d2, OUTPUT);
  pinMode(d3, OUTPUT);
  pinMode(d4, OUTPUT);
`;
  };
  arduinoGenerator.forBlock['starter_four_digit_loop'] = function() {
    return `  // starter_four_digit
  int vals[4] = {1, 2, 3, 4};
  int pins[4] = {d1, d2, d3, d4};
  for (int i = 0; i < 4; i++) {
    digitalWrite(d1, HIGH);
    digitalWrite(d2, HIGH);
    digitalWrite(d3, HIGH);
    digitalWrite(d4, HIGH);
    digitalWrite(latchPin, LOW);
    shiftOut(dataPin, clockPin, MSBFIRST, digits[vals[i]]);
    digitalWrite(latchPin, HIGH);
    digitalWrite(pins[i], LOW);
    delay(2);
  }
`;
  };

  arduinoGenerator.forBlock['starter_stepper_setup'] = function() {
    return `  myStepper.setSpeed(10);
`;
  };
  arduinoGenerator.forBlock['starter_stepper_loop'] = function() {
    return `  // starter_stepper
  myStepper.step(stepsPerRevolution);
  delay(500);
  myStepper.step(-stepsPerRevolution);
  delay(500);
`;
  };

  arduinoGenerator.forBlock['starter_stepper_ir_setup'] = function() {
    return `  myStepper.setSpeed(10);
  irrecv.enableIRIn();
`;
  };
  arduinoGenerator.forBlock['starter_stepper_ir_loop'] = function() {
    return `  // starter_stepper_ir
  if (irrecv.decode(&results)) {
    if (results.value != 0xFFFFFFFF) myStepper.step(256);
    irrecv.resume();
  }
`;
  };

  arduinoGenerator.forBlock['starter_encoder_setup'] = function() {
    return `  pinMode(clkPin, INPUT);
  pinMode(dtPin, INPUT);
  lastClk = digitalRead(clkPin);
  myStepper.setSpeed(10);
`;
  };
  arduinoGenerator.forBlock['starter_encoder_loop'] = function() {
    return `  // starter_encoder
  int clk = digitalRead(clkPin);
  if (clk != lastClk) {
    if (digitalRead(dtPin) != clk) myStepper.step(32);
    else myStepper.step(-32);
    lastClk = clk;
  }
`;
  };

  arduinoGenerator.forBlock['servo_write'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    const angle = block.getFieldValue('ANGLE');
    return `  writeServoAngle(${pin}, ${angle});\n`;
  };

  arduinoGenerator.forBlock['buzzer_tone'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    const freq = block.getFieldValue('FREQ');
    const duration = block.getFieldValue('DURATION');
    return `  tone(${pin}, ${freq}, ${duration});\n  delay(${duration});\n  noTone(${pin});\n`;
  };

  arduinoGenerator.forBlock['relay_set'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    const stateLabel = block.getFieldValue('STATE');
    const level = stateLabel === 'ON' ? 'LOW' : 'HIGH'; // relais actif au niveau bas (active-low)
    return `  pinMode(${pin}, OUTPUT);\n  digitalWrite(${pin}, ${level}); // relais ${stateLabel} (active-low : ON=LOW)\n`;
  };

  arduinoGenerator.forBlock['relay_channel_set'] = function(block) {
    const basePin = Number(block.getFieldValue('BASE_PIN'));
    const channel = Number(block.getFieldValue('CHANNEL'));
    const stateLabel = block.getFieldValue('STATE');
    const level = stateLabel === 'ON' ? 'LOW' : 'HIGH'; // relais actif au niveau bas (active-low)
    const pin = basePin + (channel - 1);
    return `  pinMode(${pin}, OUTPUT);\n  digitalWrite(${pin}, ${level}); // relais ${stateLabel} (active-low : ON=LOW)\n`;
  };

  arduinoGenerator.forBlock['laser_emit'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    const state = block.getFieldValue('STATE') === 'ON' ? 'HIGH' : 'LOW';
    return `  pinMode(${pin}, OUTPUT);\n  digitalWrite(${pin}, ${state});\n`;
  };

  arduinoGenerator.forBlock['joystick_axis'] = function(block) {
    const ap = codeAnalogReadArgument(block.getFieldValue('PIN'));
    return [`analogRead(${ap})`, 0];
  };

  arduinoGenerator.forBlock['joystick_button'] = function(block) {
    const pin = codePinExpression(block.getFieldValue('PIN'));
    return [`(digitalRead(${pin}) == LOW)`, 0];
  };

  arduinoGenerator.forBlock['membrane_keypad_key'] = function() {
    return ['readMembraneKey()', 0];
  };

  arduinoGenerator.forBlock['rgb_led_set_color'] = function(block) {
    const pinR = codePinExpression(block.getFieldValue('PIN_R'));
    const pinG = codePinExpression(block.getFieldValue('PIN_G'));
    const pinB = codePinExpression(block.getFieldValue('PIN_B'));
    const r = block.getFieldValue('R');
    const g = block.getFieldValue('G');
    const b = block.getFieldValue('B');
    return `  pinMode(${pinR}, OUTPUT);\n  pinMode(${pinG}, OUTPUT);\n  pinMode(${pinB}, OUTPUT);\n  analogWrite(${pinR}, ${r});\n  analogWrite(${pinG}, ${g});\n  analogWrite(${pinB}, ${b});\n`;
  };
}
