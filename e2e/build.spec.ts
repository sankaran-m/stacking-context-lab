import { expect, test } from '@playwright/test'
import { zIndexTrap } from '../src/scenes/z-index-trap.ts'
import { expectedContexts } from '../src/stage/__tests__/expected-contexts.ts'
import { findContexts } from '../src/stage/__tests__/find-contexts.ts'

test('loads from a sub-folder with no failed or outside requests', async ({
  page,
  baseURL,
}) => {
  const requests: string[] = []
  const problems: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  page.on('requestfailed', (request) => problems.push(request.url()))
  page.on('response', (response) => {
    if (!response.ok()) problems.push(`${response.status()} ${response.url()}`)
  })
  page.on('pageerror', (error) => problems.push(error.message))

  await page.goto('./')
  const fonts = await page.evaluate(async () => {
    const loaded = await document.fonts.load('500 12px "Inter Variable"')
    return loaded.length
  })

  // Use what the app has so far.
  await page.keyboard.press('?')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Hide panels' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('tab', { name: 'Layers' }).click()
  await expect(page.getByRole('heading', { name: 'Layers' })).toBeVisible()

  expect(fonts).toBeGreaterThan(0)
  expect(problems).toEqual([])
  expect(requests.some((url) => url.endsWith('.woff2'))).toBe(true)
  expect(
    requests.filter(
      (url) => !url.startsWith(baseURL!) && !url.startsWith('data:'),
    ),
  ).toEqual([])
})

test('follows the system theme, and data-theme can force one', async ({
  page,
}) => {
  const background = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const light = 'oklch(1 0 0)'
  const dark = 'oklch(0.1457 0 0)'

  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./')
  expect(await background()).toBe(light)
  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await background()).toBe(dark)

  await page.evaluate(() => (document.documentElement.dataset.theme = 'light'))
  expect(await background()).toBe(light)
  await page.emulateMedia({ colorScheme: 'light' })
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'))
  expect(await background()).toBe(dark)
})

test('the build keeps light-dark() as written', async ({ page }) => {
  const styles: Promise<string>[] = []
  page.on('response', (response) => {
    if (response.url().endsWith('.css')) styles.push(response.text())
  })
  await page.goto('./')
  expect((await Promise.all(styles)).join()).toContain('light-dark(')
})

test('leaves the test language and the scene loader out', async ({ page }) => {
  await page.goto('./?lang=en-XA')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  expect(await page.evaluate(() => window.testStore)).toBeUndefined()
})

test('draws the starting scene with no stray stacking context', async ({
  page,
}) => {
  await page.goto('./')
  const contexts = await page
    .locator('[data-part="canvas"]')
    .evaluate(findContexts)
  expect(contexts).toEqual(expectedContexts(zIndexTrap.scene))
})
