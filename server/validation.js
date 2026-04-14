const MAX_SKETCH_SIZE = 2 * 1024 * 1024;

/** Lettres, chiffres, ':', '.', '-', '_' */
const FQBN_RE = /^[-A-Za-z0-9_:.]+$/;

/** /dev/tty* ou /dev/cu* (Linux/macOS) ou COMn (Windows) */
const PORT_RE = /^(\/dev\/(tty|cu)[A-Za-z0-9]+|COM\d+)$/;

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
    if (typeof port !== 'string' || !PORT_RE.test(port)) {
      throw new Error('port invalide — exemples : /dev/ttyUSB0, COM3');
    }
  }
}
