import { playwright } from '@vitest/browser-playwright'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            include: ['src/**/*.test.ts', '*.test.ts'],
          },
        },
        {
          extends: true,
          test: {
            name: 'components',
            include: ['src/**/*.test.tsx'],
            setupFiles: ['src/__tests__/setup-components.ts'],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright(),
              screenshotFailures: false,
              viewport: { width: 1024, height: 768 },
              instances: [
                { browser: 'chromium', exclude: ['src/**/*.touch.test.tsx'] },
                {
                  browser: 'chromium',
                  name: 'components on touch',
                  include: ['src/**/*.touch.test.tsx'],
                  provider: playwright({
                    contextOptions: { hasTouch: true, isMobile: true },
                  }),
                },
              ],
            },
          },
        },
      ],
    },
  }),
)
