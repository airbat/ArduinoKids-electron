import { describe, expect, it } from 'vitest';
import { explainCliError } from './cliErrors.js';

describe('explainCliError', () => {
  it('explique un Permission denied sur /dev/ttyACM0', () => {
    const msg = explainCliError(
      'Command failed: arduino-cli upload',
      'OS error: cannot open port /dev/ttyACM0: Permission denied',
    );
    expect(msg).toMatch(/uucp/);
    expect(msg).toMatch(/dialout/);
  });

  it('explique l’absence de liblto_plugin.so', () => {
    const msg = explainCliError(
      'Command failed: arduino-cli compile',
      "avr-gcc-ar: Cannot find plugin 'liblto_plugin.so'",
    );
    expect(msg).toMatch(/liblto_plugin/);
    expect(msg).toMatch(/relance/i);
  });

  it('laisse les autres erreurs intactes', () => {
    expect(explainCliError('sketch trop volumineux')).toBe('sketch trop volumineux');
  });
});
