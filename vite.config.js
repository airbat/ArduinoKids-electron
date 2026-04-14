import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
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
