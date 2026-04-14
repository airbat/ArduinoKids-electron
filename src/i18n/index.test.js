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
  });
});
