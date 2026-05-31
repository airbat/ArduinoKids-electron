// Garde-fou XML pour les imports Blockly.
// - Refuse les documents trop volumineux (DoS du parser)
// - Refuse les DOCTYPE / ENTITY (XXE / billion laughs)
// - Exige une racine <xml> avec le bon xmlns Blockly

export const MAX_BLOCKLY_XML_BYTES = 512 * 1024; // 512 Ko
export const BLOCKLY_XMLNS = 'https://developers.google.com/blockly/xml';

export function assertSafeBlocklyXml(rawXml) {
  if (typeof rawXml !== 'string' || !rawXml.trim()) {
    throw new Error('XML Blockly vide ou invalide');
  }
  const byteLength = typeof Blob !== 'undefined' ? new Blob([rawXml]).size : rawXml.length;
  if (byteLength > MAX_BLOCKLY_XML_BYTES) {
    throw new Error(
      `XML Blockly trop volumineux (${byteLength} octets, max ${MAX_BLOCKLY_XML_BYTES})`,
    );
  }
  if (/<!DOCTYPE/i.test(rawXml)) {
    throw new Error('XML Blockly invalide : DOCTYPE interdit');
  }
  if (/<!ENTITY/i.test(rawXml)) {
    throw new Error('XML Blockly invalide : ENTITY interdit');
  }
  const trimmed = rawXml.trim();
  if (!/^<xml[\s>]/.test(trimmed)) {
    throw new Error('XML Blockly invalide : balise racine <xml> requise');
  }
  // Vérification souple du xmlns : accepte absence (ancien format Blockly)
  // mais refuse un xmlns explicite qui pointerait ailleurs.
  const xmlnsMatch = trimmed.match(/^<xml[^>]*\sxmlns\s*=\s*"([^"]*)"/);
  if (xmlnsMatch && xmlnsMatch[1] !== BLOCKLY_XMLNS) {
    throw new Error(`XML Blockly invalide : xmlns inattendu (${xmlnsMatch[1]})`);
  }
  return true;
}
