import { afterEach, describe, expect, it, vi } from 'vitest';
import { connectCliSerial, isCliSerialAvailable } from './serialApi';

describe('serialApi', () => {
  afterEach(() => {
    delete window.arduinoKids;
  });

  it('signale le bridge absent hors Electron', () => {
    expect(isCliSerialAvailable()).toBe(false);
  });

  it('connecte via le bridge Electron', async () => {
    window.arduinoKids = {
      serial: {
        connect: vi.fn().mockResolvedValue({ ok: true }),
      },
    };
    expect(isCliSerialAvailable()).toBe(true);
    await connectCliSerial({ port: '/dev/ttyACM0', baudRate: 9600 });
    expect(window.arduinoKids.serial.connect).toHaveBeenCalledWith({
      port: '/dev/ttyACM0',
      baudRate: 9600,
    });
  });
});
