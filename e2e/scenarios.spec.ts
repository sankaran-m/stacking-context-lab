import { expect, test, type Page } from '@playwright/test'
import { findBox } from '../src/engine/scene.ts'
import { readSaved } from './helpers/saved-data.ts'
import { box, press } from './helpers/stage-page.ts'

const strip = (page: Page) => page.getByRole('region', { name: 'Introduction' })
const menu = (page: Page) =>
  strip(page).getByRole('combobox', { name: 'Scene' })
const next = (page: Page) => page.getByRole('button', { name: 'Next scene' })
const readScene = async (page: Page) => (await readSaved(page)).scene

async function open(page: Page, name: string) {
  await menu(page).click()
  await page.getByRole('option', { name }).click()
  await expect(menu(page)).toHaveText(name)
}

test.describe('Scenes', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test.beforeEach(({ page }) => page.goto('./'))

  test('opens a scene with the keyboard', async ({ page }) => {
    await menu(page).focus()
    await page.keyboard.press('Enter')
    await expect(
      page.getByRole('option', { name: 'z-index trap' }),
    ).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(menu(page)).toHaveText('Photo and caption')
    await expect(menu(page)).toBeFocused()
    await expect(box(page, 'photo-and-caption.caption')).toBeVisible()
  })

  test('goes from one scene to the next with the keyboard', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Set Card to z-index: 11' }).click()
    await expect(strip(page).getByText('Solved')).toBeVisible()
    await next(page).focus()
    await page.keyboard.press('Enter')
    await expect(menu(page)).toHaveText('Photo and caption')
    await expect(menu(page)).toBeFocused()
    await expect(next(page)).toHaveCount(0)
  })

  test('keeps the scene and its changes after a reload', async ({ page }) => {
    await open(page, 'Hidden ribbon')
    await page.getByRole('button', { name: 'Set Ribbon to z-index: 1' }).click()
    await expect
      .poll(async () => {
        const scene = await readScene(page)
        return findBox(scene, 'hidden-ribbon.ribbon')?.box.zIndex
      })
      .toBe(1)
    await page.reload()
    await expect(menu(page)).toHaveText('Hidden ribbon')
    await expect(strip(page).getByText('to be behind Text')).toBeVisible()
    await expect(box(page, 'hidden-ribbon.ribbon')).toContainText('z 1')
  })

  test('brings back the scene before, with its changes', async ({ page }) => {
    await press(page, 'card', { x: 60, y: 200 }, { x: 30, y: 0 })
    await page.mouse.up()
    await open(page, 'Sticky toolbar')
    await expect(
      page.getByText(
        'You opened another scene. Undo brings back your changes.',
      ),
    ).toBeVisible()
    await page
      .getByRole('region', { name: 'Messages' })
      .getByRole('button', { name: 'Undo' })
      .click()
    await expect(menu(page)).toHaveText('z-index trap')
    await expect(box(page, 'card')).toHaveCSS('left', '30px')
  })

  test('stays unsolved when a box is only dragged away', async ({ page }) => {
    await open(page, 'Photo and caption')
    await press(
      page,
      'photo-and-caption.caption',
      { x: 20, y: 80 },
      { x: -100, y: 60 },
    )
    await page.mouse.up()
    await expect(
      page.getByRole('heading', { name: 'Nothing covers Caption' }),
    ).toBeVisible()
    await expect(strip(page).getByText('Solved')).toBeHidden()
  })

  test('tells a menu that is cut off from one that is covered', async ({
    page,
  }) => {
    await open(page, 'Cut-off menu')
    const missing = page.locator('[data-part="missing"]')
    await expect(missing).toHaveText('Cut off')
    await page.getByRole('textbox', { name: 'z-index' }).fill('9999')
    await expect(box(page, 'cut-off-menu.menu')).toContainText('z 9999')
    await expect(missing).toHaveCount(1)
    await page
      .getByRole('button', { name: 'Set Menu to position: fixed' })
      .click()
    await expect(missing).toHaveCount(0)
    await expect(strip(page).getByText('Solved')).toBeVisible()
  })

  test('shows the toolbar in front of the article while it scrolls', async ({
    page,
  }) => {
    await open(page, 'Sticky toolbar')
    await box(page, 'sticky-toolbar.article').hover()
    await page.mouse.wheel(0, 200)
    const fix = page.getByRole('button', { name: 'Set Toolbar to z-index: 1' })
    await fix.click()
    await expect(strip(page).getByText('Solved')).toBeVisible()
    const area = (await box(page, 'sticky-toolbar.toolbar').boundingBox())!
    const front = await page.evaluate(
      ([x, y]) =>
        document
          .elementFromPoint(x!, y!)
          ?.closest('[data-box]')
          ?.getAttribute('data-box'),
      [area.x + 300, area.y + 60],
    )
    expect(front).toBe('sticky-toolbar.toolbar')
  })
})
