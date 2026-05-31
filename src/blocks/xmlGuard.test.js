import { describe, expect, it } from 'vitest';
import { MAX_BLOCKLY_XML_BYTES, assertSafeBlocklyXml } from './xmlGuard';

const OK = '<xml xmlns="https://developers.google.com/blockly/xml"><block type="wait_ms"/></xml>';

describe('assertSafeBlocklyXml', () => {
  it('accepte un XML Blockly canonique', () => {
    expect(() => assertSafeBlocklyXml(OK)).not.toThrow();
  });

  it('accepte <xml> sans xmlns (ancien format)', () => {
    expect(() => assertSafeBlocklyXml('<xml><block type="x"/></xml>')).not.toThrow();
  });

  it('refuse un contenu vide', () => {
    expect(() => assertSafeBlocklyXml('')).toThrow(/vide|invalide/);
    expect(() => assertSafeBlocklyXml('   ')).toThrow(/vide|invalide/);
    expect(() => assertSafeBlocklyXml(null)).toThrow(/vide|invalide/);
  });

  it('refuse DOCTYPE', () => {
    expect(() => assertSafeBlocklyXml('<!DOCTYPE foo><xml></xml>')).toThrow(/DOCTYPE/);
  });

  it('refuse ENTITY', () => {
    expect(() => assertSafeBlocklyXml('<xml><!ENTITY x "y"></xml>')).toThrow(/ENTITY/);
  });

  it('refuse un xmlns étranger', () => {
    expect(() => assertSafeBlocklyXml('<xml xmlns="http://evil.example/ns"></xml>')).toThrow(/xmlns/);
  });

  it('refuse une racine non <xml>', () => {
    expect(() => assertSafeBlocklyXml('<html></html>')).toThrow(/racine/);
  });

  it('refuse un document trop volumineux', () => {
    const padding = 'a'.repeat(MAX_BLOCKLY_XML_BYTES + 10);
    expect(() => assertSafeBlocklyXml(`<xml>${padding}</xml>`)).toThrow(/volumineux/);
  });
});
