import { describe, expect, it } from 'vitest';
import {
  asBoardList,
  boardFqbn,
  boardPortAddress,
  boardUsbFilter,
  DEFAULT_ARDUINOKIDS_FQBN,
  filterArduinoKidsBoards,
  preferredArduinoKidsFqbn,
} from './boardList';

describe('boardList', () => {
  it('déplie detected_ports (format arduino-cli actuel)', () => {
    const parsed = {
      detected_ports: [
        {
          port: { address: '/dev/ttyACM0', protocol: 'serial' },
          matching_boards: [{ name: 'Arduino Uno', fqbn: 'arduino:avr:uno' }],
        },
      ],
    };
    const list = asBoardList(parsed);
    expect(list).toHaveLength(1);
    expect(boardPortAddress(list[0])).toBe('/dev/ttyACM0');
    expect(boardFqbn(list[0])).toBe('arduino:avr:uno');
  });

  it('conserve un tableau legacy tel quel', () => {
    const parsed = [{ port: { address: '/dev/ttyUSB0' } }];
    expect(asBoardList(parsed)).toEqual(parsed);
    expect(boardPortAddress(parsed[0])).toBe('/dev/ttyUSB0');
  });

  it('lit un port fourni comme chaîne', () => {
    expect(boardPortAddress({ port: '/dev/ttyUSB0' })).toBe('/dev/ttyUSB0');
  });

  it('retourne une liste vide si le JSON est inattendu', () => {
    expect(asBoardList(null)).toEqual([]);
    expect(asBoardList({})).toEqual([]);
    expect(boardPortAddress(undefined)).toBe('');
  });

  it('ne garde que les ports série compatibles ArduinoKids', () => {
    const list = filterArduinoKidsBoards([
      {
        port: { address: '/dev/ttyACM0', protocol: 'serial' },
        matching_boards: [{ fqbn: 'arduino:avr:uno' }],
      },
      {
        port: { address: '/dev/ttyUSB0', protocol: 'serial' },
        matching_boards: [],
      },
      {
        port: { address: 'network', protocol: 'network' },
        matching_boards: [{ fqbn: 'arduino:avr:uno' }],
      },
      {
        port: { address: '/dev/ttyUSB1', protocol: 'serial' },
        matching_boards: [{ fqbn: 'esp32:esp32:esp32' }],
      },
    ]);
    expect(list.map(boardPortAddress)).toEqual(['/dev/ttyACM0', '/dev/ttyUSB0']);
  });

  it('préfère un FQBN ArduinoKids et lit les IDs USB', () => {
    const board = {
      port: {
        address: '/dev/ttyACM0',
        properties: { vid: '0x2341', pid: '0x0043' },
      },
      matching_boards: [
        { fqbn: 'esp32:esp32:esp32' },
        { fqbn: 'arduino:avr:nano' },
      ],
    };
    expect(preferredArduinoKidsFqbn(board)).toBe('arduino:avr:nano');
    expect(boardUsbFilter(board)).toEqual({ usbVendorId: 0x2341, usbProductId: 0x0043 });
    expect(preferredArduinoKidsFqbn({})).toBe(DEFAULT_ARDUINOKIDS_FQBN);
  });
});
