/**
 * Leçon 4 Elegoo : Servo_debug.ino — déclaration minimale pour le debug servo.
 * Inséré en tête du sketch lorsque le marqueur `// elegoo_lesson4_servo_debug`
 * est détecté.
 */
export const ELEGOO_L4_SERVO_DEBUG_PREFIX = `// Elegoo Smart Car — Leçon 4 Servo_debug.ino
#include <Servo.h>
Servo myservo;
int minAngle = 700;
int maxAngle = 2400;

`;
