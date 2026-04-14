import { describe, expect, it } from 'vitest';
import { getMissingBlocks, tutorials } from './tutorials';

describe('tutorial validations', () => {
  it('detecte les blocs manquants', () => {
    const xml = '<xml><block type="led_builtin"></block></xml>';
    const missing = getMissingBlocks(xml, tutorials[0]);
    expect(missing).toContain('wait_ms');
  });

  it('valide une etape complete', () => {
    const xml = '<xml><block type="led_builtin"></block><block type="wait_ms"></block></xml>';
    const missing = getMissingBlocks(xml, tutorials[0]);
    expect(missing).toHaveLength(0);
  });
});
