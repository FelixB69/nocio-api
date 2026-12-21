import { resolve } from 'node:path';
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

const shared = {
  // SWC emits the decorator metadata Nest needs; Vite's own transformer does not.
  plugins: [swc.vite({ module: { type: 'es6' } })],
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
};

export default defineConfig({
  test: {
    projects: [
      { ...shared, test: { name: 'unit', include: ['src/**/__tests/**/*.spec.ts'] } },
      {
        ...shared,
        test: {
          name: 'e2e',
          include: ['test/e2e/**/*.e2e-spec.ts'],
          globalSetup: ['test/e2e/support/global-setup.ts'],
          setupFiles: ['test/e2e/support/test-env.ts'],
          // One shared database: the files must not run at the same time.
          fileParallelism: false,
        },
      },
    ],
  },
});
