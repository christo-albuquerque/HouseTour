import { defineConfig } from 'vite';

// Relative base so the built site works from any static host or subfolder
// (GitHub Pages, Netlify, itch.io, or a plain folder of files).
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
  server: {
    port: 5173,
  },
});
