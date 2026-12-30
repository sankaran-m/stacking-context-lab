import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../../tests/helpers/build-scene.ts'
import { store } from '../../state/store.ts'
import { getBox } from '../../test/interact.ts'
import { renderApp } from '../../test/render-app.tsx'

const find = (part: string) => document.querySelector(`[data-part="${part}"]`)
const rect = (element: Element) => element.getBoundingClientRect()

/** Scrolls the Stage, and waits until it has measured everything again. */
async function scrollTo(top: number) {
  find('scroller')!.scrollTo({ top })
  await expect.poll(() => store.get().session.geometry!.frame.top).toBe(top)
}

describe('AnchorHint', () => {
  it.each(['modal', 'header'])(
    'outlines the viewport for the fixed box %s',
    async (selected) => {
      await renderApp({ view: { selected } })
      const viewport = find('viewport')!
      expect(viewport.textContent).toBe(
        'Viewport: fixed boxes are positioned from here',
      )
      expect(rect(viewport)).toEqual(rect(find('frame')!))
      expect(find('original')).toBeNull()
    },
  )

  it('keeps the outline of the viewport in place while the Stage scrolls', async () => {
    await renderApp()
    await scrollTo(300)
    expect(rect(find('viewport')!)).toEqual(rect(find('frame')!))
  })

  it('outlines the original place of a relative box', async () => {
    await renderApp({ view: { selected: 'card' } })
    const card = rect(getBox('card'))
    const original = rect(find('original')!)
    expect(find('original')!.textContent).toBe('Original position')
    expect([original.left, original.top]).toEqual([card.left, card.top - 110])
    expect([original.width, original.height]).toEqual([card.width, card.height])
    expect(find('viewport')).toBeNull()
  })

  it('follows a relative child in a parent that holds still', async () => {
    const inside = child('C', { position: 'relative', x: 30, y: 20 })
    const input = scene([
      parent('A', { position: 'fixed', children: [inside] }),
    ])
    await renderApp({ scene: input, view: { selected: 'C' } })
    await scrollTo(200)
    const { left, top } = rect(getBox('C'))
    const original = rect(find('original')!)
    expect([original.left, original.top]).toEqual([left - 30, top - 20])
    // Inside the scroller, it would lag behind the box for a moment.
    expect(find('original')!.closest('[data-part="scroller"]')).toBeNull()
  })

  it.each(['Moved', 'In place', 'Static', 'Trapped'])(
    'shows nothing for the box "%s", which has no such place',
    async (selected) => {
      const boxes = [
        parent('Moved', { position: 'absolute' }),
        parent('In place', { position: 'relative', x: 0, y: 0 }),
        parent('Static', { position: 'static' }),
        parent('Holder', {
          options: ['transform'],
          children: [child('Trapped', { position: 'fixed' })],
        }),
      ]
      await renderApp({ scene: scene(boxes), view: { selected } })
      expect(find('outline')).not.toBeNull()
      expect([find('viewport'), find('original')]).toEqual([null, null])
    },
  )
})
