import { describe, expect, it } from 'vitest';
import { asBoardList, boardFqbn, boardPortAddress } from './boardList';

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
});
