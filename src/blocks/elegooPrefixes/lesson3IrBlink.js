/**
 * Leçon 3 Elegoo : variante infrared_Blink.ino. Inséré en tête du sketch lorsque
 * le marqueur `// elegoo_ir_lesson3_blink` est détecté.
 */
export const ELEGOO_L3_IR_BLINK_PREFIX = `// Elegoo Smart Car — Leçon 3 infrared_Blink.ino (IRrecv classique)
#include <IRremote.h>

#define RECV_PIN  12
#define LED       13
#define L         16738455UL
#define UNKNOWN_L 1386468383UL

unsigned long val;

IRrecv irrecv(RECV_PIN);
decode_results results;

`;
