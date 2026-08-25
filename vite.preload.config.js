import { defineConfig } from 'vite';

/** Forge pose encore inlineDynamicImports ; Vite 8 / Rolldown veut codeSplitting: false. */
function preferCodeSplittingOverInlineDynamicImports() {
  const patchOutput = (output) => {
    const items = Array.isArray(output) ? output : output ? [output] : [];
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      if ('inlineDynamicImports' in item) {
        delete item.inlineDynamicImports;
        if (item.codeSplitting === undefined) item.codeSplitting = false;
      }
    }
  };

  return {
    name: 'prefer-code-splitting-over-inline-dynamic-imports',
    config(config) {
      patchOutput(config.build?.rollupOptions?.output);
      patchOutput(config.build?.rolldownOptions?.output);
    },
  };
}

export default defineConfig({
  logLevel: 'error',
  plugins: [preferCodeSplittingOverInlineDynamicImports()],
  build: {
    outDir: '.vite/build',
    emptyOutDir: false,
    rollupOptions: {
      input: 'electron/preload.js',
      external: ['electron'],
      output: {
        format: 'cjs',
        codeSplitting: false,
        entryFileNames: 'preload.cjs',
      },
    },
  },
});
