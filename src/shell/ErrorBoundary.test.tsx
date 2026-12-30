import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { findPlainEnglish } from '../../tests/helpers/find-plain-english.ts'
import { i18n } from '../i18n/i18n.ts'
import { pseudoLanguage } from '../i18n/pseudo.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'

function Broken(): React.ReactNode {
  throw new Error('Broken on purpose')
}

const showFailure = () =>
  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
  )

describe('ErrorBoundary', () => {
  // React reports every error it catches.
  beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))

  it('shows the app while nothing fails', async () => {
    await render(<ErrorBoundary>The app</ErrorBoundary>)
    await expect.element(page.getByText('The app')).toBeVisible()
    await expect.element(page.getByRole('alert')).not.toBeInTheDocument()
  })

  it('says what to do when the app fails', async () => {
    await showFailure()
    const screen = page.getByRole('alert')
    await expect
      .element(screen.getByRole('heading', { name: 'The lab stopped working' }))
      .toBeVisible()
    const buttons = screen.getByRole('button').elements()
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Reload the page',
      'Start over',
    ])
  })

  it('takes every text from the catalogue', async () => {
    await i18n.changeLanguage(pseudoLanguage)
    await showFailure()
    await expect.element(page.getByRole('alert')).toBeVisible()
    expect(findPlainEnglish()).toEqual([])
  })
})
