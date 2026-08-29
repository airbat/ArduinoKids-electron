import { describe, expect, it } from 'vitest';
import { getDictionary, t } from './index';

describe('i18n', () => {
  it('charge les 4 locales prevues', () => {
    expect(getDictionary('fr').ui.examples).toBeDefined();
    expect(getDictionary('en').ui.examples).toBeDefined();
    expect(getDictionary('es').ui.examples).toBeDefined();
    expect(getDictionary('de').ui.examples).toBeDefined();
  });

  it('fallback sur la locale par defaut', () => {
    expect(t('xx', 'ui.examples')).toBe('Exemples');
    expect(t('fr', 'ui.inconnue')).toBe('ui.inconnue');
  });

  it('resout les cles i18n imbriquees (categories exemples)', () => {
    expect(t('fr', 'examples.cat.led')).toContain('LED');
    expect(t('en', 'examples.cat.displays')).toContain('Displays');
    expect(t('fr', 'examples.docs')).toMatch(/documentation/i);
    expect(t('en', 'examples.docs')).toMatch(/documentation/i);
    expect(t('fr', 'examples.docsManuals')).toMatch(/manuel/i);
    expect(t('fr', 'examples.docsLessons')).toMatch(/leçon/i);
    expect(t('en', 'examples.docsDatasheets')).toMatch(/datasheet/i);
    expect(t('fr', 'examples.starter.v1')).toMatch(/V1/i);
    expect(t('fr', 'examples.starter.v2')).toMatch(/V2/i);
    expect(t('fr', 'examples.docsFaq')).toMatch(/FAQ/i);
  });

  it('traduit l’onglet Carte dans les 4 locales', () => {
    expect(t('fr', 'ui.tabBoard')).toBe('Carte');
    expect(t('en', 'ui.tabBoard')).toBe('Board');
    expect(t('es', 'ui.tabBoard')).toBe('Placa');
    expect(t('de', 'ui.tabBoard')).toBe('Platine');
  });
});
