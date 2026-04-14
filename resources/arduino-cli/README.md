Placez les binaires arduino-cli dans cette arborescence:

- `resources/arduino-cli/linux/x64/arduino-cli`
- `resources/arduino-cli/linux/arm64/arduino-cli`
- `resources/arduino-cli/win32/x64/arduino-cli.exe`
- `resources/arduino-cli/win32/arm64/arduino-cli.exe`
- `resources/arduino-cli/darwin/x64/arduino-cli`
- `resources/arduino-cli/darwin/arm64/arduino-cli`

Le process Electron principal charge automatiquement le binaire selon `process.platform` et `process.arch`.
