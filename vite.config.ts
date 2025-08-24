import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import * as path from 'path';

export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production';
  
  return {
    plugins: [react()],
    
    server: {
      port: 5173,
      host: true,
      open: true
    },
    
    build: {
      target: 'es2015',
      outDir: 'dist',
      sourcemap: !isProduction,
      minify: isProduction ? 'terser' : false,
      
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            router: ['react-router-dom'],
            ui: ['framer-motion'],
            store: ['zustand'],
            ai: ['@google/generative-ai']
          }
        }
      },
      
      // Remove terserOptions to avoid type conflicts
      
      chunkSizeWarningLimit: 1000
    },
    
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    },
    
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        'framer-motion',
        'zustand'
      ]
    }
  };
});
