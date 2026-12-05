
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

const rootDir = import.meta.dirname;

const isGitHubPages = process.env.GITHUB_PAGES === 'true';

export default defineConfig(() => {
  return {
    // GitHub Pages: /beautyparlordemo/
    // Render / Local: /
    base: isGitHubPages ? '/beautyparlordemo/' : '/',

    plugins: [
      react(),
      tailwindcss(),

      // Copy unbundled source assets into dist
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',

        closeBundle() {
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');

          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.mkdirSync(path.dirname(distAssets), {
              recursive: true,
            });

            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });

            console.log('Source assets copied to dist/src/assets');
          }
        },
      },
    ],

    resolve: {
      alias: {
        '@': rootDir,
      },
    },

    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
