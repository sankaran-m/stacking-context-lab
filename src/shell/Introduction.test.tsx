import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { store } from '../state/store.ts'
import { renderApp } from '../test/render-app.tsx'

const introduction = page.getByRole('region', { name: 'Introduction' })
const lead = 'Modal has z-index: 9999, but Header covers it with just 10.'
const detail =
  'Modal is inside Card, which is a stacking context with z-index: 1. To the rest of the page, Modal is only as high as Card.'
const showMore = introduction.getByRole('button', { name: 'Show more' })
const showLess = introduction.getByRole('button', { name: 'Show less' })

/** The words on screen, without what is hidden. */
const readText = () =>
  (introduction.element() as HTMLElement).innerText.trim().replace(/\s+/g, ' ')

describe('Introduction', () => {
  it('shows the whole text in the wide layout', async () => {
    await renderApp()
    expect(readText()).toBe(`${lead} ${detail}`)
    await expect.element(showMore).not.toBeInTheDocument()
  })

  it('shows the text of another scene', async () => {
    await renderApp({
      file: {
        ...zIndexTrap,
        introduction: {
          lead: 'layers.keyContext',
          detail: 'layers.keyTrapped',
        },
      },
    })
    expect(readText()).toBe(
      'Creates a stacking context Fixed box, trapped in its parent',
    )
  })

  it.each([960, 800, 390])(
    'shows the first sentence at %spx, and the rest on request',
    async (width) => {
      await renderApp({ width })
      expect(readText()).toBe(`${lead} Show more`)
      await showMore.click()
      expect(readText()).toBe(`${lead} ${detail} Show less`)
      expect(store.get().view.introductionOpen).toBe(true)
      await showLess.click()
      expect(readText()).toBe(`${lead} Show more`)
    },
  )
})
