/// <reference types="vitest/config" />
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/data/roadmap/')) return 'roadmap-data';
          if (id.includes('/src/data/curriculum/')) return 'curriculum-data';
          if (
            id.includes('/src/data/distributed-systems/') ||
            id.includes('/src/data/messaging/') ||
            id.includes('/src/data/cloud/') ||
            id.includes('/src/data/devops/')
          ) {
            return 'reference-libraries';
          }
          if (id.includes('/src/data/cybersecurity/')) {
            return 'cybersecurity-data';
          }
          if (id.includes('/src/data/sre/')) {
            return 'sre-data';
          }
          if (id.includes('/src/data/data-engineering/')) {
            return 'de-data';
          }
          if (id.includes('/src/data/search-ir/')) {
            return 'search-ir-data';
          }
          if (id.includes('/src/data/ai-ml/')) {
            return 'ai-ml-data';
          }
          if (id.includes('/src/data/testing/')) {
            return 'testing-data';
          }
          if (id.includes('/src/data/enterprise-arch/')) {
            return 'enterprise-arch-data';
          }
          if (id.includes('/src/data/system-design/')) {
            return 'system-design-data';
          }
          if (id.includes('/src/data/real-world-projects/')) {
            return 'rwe-projects-data';
          }
          if (id.includes('/src/data/studio-projects/')) {
            return 'studio-projects-data';
          }
          if (id.includes('/src/data/practices/')) {
            return 'practices-data';
          }
          if (id.includes('/src/data/collaboration/')) {
            return 'collaboration-data';
          }
          if (id.includes('/src/data/career-prep/')) {
            return 'career-prep-data';
          }
          if (id.includes('/src/data/engineering-leadership/')) {
            return 'leadership-growth-data';
          }
          if (id.includes('/src/data/advanced-expansion/')) {
            return 'advanced-expansion-data';
          }
          if (
            id.includes('node_modules/@base-ui/react') ||
            id.includes('node_modules/cmdk') ||
            id.includes('node_modules/sonner') ||
            id.includes('node_modules/lucide-react')
          ) {
            return 'ui-vendor';
          }
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: false,
    exclude: ['node_modules', 'dist', 'examples/**'],
  },
});
