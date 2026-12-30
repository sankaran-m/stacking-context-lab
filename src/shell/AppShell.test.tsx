import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { findPlainEnglish } from '../../tests/helpers/find-plain-english.ts'
import { i18n } from '../i18n/i18n.ts'
import { pseudoLanguage } from '../i18n/pseudo.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { store } from '../state/store.ts'
import { effectiveZoom } from '../state/view-commands.ts'
import { focus, getBox, getFrame, pressWithCtrl } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import { showMessage } from '../ui/Messages/message-manager.ts'
import { isMac } from './shortcuts.ts'

const region = (name: string) => page.getByRole('region', { name, exact: true })
/** The explanation has tabs of its own. */
const tab = (name: string) =>
  page.getByRole('tablist', { name: 'Panels' }).getByRole('tab', { name })
const heading = (name: string) => page.getByRole('heading', { name })
const edge = page.getByRole('separator', { name: 'Resize the inspector' })
const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
const hidePanels = page.getByRole('button', { name: 'Hide panels' })
const rect = (element: Element) => element.getBoundingClientRect()
const stageRect = () => rect(page.getByRole('main').element())

describe('AppShell', () => {
  describe('Wide layout', () => {
    it('shows every panel around the Stage', async () => {
      await renderApp({ width: 1440, height: 900 })
      const layers = rect(region('Layers').element())
      const properties = rect(region('Properties').element())
      const explanation = rect(region('Explanation').element())
      const stage = stageRect()
      expect([layers.left, layers.width]).toEqual([0, 244])
      expect([stage.left, stage.top]).toEqual([244, 48])
      expect([stage.right, stage.bottom]).toEqual([1440 - 316, 900])
      expect(properties.top).toBe(48)
      expect(explanation.top).toBeGreaterThanOrEqual(properties.bottom)
      expect(explanation.height).toBeGreaterThanOrEqual(0.45 * (900 - 48))
      expect(explanation.bottom).toBe(900)
    })

    it('fits the window without scrolling the page', async () => {
      await renderApp({ width: 1440, height: 900 })
      const { scrollHeight, scrollWidth } = document.documentElement
      expect([scrollWidth, scrollHeight]).toEqual([1440, 900])
    })

    it('keeps every panel usable, without tabs', async () => {
      await renderApp()
      expect(tab('').elements()).toEqual([])
      // Tab panels that are not open are inert.
      for (const name of ['Layers', 'Properties', 'Explanation']) {
        expect(region(name).element().matches('[inert]')).toBe(false)
      }
    })

    it('leaves the Stage room for a whole scene at 1240px', async () => {
      await renderApp({ width: 1240 })
      expect(rect(region('Layers').element()).width).toBe(244)
      expect(rect(getFrame()).width).toBeGreaterThanOrEqual(680)
    })

    it('ends at 960px', async () => {
      await renderApp({ width: 961 })
      await expect.element(region('Properties')).toBeVisible()
      await page.viewport(960, 900)
      await expect.element(tab('Properties')).toBeVisible()
      await expect.element(heading('Stacking')).not.toBeInTheDocument()
    })

    it('hides both panels with the button', async () => {
      await renderApp()
      await hidePanels.click()
      await expect.element(region('Layers')).not.toBeInTheDocument()
      await expect.element(region('Explanation')).not.toBeInTheDocument()
      expect(stageRect().width).toBe(1440)
    })

    it('shows them again with the shortcut, and keeps focus', async () => {
      await renderApp()
      await hidePanels.click()
      await pressWithCtrl('\\')
      await expect.element(region('Layers')).toBeVisible()
      await expect.element(hidePanels).toHaveFocus()
    })

    it('names the button and its shortcut in a tooltip', async () => {
      await renderApp()
      focus(hidePanels)
      await userEvent.tab()
      await userEvent.tab({ shift: true })
      const keys = isMac ? '⌘ \\' : 'Ctrl \\'
      await expect.element(page.getByText(`Hide panels${keys}`)).toBeVisible()
    })
  })

  describe('Narrow layout', () => {
    it.each([800, 390])(
      'shows one panel under the Stage at %spx',
      async (width) => {
        await renderApp({ width, height: 900 })
        await expect.element(heading('Modal is trapped in Card')).toBeVisible()
        await tab('Properties').click()
        await expect.element(heading('Stacking')).toBeVisible()
        await expect
          .element(heading('Modal is trapped in Card'))
          .not.toBeInTheDocument()
        const panels = page.getByRole('tabpanel').elements()
        expect(panels).toHaveLength(1)
        const panel = rect(panels[0]!)
        expect([panel.width, panel.height]).toEqual([width, 324])
        expect(panel.bottom).toBe(900)
        expect(stageRect().width).toBe(width)
        expect(rect(tab('Properties').element()).height).toBe(40)
        expect(stageRect().bottom).toBeLessThan(panel.top)
      },
    )

    it.each([
      ['Layers', 'Layers'],
      ['Properties', 'Stacking'],
      ['Explain', 'Modal is trapped in Card'],
    ])(
      'shows the panel of the %s tab, even while panels are hidden',
      async (name, title) => {
        await renderApp({ width: 800, view: { panelsHidden: true } })
        await tab(name).click()
        await expect.element(heading(title)).toBeVisible()
      },
    )

    it('leaves out the controls of the wide layout', async () => {
      await renderApp({ width: 800 })
      await expect.element(hidePanels).not.toBeInTheDocument()
      await expect.element(edge).not.toBeInTheDocument()
    })

    it('moves focus from the Stage to its tools, the tabs and the panel', async () => {
      await renderApp({ width: 800 })
      getBox('section-2').focus()
      await userEvent.tab()
      await expect
        .element(page.getByRole('button', { name: 'Add a box' }))
        .toHaveFocus()
      await userEvent.tab()
      await expect.element(tab('Explain')).toHaveFocus()
      await tab('Layers').click()
      await userEvent.tab()
      await expect
        .element(page.getByRole('tabpanel', { name: 'Layers' }))
        .toHaveFocus()
    })
  })

  describe('Stacking contexts', () => {
    const expected = expectedContexts(zIndexTrap.scene)

    it.each([1440, 1100, 800, 390])(
      'adds none at %spx, with a message or help open',
      async (width) => {
        await renderApp({ width })
        const expectedAtWidth =
          effectiveZoom(store.get()) === 100
            ? expected
            : { ...expected, frame: ['contain', 'transform'] }
        showMessage({ key: 'message.sceneReset' })
        await expect.element(page.getByText('Scene reset')).toBeVisible()
        expect(findContexts(getFrame())).toEqual(expectedAtWidth)
        getBox('card').focus()
        await userEvent.keyboard('?')
        await expect.element(help).toBeVisible()
        expect(findContexts(getFrame())).toEqual(expectedAtWidth)
      },
    )

    it('adds none while the panels are hidden', async () => {
      await renderApp({ view: { panelsHidden: true } })
      await expect.element(region('Layers')).not.toBeInTheDocument()
      expect(findContexts(getFrame())).toEqual(expected)
    })
  })

  describe('Messages', () => {
    it.each([1440, 390])('covers every box at %spx', async (width) => {
      const [header, ...rest] = zIndexTrap.scene.boxes
      const highest = {
        ...header!,
        zIndex: 2147483647,
        x: 0,
        y: 0,
        width: 1400,
        height: 1400,
      }
      await renderApp({
        width,
        scene: { ...zIndexTrap.scene, boxes: [highest, ...rest] },
      })
      showMessage({ key: 'message.sceneReset' })
      const message = page.getByText('Scene reset')
      await expect.element(message).toBeVisible()
      const { left, top, right, bottom } = rect(
        message.element().parentElement!,
      )
      for (const x of [left + 12, (left + right) / 2, right - 12]) {
        const front = document.elementFromPoint(x, (top + bottom) / 2)!
        expect(front.closest('[data-box]')).toBeNull()
      }
      expect(bottom).toBeLessThanOrEqual(stageRect().bottom)
    })
  })

  describe('Texts', () => {
    it.each([1440, 390])(
      'takes every text from the catalogue at %spx',
      async (width) => {
        await i18n.changeLanguage(pseudoLanguage)
        await renderApp({ width })
        expect(findPlainEnglish()).toEqual([])
        await userEvent.keyboard('?')
        await expect.element(page.getByRole('dialog')).toBeVisible()
        expect(findPlainEnglish()).toEqual([])
      },
    )
  })
})
