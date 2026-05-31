const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { MakerBase } = require('@electron-forge/maker-base');

function resolveArchiveSource({ dir, targetPlatform, appName }) {
  if (['darwin', 'mas'].includes(targetPlatform)) {
    return path.resolve(dir, `${appName}.app`);
  }
  return dir;
}

class MakerTarGz extends MakerBase {
  constructor() {
    super({}, ['darwin', 'linux']);
    this.name = 'tar-gz';
    this.requiredExternalBinaries = ['tar'];
  }

  isSupportedOnCurrentPlatform() {
    return this.externalBinariesExist();
  }

  async make({ dir, makeDir, appName, packageJSON, targetArch, targetPlatform }) {
    this.ensureExternalBinariesExist();

    const sourceDir = resolveArchiveSource({ dir, targetPlatform, appName });
    const archiveName = `${path.basename(dir)}-${packageJSON.version}.tar.gz`;
    const archivePath = path.resolve(makeDir, 'tar-gz', targetPlatform, targetArch, archiveName);

    await this.ensureFile(archivePath);

    const parent = path.dirname(sourceDir);
    const entry = path.basename(sourceDir);
    const result = spawnSync('tar', ['-czf', archivePath, '-C', parent, entry], {
      stdio: 'inherit',
    });

    if (result.status !== 0) {
      throw new Error(`Échec de création de l'archive tar.gz (code ${result.status ?? 'unknown'})`);
    }

    return [archivePath];
  }
}

module.exports = { MakerTarGz, resolveArchiveSource };
