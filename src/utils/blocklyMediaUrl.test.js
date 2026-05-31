import { describe, expect, it } from 'vitest';
import { getBlocklyMediaUrl } from './blocklyMediaUrl.js';

describe('getBlocklyMediaUrl', () => {
  it('pointe vers le dossier local blockly-media', () => {
    expect(getBlocklyMediaUrl()).toMatch(/blockly-media\/$/);
  });
});
