import { describe, expect, it } from 'vitest'
import { select } from '../../state/commands.ts'
import { store } from '../../state/store.ts'
import { getBox } from '../../test/interact.ts'
import { renderApp } from '../../test/render-app.tsx'

/** Edges in the window: left, top, right and bottom. */
function edges(element: Element) {
  const { left, top, right, bottom } = element.getBoundingClientRect()
  return [left, top, right, bottom]
}
const areas = () => [...document.querySelectorAll('[data-part="covered"]')]

/** The edges that two boxes share. */
function shared(a: string, b: string) {
  const first = edges(getBox(a))
  const second = edges(getBox(b))
  return first.map((edge, index) =>
    index < 2 ? Math.max(edge, second[index]!) : Math.min(edge, second[index]!),
  )
}

async function scrollTo(top: number) {
  document.querySelector('[data-part="scroller"]')!.scrollTo({ top })
  await expect.poll(() => store.get().session.geometry!.frame.top).toBe(top)
}

describe('CoveredAreas', () => {
  it('hatches only what Header covers of Modal', async () => {
    await renderApp()
    expect(areas().map(edges)).toEqual([shared('header', 'modal')])
  })

  it('hatches nothing on a box in front, or on the Stage', async () => {
    await renderApp({ view: { selected: 'header' } })
    expect(areas()).toEqual([])
    select(null)
    expect(areas()).toEqual([])
  })

  it('follows a box that scrolls under boxes that hold still', async () => {
    await renderApp({ view: { selected: 'section-1' } })
    await scrollTo(300)
    // Modal sticks out of Card, so it covers more than Card does.
    expect(areas().map(edges)).toEqual(
      ['header', 'card', 'modal'].map((id) => shared(id, 'section-1')),
    )
  })

  it('leaves pointer events to the boxes', async () => {
    await renderApp()
    const [left = 0, top = 0] = edges(areas()[0]!)
    const target = document.elementFromPoint(left + 60, top + 20)
    expect(target?.closest('[data-box]')).toBe(getBox('header'))
  })
})
