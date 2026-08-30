/**
 * Broches L298N du Smart Robot Car V3 — partagées par les blocs moteur
 * (pair, roue gauche/droite, speed_control) pour éviter les `const int`
 * recopiés à chaque usage dans setup()/loop().
 */
export const ELEGOO_L298N_PINS_PREFIX = `// elegoo_l298n_pins
#define ENA 5
#define ENB 6
#define IN1 7
#define IN2 8
#define IN3 9
#define IN4 11

`;
