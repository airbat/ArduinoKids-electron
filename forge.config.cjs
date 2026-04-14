const fs = require('node:fs/promises');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { FusesPlugin } = require('@electron-forge/plugin-fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');
const { MakerSquirrel } = require('@electron-forge/maker-squirrel');
const { MakerZIP } = require('@electron-forge/maker-zip');
const { MakerDeb } = require('@electron-forge/maker-deb');
const { MakerRpm } = require('@electron-forge/maker-rpm');
const { VitePlugin } = require('@electron-forge/plugin-vite');

function hasBinary(binaryName) {
  return spawnSync('which', [binaryName], { stdio: 'ignore' }).status === 0;
}

const makers = [
  new MakerSquirrel({}),
  new MakerZIP({}, ['darwin', 'linux']),
];

if (hasBinary('dpkg') && hasBinary('fakeroot')) {
  makers.push(new MakerDeb({}));
}

if (hasBinary('rpmbuild')) {
  makers.push(new MakerRpm({}));
}

module.exports = {
  packagerConfig: {
    asar: true,
    extraResource: [
      path.resolve(__dirname, 'resources/arduino-cli'),
      path.resolve(__dirname, 'resources/arduino-cli-checksums.json'),
    ],
    // afterCopy cible resources/app (staging) ; afterComplete = dossier final (zip Linux).
    afterComplete: [
      (finalPath, _electronVersion, platform, _arch, done) => {
        if (platform !== 'linux') {
          done();
          return;
        }
        const src = path.resolve(__dirname, 'scripts/install-linux.sh');
        const dest = path.join(finalPath, 'install.sh');
        fs.copyFile(src, dest)
          .then(() => fs.chmod(dest, 0o755))
          .then(() => done())
          .catch(done);
      },
    ],
  },
  rebuildConfig: {},
  makers,
  plugins: [
    new VitePlugin({
      build: [
        {
          entry: 'electron/main.js',
          config: 'vite.main.config.js',
          target: 'main',
        },
        {
          entry: 'electron/preload.js',
          config: 'vite.preload.config.js',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.config.js',
        },
      ],
    }),
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
      [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
    }),
  ],
};
