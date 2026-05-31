/**
 * Registre central des préfixes C++ injectés en tête de sketch pour les leçons
 * du kit Elegoo. Chaque entrée associe un marqueur commentaire présent dans le
 * code généré à un bloc de prélude (includes / fonctions utilitaires) que le
 * générateur `ArduinoGenerator.finish()` va préfixer au code.
 */
import { ELEGOO_L3_IR_CAR_PREFIX } from './lesson3IrCar.js';
import { ELEGOO_L3_IR_BLINK_PREFIX } from './lesson3IrBlink.js';
import { ELEGOO_L4_SERVO_DEBUG_PREFIX } from './lesson4ServoDebug.js';
import { ELEGOO_L4_OBSTACLE_CAR_PREFIX } from './lesson4ObstacleCar.js';
import { ELEGOO_L5_LINE_TRACK_PREFIX } from './lesson5LineTrack.js';
import { ELEGOO_L6_ROCKER_PREFIX } from '../elegooLesson6RockerPrefix.js';

export const ELEGOO_PREFIXES = Object.freeze([
  { marker: '// elegoo_ir_lesson3_car', prefix: ELEGOO_L3_IR_CAR_PREFIX },
  { marker: '// elegoo_ir_lesson3_blink', prefix: ELEGOO_L3_IR_BLINK_PREFIX },
  { marker: '// elegoo_lesson4_obstacle_car', prefix: ELEGOO_L4_OBSTACLE_CAR_PREFIX },
  { marker: '// elegoo_lesson4_servo_debug', prefix: ELEGOO_L4_SERVO_DEBUG_PREFIX },
  { marker: '// elegoo_lesson5_line_track', prefix: ELEGOO_L5_LINE_TRACK_PREFIX },
  { marker: '// elegoo_lesson6_rocker', prefix: ELEGOO_L6_ROCKER_PREFIX },
]);

export {
  ELEGOO_L3_IR_CAR_PREFIX,
  ELEGOO_L3_IR_BLINK_PREFIX,
  ELEGOO_L4_SERVO_DEBUG_PREFIX,
  ELEGOO_L4_OBSTACLE_CAR_PREFIX,
  ELEGOO_L5_LINE_TRACK_PREFIX,
  ELEGOO_L6_ROCKER_PREFIX,
};
