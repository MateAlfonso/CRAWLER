import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    execArgv: ['--no-node-snapshot'],
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
