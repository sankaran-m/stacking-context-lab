import { expect, test, type Page, type Response } from '@playwright/test'
import { zIndexTrap } from '../src/scenes/z-index-trap.ts'
import { expectedContexts } from '../tests/helpers/expected-contexts.ts'
import { findContexts } from '../tests/helpers/find-contexts.ts'
import { box, canvas } from './helpers/stage-page.ts'

const light = 'oklch(1 0 0)'
const dark = 'oklch(0.1457 0 0)'
const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)

/** Opens the lab and uses what it has, so that everything it needs is loaded. */
async function useTheLab(page: Page) {
  await page.goto('./')
  await expect(box(page, 'card')).toBeVisible()
  await page.keyboard.press('?')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Hide panels' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('tab', { name: 'Layers' }).click()
  await expect(page.getByRole('heading', { name: 'Layers' })).toBeVisible()
}

test.describe('Production build', () => {
  test('works from a sub-folder without errors or failed requests', async ({
    page,
  }) => {
    const problems: string[] = []
    page.on('requestfailed', (request) => problems.push(request.url()))
    page.on('pageerror', (error) => problems.push(error.message))
    const responses: Response[] = []
    page.on('response', (response) => responses.push(response))
    await useTheLab(page)
    expect(problems).toEqual([])
    expect(responses.length).toBeGreaterThan(2)
    expect(
      responses.filter((response) => !response.ok()).map((r) => r.url()),
    ).toEqual([])
  })

  test('requests nothing from other sites', async ({ page, baseURL }) => {
    const requests: string[] = []
    page.on('request', (request) => requests.push(request.url()))
    await useTheLab(page)
    expect(requests.length).toBeGreaterThan(2)
    expect(
      requests
        .filter((url) => !url.startsWith('data:'))
        .filter((url) => !url.startsWith(baseURL!)),
    ).toEqual([])
  })

  test('brings its own font', async ({ page }) => {
    const font = page.waitForResponse(/\.woff2$/)
    await page.goto('./')
    expect((await font).ok()).toBe(true)
    const loaded = await page.evaluate(async () => {
      const faces = await document.fonts.load('500 12px "Inter Variable"')
      return faces.length
    })
    expect(loaded).toBeGreaterThan(0)
  })

  test('follows the system theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('./')
    expect(await background(page)).toBe(light)
    await page.emulateMedia({ colorScheme: 'dark' })
    expect(await background(page)).toBe(dark)
  })

  for (const [theme, system, expected] of [
    ['light', 'dark', light],
    ['dark', 'light', dark],
  ] as const) {
    test(`uses data-theme="${theme}" on a ${system} system`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: system })
      await page.goto('./')
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value
      }, theme)
      expect(await background(page)).toBe(expected)
    })
  }

  test('keeps light-dark() in its styles as written', async ({ page }) => {
    const styles = page.waitForResponse(/\.css$/)
    await page.goto('./')
    expect(await (await styles).text()).toContain('light-dark(')
  })

  test('leaves the test language out', async ({ page }) => {
    await page.goto('./?lang=en-XA')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('draws the starting scene with no stray stacking context', async ({
    page,
  }) => {
    await page.goto('./')
    await expect(box(page, 'card')).toBeVisible()
    expect(await canvas(page).evaluate(findContexts)).toEqual(
      expectedContexts(zIndexTrap.scene),
    )
  })
})
