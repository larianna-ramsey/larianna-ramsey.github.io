import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defineConfig } from 'vite';

// APP points at a checkout of lariram/bostonhacks_teamvibes_v2 (see build.sh)
const here = path.dirname(fileURLToPath(import.meta.url));
const app = process.env.APP!;
const shim = (f: string) => path.join(here, 'shims', f);

export default defineConfig({
  root: here,
  base: './',
  publicDir: path.join(app, 'frontend/public'),
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@backend', replacement: path.join(app, 'backend/src') },
      { find: '@frontend', replacement: path.join(app, 'frontend/src') },
      { find: /^express$/, replacement: shim('express.ts') },
      { find: /^cors$/, replacement: shim('cors.ts') },
      { find: /^node:crypto$/, replacement: shim('crypto.ts') },
      { find: /^node:fs$/, replacement: shim('fs.ts') },
      { find: /^node:path$/, replacement: shim('path.ts') },
      { find: /^react-router-dom$/, replacement: shim('router.ts') },
    ],
    dedupe: ['react', 'react-dom', 'react-router'],
  },
  server: { fs: { allow: [here, app] } },
  build: { outDir: process.env.OUT!, emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
