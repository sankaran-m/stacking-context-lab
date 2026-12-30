import { playwright } from '@vitest/browser-playwright'
import { defineConfig, mergeConfig } from 'vitest/config'
import type { TestProjectInlineConfiguration } from 'vitest/config'
import viteConfig from './vite.config.ts'

type PlaywrightOptions = Parameters<typeof playwright>[0]

const touch = 'src/**/*.touch.test.tsx'
const ssr = 'src/**/*.ssr.test.tsx'
const integration = 'src/**/*.integration.test.tsx'
const property = 'src/**/*.property.test.tsx'

/** Tests that need a real browser. docs/conventions.md lists every kind of test. */
function browserProject(
  test: { name: string; include: string[]; exclude?: string[] },
  options?: PlaywrightOptions,
): TestProjectInlineConfiguration {
  return {
    extends: true,
    test: {
      ...test,
      setupFiles: ['src/test/setup-components.ts'],
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(options),
        screenshotFailures: false,
        viewport: { width: 1024, height: 768 },
        instances: [{ browser: 'chromium' }],
      },
    },
  }
}

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            include: ['src/**/*.test.ts', 'tests/**/*.test.ts', ssr],
          },
        },
        browserProject({
          name: 'components',
          include: ['src/**/*.test.tsx', 'tests/**/*.test.tsx'],
          exclude: [touch, ssr, integration, property],
        }),
        browserProject({ name: 'integration', include: [integration] }),
        browserProject(
          { name: 'touch', include: [touch] },
          { contextOptions: { hasTouch: true, isMobile: true } },
        ),
        // Slow, so `npm test` leaves it out. Run it with `npm run test:property`.
        browserProject({ name: 'property', include: [property] }),
      ],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/test/**', 'src/main.tsx'],
        reporter: ['text', 'html'],
      },
    },
  }),
)
