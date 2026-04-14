export class WebSerialClient {
  constructor() {
    this.port = null;
    this.writer = null;
    this.reader = null;
    this.keepReading = false;
  }

  isSupported() {
    return typeof navigator !== 'undefined' && !!navigator.serial;
  }

  async connect({ baudRate = 9600, onLine }) {
    if (!this.isSupported()) {
      throw new Error('Web Serial API non supportee sur ce navigateur');
    }
    this.port = await navigator.serial.requestPort();
    await this.port.open({ baudRate });

    const decoder = new TextDecoderStream();
    this.port.readable.pipeTo(decoder.writable);
    const inputStream = decoder.readable;
    this.reader = inputStream.getReader();
    this.keepReading = true;
    this.readLoop(onLine);

    const encoder = new TextEncoderStream();
    encoder.readable.pipeTo(this.port.writable);
    this.writer = encoder.writable.getWriter();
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

  async writeLine(text) {
    if (!this.writer) throw new Error('Pas de port serie connecte');
    await this.writer.write(`${text}\n`);
  }

  async disconnect() {
    this.keepReading = false;
    try {
      await this.reader?.cancel();
    } catch {
      // ignore
    }
    try {
      this.reader?.releaseLock();
      this.writer?.releaseLock();
      await this.port?.close();
    } catch {
      // ignore
    } finally {
      this.port = null;
      this.writer = null;
      this.reader = null;
    }
  }
}

export const webSerialClient = new WebSerialClient();
