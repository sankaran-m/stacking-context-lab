import { expect, test } from '@playwright/test'

test.describe('Code export', () => {
  test.use({
    viewport: { width: 1440, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })

  test('copies the CSS shown for the selected box', async ({ page }) => {
    await page.goto('./')
    await page.locator('[data-layer="card"]').click()
    await page.getByRole('tab', { name: 'CSS' }).click()
    const code = await page.locator('pre').textContent()
    await page.getByRole('button', { name: 'Copy CSS' }).click()
    await expect(page.getByText('CSS copied')).toBeVisible()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied.startsWith('position: relative;')).toBe(true)
    expect(copied).toBe(code?.trimEnd())
  })

  test('copies a standalone HTML page for the scene', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('button', { name: 'Copy HTML' }).click()
    await expect(
      page.getByText(
        'HTML copied. Save it as an .html file to open it in a browser.',
      ),
    ).toBeVisible()
    const html = await page.evaluate(() => navigator.clipboard.readText())
    expect(html).toContain('<!DOCTYPE html>')
    expect(html).toContain('<title>z-index trap</title>')
    expect(html).toContain('class="blk parent"')
    expect(html).toContain('class="blk child"')
  })

  test('reports when the browser blocks copying', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: () =>
            Promise.reject(new DOMException('Denied', 'NotAllowedError')),
        },
      })
    })
    await page.goto('./')
    await page.getByRole('button', { name: 'Copy HTML' }).click()
    await expect(
      page.getByText(
        'Your browser blocked copying. Allow clipboard access for this page, then try again.',
      ),
    ).toBeVisible()
  })
})
