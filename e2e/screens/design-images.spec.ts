import { expect, test } from '@playwright/test'
import { changeBox } from '../../src/engine/scene.ts'
import { hiddenRibbon } from '../../src/scenes/hidden-ribbon.ts'
import { openScene } from '../helpers/saved-data.ts'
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

  test.describe('solved', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('takes solved.png', async ({ page }) => {
      const { scene } = hiddenRibbon
      const options = {
        isolation: true,
        opacity: false,
        transform: false,
        filter: false,
      }
      await openScene(
        page,
        changeBox(scene, 'hidden-ribbon.quote', { options }),
      )
      await expect(
        page.getByRole('button', { name: 'Next scene' }),
      ).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: `${folder}/solved.png` })
    })
  })

  test.describe('outlines', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('takes outlines.png', async ({ page }) => {
      await page.goto('./')
      await expect(box(page, 'modal')).toBeVisible()
      await page.getByRole('button', { name: 'Show stacking contexts' }).click()
      await expect(page.locator('[data-part="context-outline"]')).toHaveCount(4)
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({
        path: `${folder}/outlines.png`,
        animations: 'disabled',
      })
    })
  })

  test.describe('view-3d', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('takes view-3d.png', async ({ page }) => {
      await page.goto('./')
      await expect(box(page, 'modal')).toBeVisible()
      await page.getByRole('button', { name: '3D' }).click()
      await expect(page.locator('[data-part="view-3d"]')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({
        path: `${folder}/view-3d.png`,
        animations: 'disabled',
      })
    })
  })
})
