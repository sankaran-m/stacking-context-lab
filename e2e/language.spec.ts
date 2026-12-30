import { expect, test } from '@playwright/test'
import { findPlainEnglish } from '../src/i18n/__tests__/find-plain-english.ts'

test('every text comes from the catalogue', async ({ page }) => {
  await page.goto('./?lang=en-XA')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-XA')
  expect(await page.evaluate(findPlainEnglish)).toEqual([])
})

test('the check finds text written directly in the page', async ({ page }) => {
  await page.setContent(`
    <p>ŠŠééţ <strong translate="no">Card</strong> ţóó <code translate="no">z-index: 1</code></p>
    <button aria-label="Ðééļééţéé Card">× 100%</button>
    <p>Nothing selected</p>
    <button aria-label="Delete Card"></button>
    <input placeholder="Name" />
  `)
  expect(await page.evaluate(findPlainEnglish)).toEqual([
    'Nothing selected',
    'Delete Card',
    'Name',
  ])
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
    await expect(page.locator('[data-box="header"]')).toBeVisible()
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
