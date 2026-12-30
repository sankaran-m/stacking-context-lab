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

// The ready-made profile claims to be Windows. The app reads the platform to choose between Ctrl
// and Cmd, so it has to be the real one.
const desktop = { ...devices['Desktop Chrome'], userAgent: undefined }

export const productionProject = {
  name: 'production',
  testIgnore: ['language.spec.ts', 'perf/**', 'screens/**'],
  use: { ...desktop, baseURL: url(production) },
}
const serverBuild = process.env.SKIP_BUILD ? '' : 'npm run build && '
export const productionServer = {
  command: `${serverBuild}${serve(production)}`,
  url: url(production),
}

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    productionProject,
    {
      name: 'test language',
      testMatch: 'language.spec.ts',
      use: { ...desktop, baseURL: url(withTestLanguage) },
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
