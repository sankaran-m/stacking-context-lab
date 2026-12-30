import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { renderApp } from '../test/render-app.tsx'
import { findPlainEnglish } from '../../tests/helpers/find-plain-english.ts'
import { i18n } from '../i18n/i18n.ts'
import { pseudoLanguage } from '../i18n/pseudo.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { store } from '../state/store.ts'
import { closeMessage, showMessage } from '../ui/Messages/message-manager.ts'
import { isMac } from './shortcuts.ts'

const region = (name: string) => page.getByRole('region', { name, exact: true })
const tab = (name: string) => page.getByRole('tab', { name })
const heading = (name: string) => page.getByRole('heading', { name })
const edge = page.getByRole('separator', { name: 'Resize the inspector' })
const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
const hidePanels = page.getByRole('button', { name: 'Hide panels' })
const togglePanels = isMac ? '{Meta>}\\{/Meta}' : '{Control>}\\{/Control}'
const rect = (element: Element) => element.getBoundingClientRect()
const stageRect = () => rect(page.getByRole('main').element())
const findStageContexts = () =>
  findContexts(document.querySelector('[data-part="canvas"]')!)

afterEach(closeMessage)

describe('the wide layout', () => {
  it('shows every panel around the Stage, without scrolling the page', async () => {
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
    expect(page.getByRole('tab').elements()).toEqual([])
    // Inactive tab panels are inert, but here every panel has to work.
    expect(document.querySelectorAll('[inert]')).toHaveLength(0)
    const { scrollHeight, scrollWidth } = document.documentElement
    expect([scrollWidth, scrollHeight]).toEqual([1440, 900])
  })

  it('narrows the left panel at 1240px, and ends at 960px', async () => {
    await renderApp({ width: 1240 })
    expect(rect(region('Layers').element()).width).toBe(216)
    await page.viewport(961, 900)
    await expect.element(region('Properties')).toBeVisible()
    await page.viewport(960, 900)
    await expect.element(tab('Properties')).toBeVisible()
    await expect.element(heading('Properties')).not.toBeInTheDocument()
  })

  it('hides both panels with the button and the shortcut', async () => {
    await renderApp()
    await hidePanels.click()
    await expect.element(region('Layers')).not.toBeInTheDocument()
    await expect.element(region('Explanation')).not.toBeInTheDocument()
    expect(stageRect().width).toBe(1440)
    await userEvent.keyboard(togglePanels)
    await expect.element(region('Layers')).toBeVisible()
    await expect.element(hidePanels).toHaveFocus()
  })

  it('names the button and its shortcut in a tooltip', async () => {
    await renderApp()
    ;(hidePanels.element() as HTMLElement).focus()
    await userEvent.tab()
    await userEvent.tab({ shift: true })
    const keys = isMac ? '⌘ \\' : 'Ctrl \\'
    await expect.element(page.getByText(`Hide panels${keys}`)).toBeVisible()
  })
})

describe('the narrow layout', () => {
  it.each([800, 390])(
    'shows one panel under the Stage at %ipx',
    async (width) => {
      await renderApp({ width, height: 900 })
      await expect.element(heading('Explanation')).toBeVisible()
      await tab('Properties').click()
      await expect.element(heading('Properties')).toBeVisible()
      expect(page.getByRole('heading', { level: 2 }).elements()).toHaveLength(1)

      const panel = rect(page.getByRole('tabpanel').element())
      expect([panel.width, panel.height, panel.bottom]).toEqual([
        width,
        324,
        900,
      ])
      expect(stageRect().width).toBe(width)
      expect(rect(tab('Properties').element()).height).toBe(40)
      expect(stageRect().bottom).toBeLessThan(panel.top)
    },
  )

  it('still shows every panel when the panels are hidden', async () => {
    await renderApp()
    await hidePanels.click()
    await page.viewport(800, 900)
    await expect.element(hidePanels).not.toBeInTheDocument()
    await expect.element(edge).not.toBeInTheDocument()
    for (const [name, title] of [
      ['Layers', 'Layers'],
      ['Properties', 'Properties'],
      ['Explain', 'Explanation'],
    ] as const) {
      await tab(name).click()
      await expect.element(heading(title)).toBeVisible()
    }
  })

  it('moves focus from the Stage to the tabs and then into the panel', async () => {
    await renderApp({ width: 800 })
    ;(document.querySelector('[data-box="section-2"]') as HTMLElement).focus()
    await userEvent.tab()
    await expect.element(tab('Explain')).toHaveFocus()
    await tab('Layers').click()
    await userEvent.tab()
    await expect
      .element(page.getByRole('tabpanel', { name: 'Layers' }))
      .toHaveFocus()
  })
})

describe('the edge of the inspector', () => {
  const width = () => rect(edge.element().parentElement!).width
  const reported = () => Number(edge.element().getAttribute('aria-valuenow'))

  async function drag(distance: number) {
    const element = edge.element()
    const before = width()
    const send = (type: string, clientX: number) =>
      element.dispatchEvent(
        new PointerEvent(type, { bubbles: true, clientX, pointerId: 1 }),
      )
    element.setPointerCapture = vi.fn()
    send('pointerdown', 1000)
    send('pointermove', 1000 - distance / 2)
    send('pointermove', 1000 - distance)
    send('lostpointercapture', 1000 - distance)
    send('pointermove', 0)
    await new Promise(requestAnimationFrame)
    return width() - before
  }

  it('moves with the keyboard and reports its value', async () => {
    await renderApp()
    ;(edge.element() as HTMLElement).focus()
    for (const [key, expected] of [
      ['ArrowLeft', 336],
      ['Home', 260],
      ['ArrowRight', 260],
      ['End', 520],
    ] as const) {
      await userEvent.keyboard(`{${key}}`)
      expect([key, width(), reported()]).toEqual([key, expected, expected])
    }
  })

  it('can be dragged between its limits and reset with a double click', async () => {
    await renderApp()
    expect(await drag(50)).toBe(50)
    expect(reported()).toBe(366)
    await drag(-900)
    expect(width()).toBe(260)
    await drag(900)
    expect(width()).toBe(520)
    await edge.dblClick()
    expect(width()).toBe(316)
  })

  it('leaves room for the Stage in a smaller window, and comes back', async () => {
    await renderApp({ width: 1000, view: { inspectorWidth: 500 } })
    expect([width(), reported()]).toEqual([400, 400])
    await expect.element(edge).toHaveAttribute('aria-valuemax', '400')
    await page.viewport(1440, 900)
    await expect.poll(width).toBe(500)
  })
})

it('adds no stacking context in any layout or state', async () => {
  const expected = expectedContexts(zIndexTrap.scene)
  await renderApp()
  for (const width of [1440, 1100, 800, 390]) {
    await page.viewport(width, 900)
    showMessage({ key: 'message.sceneReset' })
    await expect.element(page.getByText('Scene reset')).toBeVisible()
    expect(findStageContexts()).toEqual(expected)
    ;(document.querySelector('[data-box="card"]') as HTMLElement).focus()
    await userEvent.keyboard('?')
    await expect.element(help).toBeVisible()
    expect(findStageContexts()).toEqual(expected)
    await userEvent.keyboard('{Escape}')
    await expect.element(help).not.toBeInTheDocument()
  }
  await page.viewport(1440, 900)
  await userEvent.keyboard(togglePanels)
  await expect.element(region('Layers')).not.toBeInTheDocument()
  expect(findStageContexts()).toEqual(expected)
})

it.each([1440, 390])(
  'shows messages in front of every box at %ipx',
  async (width) => {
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
      scene: { display: 'block', boxes: [highest, ...rest] },
    })
    const run = vi.fn()
    showMessage({ key: 'message.sceneReset' }, { label: 'shell.undo', run })
    const message = page.getByText('Scene reset')
    await expect.element(message).toBeVisible()
    const { left, top, right, bottom } = rect(message.element().parentElement!)
    for (const x of [left + 12, (left + right) / 2, right - 12]) {
      const front = document.elementFromPoint(x, (top + bottom) / 2)!
      expect(front.closest('[data-box]')).toBeNull()
    }
    expect(bottom).toBeLessThanOrEqual(stageRect().bottom)
    // The top bar has an Undo button too.
    await page
      .getByRole('region', { name: 'Messages' })
      .getByRole('button', { name: 'Undo' })
      .click()
    expect(run).toHaveBeenCalledOnce()
  },
)

it('takes every text from the catalogue', async () => {
  await i18n.changeLanguage(pseudoLanguage)
  await renderApp()
  expect(findPlainEnglish()).toEqual([])
  await page.viewport(390, 844)
  await userEvent.keyboard('?')
  await expect.element(page.getByRole('dialog')).toBeVisible()
  expect(findPlainEnglish()).toEqual([])
  expect(store.get().session.helpOpen).toBe(true)
})
