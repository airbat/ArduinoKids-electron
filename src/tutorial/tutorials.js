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

/**
 * Retourne la liste des types de blocs requis par le tutoriel qui n'apparaissent
 * pas dans le workspace XML. La détection passe par un parser DOM (et non un
 * `includes` textuel), ce qui :
 *
 * - empêche un commentaire ou une chaîne du XML d'être confondu avec un bloc,
 * - tolère les variantes d'espaces ou d'attributs autour de `type="..."`,
 * - retourne tous les blocs requis si le XML est invalide ou vide.
 *
 * Fonctionne aussi bien dans le navigateur (DOMParser global) que sous Node /
 * Vitest (jsdom fournit un DOMParser).
 */
export function getMissingBlocks(xmlText, tutorial) {
  const required = Array.isArray(tutorial?.requiredBlocks) ? tutorial.requiredBlocks : [];
  if (required.length === 0) return [];

  if (typeof xmlText !== 'string' || xmlText.trim().length === 0) {
    return [...required];
  }

  if (typeof DOMParser === 'undefined') {
    return required.filter((type) => !xmlText.includes(`type="${type}"`));
  }

  let doc;
  try {
    doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  } catch {
    return [...required];
  }

  if (!doc || doc.getElementsByTagName('parsererror').length > 0) {
    return [...required];
  }

  const presentTypes = new Set();
  for (const tag of ['block', 'shadow']) {
    const nodes = doc.getElementsByTagName(tag);
    for (const node of nodes) {
      const t = node.getAttribute('type');
      if (t) presentTypes.add(t);
    }
  }

  return required.filter((type) => !presentTypes.has(type));
}
