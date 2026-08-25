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

  it('laisse les autres erreurs intactes', () => {
    expect(explainCliError('sketch trop volumineux')).toBe('sketch trop volumineux');
  });
});
