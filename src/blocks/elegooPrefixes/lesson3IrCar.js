/**
 * Leçon 3 Elegoo : API IRrecv + decode_results (bibliothèque IRremote 2.x comme le zip du kit).
 * Ce préfixe est inséré en tête du sketch lorsque le marqueur `// elegoo_ir_lesson3_car`
 * est détecté dans le code généré.
 */
export const ELEGOO_L3_IR_CAR_PREFIX = `// Elegoo Smart Car — Leçon 3 Infrared_remote_control_car.ino (IRrecv classique)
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
