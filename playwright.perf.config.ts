import { defineConfig } from '@playwright/test'
import functional, {
  productionProject,
  productionServer,
} from './playwright.config.ts'

/** Benchmarks run one at a time, so that they do not slow each other down. */
export default defineConfig({
  ...functional,
  testDir: 'e2e/perf',
  fullyParallel: false,
  workers: 1,
  projects: [{ ...productionProject, testIgnore: [] }],
  webServer: productionServer,
})
