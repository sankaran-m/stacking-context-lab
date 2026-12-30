import { expect, test } from '@playwright/test'
import { box } from './helpers/stage-page.ts'

test.describe('Context menu', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test.beforeEach(({ page }) => page.goto('./'))

  test('opens for a box on right-click and moves a child to the Stage', async ({
    page,
  }) => {
    await box(page, 'modal').click({ button: 'right' })
    await expect(page.getByRole('menu')).toBeVisible()
    await page.getByRole('menuitem', { name: 'Move to Stage' }).click()
    await expect(page.getByText('Modal moved to the Stage')).toBeVisible()
  })

  test('opens for empty Stage space and adds a box', async ({ page }) => {
    const area = (await page.locator('[data-part="frame"]').boundingBox())!
    await page.mouse.click(area.x + area.width - 40, area.y + 300, {
      button: 'right',
    })
    await expect(page.getByRole('menu')).toBeVisible()
    await page.getByRole('menuitem', { name: 'Add a box' }).click()
    await expect(page.getByRole('treeitem', { name: /^Box A/ })).toBeVisible()
  })

  test('opens for a layer row and starts inline rename', async ({ page }) => {
    await page.locator('[data-layer="header"]').click({ button: 'right' })
    await expect(page.getByRole('menu')).toBeVisible()
    await page.getByRole('menuitem', { name: 'Rename' }).click()
    const input = page.getByRole('textbox', { name: 'Layer name' })
    await expect(input).toBeFocused()
    await input.fill('Top bar')
    await input.press('Enter')
    await expect(page.getByRole('treeitem', { name: /^Top bar/ })).toBeVisible()
  })

  test('opens with Shift+F10 and returns focus on Escape', async ({ page }) => {
    await box(page, 'card').focus()
    await page.keyboard.press('Shift+F10')
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(box(page, 'card')).toBeFocused()
  })
})
