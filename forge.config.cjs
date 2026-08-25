const fs = require('node:fs/promises');
const path = require('node:path');
const { FusesPlugin } = require('@electron-forge/plugin-fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');
const { MakerZIP } = require('@electron-forge/maker-zip');
const { VitePlugin } = require('@electron-forge/plugin-vite');
const { copyArduinoResourcesForPlatform } = require('./scripts/arduino-cli-packaging.cjs');
const { parseBundleMode } = require('./scripts/bundle-mode.cjs');
const { MakerTarGz } = require('./scripts/maker-tar-gz.cjs');

const makers = [
  new MakerZIP({}, ['win32']),
  new MakerTarGz(),
];

module.exports = {
  packagerConfig: {
    asar: {
      // Le renderer Vite doit être hors asar pour que loadFile/file:// charge JS/CSS.
      unpack: '**/.vite/**',
    },
    // arduino-cli : copié par plateforme/arch dans afterCopy (pas tout l'arborescence).
    afterCopy: [
      (buildPath, _electronVersion, platform, arch, done) => {
        const resourcesDir = path.join(buildPath, '..');
        copyArduinoResourcesForPlatform(resourcesDir, platform, arch, parseBundleMode())
          .then(({ key, mode, runtimeCopied, libsCopied }) => {
            console.log(`[forge] arduino-cli embarqué pour ${key} (bundle=${mode}, runtime=${runtimeCopied}, libs=${libsCopied})`);
            done();
          })
          .catch(done);
      },
    ],
    // afterComplete : ajoute install.sh dans le dossier final Linux.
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
