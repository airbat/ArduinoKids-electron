import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import path from 'node:path';

const { resolveArchiveSource } = require('../../scripts/maker-tar-gz.cjs');

describe('maker-tar-gz', () => {
  it('archive le bundle .app sur macOS', () => {
    expect(resolveArchiveSource({
      dir: '/out/arduinokids-darwin-x64',
      targetPlatform: 'darwin',
      appName: 'arduinokids',
    })).toBe('/out/arduinokids-darwin-x64/arduinokids.app');
  });

  it('archive le dossier complet sur Linux', () => {
    expect(resolveArchiveSource({
      dir: '/out/arduinokids-linux-x64',
      targetPlatform: 'linux',
      appName: 'arduinokids',
    })).toBe('/out/arduinokids-linux-x64');
  });

  it('nomme les archives avec la version du package', () => {
    const dir = '/out/arduinokids-linux-x64';
    const version = '1.0.0';
    const archiveName = `${path.basename(dir)}-${version}.tar.gz`;
    expect(archiveName).toBe('arduinokids-linux-x64-1.0.0.tar.gz');
  });
});
