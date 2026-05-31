Placez les binaires arduino-cli dans cette arborescence:

- `resources/arduino-cli/linux/x64/arduino-cli`
- `resources/arduino-cli/linux/arm64/arduino-cli`
- `resources/arduino-cli/win32/x64/arduino-cli.exe`
- `resources/arduino-cli/darwin/x64/arduino-cli`
- `resources/arduino-cli/darwin/arm64/arduino-cli`

Le process Electron principal charge automatiquement le binaire selon `process.platform` et `process.arch`.

## Build

Tous les binaires peuvent rester dans ce dossier (sources de développement). Lors du packaging (`npm run build` / `npm run make`), **seul le binaire de la plateforme/arch cible** est copié dans le paquet final.

Avant chaque build, exécutez (ou laissez le hook `prebuild` le faire) :

```bash
npm run compute:cli-checksums
```
