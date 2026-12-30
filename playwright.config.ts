import { defineConfig, devices } from '@playwright/test'

// Both builds are served in a sub-folder, as on GitHub Pages.
const base = '/stacking-context-lab/'
const url = (port: number) => `http://localhost:${port}${base}`
const serve = (port: number, options = '') =>
  `npx vite preview --base ${base} --port ${port} --strictPort ${options}`

// The production build, and the same app with the test language added.
const production = 4273
const withTestHooks = 4274
const testBuild = '--outDir node_modules/.e2e-build'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'production',
      testMatch: 'build.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: url(production) },
    },
    {
      name: 'app',
      testIgnore: 'build.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: url(withTestHooks) },
    },
  ],
  // Vite allows one preview per project unless told otherwise. These two are deliberate.
  webServer: [
    {
      command: `npm run build && ${serve(production)}`,
      url: url(production),
    },
    {
      command: `npx vite build --mode e2e ${testBuild} && ${serve(withTestHooks, `${testBuild} --bypass-lock`)}`,
      url: url(withTestHooks),
    },
  ],
})
