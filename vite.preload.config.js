import { defineConfig } from 'vite';

export default defineConfig({
  logLevel: 'error',
  build: {
    outDir: '.vite/build',
    emptyOutDir: false,
    rollupOptions: {
      input: 'electron/preload.js',
      external: ['electron'],
      output: {
        format: 'cjs',
        entryFileNames: 'preload.cjs',
      },
    },
  },
});
