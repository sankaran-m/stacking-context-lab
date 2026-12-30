import { expect, test } from '@playwright/test'
import { findPlainEnglish } from '../tests/helpers/find-plain-english.ts'
import { findLayoutProblems } from '../tests/helpers/find-layout-problems.ts'
import { changeBox } from '../src/engine/scene.ts'
import { cutOffMenu } from '../src/scenes/cut-off-menu.ts'
import { modalAndMenu } from '../src/scenes/modal-and-menu.ts'
import { zIndexTrap } from '../src/scenes/z-index-trap.ts'
import { openScene } from './helpers/saved-data.ts'
import { box } from './helpers/stage-page.ts'

const scenes = [
  ['a solved scene', changeBox(zIndexTrap.scene, 'card', { zIndex: null })],
  ['a box that is cut off', cutOffMenu.scene],
  [
    'a dialog',
    changeBox(modalAndMenu.scene, 'modal-and-menu.modal', {
      topLayer: 'dialog',
    }),
  ],
] as const

test.describe('Test language', () => {
  test('takes every text from the catalogue', async ({ page }) => {
    await page.goto('./?lang=en-XA')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-XA')
    expect(await page.evaluate(findPlainEnglish)).toEqual([])
  })

  for (const width of [1440, 1100, 800, 390]) {
    test(`leaves room for longer texts at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('./?lang=en-XA')
      await expect(box(page, 'header')).toBeVisible()
      expect(await page.evaluate(findLayoutProblems)).toEqual([])
    })

    for (const [name, scene] of scenes) {
      test(`leaves room for longer texts with ${name} at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 844 })
        await openScene(page, scene, './?lang=en-XA')
        await expect(page.locator('[data-box]').first()).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('lang', 'en-XA')
        expect(await page.evaluate(findLayoutProblems)).toEqual([])
        expect(await page.evaluate(findPlainEnglish)).toEqual([])
      })
    }

    test(`leaves room for longer texts in help at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('./?lang=en-XA')
      await expect(box(page, 'header')).toBeVisible()
      await page.keyboard.press('?')
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      const { left, right, widest } = await dialog.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect()
        const parts = [...element.querySelectorAll('*')]
        const edges = parts.map((part) => part.getBoundingClientRect().right)
        return { left, right, widest: Math.max(...edges) }
      })
      expect(left).toBeGreaterThanOrEqual(16)
      expect(right).toBeLessThanOrEqual(width - 16)
      expect(widest).toBeLessThanOrEqual(right)
    })
  }
})
