export const tutorials = [
  {
    id: 'blink',
    name: 'Blink',
    description: 'Allume puis eteins la LED avec une attente.',
    requiredBlocks: ['led_builtin', 'wait_ms'],
  },
  {
    id: 'button',
    name: 'Bouton',
    description: 'Utilise un bloc conditionnel avec bouton.',
    requiredBlocks: ['if_then', 'button_pressed'],
  },
  {
    id: 'light_sensor',
    name: 'Capteur lumiere',
    description: 'Lis un capteur de lumiere et affiche sa valeur.',
    requiredBlocks: ['sensor_light', 'serial_print'],
  },
];

export function getMissingBlocks(xmlText, tutorial) {
  return tutorial.requiredBlocks.filter((blockType) => !xmlText.includes(`type="${blockType}"`));
}
