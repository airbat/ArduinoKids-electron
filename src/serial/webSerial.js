const ALLOWED_BAUD_RATES = Object.freeze([
  300, 600, 1200, 2400, 4800, 9600, 14400, 19200, 28800, 38400, 57600, 74880, 115200, 230400,
]);

const ALLOWED_EOL = Object.freeze({
  NONE: '',
  CR: '\r',
  LF: '\n',
  CRLF: '\r\n',
});

export { ALLOWED_BAUD_RATES, ALLOWED_EOL };

export function pickGrantedSerialPort(ports, usbFilter) {
  if (!Array.isArray(ports) || ports.length === 0) return null;
  if (!usbFilter?.usbVendorId) return ports.length === 1 ? ports[0] : null;
  return ports.find((port) => {
    const info = typeof port.getInfo === 'function' ? port.getInfo() : {};
    if (info.usbVendorId !== usbFilter.usbVendorId) return false;
    if (usbFilter.usbProductId != null && info.usbProductId !== usbFilter.usbProductId) return false;
    return true;
  }) || null;
}

export class WebSerialClient {
  constructor() {
    this.port = null;
    this.writer = null;
    this.reader = null;
    this.keepReading = false;
    this._readPipePromise = null;
    this._writePipePromise = null;
    this._decoder = null;
    this._encoder = null;
  }

  isSupported() {
    return typeof navigator !== 'undefined' && !!navigator.serial;
  }

  async connect({ baudRate = 9600, onLine, usbFilter } = {}) {
    if (!this.isSupported()) {
      throw new Error('Web Serial API non supportee sur ce navigateur');
    }
    if (!ALLOWED_BAUD_RATES.includes(baudRate)) {
      throw new Error(`Baud rate non supporté : ${baudRate}`);
    }
    const granted = typeof navigator.serial.getPorts === 'function'
      ? await navigator.serial.getPorts()
      : [];
    this.port = pickGrantedSerialPort(granted, usbFilter)
      || await navigator.serial.requestPort(
        usbFilter?.usbVendorId ? { filters: [usbFilter] } : {},
      );
    await this.port.open({ baudRate });

    this._decoder = new TextDecoderStream();
    // IMPORTANT : on garde la promesse pour pouvoir l'attendre / attraper les erreurs
    // à la déconnexion et éviter un "unhandled rejection" quand la stream est fermée.
    this._readPipePromise = this.port.readable
      .pipeTo(this._decoder.writable)
      .catch(() => { /* swallow abort on disconnect */ });
    this.reader = this._decoder.readable.getReader();
    this.keepReading = true;
    this.readLoop(onLine).catch((error) => {
      console.warn('Serial readLoop erreur :', error);
    });

    this._encoder = new TextEncoderStream();
    this._writePipePromise = this._encoder.readable
      .pipeTo(this.port.writable)
      .catch(() => { /* swallow abort on disconnect */ });
    this.writer = this._encoder.writable.getWriter();
  }

  async readLoop(onLine) {
    let buffer = '';
    while (this.keepReading && this.reader) {
      const { value, done } = await this.reader.read();
      if (done) break;
      buffer += value || '';
      const parts = buffer.split(/\r?\n/);
      buffer = parts.pop() || '';
      for (const line of parts) {
        onLine?.(line);
      }
    }
  }

  async writeLine(text, eol = '\n') {
    if (!this.writer) throw new Error('Pas de port serie connecte');
    const suffix = typeof eol === 'string' && Object.values(ALLOWED_EOL).includes(eol) ? eol : '\n';
    await this.writer.write(`${text}${suffix}`);
  }

  async disconnect() {
    this.keepReading = false;

    try { await this.reader?.cancel(); } catch { /* ignore */ }
    try { this.reader?.releaseLock(); } catch { /* ignore */ }

    try { await this.writer?.close(); } catch { /* ignore */ }
    try { this.writer?.releaseLock(); } catch { /* ignore */ }

    // Attendre la fin des pipes avant de fermer le port pour libérer la ressource.
    try { await this._readPipePromise; } catch { /* ignore */ }
    try { await this._writePipePromise; } catch { /* ignore */ }

    try { await this.port?.close(); } catch { /* ignore */ }

    this.port = null;
    this.writer = null;
    this.reader = null;
    this._decoder = null;
    this._encoder = null;
    this._readPipePromise = null;
    this._writePipePromise = null;
  }
}

export const webSerialClient = new WebSerialClient();
