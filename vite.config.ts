import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves the site from a sub-path, so the base must be injectable.
// Local dev / preview keep "/" while deploy sets VITE_BASE=/asymmetric-crypto-lab/.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    manifest: true,
    sourcemap: false,
  },
});
