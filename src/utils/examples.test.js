import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleCategories, examples } from './examples';

function findCategory(categories, id) {
  for (const cat of categories) {
    if (cat.id === id) return cat;
    if (cat.children?.length) {
      const nested = findCategory(cat.children, id);
      if (nested) return nested;
    }
  }
  return undefined;
}

function publicPathFromDocUrl(docUrl) {
  const relative = String(docUrl).replace(/^(\.\/|\/)/, '');
  return resolve(process.cwd(), 'public', relative);
}

function collectExamples(cat) {
  if (cat.examples?.length) return cat.examples;
  return (cat.children ?? []).flatMap(collectExamples);
}

describe('exemples Smart Car V3 — documentation officielle', () => {
  const group = findCategory(exampleCategories, 'elegoo-smart-car');
  const docs = findCategory(exampleCategories, 'elegoo-smart-car-docs');
  const manuals = findCategory(exampleCategories, 'elegoo-smart-car-docs-manuals');
  const lessons = findCategory(exampleCategories, 'elegoo-smart-car-docs-lessons');
  const datasheets = findCategory(exampleCategories, 'elegoo-smart-car-docs-datasheets');

  it('ajoute une rubrique documentation dans le set Smart Car', () => {
    expect(group).toBeDefined();
    expect(docs).toBeDefined();
    expect(group.children.map((c) => c.id)).toContain('elegoo-smart-car-docs');
    expect(docs.children.map((c) => c.id)).toEqual([
      'elegoo-smart-car-docs-manuals',
      'elegoo-smart-car-docs-lessons',
      'elegoo-smart-car-docs-datasheets',
    ]);
    expect(datasheets.examples.length).toBeGreaterThanOrEqual(12);
  });

  it('embarque les manuels utilisateur FR/EN et le dépannage', () => {
    const ids = manuals.examples.map((ex) => ex.id);
    expect(ids).toEqual(['doc-manual-fr', 'doc-manual-en', 'doc-troubleshooting']);
  });

  it('embarque les leçons officielles 0–6 en FR et EN', () => {
    const ids = lessons.examples.map((ex) => ex.id);
    expect(ids).toContain('doc-lesson-0-win-fr');
    expect(ids).toContain('doc-lesson-0-mac-en');
    expect(ids).toContain('doc-lesson-1-fr');
    expect(ids).toContain('doc-lesson-1-en');
    expect(ids).toContain('doc-lesson-2-fr');
    expect(ids).toContain('doc-lesson-3-faq');
    expect(ids).toContain('doc-lesson-6-fr');
    expect(ids).toContain('doc-lesson-6-en');
    expect(ids.filter((id) => /^doc-lesson-[1-6]-(fr|en)$/.test(id))).toHaveLength(12);
  });

  it('chaque fiche doc pointe vers un fichier embarqué, sans XML Blockly', () => {
    for (const ex of collectExamples(docs)) {
      expect(ex.xml, ex.id).toBeUndefined();
      expect(ex.docUrl, ex.id).toMatch(/docs\/elegoo-smart-car-v3\//);
      expect(existsSync(publicPathFromDocUrl(ex.docUrl)), `${ex.id} → ${ex.docUrl}`).toBe(true);
    }
  });

  it('la liste plate des exemples Blockly ignore les datasheets', () => {
    expect(examples.some((ex) => ex.docUrl)).toBe(false);
    expect(examples.every((ex) => typeof ex.xml === 'string')).toBe(true);
  });
});

describe('exemples Starter Kit — V1 / V2 + documentation officielle', () => {
  const group = findCategory(exampleCategories, 'elegoo-starter-kit-uno');
  const v1 = findCategory(exampleCategories, 'elegoo-starter-v1');
  const v2 = findCategory(exampleCategories, 'elegoo-starter-v2');
  const v1Docs = findCategory(exampleCategories, 'elegoo-starter-v1-docs');
  const v2Docs = findCategory(exampleCategories, 'elegoo-starter-v2-docs');
  const v1Manuals = findCategory(exampleCategories, 'elegoo-starter-v1-docs-manuals');
  const v1Faq = findCategory(exampleCategories, 'elegoo-starter-v1-docs-faq');
  const v1Datasheets = findCategory(exampleCategories, 'elegoo-starter-v1-docs-datasheets');
  const v2Part1 = findCategory(exampleCategories, 'elegoo-starter-v2-docs-part1');
  const v2Part2 = findCategory(exampleCategories, 'elegoo-starter-v2-docs-part2');
  const v2Part3 = findCategory(exampleCategories, 'elegoo-starter-v2-docs-part3');
  const v2Part4 = findCategory(exampleCategories, 'elegoo-starter-v2-docs-part4');
  const v2Faq = findCategory(exampleCategories, 'elegoo-starter-v2-docs-faq');
  const v2Datasheets = findCategory(exampleCategories, 'elegoo-starter-v2-docs-datasheets');

  it('présente le Starter Kit comme deux kits V1 et V2', () => {
    expect(group).toBeDefined();
    expect(group.children.map((c) => c.id)).toEqual(['elegoo-starter-v1', 'elegoo-starter-v2']);
    expect(v1.children[0].id).toBe('elegoo-starter-v1-docs');
    expect(v1.children.map((c) => c.id)).toContain('starter-uno-l02-l08');
    expect(v2.children.map((c) => c.id)).toEqual(['elegoo-starter-v2-docs']);
  });

  it('conserve les exemples Blockly V1 sous le kit V1', () => {
    expect(examples.some((ex) => ex.id === 'starter-uno-l02-blink')).toBe(true);
    expect(examples.some((ex) => ex.id === 'starter-uno-l33-encoder')).toBe(true);
  });

  it('embarque le tutoriel V1 FR/EN, la FAQ et les datasheets', () => {
    expect(v1Docs.children.map((c) => c.id)).toEqual([
      'elegoo-starter-v1-docs-manuals',
      'elegoo-starter-v1-docs-faq',
      'elegoo-starter-v1-docs-datasheets',
    ]);
    expect(v1Manuals.examples.map((ex) => ex.id)).toEqual([
      'doc-starter-v1-manual-fr',
      'doc-starter-v1-manual-en',
    ]);
    expect(v1Faq.examples.length).toBeGreaterThanOrEqual(3);
    expect(v1Datasheets.examples.length).toBeGreaterThanOrEqual(40);
  });

  it('embarque les leçons officielles V2 FR/EN par partie', () => {
    expect(v2Docs.children.map((c) => c.id)).toEqual([
      'elegoo-starter-v2-docs-part1',
      'elegoo-starter-v2-docs-part2',
      'elegoo-starter-v2-docs-part3',
      'elegoo-starter-v2-docs-part4',
      'elegoo-starter-v2-docs-faq',
      'elegoo-starter-v2-docs-datasheets',
    ]);
    const part1Ids = v2Part1.examples.map((ex) => ex.id);
    expect(part1Ids).toContain('doc-starter-v2-1.1-fr');
    expect(part1Ids).toContain('doc-starter-v2-1.1-en');
    expect(v2Part2.examples.length).toBeGreaterThanOrEqual(40);
    expect(v2Part3.examples.length).toBeGreaterThanOrEqual(16);
    expect(v2Part4.examples.length).toBeGreaterThanOrEqual(16);
    expect(v2Faq.examples.length).toBeGreaterThanOrEqual(2);
    expect(v2Datasheets.examples.length).toBeGreaterThanOrEqual(40);
  });

  it('chaque fiche Starter Kit pointe vers un fichier embarqué, sans XML Blockly', () => {
    for (const ex of [...collectExamples(v1Docs), ...collectExamples(v2Docs)]) {
      expect(ex.xml, ex.id).toBeUndefined();
      expect(ex.docUrl, ex.id).toMatch(/docs\/elegoo-starter-kit-v[12]\//);
      expect(existsSync(publicPathFromDocUrl(ex.docUrl)), `${ex.id} → ${ex.docUrl}`).toBe(true);
    }
  });
});
