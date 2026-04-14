import { describe, expect, it } from 'vitest';
import {
  codeAnalogReadArgument,
  codePinExpression,
  validateAnalogChannelPin,
  validateDigitalOrAnalogPin,
} from './pinFields';

describe('pinFields', () => {
  it('valide les broches numeriques et A0-A15', () => {
    expect(validateDigitalOrAnalogPin('13')).toBe('13');
    expect(validateDigitalOrAnalogPin('a4')).toBe('A4');
    expect(validateDigitalOrAnalogPin('A15')).toBe('A15');
    expect(validateDigitalOrAnalogPin('99')).toBeNull();
    expect(validateDigitalOrAnalogPin('A99')).toBeNull();
    expect(validateDigitalOrAnalogPin('foo')).toBeNull();
  });

  it('valide les canaux analogiques 0-15 et A0-A15', () => {
    expect(validateAnalogChannelPin('5')).toBe('5');
    expect(validateAnalogChannelPin('A5')).toBe('A5');
    expect(validateAnalogChannelPin('16')).toBeNull();
    expect(validateAnalogChannelPin('52')).toBeNull();
  });

  it('genere les expressions C correctes', () => {
    expect(codePinExpression('4')).toBe('4');
    expect(codePinExpression('A4')).toBe('A4');
    expect(codeAnalogReadArgument('4')).toBe('A4');
    expect(codeAnalogReadArgument('A4')).toBe('A4');
  });
});
