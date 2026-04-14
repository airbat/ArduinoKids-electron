import { describe, it, expect } from 'vitest';
import { normalizeError } from './ipcHelpers.js';

describe('normalizeError', () => {
  it('extrait le message d\'une Error', () => {
    expect(normalizeError(new Error('boom'))).toEqual({
      ok: false, error: 'boom', stderr: '', stdout: '',
    });
  });

  it('convertit une string en message d\'erreur', () => {
    expect(normalizeError('oops')).toEqual({
      ok: false, error: 'oops', stderr: '', stdout: '',
    });
  });

  it('propage stderr si présente sur l\'objet error', () => {
    const err = Object.assign(new Error('fail'), { stderr: 'compile error line 3' });
    expect(normalizeError(err).stderr).toBe('compile error line 3');
  });

  it('retourne stderr vide si absente', () => {
    expect(normalizeError(new Error('x')).stderr).toBe('');
  });
});
