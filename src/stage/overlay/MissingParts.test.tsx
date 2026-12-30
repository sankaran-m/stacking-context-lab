import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../../tests/helpers/build-scene.ts'
import { cutOffMenu } from '../../scenes/cut-off-menu.ts'
import { select } from '../../state/commands.ts'
import { store } from '../../state/store.ts'
import { getBox } from '../../test/interact.ts'
import { renderApp } from '../../test/render-app.tsx'

const parts = () => [...document.querySelectorAll('[data-part="missing"]')]
const labels = () => parts().map(({ textContent }) => textContent)

describe('MissingParts', () => {
  it('outlines and names the part that is not drawn, and hatches nothing', async () => {
    await renderApp({ scene: cutOffMenu.scene })
    const menu = getBox('cut-off-menu.menu').getBoundingClientRect()
    const panel = getBox('cut-off-menu.panel').getBoundingClientRect()
    expect(labels()).toEqual(['Cut off'])
    const { left, top, right, bottom } = parts()[0]!.getBoundingClientRect()
    // The border of Panel is 2px wide.
    expect([left, top, right, bottom]).toEqual([
      panel.right - 2,
      menu.top,
      menu.right,
      menu.bottom,
    ])
    expect(document.querySelector('[data-part="covered"]')).toBeNull()
  })

  it('disappears for a box that is drawn in full', async () => {
    await renderApp({ scene: cutOffMenu.scene })
    select('cut-off-menu.panel')
    await expect.poll(parts).toEqual([])
  })

  it('names only the largest part at a corner', async () => {
    const corner = child('C', { x: 150, y: 170, width: 112, height: 112 })
    await renderApp({
      scene: scene([parent('A', { clip: true, children: [corner] })]),
      view: { selected: 'C' },
    })
    expect(labels()).toEqual(['', 'Cut off'])
  })

  it.each(['relative', 'fixed'] as const)(
    'stays on the box when the Stage scrolls, in a %s parent',
    async (position) => {
      const inner = child('C', { x: 150 })
      const outer = parent('A', { position, clip: true, children: [inner] })
      await renderApp({ scene: scene([outer]), view: { selected: 'C' } })
      document.querySelector('[data-part="scroller"]')!.scrollTo({ top: 60 })
      await expect.poll(() => store.get().session.geometry!.frame.top).toBe(60)
      const { right, bottom } = getBox('C').getBoundingClientRect()
      const part = parts()[0]!.getBoundingClientRect()
      expect([part.right, part.bottom]).toEqual([right, bottom])
    },
  )
})
