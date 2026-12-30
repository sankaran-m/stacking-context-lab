import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { i18n } from '../i18n/i18n.ts'
import { pseudoLanguage } from '../i18n/pseudo.ts'
import { findPlainEnglish } from '../../tests/helpers/find-plain-english.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { closeMessage, showMessage } from './Messages/message-manager.ts'
import { AllControls } from '../test/AllControls.tsx'

afterEach(() => {
  closeMessage()
  document.body.removeAttribute('style')
})

/** Opens every kind of popup in turn, and runs `check` while each one is open. */
async function withEachPopup(check: () => void) {
  await page.getByRole('button').first().hover()
  await expect.poll(() => document.querySelector('[data-side]')).not.toBeNull()
  check()

  await page.getByRole('combobox').first().click()
  await expect.element(page.getByRole('listbox')).toBeVisible()
  check()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()

  showMessage(
    { key: 'message.deleted', values: { name: 'Card' } },
    { label: 'shell.undo', run: () => {} },
  )
  await expect.element(page.getByText('Card')).toBeVisible()
  check()

  await page.getByTestId('help').click()
  await expect.element(page.getByRole('dialog').last()).toBeVisible()
  check()
}

it('no popup changes the ancestors of the Stage', async () => {
  await render(<AllControls />)
  const stage = page.getByTestId('stage').element()
  const before = findContexts(stage)
  await withEachPopup(() => expect(findContexts(stage)).toEqual(before))

  // The check itself notices a change.
  document.body.style.transform = 'scale(1)'
  expect(findContexts(stage)).not.toEqual(before)
})

it('every text and accessible name comes from the catalogue', async () => {
  await i18n.changeLanguage(pseudoLanguage)
  await render(<AllControls />)
  await withEachPopup(() => expect(findPlainEnglish()).toEqual([]))
})

it('longer texts are not cut off at 390px', async () => {
  await page.viewport(390, 844)
  await i18n.changeLanguage(pseudoLanguage)
  await render(<AllControls />)
  const cutOff = [...document.querySelectorAll('button, label, p, [role]')]
    .filter(
      (element) =>
        element.scrollWidth > element.clientWidth + 1 ||
        element.getBoundingClientRect().right > innerWidth,
    )
    .map((element) => element.outerHTML)
  expect(cutOff).toEqual([])
})
