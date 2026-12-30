import { beforeEach, describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { findClippingParent } from '../engine/clipping.ts'
import { edgesOf } from '../engine/geometry.ts'
import { moveBox } from '../engine/move.ts'
import { findBox, options, positions, type Scene } from '../engine/scene.ts'
import { commit } from '../state/commands.ts'
import { setClip } from '../state/property-commands.ts'
import { store } from '../state/store.ts'
import { findFront } from '../test/find-front.ts'
import { getBox, getCanvas } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'

const edges = (id: string) => {
  const { left, top, right, bottom } = edgesOf(
    store.get().session.geometry!.boxes,
    id,
  )
  return [left, top, right, bottom].map(Math.round)
}
const drag = (id: string, x: number, y: number) =>
  commit(
    moveBox(store.get().scene, id, { x, y }, store.get().session.geometry!),
  )
const readParent = () => store.get().scene.boxes[0]!

/** Whether the browser draws the right end of a child that sticks out of its parent. */
function isEndDrawn(id: string) {
  const { right, top, bottom } = getBox(id).getBoundingClientRect()
  return document
    .elementsFromPoint(right - 6, (top + bottom) / 2)
    .includes(getBox(id))
}

describe('Clipping', () => {
  beforeEach(() => renderApp())

  const combinations = positions.flatMap((outer) =>
    [undefined, ...options].flatMap((option) =>
      positions.map((inner) => [outer, option ?? 'no option', inner] as const),
    ),
  )

  it('cuts off the same children in the browser as in the engine', () => {
    expect(combinations).toHaveLength(125)
    const wrong: string[] = []
    let cutOff = 0
    for (const [outer, option, inner] of combinations) {
      const input: Scene = scene([
        parent('A', {
          position: outer,
          zIndex: null,
          x: 40,
          y: 40,
          clip: true,
          options: options.filter((name) => name === option),
          children: [
            child('C', { position: inner, zIndex: null, x: 60, width: 400 }),
          ],
        }),
      ])
      changeScene(input)
      const isCutOff = findClippingParent(findBox(input, 'C')!) !== null
      if (isCutOff) cutOff++
      if (isEndDrawn('C') === isCutOff)
        wrong.push(`${outer} ${option} ${inner}`)
      expect(findContexts(getCanvas())).toEqual(expectedContexts(input))
    }
    expect(wrong).toEqual([])
    expect(cutOff).toBeGreaterThan(75)
  })

  it('creates no stacking context, so levels inside still count outside', () => {
    const start = scene([
      parent('A', {
        position: 'relative',
        zIndex: null,
        x: 0,
        y: 0,
        children: [child('C', { zIndex: 5 })],
      }),
      parent('B', { zIndex: 3, x: 60, y: 60 }),
    ])
    changeScene(start)
    const before = findContexts(getCanvas())
    expect(findFront('C', 'B')).toEqual(['C', 'B'])
    setClip('A', true)
    expect(getComputedStyle(getBox('A')).overflow).toBe('clip')
    expect(findContexts(getCanvas())).toEqual(before)
    expect(findFront('C', 'B')).toEqual(['C', 'B'])
  })

  it('has no CSS while it is off', () => {
    expect(getBox('card').style.overflow).toBe('')
  })

  it('keeps nothing in the parent moving when a hidden child gets focus', () => {
    const inside = [child('C', { x: 400 }), child('D', { x: 10 })]
    changeScene(scene([parent('A', { clip: true, children: inside })]))
    const before = edges('D')
    getBox('C').focus()
    expect(document.activeElement).toBe(getBox('C'))
    expect(getBox('A').scrollLeft).toBe(0)
    expect(edges('D')).toEqual(before)
  })

  it('lets a sticky child stick as before', async () => {
    const sticky = child('C', { position: 'sticky', x: 0, y: 0, stickyTop: 20 })
    const input = scene([
      parent('A', { clip: true, y: 0, height: 900, children: [sticky] }),
    ])
    changeScene(input)
    document.querySelector('[data-part="scroller"]')!.scrollTo({ top: 200 })
    await expect
      .poll(() => store.get().session.geometry!.frame.top)
      .toBeGreaterThan(0)
    const { boxes, frame } = store.get().session.geometry!
    expect(edgesOf(boxes, 'C').top - frame.top).toBeCloseTo(20, 0)
  })
})

describe('Size of a parent that cuts off its content', () => {
  const start = scene([parent('A', { x: 256, y: 204, children: [child('C')] })])

  beforeEach(() => renderApp({ scene: start }))

  it('stays the same while children move past every edge', () => {
    setClip('A', true)
    const before = edges('A')
    drag('C', 200, 0)
    expect(edges('A')).toEqual(before)
    drag('C', -260, -100)
    expect(edges('A')).toEqual(before)
    expect(readParent().children[0]).toMatchObject({ x: -44, y: -52 })
    expect(getBox('A').firstElementChild!.textContent).not.toMatch(/stretched/)
  })

  it('returns to the stored size and back, without moving the child', () => {
    drag('C', 120, 0)
    const [stretched, inside] = [edges('A'), edges('C')]
    expect(stretched).not.toEqual([256, 204, 456, 404])
    setClip('A', true)
    expect(edges('A')).toEqual([256, 204, 456, 404])
    expect(edges('C')).toEqual(inside)
    setClip('A', false)
    expect(edges('A')).toEqual(stretched)
    expect(edges('C')).toEqual(inside)
  })

  it('gives back and makes room on the left and top too', () => {
    drag('C', -80, -90)
    const [extended, inside] = [edges('A'), edges('C')]
    expect(readParent()).toMatchObject({ extraLeft: 70, extraTop: 48 })
    setClip('A', true)
    expect(edges('A')).toEqual([256, 204, 456, 404])
    expect(edges('C')).toEqual(inside)
    setClip('A', false)
    expect(edges('A')).toEqual(extended)
    expect(edges('C')).toEqual(inside)
  })
})
