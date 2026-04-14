import * as Blockly from 'blockly/core';

/** Broches numériques 0–53 (Uno / Mega…). */
const MAX_DIGITAL_PIN = 53;
/** Entrées analogiques A0–A15. */
const MAX_ANALOG_CHANNEL = 15;

/**
 * Valide une broche numérique ou une entrée analogique utilisée en numérique (ex. A4, A5).
 * @param {string|null|undefined} text
 * @returns {string|null}
 */
export function validateDigitalOrAnalogPin(text) {
  const t = String(text ?? '').trim();
  if (!t) return null;
  if (/^\d+$/.test(t)) {
    const n = parseInt(t, 10);
    if (n >= 0 && n <= MAX_DIGITAL_PIN) return String(n);
    return null;
  }
  const m = t.match(/^A(\d+)$/i);
  if (m) {
    const n = parseInt(m[1], 10);
    if (n >= 0 && n <= MAX_ANALOG_CHANNEL) return `A${n}`;
    return null;
  }
  return null;
}

/**
 * Canal analogique : 0–15 ou A0–A15 (pour analogRead).
 * @param {string|null|undefined} text
 * @returns {string|null}
 */
export function validateAnalogChannelPin(text) {
  const t = String(text ?? '').trim();
  if (!t) return null;
  if (/^\d+$/.test(t)) {
    const n = parseInt(t, 10);
    if (n >= 0 && n <= MAX_ANALOG_CHANNEL) return String(n);
    return null;
  }
  const m = t.match(/^A(\d+)$/i);
  if (m) {
    const n = parseInt(m[1], 10);
    if (n >= 0 && n <= MAX_ANALOG_CHANNEL) return `A${n}`;
    return null;
  }
  return null;
}

/**
 * @param {string} [defaultValue]
 */
export function createDigitalPinField(defaultValue = '13') {
  return new Blockly.FieldTextInput(String(defaultValue), validateDigitalOrAnalogPin);
}

/**
 * @param {string} [defaultValue]
 */
export function createAnalogChannelField(defaultValue = '0') {
  return new Blockly.FieldTextInput(String(defaultValue), validateAnalogChannelPin);
}

/** Expression C pour pinMode / digitalRead / digitalWrite / PWM / tone / servo… */
export function codePinExpression(raw) {
  const t = String(raw ?? '0').trim();
  const m = t.match(/^A(\d+)$/i);
  if (m) return `A${m[1]}`;
  if (/^\d+$/.test(t)) return t;
  return '0';
}

/** Argument de analogRead() : accepte "4" ou "A4" → toujours A4. */
export function codeAnalogReadArgument(raw) {
  const t = String(raw ?? '0').trim();
  const m = t.match(/^A(\d+)$/i);
  if (m) return `A${m[1]}`;
  if (/^\d+$/.test(t)) return `A${t}`;
  return 'A0';
}
