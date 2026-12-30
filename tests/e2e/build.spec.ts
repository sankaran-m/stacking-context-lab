import { expect, test } from '@playwright/test'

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
  const light = 'rgb(255, 255, 255)'
  const dark = 'rgb(44, 44, 44)'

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

test('leaves the test language out', async ({ page }) => {
  await page.goto('./?lang=en-XA')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
