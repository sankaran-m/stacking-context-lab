import { expect, test, type Page } from '@playwright/test'

const background = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => {
      // Panels are see-through, so look for the first ancestor with a color.
      for (let at: Element | null = element; at; at = at.parentElement) {
        const color = getComputedStyle(at).backgroundColor
        if (color !== 'rgba(0, 0, 0, 0)') return color
      }
      return 'none'
    })

test('follows a dark system, while boxes keep their colors', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./')
  const header = await background(page, '[data-box="header"]')
  const lightPanel = await background(page, '[role="region"] h2')
  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await background(page, '[data-box="header"]')).toBe(header)
  expect(await background(page, '[role="region"] h2')).not.toBe(lightPanel)
  expect(await background(page, '[data-part="frame"]')).toBe('oklch(0 0 0)')
})

test('shows a tooltip at once when motion is reduced', async ({ page }) => {
  const opacities = async () => {
    await page.goto('./')
    const help = page.getByRole('button', { name: 'Keyboard shortcuts' })
    await page.getByRole('button', { name: 'Hide panels' }).focus()
    await page.keyboard.press('Tab')
    await expect(help).toBeFocused()
    const tooltip = page.getByText('Keyboard shortcuts?')
    await expect(tooltip).toBeVisible()
    // Base UI turns transitions off for the first frame.
    await expect(tooltip).not.toHaveAttribute('data-starting-style')
    return tooltip.evaluate(
      (element) => getComputedStyle(element).transitionDuration,
    )
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  expect(await opacities()).toBe('0.1s')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await opacities()).toBe('0s')

  const running = await page.evaluate(
    () =>
      [...document.querySelectorAll('*')].filter((element) => {
        const { transitionDuration, animationName } = getComputedStyle(element)
        return transitionDuration !== '0s' || animationName !== 'none'
      }).length,
  )
  expect(running).toBe(0)
})

test('drags the edge of the inspector with a real pointer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  const edge = page.getByRole('separator')
  const { x, y, width } = (await edge.boundingBox())!
  await page.mouse.move(x + width / 2, y + 300)
  await page.mouse.down()
  await page.mouse.move(x - 100, y + 320, { steps: 5 })
  await page.mouse.move(x + width / 2 - 60, y + 320, { steps: 5 })
  await page.mouse.up()
  await expect(edge).toHaveAttribute('aria-valuenow', '376')
  await page.mouse.move(400, 400)
  await expect(edge).toHaveAttribute('aria-valuenow', '376')
})
