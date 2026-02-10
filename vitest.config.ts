/**
 * Vitest 設定 — 取代 Karma 的現代化單元測試（Trip.com 等級技術清單）
 * 執行：npx vitest 或 npx vitest run
 */
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup-vitest.ts'],
    include: ['src/**/*.vitest.ts', 'src/**/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/out-tsc/**'],
    pool: 'forks',
  },
  resolve: {
    alias: {
      '@app': resolve(__dirname, 'src/app'),
    },
  },
});
