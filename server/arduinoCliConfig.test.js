import { describe, expect, it } from 'vitest';
import { arduinoCliYaml, yamlQuotePath } from './arduinoCliConfig.js';

describe('arduinoCliYaml', () => {
  it('génère un yaml directories', () => {
    const yaml = arduinoCliYaml({
      dataDir: '/tmp/data',
      userDir: '/tmp/user',
      downloadsDir: '/tmp/dl',
    });
    expect(yaml).toContain('data: /tmp/data');
    expect(yaml).toContain('user: /tmp/user');
    expect(yaml).toContain('downloads: /tmp/dl');
  });

  it('quote les chemins avec espaces', () => {
    expect(yamlQuotePath('/home/jean dupont/data')).toBe('"/home/jean dupont/data"');
  });
});
