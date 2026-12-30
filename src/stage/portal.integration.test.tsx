import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { exportHtml } from '../engine/export-html.ts'
import { explain } from '../engine/explanation.ts'
import { portaledTooltip } from '../scenes/portaled-tooltip.ts'
import { redo, undo } from '../state/commands.ts'
import { setPortal, setTopLayer } from '../state/property-commands.ts'
import { store } from '../state/store.ts'
import { set3d } from '../state/view-commands.ts'
import { getBox, getCanvas, getFrame } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'

const [card, tooltip] = ['portaled-tooltip.card', 'portaled-tooltip.tooltip']

describe('Portal', () => {
  it('escapes clipping and parent stacking context while keeping page z-index', async () => {
    await renderApp({ scene: portaledTooltip.scene })
    expect(portaledTooltip.isSolved(store.get().scene)).toBe(false)
    const before = getBox(tooltip).getBoundingClientRect()

    await page
      .getByRole('group', { name: 'Portal' })
      .getByRole('button', { name: 'On' })
      .click()

    const after = getBox(tooltip).getBoundingClientRect()
    expect(Math.round(after.left)).toBe(Math.round(before.left))
    expect(Math.round(after.top)).toBe(Math.round(before.top))
    expect(getCanvas().lastElementChild).toBe(getBox(tooltip))
    expect(getBox(card).contains(getBox(tooltip))).toBe(false)
    expect(portaledTooltip.isSolved(store.get().scene)).toBe(true)

    // Still nested under Card in the Layers tree with the portal indicator.
    const row = document.querySelector(`[data-layer="${tooltip}"]`)!
    expect(row.getAttribute('aria-level')).toBe('3')
    expect(findContexts(getFrame())).toEqual(
      expectedContexts(store.get().scene),
    )

    // Header (z 50) still covers portaled Tooltip (z 20) on the Stage.
    const explanation = explain(
      store.get().scene,
      store.get().session.geometry!,
      tooltip,
    )
    expect(explanation.cutOff).toBeNull()
    expect(explanation.entries[0]?.isCovered).toBe(true)
    expect(explanation.entries[0]?.title.list).toEqual(['Header'])
    expect(explanation.entries[0]?.compared.map((side) => side.level)).toEqual([
      50, 20,
    ])
  })

  it('wins a tie against a top-level box and keeps focus across undo and redo', async () => {
    const tieScene = scene([
      parent('Header', { position: 'fixed', zIndex: 10, x: 40, y: 24 }),
      parent('Card', {
        position: 'relative',
        zIndex: 1,
        x: 40,
        y: 80,
        children: [child('Tooltip', { position: 'absolute', zIndex: 10 })],
      }),
    ])
    await renderApp({ scene: tieScene, view: { selected: 'Tooltip' } })
    getBox('Tooltip').focus()
    setPortal('Tooltip', true)
    expect(document.activeElement).toBe(getBox('Tooltip'))
    const explanation = explain(
      store.get().scene,
      store.get().session.geometry!,
      'Tooltip',
    )
    expect(explanation.entries[0]?.isCovered).toBe(false)

    undo()
    expect(getBox('Card').contains(getBox('Tooltip'))).toBe(true)
    expect(document.activeElement).toBe(getBox('Tooltip'))
    redo()
    expect(getBox('Card').contains(getBox('Tooltip'))).toBe(false)
    expect(document.activeElement).toBe(getBox('Tooltip'))
  })

  it('disables Portal when the top layer is active and shows Stage level in 3D', async () => {
    await renderApp({ scene: portaledTooltip.scene })
    setPortal(tooltip, true)
    set3d(true)
    await expect
      .poll(() => document.querySelector(`[data-sheet="${tooltip}"]`))
      .not.toBeNull()
    expect(
      document.querySelector(`[data-sheet="${tooltip}"]`)?.lastElementChild
        ?.textContent,
    ).toBe('level 20')

    set3d(false)
    setTopLayer(tooltip, 'popover')
    await expect
      .element(
        page
          .getByRole('group', { name: 'Portal' })
          .getByRole('button', { name: 'On' }),
      )
      .toHaveAttribute('aria-disabled', 'true')
    await expect
      .element(
        page.getByText('A box in the top layer already leaves its parent.'),
      )
      .toBeVisible()
  })

  it('emits portaled boxes at the end of the exported HTML page', async () => {
    await renderApp({ scene: portaledTooltip.scene })
    setPortal(tooltip, true)
    const html = exportHtml(
      store.get().scene,
      store.get().session.geometry!,
      'Tooltip and header',
    )
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const flow = doc.querySelector('.flow')!
    const topNames = [
      ...flow.querySelectorAll(':scope > .blk > .tagline > b'),
    ].map((element) => element.textContent)
    expect(topNames).toEqual(['Header', 'Card', 'Tooltip'])
    expect(html).not.toContain('<script>')
  })

  it('frees a fixed child from a transformed parent and skips trapped checks', async () => {
    const trapped = scene([
      parent('Card', {
        position: 'relative',
        zIndex: 1,
        options: ['transform'],
        children: [child('Modal', { position: 'fixed', zIndex: 50 })],
      }),
    ])
    await renderApp({ scene: trapped, view: { selected: 'Modal' } })
    expect(
      explain(store.get().scene, store.get().session.geometry!, 'Modal').checks,
    ).toHaveLength(2)
    setPortal('Modal', true)
    const after = explain(
      store.get().scene,
      store.get().session.geometry!,
      'Modal',
    )
    expect(after.checks).toEqual([])
    expect(after.anchor.map((message) => message.key)).toEqual([
      'portal.anchor',
      'positioned.fixed',
    ])
  })
})
