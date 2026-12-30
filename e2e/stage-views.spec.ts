import { expect, test } from '@playwright/test'
import { box, press, readBox } from './helpers/stage-page.ts'

test.describe('Stage views', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test.beforeEach(({ page }) => page.goto('./'))

  test('moves Card by 40 when dragged 50px right at 125% zoom', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Zoom in' }).click()
    await expect(
      page.getByRole('button', { name: 'Zoom to fit, currently 125%' }),
    ).toBeVisible()
    await press(page, 'card', { x: 20, y: 200 }, { x: 50, y: 0 })
    await page.mouse.up()
    expect(await readBox(page, 'card')).toMatchObject({ x: 40 })
  })

  test('opens in 2D after reloading from 3D', async ({ page }) => {
    await page.getByRole('button', { name: '3D' }).click()
    await expect(page.locator('[data-part="view-3d"]')).toBeVisible()
    await page.reload()
    await expect(page.locator('[data-part="view-3d"]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '2D' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('restores zoom, outlines and 3D angle after a reload', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Zoom in' }).click()
    await page.getByRole('button', { name: 'Show stacking contexts' }).click()
    await page.getByRole('button', { name: '3D' }).click()

    const view = page.locator('[data-part="view-3d"]')
    const area = (await view.boundingBox())!
    await page.mouse.move(area.x + 200, area.y + 200)
    await page.mouse.down()
    await page.mouse.move(area.x + 300, area.y + 220, { steps: 4 })
    await page.mouse.up()
    await expect(view).toHaveAttribute('data-tilt', '48')
    await expect(view).toHaveAttribute('data-turn', '-62')

    await page.reload()
    await expect(
      page.getByRole('button', { name: 'Zoom to fit, currently 125%' }),
    ).toBeVisible()
    await expect(page.locator('[data-part="context-outline"]')).toHaveCount(4)
    await page.getByRole('button', { name: '3D' }).click()
    await expect(view).toHaveAttribute('data-tilt', '48')
    await expect(view).toHaveAttribute('data-turn', '-62')
  })

  test('lists and runs the view shortcuts from help', async ({ page }) => {
    await page.keyboard.press('?')
    const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
    await expect(help).toBeVisible()
    for (const label of [
      'Switch between 2D and 3D',
      'Show stacking contexts',
      'Zoom in or out',
      'Zoom to fit',
    ]) {
      await expect(help.getByText(label)).toBeVisible()
    }
    await page.keyboard.press('Escape')

    await box(page, 'modal').focus()
    await page.keyboard.press('o')
    await expect(page.locator('[data-part="context-outline"]')).toHaveCount(4)
    await page.keyboard.press('ControlOrMeta+=')
    await expect(
      page.getByRole('button', { name: 'Zoom to fit, currently 125%' }),
    ).toBeVisible()
    await page.keyboard.press('ControlOrMeta+-')
    await expect(
      page.getByRole('button', { name: 'Zoom to fit, currently 100%' }),
    ).toBeVisible()
    await page.keyboard.press('ControlOrMeta+0')
    await page.keyboard.press('3')
    await expect(page.locator('[data-part="view-3d"]')).toBeVisible()
  })
})

test.describe('Reduced motion in 3D', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

  test('moves reordered sheets immediately without animating', async ({
    page,
  }) => {
    await page.goto('./')
    await page.getByRole('button', { name: '3D' }).click()
    const section1 = page.locator('[data-sheet="section-1"]')
    await expect(section1).toBeVisible()
    const before = await section1.evaluate(
      (element) => (element as HTMLElement).style.transform,
    )
    await page.getByRole('treeitem', { name: /^Section 1/ }).click()
    await page
      .getByRole('button', { name: 'Move Section 1 later in the DOM' })
      .click()
    await expect
      .poll(() =>
        section1.evaluate(
          (element) => (element as HTMLElement).style.transform,
        ),
      )
      .not.toBe(before)
    expect(
      await section1.evaluate(
        (element) => getComputedStyle(element).transitionDuration,
      ),
    ).toBe('0s')
  })
})
