import { expect, test, type Page } from '@playwright/test'
import { findBox } from '../src/engine/scene.ts'
import { zIndexTrap } from '../src/scenes/z-index-trap.ts'
import { createState } from '../src/state/store.ts'
import { openSaved, readSaved } from './helpers/saved-data.ts'

const box = (page: Page, id: string) => page.locator(`[data-box="${id}"]`)
const undo = (page: Page) => page.getByRole('button', { name: 'Undo' })
const left = (page: Page, id: string) =>
  box(page, id).evaluate((element) => element.style.left)
const start = createState(zIndexTrap)
const outline = (page: Page) => page.locator('[data-part="outline"]')
const inspectorWidth = (page: Page) =>
  page.getByRole('separator').getAttribute('aria-valuenow')

/** Fails the test if the page reports an error at any time. */
function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

async function dragCard(page: Page, distance: number) {
  const { x, y } = (await box(page, 'card').boundingBox())!
  await page.mouse.move(x + 20, y + 200)
  await page.mouse.down()
  await page.mouse.move(x + 20 + distance, y + 200, { steps: 4 })
}

async function expectStartingScene(page: Page) {
  await expect(box(page, 'card')).toBeVisible()
  expect(await left(page, 'card')).toBe('0px')
  expect(await outline(page).boundingBox()).toEqual(
    await box(page, 'modal').boundingBox(),
  )
  expect(await inspectorWidth(page)).toBe('316')
}

test.beforeEach(({ page }) =>
  page.setViewportSize({ width: 1440, height: 900 }),
)

test('restores a moved box, but not the undo history', async ({ page }) => {
  await page.goto('./')
  await dragCard(page, 50)
  await page.mouse.up()
  await expect(undo(page)).toBeEnabled()
  await page.reload()
  expect(await left(page, 'card')).toBe('50px')
  await expect(undo(page)).toBeDisabled()
})

test('restores a change of the view alone', async ({ page }) => {
  await page.goto('./')
  await box(page, 'header').focus()
  await page.getByRole('separator').focus()
  await page.keyboard.press('ArrowLeft')
  await page.reload()
  expect(await outline(page).boundingBox()).toEqual(
    await box(page, 'header').boundingBox(),
  )
  expect(await inspectorWidth(page)).toBe('336')
})

test('saves a drag only when it ends', async ({ page }) => {
  await page.goto('./')
  await dragCard(page, 50)
  await expect.poll(() => left(page, 'card')).toBe('50px')
  expect(findBox((await readSaved(page)).scene, 'card')!.box.x).toBe(0)
  await page.mouse.up()
  expect(findBox((await readSaved(page)).scene, 'card')!.box.x).toBe(50)
})

const { scene, view } = start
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

for (const [name, block] of Object.entries({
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
})) {
  test(`works without saving when ${name}`, async ({ page }) => {
    const errors = watchErrors(page)
    await page.addInitScript(block)
    await page.goto('./')
    await expectStartingScene(page)
    await dragCard(page, 50)
    await page.mouse.up()
    expect(await left(page, 'card')).toBe('50px')
    await undo(page).click()
    expect(await left(page, 'card')).toBe('0px')
    expect(errors).toEqual([])
  })
}

test('a drag is one step to undo and redo', async ({ page }) => {
  await page.goto('./')
  await dragCard(page, 40)
  await page.mouse.up()
  expect(await left(page, 'card')).toBe('40px')
  await page.keyboard.press('ControlOrMeta+z')
  expect(await left(page, 'card')).toBe('0px')
  await expect(undo(page)).toBeDisabled()
  await page.keyboard.press('ControlOrMeta+Shift+z')
  expect(await left(page, 'card')).toBe('40px')
})

test('undo during a drag takes the drag back and ends it', async ({ page }) => {
  await page.goto('./')
  await dragCard(page, 40)
  await page.mouse.up()
  await dragCard(page, 60)
  await expect.poll(() => left(page, 'card')).toBe('100px')
  await page.keyboard.press('ControlOrMeta+z')
  expect(await left(page, 'card')).toBe('0px')
  await expect(page.locator('[data-moving]')).toHaveCount(0)

  await page.mouse.move(900, 600, { steps: 4 })
  await page.mouse.up()
  expect(await left(page, 'card')).toBe('0px')
  await page.keyboard.press('ControlOrMeta+Shift+z')
  expect(await left(page, 'card')).toBe('40px')
})

test('undo during a resize takes it back, even as the first change', async ({
  page,
}) => {
  await page.goto('./')
  await box(page, 'card').focus()
  const width = async () => (await box(page, 'card').boundingBox())!.width
  const handle = (await page.locator('[data-handle="e"]').boundingBox())!
  await page.mouse.move(handle.x + 11, handle.y + 11)
  await page.mouse.down()
  await page.mouse.move(handle.x + 61, handle.y + 11, { steps: 4 })
  await expect.poll(width).toBe(400)
  await page.keyboard.press('ControlOrMeta+z')
  expect(await width()).toBe(350)
  await expect(page.locator('[data-part="size"]')).toHaveCount(0)
  await page.mouse.move(handle.x + 111, handle.y + 11, { steps: 4 })
  await page.mouse.up()
  expect(await width()).toBe(350)
  await expect(undo(page)).toBeDisabled()
})
