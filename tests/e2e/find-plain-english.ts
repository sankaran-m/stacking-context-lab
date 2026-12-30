import type { Page } from '@playwright/test'

/**
 * Finds texts and accessible names with unaccented letters. In the test language, those were
 * not in the catalogue. Names and CSS are marked with translate="no" and may stay as they are.
 */
export function findPlainEnglish(page: Page) {
  return page.evaluate(() => {
    const attributes = [
      'alt',
      'aria-description',
      'aria-label',
      'aria-roledescription',
      'aria-valuetext',
      'placeholder',
      'title',
    ]
    const skipped = '[translate="no"], script, style'
    const kept = [...document.querySelectorAll('[translate="no"]')]
      .map((element) => element.textContent)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
    const found: string[] = []

    for (const element of document.body.querySelectorAll('*')) {
      if (!element.closest(skipped)) {
        for (const node of element.childNodes) {
          const text = node.nodeType === Node.TEXT_NODE ? node.textContent : ''
          if (text && /[a-z]/i.test(text)) found.push(text.trim())
        }
      }
      for (const name of attributes) {
        const text = element.getAttribute(name) ?? ''
        const rest = kept.reduce(
          (left, part) => left.replaceAll(part, ''),
          text,
        )
        if (/[a-z]/i.test(rest)) found.push(text)
      }
    }
    return found
  })
}
