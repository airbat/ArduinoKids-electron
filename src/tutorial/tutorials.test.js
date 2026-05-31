import { describe, expect, it } from 'vitest';
import { getMissingBlocks, tutorials } from './tutorials';

describe('tutorial validations', () => {
  it('detecte les blocs manquants', () => {
    const xml = '<xml><block type="led_builtin"></block></xml>';
    const missing = getMissingBlocks(xml, tutorials[0]);
    expect(missing).toContain('wait_ms');
    expect(missing).not.toContain('led_builtin');
  });

  it('valide une etape complete', () => {
    const xml =
      '<xml><block type="led_builtin"></block><block type="wait_ms"></block></xml>';
    const missing = getMissingBlocks(xml, tutorials[0]);
    expect(missing).toHaveLength(0);
  });

  it('ne se laisse pas berner par un type cite dans un champ texte', () => {
    const xml =
      '<xml><block type="text"><field name="TEXT">type="wait_ms"</field></block></xml>';
    const missing = getMissingBlocks(xml, tutorials[0]);
    expect(missing).toEqual(expect.arrayContaining(['led_builtin', 'wait_ms']));
  });

  it('ignore les types apparaissant uniquement dans des commentaires', () => {
    const xml =
      '<xml><!-- type="led_builtin" --><block type="if_then"></block></xml>';
    const missing = getMissingBlocks(xml, tutorials[1]);
    expect(missing).toEqual(['button_pressed']);
  });

  it('reconnait aussi les blocs declares en <shadow>', () => {
    const xml =
      '<xml><block type="led_builtin"></block><shadow type="wait_ms"></shadow></xml>';
    const missing = getMissingBlocks(xml, tutorials[0]);
    expect(missing).toHaveLength(0);
  });

  it('renvoie tous les blocs requis si le XML est vide', () => {
    expect(getMissingBlocks('', tutorials[0])).toEqual(['led_builtin', 'wait_ms']);
    expect(getMissingBlocks('   ', tutorials[0])).toEqual(['led_builtin', 'wait_ms']);
  });

  it('renvoie tous les blocs requis pour un XML invalide', () => {
    const missing = getMissingBlocks('<xml><block type="led_builtin"', tutorials[0]);
    expect(missing).toEqual(['led_builtin', 'wait_ms']);
  });

  it('renvoie [] si le tutoriel n a pas de blocs requis', () => {
    expect(getMissingBlocks('<xml/>', { id: 'x' })).toEqual([]);
    expect(getMissingBlocks('<xml/>', { id: 'x', requiredBlocks: [] })).toEqual([]);
  });
});
