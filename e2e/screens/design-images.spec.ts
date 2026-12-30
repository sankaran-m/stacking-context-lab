import { expect, test } from '@playwright/test'
import { box } from '../helpers/stage-page.ts'

const folder = 'openspec/design/screens'

/** The window of each image. */
const images = [
  { name: 'desktop-light', width: 1440, height: 900 },
  { name: 'desktop-dark', width: 1440, height: 900, colorScheme: 'dark' },
  { name: 'laptop', width: 1100, height: 800 },
  { name: 'tablet', width: 800, height: 1000 },
  { name: 'phone', width: 390, height: 844, hasTouch: true, isMobile: true },
] as const

test.describe('Design images', () => {
  for (const { name, width, height, ...options } of images) {
    test.describe(name, () => {
      test.use({ viewport: { width, height }, ...options })

      test(`takes ${name}.png`, async ({ page }) => {
        await page.goto('./')
        await expect(box(page, 'modal')).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({
          path: `${folder}/${name}.png`,
          animations: 'disabled',
        })
      })
    })
  }
})
