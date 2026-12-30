import { expect, test, type Page } from '@playwright/test'
import { maxZIndex } from '../src/engine/scene.ts'
import { parent, scene } from '../tests/helpers/build-scene.ts'
import { openScene, readSaved } from './helpers/saved-data.ts'
import { box, readBox, readSelected, stage } from './helpers/stage-page.ts'

const addBox = (page: Page) =>
  page.getByRole('toolbar').getByRole('button', { name: 'Add a box' })
const addChild = (page: Page) =>
  page.getByRole('toolbar').getByRole('button', { name: /^Add a child/ })
const message = (page: Page, text: string) =>
  page.getByRole('region', { name: 'Messages' }).getByText(text)

const readNames = async (page: Page) =>
  (await readSaved(page)).scene.boxes.map(({ name }) => name)
/** Every command that adds a box selects it. */
const readAdded = async (page: Page) =>
  readBox(page, (await readSelected(page))!)

test.describe('Box management', () => {
  test.describe('Toolbar', () => {
    for (const width of [1440, 800, 390]) {
      test(`covers a box with the highest z-index at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 844 })
        const size = { x: 0, y: 0, width: 1200, height: 1200 }
        await openScene(
          page,
          scene([parent('A', { ...size, zIndex: maxZIndex })]),
        )
        const toolbar = page.getByRole('toolbar')
        await expect(toolbar).toBeVisible()
        const covered = await toolbar.evaluate((element) => {
          const { left, top, right, bottom } = element.getBoundingClientRect()
          const middle = (top + bottom) / 2
          // Corners are round, so the points stay a little inside.
          return [
            [left + 4, middle],
            [right - 4, middle],
            [(left + right) / 2, top + 2],
            [(left + right) / 2, bottom - 2],
          ].filter(
            ([x, y]) => !element.contains(document.elementFromPoint(x!, y!)),
          )
        })
        expect(covered).toEqual([])
        await addBox(page).click()
        expect(await readNames(page)).toEqual(['A', 'Box A'])
      })
    }

    test('adds a box and two children where the design says', async ({
      page,
    }) => {
      await page.goto('./')
      await addBox(page).click()
      expect(await readAdded(page)).toMatchObject({
        name: 'Box A',
        x: 256,
        y: 204,
      })
      await addChild(page).click()
      expect(await readAdded(page)).toMatchObject({
        name: 'Child 1',
        x: 16,
        y: 48,
      })
      await addChild(page).click()
      expect(await readAdded(page)).toMatchObject({
        name: 'Child 2',
        x: 52,
        y: 80,
      })
    })

    test('adds boxes that are still there after a reload', async ({ page }) => {
      await page.goto('./')
      await addBox(page).click()
      const id = (await readSelected(page))!
      await page.reload()
      await expect(box(page, id)).toBeVisible()
    })
  })

  test.describe('Duplicating', () => {
    test('moves focus to the copy, so arrow keys move it', async ({ page }) => {
      await page.goto('./')
      await box(page, 'card').focus()
      await page.keyboard.press('ControlOrMeta+d')
      const copy = (await readSelected(page))!
      await expect(box(page, copy)).toBeFocused()
      await page.keyboard.press('ArrowRight')
      expect(await readBox(page, copy)).toMatchObject({
        name: 'Card copy',
        x: 28,
        y: 134,
      })
      expect((await readBox(page, 'card')).x).toBe(0)
    })

    test('leaves focus on a button', async ({ page }) => {
      await page.goto('./')
      await addBox(page).click()
      await page.keyboard.press('ControlOrMeta+d')
      expect((await readAdded(page)).name).toBe('Box A copy')
      await expect(addBox(page)).toBeFocused()
    })

    test('makes one copy while the keys are held down', async ({ page }) => {
      await page.goto('./')
      await box(page, 'header').focus()
      await page.keyboard.down('ControlOrMeta')
      for (let i = 0; i < 4; i++) await page.keyboard.down('d')
      await page.keyboard.up('d')
      await page.keyboard.up('ControlOrMeta')
      expect(await readNames(page)).toHaveLength(5)
    })

    test('keeps focus on the Stage when a focused copy is undone', async ({
      page,
    }) => {
      await page.goto('./')
      await box(page, 'card').focus()
      await page.keyboard.press('ControlOrMeta+d')
      await page.keyboard.press('ControlOrMeta+z')
      expect(await readNames(page)).toHaveLength(4)
      await expect(stage(page)).toBeFocused()
    })
  })

  test.describe('Deleting', () => {
    for (const key of ['Delete', 'Backspace']) {
      test(`deletes the focused box with ${key}, and moves focus to the Stage`, async ({
        page,
      }) => {
        await page.goto('./')
        await box(page, 'section-2').focus()
        await page.keyboard.press(key)
        await expect(box(page, 'section-2')).toHaveCount(0)
        await expect(stage(page)).toBeFocused()
        await expect(message(page, 'Section 2 deleted')).toBeVisible()
        expect(await readSelected(page)).toBe('section-1')
      })
    }

    test('selects the parent after a child', async ({ page }) => {
      await page.goto('./')
      await box(page, 'modal').focus()
      await page.keyboard.press('Delete')
      expect(await readSelected(page)).toBe('card')
    })

    test('deletes one box while the key is held down', async ({ page }) => {
      await page.goto('./')
      await box(page, 'header').focus()
      for (let i = 0; i < 4; i++) await page.keyboard.down('Delete')
      expect(await readNames(page)).toEqual(['Card', 'Section 1', 'Section 2'])
    })

    test('ignores Backspace with Ctrl', async ({ page }) => {
      await page.goto('./')
      await box(page, 'header').focus()
      await page.keyboard.press('ControlOrMeta+Backspace')
      expect(await readNames(page)).toHaveLength(4)
    })

    test('closes the message after another change, which undo reverses first', async ({
      page,
    }) => {
      await page.goto('./')
      await box(page, 'section-2').focus()
      await page.keyboard.press('Delete')
      const deleted = message(page, 'Section 2 deleted')
      await expect(deleted).toBeVisible()
      await box(page, 'card').focus()
      await page.keyboard.press('ArrowRight')
      // Well before the 6 seconds after which it closes by itself.
      await expect(deleted).toBeHidden({ timeout: 1500 })
      await page.keyboard.press('ControlOrMeta+z')
      expect((await readBox(page, 'card')).x).toBe(0)
      expect(await readNames(page)).not.toContain('Section 2')
      await page.keyboard.press('ControlOrMeta+z')
      expect(await readNames(page)).toContain('Section 2')
    })
  })

  test.describe('Reordering', () => {
    test('moves a box two places with two key presses, and keeps focus', async ({
      page,
    }) => {
      await page.goto('./')
      await box(page, 'header').focus()
      await page.keyboard.press(']')
      await expect(box(page, 'header')).toBeFocused()
      await page.keyboard.press(']')
      await expect(box(page, 'header')).toBeFocused()
      expect(await readNames(page)).toEqual([
        'Card',
        'Section 1',
        'Header',
        'Section 2',
      ])
      await page.keyboard.press('[')
      await expect(box(page, 'header')).toBeFocused()
      expect((await readNames(page))[1]).toBe('Header')
    })

    test('decides which of two equal boxes is in front', async ({ page }) => {
      const place = { x: 200, y: 150 }
      await openScene(page, scene([parent('A', place), parent('B', place)]))
      const front = () =>
        box(page, 'A').evaluate((element) => {
          const { left, top } = element.getBoundingClientRect()
          const at = document.elementFromPoint(left + 100, top + 100)
          return at?.closest('[data-box]')?.getAttribute('data-box')
        })
      await expect(box(page, 'A')).toBeVisible()
      expect(await front()).toBe('B')
      await box(page, 'A').focus()
      await page.keyboard.press(']')
      expect(await front()).toBe('A')
    })
  })
})
