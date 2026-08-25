import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseBundleMode, DEFAULT_BUNDLE_MODE } = require('../../scripts/bundle-mode.cjs');

describe('parseBundleMode', () => {
  it('vaut netinstall par défaut', () => {
    expect(parseBundleMode({ env: {}, argv: [] })).toBe(DEFAULT_BUNDLE_MODE);
    expect(parseBundleMode({ env: {}, argv: [] })).toBe('netinstall');
  });

  it('lit ARDUINOKIDS_BUNDLE', () => {
    expect(parseBundleMode({ env: { ARDUINOKIDS_BUNDLE: 'full' }, argv: [] })).toBe('full');
  });

  it('priorise --bundle= sur la variable d’environnement', () => {
    expect(parseBundleMode({
      env: { ARDUINOKIDS_BUNDLE: 'netinstall' },
      argv: ['node', 'forge', '--bundle=full'],
    })).toBe('full');
  });

  it('refuse un mode inconnu', () => {
    expect(() => parseBundleMode({ env: { ARDUINOKIDS_BUNDLE: 'lite' }, argv: [] }))
      .toThrow(/invalide/);
  });
});
