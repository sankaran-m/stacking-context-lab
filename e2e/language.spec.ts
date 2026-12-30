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
