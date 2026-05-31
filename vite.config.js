import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const BLOCKLY_MEDIA_SRC = resolve('node_modules/blockly/media');
const BLOCKLY_MEDIA_DEST = resolve('public/blockly-media');

const BLOCKLY_TOOLTIP_HOVER_MS = 375; // moitié du délai Blockly par défaut (750 ms)

function syncBlocklyMedia() {
  mkdirSync(BLOCKLY_MEDIA_DEST, { recursive: true });
  cpSync(BLOCKLY_MEDIA_SRC, BLOCKLY_MEDIA_DEST, { recursive: true, force: true });
}

/** Copie node_modules/blockly/media → public/blockly-media (sprites, sons, curseurs). */
function copyBlocklyMediaPlugin() {
  return {
    name: 'copy-blockly-media',
    buildStart() {
      syncBlocklyMedia();
    },
    configureServer() {
      syncBlocklyMedia();
    },
  };
}

const BLOCKLY_TOOLTIP_HOVER_NEEDLE = 'HOVER_MS$$module$build$src$core$tooltip=750';
const BLOCKLY_TOOLTIP_HOVER_REPLACEMENT =
  'HOVER_MS$$module$build$src$core$tooltip=' + BLOCKLY_TOOLTIP_HOVER_MS;

/** Ne pas inliner setTimeout(..., HOVER_MS) : le tree-shaking supprime alors la variable
 *  alors que l'export module$build$src$core$tooltip y fait encore référence. */
function patchBlocklyTooltipCode(code) {
  if (!code.includes(BLOCKLY_TOOLTIP_HOVER_NEEDLE)) return null;
  return code.replace(BLOCKLY_TOOLTIP_HOVER_NEEDLE, () => BLOCKLY_TOOLTIP_HOVER_REPLACEMENT);
}

/** Délai d’apparition des infobulles Blockly (750 ms → 375 ms). */
function blocklyTooltipDelayPlugin() {
  const patchLoad = (id) => {
    const filePath = id.split('?')[0];
    if (!filePath.includes('blockly_compressed.js')) return null;
    const contents = readFileSync(filePath, 'utf8');
    return patchBlocklyTooltipCode(contents) ?? contents;
  };

  return {
    name: 'blockly-tooltip-delay',
    enforce: 'pre',
    load: patchLoad,
    transform(code, id) {
      if (!id.includes('blockly')) return null;
      return patchBlocklyTooltipCode(code);
    },
  };
}

/** file:// + crossorigin déclenche des erreurs CORS dans Electron packagé. */
function stripCrossoriginForElectron() {
  return {
    name: 'strip-crossorigin-for-electron',
    transformIndexHtml(html) {
      return html.replace(/\s+crossorigin/g, '');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [copyBlocklyMediaPlugin(), blocklyTooltipDelayPlugin(), react(), stripCrossoriginForElectron()],
  optimizeDeps: {
    rolldownOptions: {
      plugins: [blocklyTooltipDelayPlugin()],
    },
  },
  build: {
    modulePreload: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/blockly')) return 'blockly';
          if (id.includes('node_modules/react')) return 'react';
          if (id.includes('node_modules/codemirror')
            || id.includes('node_modules/@codemirror')) return 'codemirror';
          if (id.includes('node_modules/lucide-react')) return 'lucide';
        },
      },
    },
  },
});
