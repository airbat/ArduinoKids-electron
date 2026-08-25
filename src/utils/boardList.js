/**
 * Normalise la sortie JSON de `arduino-cli board list`.
 * Depuis arduino-cli 0.36, le tableau est wrappé sous `detected_ports`.
 */

export const DEFAULT_ARDUINOKIDS_FQBN = 'arduino:avr:uno';

export const ARDUINOKIDS_BOARDS = Object.freeze([
  { fqbn: 'arduino:avr:uno', name: 'Arduino Uno' },
  { fqbn: 'arduino:avr:nano', name: 'Arduino Nano' },
  { fqbn: 'arduino:avr:nano:cpu=atmega328old', name: 'Arduino Nano (ancien bootloader)' },
]);

const ARDUINOKIDS_FQBNS = new Set(ARDUINOKIDS_BOARDS.map((board) => board.fqbn));

export function asBoardList(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.detected_ports)) return parsed.detected_ports;
  return [];
}

export function boardPortAddress(board) {
  if (!board) return '';
  if (typeof board.port === 'string') return board.port;
  return board.port?.address || '';
}

export function boardFqbn(board) {
  return board?.matching_boards?.[0]?.fqbn || '';
}

export function isArduinoKidsFqbn(fqbn) {
  return ARDUINOKIDS_FQBNS.has(fqbn);
}

export function preferredArduinoKidsFqbn(board) {
  const matches = board?.matching_boards || [];
  const supported = matches.find((entry) => isArduinoKidsFqbn(entry?.fqbn));
  return supported?.fqbn || DEFAULT_ARDUINOKIDS_FQBN;
}

export function filterArduinoKidsBoards(boards) {
  return asBoardList(boards).filter((board) => {
    const protocol = board?.port?.protocol;
    if (protocol && protocol !== 'serial') return false;
    const matches = board?.matching_boards || [];
    if (matches.length === 0) return true;
    return matches.some((entry) => isArduinoKidsFqbn(entry?.fqbn));
  });
}

function parseUsbId(raw) {
  if (raw == null || raw === '') return undefined;
  const text = String(raw).trim();
  const value = text.startsWith('0x') || text.startsWith('0X')
    ? Number.parseInt(text.slice(2), 16)
    : Number.parseInt(text, 10);
  return Number.isFinite(value) ? value : undefined;
}

export function boardUsbFilter(board) {
  const properties = board?.port?.properties || {};
  const usbVendorId = parseUsbId(properties.vid);
  if (!usbVendorId) return null;
  const usbProductId = parseUsbId(properties.pid);
  return usbProductId ? { usbVendorId, usbProductId } : { usbVendorId };
}
