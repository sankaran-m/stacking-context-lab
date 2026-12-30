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

/** How long the tooltip of the help button takes to appear, once it is on screen. */
async function readTooltipDuration(page: Page) {
  const help = page.getByRole('button', { name: 'Keyboard shortcuts' })
  await page.getByRole('button', { name: 'Copy HTML' }).focus()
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

test.describe('App shell', () => {
  test.describe('Dark theme', () => {
    test('changes panels and the frame of the Stage', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto('./')
      const lightPanel = await background(page, '[role="region"] h2')
      await page.emulateMedia({ colorScheme: 'dark' })
      expect(await background(page, '[role="region"] h2')).not.toBe(lightPanel)
      expect(await background(page, '[data-part="frame"]')).toBe('oklch(0 0 0)')
    })

    test('leaves the colors of boxes alone', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto('./')
      const header = await background(page, '[data-box="header"]')
      await page.emulateMedia({ colorScheme: 'dark' })
      expect(await background(page, '[data-box="header"]')).toBe(header)
    })

    test('toggles dark theme from the top bar and remembers it', async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto('./')
      await page.getByRole('button', { name: 'Use dark theme' }).click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      expect(await background(page, '[data-part="frame"]')).toBe('oklch(0 0 0)')
      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await page.getByRole('button', { name: 'Use light theme' }).click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    })
  })

  test('shows only the field ring when a number input is focused', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('./')
    const input = page.getByRole('textbox', { name: 'z-index' })
    await page.getByRole('combobox', { name: 'position' }).focus()
    await page.keyboard.press('Tab')
    await expect(input).toBeFocused()
    expect(
      await input.evaluate((element) => getComputedStyle(element).outlineStyle),
    ).toBe('none')
  })

  test.describe('Motion', () => {
    for (const [reducedMotion, duration] of [
      ['no-preference', '0.1s'],
      ['reduce', '0s'],
    ] as const) {
      test(`shows a tooltip in ${duration} with motion set to ${reducedMotion}`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion })
        await page.goto('./')
        expect(await readTooltipDuration(page)).toBe(duration)
      })
    }

    test('stops every transition and animation when motion is reduced', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('./')
      await readTooltipDuration(page)
      const running = await page.evaluate(
        () =>
          [...document.querySelectorAll('*')].filter((element) => {
            const style = getComputedStyle(element)
            return (
              style.transitionDuration !== '0s' ||
              style.animationName !== 'none'
            )
          }).length,
      )
      expect(running).toBe(0)
    })
  })

  test('resizes the inspector with a real pointer, until it is released', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('./')
    const edge = page.getByRole('separator', { name: 'Resize the inspector' })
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
})
