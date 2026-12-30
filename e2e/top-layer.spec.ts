import { expect, test, type Page } from '@playwright/test'
import { expectedContexts } from '../tests/helpers/expected-contexts.ts'
import { findContexts } from '../tests/helpers/find-contexts.ts'
import { modalAndMenu } from '../src/scenes/modal-and-menu.ts'
import { openScene, readSaved } from './helpers/saved-data.ts'
import {
  box,
  drawnOffset,
  frame,
  outline,
  press,
  pull,
  readBox,
  stage,
} from './helpers/stage-page.ts'

const modal = 'modal-and-menu.modal'
const menu = 'modal-and-menu.menu'
const topLayer = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Top layer' })
    .getByRole('button', { name, exact: true })

test.describe('Top layer', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test.beforeEach(async ({ page }) => {
    await openScene(page, modalAndMenu.scene)
    await box(page, modal).click()
    await topLayer(page, 'dialog').click()
  })

  test('solves the scene with a dialog and a popover', async ({ page }) => {
    const solved = page.getByRole('region', { name: 'Introduction' })
    await expect(solved.getByText('Solved')).toBeHidden()
    await box(page, menu).click()
    await topLayer(page, 'popover').click()
    await expect(solved.getByText('Solved')).toBeVisible()
    const { scene } = await readSaved(page)
    expect(await frame(page).evaluate(findContexts)).toEqual(
      expectedContexts(scene),
    )
  })

  test('drags and resizes a dialog with the pointer', async ({ page }) => {
    await press(page, modal, { x: 40, y: 40 }, { x: 60, y: 90 })
    expect(await drawnOffset(page, modal, 'left')).toBe('360px')
    await page.mouse.up()
    await pull(page, 'se', { x: 40, y: 0 })
    await page.mouse.up()
    expect(await readBox(page, modal)).toMatchObject({
      x: 360,
      y: 150,
      width: 300,
    })
  })

  test('scrolls the Stage with the wheel over a dialog, which stays', async ({
    page,
  }) => {
    const before = await box(page, modal).boundingBox()
    await box(page, modal).hover()
    await page.mouse.wheel(0, 200)
    await expect
      .poll(() => stage(page).evaluate((element) => element.scrollTop))
      .toBe(200)
    expect(await box(page, modal).boundingBox()).toEqual(before)
    await expect(outline(page)).toBeVisible()
  })

  test('keeps focus on the box with undo and redo', async ({ page }) => {
    await box(page, modal).focus()
    await page.keyboard.press('ControlOrMeta+z')
    await expect(box(page, modal)).toContainText('z 9999')
    await expect(box(page, modal)).toBeFocused()
    await page.keyboard.press('ControlOrMeta+Shift+z')
    await expect(box(page, modal)).toContainText('top layer')
    await expect(box(page, modal)).toBeFocused()
  })
})
