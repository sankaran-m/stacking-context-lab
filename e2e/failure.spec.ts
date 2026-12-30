import { expect, test } from '@playwright/test'
import { storageKey } from '../src/state/saving.ts'
import { parent, scene } from '../tests/helpers/build-scene.ts'
import { box } from './helpers/stage-page.ts'

const saved = JSON.stringify({ scene: scene([parent('A')]), view: {} })

test.describe('Failure', () => {
  test.beforeEach(async ({ page }) => {
    // Starts with a saved scene, and without something the Stage needs, until the test repairs it.
    await page.addInitScript(
      ([key, value]) => {
        if (sessionStorage.getItem('repaired')) return
        localStorage.setItem(key!, value!)
        window.ResizeObserver = class {
          constructor() {
            throw new Error('Broken on purpose')
          }
        } as unknown as typeof ResizeObserver
      },
      [storageKey, saved],
    )
    await page.goto('./')
    await expect(
      page.getByRole('heading', { name: 'The lab stopped working' }),
    ).toBeVisible()
    await page.evaluate(() => sessionStorage.setItem('repaired', 'yes'))
  })

  test('continues with the saved scene after a reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Reload the page' }).click()
    await expect(box(page, 'A')).toBeVisible()
  })

  test('forgets the saved scene when the user starts over', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Start over' }).click()
    await expect(box(page, 'card')).toBeVisible()
    await expect(box(page, 'A')).toHaveCount(0)
  })
})
