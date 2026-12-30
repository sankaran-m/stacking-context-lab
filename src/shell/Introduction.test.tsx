import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { sceneFiles } from '../scenes/scene-files.ts'
import { moveLayer } from '../state/box-commands.ts'
import { undo } from '../state/commands.ts'
import { setZIndex } from '../state/property-commands.ts'
import { store } from '../state/store.ts'
import { focus } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'

const introduction = page.getByRole('region', { name: 'Introduction' })
const lead = 'Modal has z-index: 9999, but Header covers it with just 10.'
const detail =
  'Modal is inside Card, which is a stacking context with z-index: 1. To the rest of the page, Modal is only as high as Card.'
const showMore = introduction.getByRole('button', { name: 'Show more' })
const showLess = introduction.getByRole('button', { name: 'Show less' })

const menu = introduction.getByRole('combobox', { name: 'Scene' })
const nextScene = introduction.getByRole('button', { name: 'Next scene' })

/** The words of the text on screen, without what is hidden. */
const readText = () =>
  [...introduction.element().querySelectorAll('p')]
    .map((paragraph) => paragraph.innerText)
    .join(' ')
    .trim()
    .replace(/\s+/g, ' ')

const stageTop = () =>
  document.querySelector('[data-part="frame"]')!.getBoundingClientRect().top
const solved =
  'Solved A z-index only counts inside the stacking context that the box is in.'
const solvedDetail =
  'To bring Modal to the front, change Card or move Modal out of it.'

describe('Introduction', () => {
  it('shows the whole text in the wide layout', async () => {
    await renderApp()
    expect(readText()).toBe(`${lead} ${detail}`)
    await expect.element(showMore).not.toBeInTheDocument()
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

  it('lists every scene in the menu, and opens the one that is chosen', async () => {
    await renderApp()
    await menu.click()
    const options = page.getByRole('option')
    expect(options.elements().map(({ textContent }) => textContent)).toEqual([
      'z-index trap',
      'Photo and caption',
      'Banner behind a photo',
      'Sticky toolbar',
      'Gallery arrow',
      'Hidden ribbon',
      'Date picker in a row',
      'Fixed video player',
      'Drawer and alert',
      'Cut-off menu',
      'Modal and menu',
    ])
    await page.getByRole('option', { name: 'Hidden ribbon' }).click()
    await expect.element(menu).toHaveTextContent('Hidden ribbon')
    expect(readText()).toMatch(/^Ribbon has z-index: -1 to be behind Text/)
  })

  it.each([1440, 1100, 800, 390])(
    'shows what to remember while the scene is solved, and keeps the Stage still, at %spx',
    async (width) => {
      await renderApp({ width })
      const before = stageTop()
      const shown = readText()
      setZIndex('card', null)
      await expect.element(nextScene).toBeVisible()
      expect(readText()).toBe(
        width > 960 ? `${solved} ${solvedDetail}` : `${solved} Show more`,
      )
      expect(stageTop()).toBe(before)
      undo()
      await expect.element(nextScene).not.toBeInTheDocument()
      expect(readText()).toBe(shown)
      expect(stageTop()).toBe(before)
    },
  )

  it('opens the next scene, and keeps keyboard focus', async () => {
    await renderApp()
    setZIndex('card', null)
    await expect.element(nextScene).toBeVisible()
    focus(nextScene)
    await userEvent.keyboard('{Enter}')
    await expect.element(menu).toHaveTextContent('Photo and caption')
    await expect.element(menu).toHaveFocus()
  })

  it('has no next scene after the last one', async () => {
    const last = sceneFiles.at(-1)!
    await renderApp({ scene: last.scene })
    for (const box of ['modal', 'menu']) {
      const id = `${last.scene.file}.${box}`
      moveLayer(id, { side: 'inside', target: null })
    }
    await expect.poll(readText).toMatch(/^Solved/)
    await expect.element(nextScene).not.toBeInTheDocument()
  })
})
