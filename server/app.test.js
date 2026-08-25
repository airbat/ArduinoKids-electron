import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import { validateSerialConnect, validateSerialWrite, validateSketchPayload } from './validation.js';

function buildMockServices() {
  return {
    listBoards: vi.fn().mockResolvedValue([{ port: '/dev/ttyUSB0', fqbn: 'arduino:avr:uno' }]),
    compileSketch: vi.fn().mockResolvedValue({ stdout: 'ok', stderr: '' }),
    uploadSketch: vi.fn().mockResolvedValue({ stdout: 'uploaded', stderr: '' }),
  };
}

describe('server app', () => {
  it('health endpoint repond', async () => {
    const app = createApp(buildMockServices());
    const response = await request(app).get('/health').set('Host', 'localhost');
    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
  });

  it('compile endpoint valide le payload', async () => {
    const app = createApp(buildMockServices());
    const response = await request(app).post('/compile').set('Host', 'localhost').send({});
    expect(response.status).toBe(400);
  });

  it('upload endpoint appelle le service', async () => {
    const services = buildMockServices();
    const app = createApp(services);
    const response = await request(app).post('/upload').set('Host', 'localhost').send({
      sketch: 'void setup(){} void loop(){}',
      fqbn: 'arduino:avr:uno',
      port: '/dev/ttyUSB0',
    });
    expect(response.status).toBe(200);
    expect(services.uploadSketch).toHaveBeenCalledOnce();
    expect(response.body.ok).toBe(true);
  });
});

describe('validateSketchPayload', () => {
  it('accepte un payload minimal valide', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'void setup(){}', fqbn: 'arduino:avr:uno' }),
    ).not.toThrow();
  });

  it('refuse un fqbn commençant par --', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'void setup(){}', fqbn: '--config-file=/tmp/x' }),
    ).toThrow(/fqbn invalide/);
  });

  it('refuse un fqbn avec espaces', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'void setup(){}', fqbn: 'arduino avr uno' }),
    ).toThrow(/fqbn invalide/);
  });

  it('refuse un port hors whitelist', () => {
    expect(() =>
      validateSketchPayload(
        { sketch: 'void setup(){}', fqbn: 'arduino:avr:uno', port: '../../../etc/passwd' },
        true,
      ),
    ).toThrow(/port invalide/);
  });

  it('accepte /dev/ttyUSB0', () => {
    expect(() =>
      validateSketchPayload(
        { sketch: 'void setup(){}', fqbn: 'arduino:avr:uno', port: '/dev/ttyUSB0' },
        true,
      ),
    ).not.toThrow();
  });

  it('accepte COM3 (Windows)', () => {
    expect(() =>
      validateSketchPayload(
        { sketch: 'void setup(){}', fqbn: 'arduino:avr:uno', port: 'COM3' },
        true,
      ),
    ).not.toThrow();
  });

  it('refuse un sketch vide', () => {
    expect(() =>
      validateSketchPayload({ sketch: '   ', fqbn: 'arduino:avr:uno' }),
    ).toThrow(/sketch requis/);
  });

  it('refuse un sketch > 2 Mo', () => {
    expect(() =>
      validateSketchPayload({ sketch: 'x'.repeat(2 * 1024 * 1024 + 1), fqbn: 'arduino:avr:uno' }),
    ).toThrow(/sketch trop volumineux/);
  });
});

describe('validateSerialConnect', () => {
  it('accepte un port et un baud valides', () => {
    expect(() => validateSerialConnect({ port: '/dev/ttyACM0', baudRate: 9600 })).not.toThrow();
  });

  it('accepte un port macOS cu.usbserial', () => {
    expect(() => validateSerialConnect({
      port: '/dev/cu.usbserial-A1B2C3D4',
      baudRate: 9600,
    })).not.toThrow();
  });

  it('refuse un baud inconnu', () => {
    expect(() => validateSerialConnect({ port: '/dev/ttyACM0', baudRate: 123 })).toThrow(/baud/);
  });

  it('refuse un texte trop long', () => {
    expect(() => validateSerialWrite({ text: 'x'.repeat(501) })).toThrow(/trop long/);
  });
});
