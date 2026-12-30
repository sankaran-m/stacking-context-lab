import { expect, test, type Page } from '@playwright/test'
import { box, readBox, readSelected } from './helpers/stage-page.ts'

const panel = (page: Page) => page.getByRole('region', { name: 'Properties' })
const field = (page: Page, name: string) =>
  panel(page).getByRole('textbox', { name, exact: true })
const undo = (page: Page) => page.getByRole('button', { name: 'Undo' }).click()

async function choose(page: Page, name: string, value: string) {
  await panel(page).getByRole('combobox', { name }).click()
  await page.getByRole('option', { name: value, exact: true }).click()
}

/** Drags the label of a field sideways, as people do with the mouse. */
async function dragLabel(page: Page, name: string, by: number) {
  const label = panel(page).locator('label').getByText(name, { exact: true })
  await label.scrollIntoViewIfNeeded()
  const { x, y, width, height } = (await label.boundingBox())!
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + width / 2 + by, y + height / 2, { steps: 10 })
  await page.mouse.up()
}

test.describe('Properties panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./')
    await expect(box(page, 'card')).toBeVisible()
  })

  test('changes left and z-index by dragging their labels', async ({
    page,
  }) => {
    await page.locator('[data-layer="card"]').click()
    await dragLabel(page, 'left', 30)
    await dragLabel(page, 'z-index', 30)
    expect(await readBox(page, 'card')).toMatchObject({ x: 30, zIndex: 5 })
    await expect(field(page, 'z-index')).not.toBeFocused()
    await undo(page)
    await undo(page)
    expect(await readBox(page, 'card')).toMatchObject({ x: 0, zIndex: 1 })
  })

  test('keeps a child under the pointer while its parent grows to the left', async ({
    page,
  }) => {
    await choose(page, 'position', 'absolute')
    const before = (await box(page, 'modal').boundingBox())!
    await dragLabel(page, 'left', -160)
    await expect
      .poll(async () => (await box(page, 'modal').boundingBox())!.x)
      .toBe(before.x - 160)
  })

  test('applies a typed value before a press on the Stage selects a box', async ({
    page,
  }) => {
    await field(page, 'width').fill('300')
    await box(page, 'header').click({ position: { x: 20, y: 80 } })
    expect((await readBox(page, 'modal')).width).toBe(300)
    expect((await readBox(page, 'header')).width).toBe(600)
    expect(await readSelected(page)).toBe('header')
  })

  test('works with the keyboard alone', async ({ page }) => {
    const position = panel(page).getByRole('combobox', { name: 'position' })
    await panel(page).getByRole('radio', { name: 'purple' }).focus()
    await page.keyboard.press('Tab')
    await expect(position).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('option', { name: 'fixed' })).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('Enter')
    await expect
      .poll(async () => (await readBox(page, 'modal')).position)
      .toBe('absolute')
    await expect(position).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.type('12')
    expect((await readBox(page, 'modal')).zIndex).toBe(12)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    expect((await readBox(page, 'modal')).zIndex).toBeNull()
  })

  test('goes back to the old place after a reload', async ({ page }) => {
    await page.locator('[data-layer="header"]').click()
    const before = await box(page, 'header').boundingBox()
    await choose(page, 'position', 'static')
    await page.reload()
    await choose(page, 'position', 'fixed')
    expect(await box(page, 'header').boundingBox()).toEqual(before)
  })

  test('has 32px color buttons on touch devices', async ({ browser }) => {
    const page = await browser.newPage({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    })
    await page.goto('./')
    await page.getByRole('tab', { name: 'Properties' }).tap()
    const { width, height } = (await page
      .getByRole('radio', { name: 'teal' })
      .boundingBox())!
    expect([width, height]).toEqual([32, 32])
    await page.close()
  })
})
