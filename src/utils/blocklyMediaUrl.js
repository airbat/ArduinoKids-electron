/** URL de base des assets Blockly (sprites, sons) servis localement via public/blockly-media/. */
export function getBlocklyMediaUrl() {
  const base = import.meta.env.BASE_URL ?? './';
  return `${base}blockly-media/`;
}
