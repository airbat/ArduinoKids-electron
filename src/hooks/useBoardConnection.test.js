import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchBoards } from '../api/flashApi';
import { useBoardConnection } from './useBoardConnection';

vi.mock('../api/flashApi', () => ({
  fetchBoards: vi.fn(),
}));

describe('useBoardConnection', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('filtre et sélectionne la première carte ArduinoKids détectée', async () => {
    fetchBoards.mockResolvedValue({
      ok: true,
      boards: {
        detected_ports: [
          {
            port: { address: '/dev/ttyACM0', protocol: 'serial', properties: { vid: '0x2341', pid: '0x0043' } },
            matching_boards: [{ fqbn: 'arduino:avr:uno' }],
          },
          {
            port: { address: '/dev/ttyUSB1', protocol: 'serial' },
            matching_boards: [{ fqbn: 'esp32:esp32:esp32' }],
          },
        ],
      },
    });

    const { result } = renderHook(() => useBoardConnection());
    await act(async () => {
      await result.current.detect();
    });

    expect(result.current.port).toBe('/dev/ttyACM0');
    expect(result.current.fqbn).toBe('arduino:avr:uno');
    expect(result.current.boards).toHaveLength(1);
    expect(result.current.usbFilter).toEqual({ usbVendorId: 0x2341, usbProductId: 0x0043 });
  });
});
