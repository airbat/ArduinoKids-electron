const VALID_BUNDLE_MODES = new Set(['netinstall', 'full']);
const DEFAULT_BUNDLE_MODE = 'netinstall';
const BUNDLE_MODE_FILE = 'bundle-mode.json';

function parseBundleMode({ env = process.env, argv = process.argv } = {}) {
  const fromArg = argv.find((arg) => arg.startsWith('--bundle='));
  const raw = String(
    fromArg ? fromArg.slice('--bundle='.length) : (env.ARDUINOKIDS_BUNDLE || DEFAULT_BUNDLE_MODE),
  ).trim().toLowerCase();
  if (!VALID_BUNDLE_MODES.has(raw)) {
    throw new Error(`Mode de bundle invalide : "${raw}" (attendu : netinstall | full)`);
  }
  return raw;
}

module.exports = {
  VALID_BUNDLE_MODES,
  DEFAULT_BUNDLE_MODE,
  BUNDLE_MODE_FILE,
  parseBundleMode,
};
