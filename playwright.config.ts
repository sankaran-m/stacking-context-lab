import { defineConfig, devices } from '@playwright/test'

// Both builds are served in a sub-folder, as on GitHub Pages.
const base = '/stacking-context-lab/'
const url = (port: number) => `http://localhost:${port}${base}`
const serve = (port: number, options = '') =>
  `npx vite preview --base ${base} --port ${port} --strictPort ${options}`

// The production build, and the same app with the test language added.
const production = 4273
const withTestLanguage = 4274
const testBuild = '--outDir node_modules/.test-language-build'

export const productionProject = {
  name: 'production',
  testIgnore: ['language.spec.ts', 'perf/**'],
  use: { ...devices['Desktop Chrome'], baseURL: url(production) },
}
export const productionServer = {
  command: `npm run build && ${serve(production)}`,
  url: url(production),
}

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    productionProject,
    {
      name: 'test language',
      testMatch: 'language.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: url(withTestLanguage) },
    },
  ],
  // Vite allows one preview per project unless told otherwise. These two are deliberate.
  webServer: [
    productionServer,
    {
      command: `npx vite build --mode test-language ${testBuild} && ${serve(withTestLanguage, `${testBuild} --bypass-lock`)}`,
      url: url(withTestLanguage),
    },
  ],
})
