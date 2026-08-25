/**
 * Préfixes C++ des leçons « Starter Kit UNO » Elegoo (ex-hints copier-coller).
 */
export const STARTER_MAX7219_PREFIX = `// Elegoo Starter Kit — Lesson 15 MAX7219
#include "LedControl.h"
LedControl lc = LedControl(12, 10, 11, 1);

`;

export const STARTER_MPU6050_PREFIX = `// Elegoo Starter Kit — Lesson 16 MPU-6050
#include <Wire.h>
const int MPU = 0x68;

`;

export const STARTER_RTC_PREFIX = `// Elegoo Starter Kit — Lesson 19 DS3231
#include <Wire.h>
#include "RTClib.h"
RTC_DS3231 rtc;

`;

export const STARTER_LCD_PREFIX = `// Elegoo Starter Kit — Lesson 22 LCD
#include <LiquidCrystal.h>
LiquidCrystal lcd(7, 8, 9, 10, 11, 12);

`;

export const STARTER_THERMOMETER_PREFIX = `// Elegoo Starter Kit — Lesson 23 Thermometer
#include <LiquidCrystal.h>
LiquidCrystal lcd(7, 8, 9, 10, 11, 12);

`;

export const STARTER_HC595_LED_PREFIX = `// Elegoo Starter Kit — Lesson 24 74HC595
int latchPin = 4;
int clockPin = 5;
int dataPin = 2;

`;

export const STARTER_SEG595_PREFIX = `// Elegoo Starter Kit — Lesson 27 7-seg + 74HC595
int latchPin = 4;
int clockPin = 5;
int dataPin = 2;
byte digits[10] = { 0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F };

`;

export const STARTER_FOUR_DIGIT_PREFIX = `// Elegoo Starter Kit — Lesson 28 4 digits
int latchPin = 4;
int clockPin = 5;
int dataPin = 2;
int d1 = 6, d2 = 7, d3 = 8, d4 = 9;
byte digits[10] = { 0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F };

`;

export const STARTER_STEPPER_PREFIX = `// Elegoo Starter Kit — Lesson 31 Stepper ULN2003
#include <Stepper.h>
const int stepsPerRevolution = 2048;
Stepper myStepper(stepsPerRevolution, 8, 10, 9, 11);

`;

export const STARTER_STEPPER_IR_PREFIX = `// Elegoo Starter Kit — Lesson 32 Stepper + IR
#include <Stepper.h>
#include <IRremote.h>
const int stepsPerRevolution = 2048;
Stepper myStepper(stepsPerRevolution, 8, 10, 9, 11);
IRrecv irrecv(12);
decode_results results;

`;

export const STARTER_ENCODER_PREFIX = `// Elegoo Starter Kit — Lesson 33 encodeur
#include <Stepper.h>
const int stepsPerRevolution = 2048;
Stepper myStepper(stepsPerRevolution, 8, 10, 9, 11);
const int clkPin = 2;
const int dtPin = 3;
int lastClk = HIGH;

`;

export const STARTER_PREFIXES = Object.freeze([
  {
    marker: '// starter_max7219',
    prefix: STARTER_MAX7219_PREFIX,
    blockTypes: Object.freeze(['starter_max7219_setup', 'starter_max7219_loop']),
  },
  {
    marker: '// starter_mpu6050',
    prefix: STARTER_MPU6050_PREFIX,
    blockTypes: Object.freeze(['starter_mpu6050_setup', 'starter_mpu6050_loop']),
  },
  {
    marker: '// starter_rtc',
    prefix: STARTER_RTC_PREFIX,
    blockTypes: Object.freeze(['starter_rtc_setup', 'starter_rtc_loop']),
  },
  {
    marker: '// starter_lcd',
    prefix: STARTER_LCD_PREFIX,
    blockTypes: Object.freeze(['starter_lcd_setup', 'starter_lcd_loop']),
  },
  {
    marker: '// starter_thermometer',
    prefix: STARTER_THERMOMETER_PREFIX,
    blockTypes: Object.freeze(['starter_thermometer_setup', 'starter_thermometer_loop']),
  },
  {
    marker: '// starter_hc595_led',
    prefix: STARTER_HC595_LED_PREFIX,
    blockTypes: Object.freeze(['starter_hc595_led_setup', 'starter_hc595_led_loop']),
  },
  {
    marker: '// starter_seg595',
    prefix: STARTER_SEG595_PREFIX,
    blockTypes: Object.freeze(['starter_seg595_setup', 'starter_seg595_loop']),
  },
  {
    marker: '// starter_four_digit',
    prefix: STARTER_FOUR_DIGIT_PREFIX,
    blockTypes: Object.freeze(['starter_four_digit_setup', 'starter_four_digit_loop']),
  },
  {
    marker: '// starter_stepper',
    prefix: STARTER_STEPPER_PREFIX,
    blockTypes: Object.freeze(['starter_stepper_setup', 'starter_stepper_loop']),
  },
  {
    marker: '// starter_stepper_ir',
    prefix: STARTER_STEPPER_IR_PREFIX,
    blockTypes: Object.freeze(['starter_stepper_ir_setup', 'starter_stepper_ir_loop']),
  },
  {
    marker: '// starter_encoder',
    prefix: STARTER_ENCODER_PREFIX,
    blockTypes: Object.freeze(['starter_encoder_setup', 'starter_encoder_loop']),
  },
]);
