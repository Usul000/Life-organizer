import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// vite.lib.config.js — para compilar como librería npm
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'index.js'),
      name: 'OrganizadorVida',
      formats: ['es', 'cjs'],
      fileName: (format) => `organizador-vida.${format === 'es' ? 'js' : 'cjs'}`,
    },
    outDir: 'dist-lib',
    rollupOptions: {
      // React no se incluye en el bundle; el consumidor lo provee
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
});
