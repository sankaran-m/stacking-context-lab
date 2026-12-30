import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { findPlainEnglish } from '../../tests/helpers/find-plain-english.ts'
import { i18n } from '../i18n/i18n.ts'
import { pseudoLanguage } from '../i18n/pseudo.ts'
import { AllControls } from '../test/AllControls.tsx'
import { showMessage } from './Messages/message-manager.ts'

/** Opens each kind of popup. Two of them have a name that is the same in every language. */
const popups: [name: string, open: () => Promise<void>][] = [
  [
    'a tooltip',
    async () => {
      await page.getByRole('button').first().hover()
      await expect
        .poll(() => document.querySelector('[data-side]'))
        .not.toBeNull()
    },
  ],
  [
    'a menu',
    async () => {
      await page.getByRole('combobox').first().click()
      await expect.element(page.getByRole('listbox')).toBeVisible()
    },
  ],
  [
    'a message',
    async () => {
      showMessage(
        { key: 'message.deleted', values: { name: 'Card' } },
        { label: 'shell.undo', run: () => {} },
      )
      await expect.element(page.getByText('Card')).toBeVisible()
    },
  ],
  [
    'a dialog',
    async () => {
      await page.getByTestId('help').click()
      await expect.element(page.getByRole('dialog').last()).toBeVisible()
    },
  ],
]

describe('AllControls', () => {
  it.each(popups)(
    'leaves the ancestors of the Stage alone with %s open',
    async (_, open) => {
      await render(<AllControls />)
      const stage = page.getByTestId('stage').element()
      const before = findContexts(stage)
      await open()
      expect(findContexts(stage)).toEqual(before)
    },
  )

  it.each(popups)(
    'takes every text from the catalogue with %s open',
    async (_, open) => {
      await i18n.changeLanguage(pseudoLanguage)
      await render(<AllControls />)
      await open()
      expect(findPlainEnglish()).toEqual([])
    },
  )

  it('fits longer texts at 390px', async () => {
    await page.viewport(390, 844)
    await i18n.changeLanguage(pseudoLanguage)
    await render(<AllControls />)
    const cutOff = [...document.querySelectorAll('button, label, p, [role]')]
      .filter(
        (element) =>
          element.scrollWidth > element.clientWidth + 1 ||
          element.getBoundingClientRect().right > window.innerWidth,
      )
      .map((element) => element.outerHTML)
    expect(cutOff).toEqual([])
  })
})
