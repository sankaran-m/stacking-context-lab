import { defineConfig } from '@playwright/test'
import functional, {
  productionProject,
  productionServer,
} from './playwright.config.ts'

/** Takes the images in openspec/design/screens from the app. */
export default defineConfig({
  ...functional,
  testDir: 'e2e/screens',
  projects: [{ ...productionProject, testIgnore: [] }],
  webServer: productionServer,
})
