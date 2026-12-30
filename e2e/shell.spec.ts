import { expect, test, type Page } from '@playwright/test'

const box = (page: Page, id: string) => page.locator(`[data-box="${id}"]`)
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

/** Texts that overlap another text, are cut off without an ellipsis, or are outside the window. */
function findLayoutProblems() {
  const problems: string[] = []
  const texts = [...document.querySelectorAll('body *')].filter(
    (element) =>
      !element.closest('[data-part="frame"]') &&
      element.checkVisibility() &&
      [...element.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      ),
  )
  const controls = [...document.querySelectorAll('button, [role="tab"]')]
  for (const element of [...texts, ...controls]) {
    if (!element.checkVisibility()) continue
    const { left, right, top, bottom } = element.getBoundingClientRect()
    const name = element.getAttribute('aria-label') ?? element.textContent
    if (left < 0 || top < 0 || right > innerWidth || bottom > innerHeight) {
      problems.push(`outside the window: ${name}`)
    }
    const style = getComputedStyle(element)
    const isCut = element.scrollWidth > element.clientWidth + 1
    if (isCut && style.display !== 'inline' && style.textOverflow === 'clip') {
      problems.push(`cut off: ${name}`)
    }
  }
  for (const [index, a] of texts.entries()) {
    for (const b of texts.slice(index + 1)) {
      if (a.contains(b) || b.contains(a)) continue
      const first = a.getBoundingClientRect()
      const second = b.getBoundingClientRect()
      const width =
        Math.min(first.right, second.right) - Math.max(first.left, second.left)
      const height =
        Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top)
      if (width > 1 && height > 1) {
        problems.push(`overlap: ${a.textContent} and ${b.textContent}`)
      }
    }
  }
  return problems
}

for (const width of [1440, 1100, 800, 390]) {
  test(`has room for longer texts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('./?lang=en-XA')
    await expect(box(page, 'header')).toBeVisible()
    expect(await page.evaluate(findLayoutProblems)).toEqual([])

    await page.keyboard.press('?')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    expect(
      await dialog.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect()
        const isCut = [...element.querySelectorAll('*')].some(
          (part) => part.getBoundingClientRect().right > right,
        )
        return left >= 16 && right <= innerWidth - 16 && !isCut
      }),
    ).toBe(true)
  })
}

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
