const MAX_SKETCH_SIZE = 2 * 1024 * 1024;

/** Lettres, chiffres, ':', '.', '-', '_' */
const FQBN_RE = /^[-A-Za-z0-9_:.]+$/;

/** /dev/tty* ou /dev/cu* (Linux/macOS) ou COMn (Windows) */
const PORT_RE = /^(\/dev\/(tty|cu)[\w.-]+|COM\d{1,4})$/;

const SERIAL_WRITE_MAX = 500;

const ALLOWED_BAUD_RATES = new Set([
  300, 600, 1200, 2400, 4800, 9600, 14400, 19200, 28800, 38400, 57600, 74880, 115200, 230400,
]);

export function validatePort(port) {
  if (typeof port !== 'string' || !PORT_RE.test(port)) {
    throw new Error('port invalide — exemples : /dev/ttyUSB0, COM3');
  }
}

export function validateSerialConnect(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Payload invalide');
  }
  validatePort(payload.port);
  const baudRate = Number(payload.baudRate);
  if (!ALLOWED_BAUD_RATES.has(baudRate)) {
    throw new Error('baud rate invalide');
  }
}

export function validateSerialWrite(payload) {
  if (!payload || typeof payload.text !== 'string') {
    throw new Error('texte invalide');
  }
  if (payload.text.length > SERIAL_WRITE_MAX) {
    throw new Error('texte trop long');
  }
}

export function validateSketchPayload(payload, requirePort = false) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Payload invalide');
  }
  const { sketch, fqbn, port } = payload;

  if (typeof sketch !== 'string' || sketch.trim().length === 0) {
    throw new Error('sketch requis');
  }
  if (sketch.length > MAX_SKETCH_SIZE) {
    throw new Error('sketch trop volumineux (max 2 Mo)');
  }

  if (fqbn != null) {
    if (typeof fqbn !== 'string' || !FQBN_RE.test(fqbn) || fqbn.startsWith('-')) {
      throw new Error('fqbn invalide — caractères autorisés : lettres, chiffres, : . - _');
    }
  }

  if (requirePort) {
    validatePort(port);
  }
}
