/**
 * Registre central des préfixes C++ injectés en tête de sketch pour les leçons
 * du kit Elegoo. Chaque entrée associe :
 * - un marqueur commentaire éventuellement présent dans le code généré
 * - les types de blocs Blockly qui dépendent du prélude (includes, variables,
 *   fonctions utilitaires)
 *
 * `ArduinoGenerator.finish()` injecte le préfixe dès qu’un marqueur OU un type
 * de bloc listé est utilisé — y compris si seul le bloc setup est posé.
 */
import { ELEGOO_L298N_PINS_PREFIX } from './l298nPins.js';
import { ELEGOO_L1_SPEED_PREFIX } from './lesson1SpeedControl.js';
import { ELEGOO_L3_IR_CAR_PREFIX } from './lesson3IrCar.js';
import { ELEGOO_L3_IR_BLINK_PREFIX } from './lesson3IrBlink.js';
import { ELEGOO_L4_SERVO_DEBUG_PREFIX } from './lesson4ServoDebug.js';
import { ELEGOO_L4_OBSTACLE_CAR_PREFIX } from './lesson4ObstacleCar.js';
import { ELEGOO_L5_LINE_TRACK_PREFIX } from './lesson5LineTrack.js';
import { ELEGOO_L6_ROCKER_PREFIX } from '../elegooLesson6RockerPrefix.js';
import { ELEGOO_L6_SMARTCAR_CORE_PREFIX } from './lesson6SmartCarCore.js';

export const ELEGOO_PREFIXES = Object.freeze([
  {
    marker: '// elegoo_l298n_pins',
    prefix: ELEGOO_L298N_PINS_PREFIX,
    blockTypes: Object.freeze([
      'motor_dc_pair',
      'elegoo_l298n_left_step',
      'elegoo_l298n_right_step',
      'elegoo_l1_speed_control_setup',
      'elegoo_l1_speed_control_loop',
      'elegoo_bt_lesson2_car_setup',
      'elegoo_bt_lesson2_car_loop',
    ]),
  },
  {
    marker: '// elegoo_lesson1_speed',
    prefix: ELEGOO_L1_SPEED_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_l1_speed_control_setup',
      'elegoo_l1_speed_control_loop',
    ]),
  },
  {
    marker: '// elegoo_ir_lesson3_car',
    prefix: ELEGOO_L3_IR_CAR_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_ir_lesson3_car_setup',
      'elegoo_ir_lesson3_car_loop',
    ]),
  },
  {
    marker: '// elegoo_ir_lesson3_blink',
    prefix: ELEGOO_L3_IR_BLINK_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_ir_lesson3_blink_setup',
      'elegoo_ir_lesson3_blink_loop',
    ]),
  },
  {
    marker: '// elegoo_lesson4_obstacle_car',
    prefix: ELEGOO_L4_OBSTACLE_CAR_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_l4_obstacle_car_setup',
      'elegoo_l4_obstacle_car_loop',
    ]),
  },
  {
    marker: '// elegoo_lesson4_servo_debug',
    prefix: ELEGOO_L4_SERVO_DEBUG_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_l4_servo_debug_setup',
      'elegoo_l4_servo_debug_loop',
    ]),
  },
  {
    marker: '// elegoo_lesson5_line_track',
    prefix: ELEGOO_L5_LINE_TRACK_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_l5_line_track_setup',
      'elegoo_l5_line_track_loop',
    ]),
  },
  {
    marker: '// elegoo_lesson6_rocker',
    prefix: ELEGOO_L6_ROCKER_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_l6_rocker_setup',
      'elegoo_l6_rocker_loop',
    ]),
  },
  {
    marker: '// elegoo_lesson6_smartcar_core',
    prefix: ELEGOO_L6_SMARTCAR_CORE_PREFIX,
    blockTypes: Object.freeze([
      'elegoo_l6_smartcar_core_setup',
      'elegoo_l6_smartcar_core_loop',
    ]),
  },
]);

export {
  ELEGOO_L298N_PINS_PREFIX,
  ELEGOO_L1_SPEED_PREFIX,
  ELEGOO_L3_IR_CAR_PREFIX,
  ELEGOO_L3_IR_BLINK_PREFIX,
  ELEGOO_L4_SERVO_DEBUG_PREFIX,
  ELEGOO_L4_OBSTACLE_CAR_PREFIX,
  ELEGOO_L5_LINE_TRACK_PREFIX,
  ELEGOO_L6_ROCKER_PREFIX,
  ELEGOO_L6_SMARTCAR_CORE_PREFIX,
};
