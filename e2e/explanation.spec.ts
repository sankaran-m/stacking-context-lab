import { expect, test, type Page } from '@playwright/test'
import { box, press, readBox, stage } from './helpers/stage-page.ts'

const title = (page: Page) =>
  page
    .getByRole('region', { name: 'Explanation' })
    .getByRole('heading', { level: 2 })
const covered = (page: Page) => page.locator('[data-part="covered"]')

/** Collects everything that screen readers would hear from now on. */
const listen = (page: Page) =>
  page
    .getByRole('status')
    .first()
    .evaluate((status) => {
      const heard: string[] = []
      Object.assign(window, { heard })
      new MutationObserver(() => heard.push(status.textContent)).observe(
        status,
        {
          childList: true,
          characterData: true,
          subtree: true,
        },
      )
    })
const readHeard = (page: Page) =>
  page.evaluate(() => (window as unknown as { heard: string[] }).heard)

test.describe('Explanation', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('./')
  })

  test('frees Modal with a fix, and traps it again with undo', async ({
    page,
  }) => {
    await expect(title(page)).toHaveText('Modal is trapped in Card')
    await expect(covered(page)).toHaveCount(1)
    await page
      .getByRole('button', { name: 'Set Card to z-index: auto' })
      .click()
    await expect(title(page)).toHaveText('Modal isn’t trapped in Card')
    await expect(covered(page)).toHaveCount(0)
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(title(page)).toHaveText('Modal is trapped in Card')
  })

  test('explains during a drag, and announces it once when it ends', async ({
    page,
  }) => {
    await box(page, 'card').click({ position: { x: 60, y: 200 } })
    await expect(title(page)).toHaveText('Nothing covers Card')
    await listen(page)
    await press(page, 'card', { x: 60, y: 200 }, { x: 0, y: -80 })
    await expect(title(page)).toHaveText('Card is covered by Header')
    await expect(covered(page)).toHaveCount(1)
    expect(await readHeard(page)).toEqual([])
    await page.mouse.up()
    await expect
      .poll(() => readHeard(page))
      .toEqual(['Card is covered by Header'])
  })

  test('adds what scrolls under a selected box', async ({ page }) => {
    await box(page, 'header').click()
    await stage(page).hover()
    await page.mouse.wheel(0, 550)
    await expect(
      page.getByRole('heading', { name: 'Covers Section 2' }),
    ).toBeVisible()
  })

  test('keeps the chosen view after a reload', async ({ page }) => {
    await page.getByRole('tab', { name: 'CSS' }).click()
    await expect(title(page)).toHaveText('CSS for Modal')
    await page.reload()
    await expect(title(page)).toHaveText('CSS for Modal')
  })

  test('resets the scene, and takes that back', async ({ page }) => {
    await press(page, 'card', { x: 60, y: 200 }, { x: 60, y: 40 })
    await page.mouse.up()
    const moved = await readBox(page, 'card')
    await page.getByRole('button', { name: 'Reset the scene' }).click()
    await expect.poll(async () => (await readBox(page, 'card')).x).toBe(0)
    await page
      .getByRole('region', { name: 'Messages' })
      .getByRole('button', { name: 'Undo' })
      .click()
    await expect.poll(() => readBox(page, 'card')).toEqual(moved)
  })
})
