import { expect, test, type Page } from '@playwright/test'
import { zIndexTrap } from '../src/scenes/z-index-trap.ts'
import { createState } from '../src/state/store.ts'
import { openSaved } from './helpers/saved-data.ts'
import {
  box,
  drawnOffset,
  outline,
  press,
  pull,
  readBox,
  sizeLabel,
} from './helpers/stage-page.ts'
import { watchErrors } from './helpers/watch-errors.ts'

const { scene, view } = createState(zIndexTrap)
const undo = (page: Page) => page.getByRole('button', { name: 'Undo' })
const cardLeft = (page: Page) => drawnOffset(page, 'card', 'left')
const inspectorWidth = (page: Page) =>
  page
    .getByRole('separator', { name: 'Resize the inspector' })
    .getAttribute('aria-valuenow')

const startCardDrag = (page: Page, distance: number) =>
  press(page, 'card', { x: 20, y: 200 }, { x: distance, y: 0 })

async function dragCard(page: Page, distance: number) {
  await startCardDrag(page, distance)
  await page.mouse.up()
}

async function expectStartingScene(page: Page) {
  await expect(box(page, 'card')).toBeVisible()
  expect(await cardLeft(page)).toBe('0px')
  expect(await outline(page).boundingBox()).toEqual(
    await box(page, 'modal').boundingBox(),
  )
  expect(await inspectorWidth(page)).toBe('316')
}

/** Two ways in which a browser can refuse to save. */
const blocks = {
  'reading and writing fail': () => {
    const fail = () => {
      throw new DOMException('Blocked', 'QuotaExceededError')
    }
    Storage.prototype.getItem = fail
    Storage.prototype.setItem = fail
  },
  'storage cannot be used at all': () => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  },
}

test.describe('Saving', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test.describe('Changes', () => {
    test.beforeEach(({ page }) => page.goto('./'))

    test('restores a moved box after a reload', async ({ page }) => {
      await dragCard(page, 50)
      await page.reload()
      expect(await cardLeft(page)).toBe('50px')
    })

    test('forgets the undo history after a reload', async ({ page }) => {
      await dragCard(page, 50)
      await expect(undo(page)).toBeEnabled()
      await page.reload()
      await expect(undo(page)).toBeDisabled()
    })

    test('restores the selection and the width of the inspector', async ({
      page,
    }) => {
      await box(page, 'header').focus()
      await page
        .getByRole('separator', { name: 'Resize the inspector' })
        .focus()
      await page.keyboard.press('ArrowLeft')
      await page.reload()
      expect(await outline(page).boundingBox()).toEqual(
        await box(page, 'header').boundingBox(),
      )
      expect(await inspectorWidth(page)).toBe('336')
    })

    test('saves a drag only when it ends', async ({ page }) => {
      await startCardDrag(page, 50)
      await expect.poll(() => cardLeft(page)).toBe('50px')
      expect(await readBox(page, 'card')).toMatchObject({ x: 0 })
      await page.mouse.up()
      expect(await readBox(page, 'card')).toMatchObject({ x: 50 })
    })
  })

  test.describe('Data that cannot be used', () => {
    for (const [name, text] of Object.entries({
      'an unknown panel': JSON.stringify({
        scene: { ...scene, boxes: [] },
        view: { ...view, selected: null, tab: 'colors' },
      }),
      'data that is cut off': JSON.stringify({ scene, view }).slice(0, 400),
      'text that is not JSON': 'saved',
    })) {
      test(`starts again after ${name}`, async ({ page }) => {
        const errors = watchErrors(page)
        await openSaved(page, text)
        await expectStartingScene(page)
        expect(errors).toEqual([])
      })
    }

    test('uses the default for a setting that was never saved', async ({
      page,
    }) => {
      await openSaved(
        page,
        JSON.stringify({
          scene: { ...scene, boxes: scene.boxes.slice(0, 1) },
          view: { selected: 'header', panelsHidden: false, tab: 'layers' },
        }),
      )
      await expect(box(page, 'header')).toBeVisible()
      await expect(box(page, 'card')).toHaveCount(0)
      expect(await inspectorWidth(page)).toBe('316')
    })
  })

  test.describe('Blocked storage', () => {
    for (const [name, block] of Object.entries(blocks)) {
      test(`works without saving when ${name}`, async ({ page }) => {
        const errors = watchErrors(page)
        await page.addInitScript(block)
        await page.goto('./')
        await expectStartingScene(page)
        await dragCard(page, 50)
        expect(await cardLeft(page)).toBe('50px')
        await undo(page).click()
        expect(await cardLeft(page)).toBe('0px')
        expect(errors).toEqual([])
      })
    }
  })
})

test.describe('Undo with a pointer', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test.beforeEach(({ page }) => page.goto('./'))

  test('takes back and repeats a whole drag as one step', async ({ page }) => {
    await dragCard(page, 40)
    expect(await cardLeft(page)).toBe('40px')
    await page.keyboard.press('ControlOrMeta+z')
    expect(await cardLeft(page)).toBe('0px')
    await expect(undo(page)).toBeDisabled()
    await page.keyboard.press('ControlOrMeta+Shift+z')
    expect(await cardLeft(page)).toBe('40px')
  })

  test('takes back a drag that has not ended, and the step before it', async ({
    page,
  }) => {
    await dragCard(page, 40)
    await startCardDrag(page, 60)
    await expect.poll(() => cardLeft(page)).toBe('100px')
    await page.keyboard.press('ControlOrMeta+z')
    expect(await cardLeft(page)).toBe('0px')
    await expect(page.locator('[data-moving]')).toHaveCount(0)
  })

  test('ends the drag, so the pointer no longer moves the box', async ({
    page,
  }) => {
    await dragCard(page, 40)
    await startCardDrag(page, 60)
    await expect.poll(() => cardLeft(page)).toBe('100px')
    await page.keyboard.press('ControlOrMeta+z')
    await page.mouse.move(900, 600, { steps: 4 })
    await page.mouse.up()
    expect(await cardLeft(page)).toBe('0px')
    await page.keyboard.press('ControlOrMeta+Shift+z')
    expect(await cardLeft(page)).toBe('40px')
  })

  test('takes back a resize that has not ended, even as the first change', async ({
    page,
  }) => {
    const width = async () => (await box(page, 'card').boundingBox())!.width
    await box(page, 'card').focus()
    await pull(page, 'e', { x: 50, y: 0 })
    await expect.poll(width).toBe(400)
    await page.keyboard.press('ControlOrMeta+z')
    expect(await width()).toBe(350)
    await expect(sizeLabel(page)).toHaveCount(0)
    await page.mouse.move(900, 400, { steps: 4 })
    await page.mouse.up()
    expect(await width()).toBe(350)
    await expect(undo(page)).toBeDisabled()
  })
})
