import { beforeEach, describe, expect, it } from 'vitest'
import {
  child,
  parent,
  scene as buildScene,
} from '../../tests/helpers/build-scene.ts'
import { moveBox } from '../engine/move.ts'
import { changeBox, findBox, type Scene } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { commit, probe } from '../state/commands.ts'
import { store } from '../state/store.ts'
import { getBox, getCanvas } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'

const start = buildScene([
  parent('A', {
    x: 256,
    y: 204,
    children: [child('C'), child('D', { position: 'relative', x: 0, y: 0 })],
  }),
])
const getScene = () => store.get().scene
const label = () => getBox('A').firstElementChild!.textContent

/** Edges on the canvas when every animation is over, as the app stores them. */
function finalEdges(id: string) {
  const { left, top, right, bottom } = store.get().session.geometry!.boxes[id]!
  return [left, top, right, bottom].map(Math.round)
}

/** Edges on the canvas as they are drawn right now. */
function drawnEdges(id: string) {
  const origin = getCanvas().getBoundingClientRect()
  const { left, top, right, bottom } = getBox(id).getBoundingClientRect()
  return [
    left - origin.left,
    top - origin.top,
    right - origin.left,
    bottom - origin.top,
  ].map(Math.round)
}

function dragChild(x: number, y: number, from: Scene = getScene()) {
  commit(moveBox(from, 'C', { x, y }, store.get().session.geometry!))
}

/** Stops every animation at a point in time, so it can be looked at. */
function freezeAt(time: number) {
  const animations = document
    .getAnimations()
    .filter(({ id }) => id === 'growth')
  for (const animation of animations) {
    animation.pause()
    animation.currentTime = time
  }
  return animations.length
}

describe('Parent growth', () => {
  beforeEach(async () => {
    await renderApp({ scene: start })
  })

  describe('Size', () => {
    it('grows to the right and bottom, and shrinks back', () => {
      dragChild(200, 150)
      expect(finalEdges('A')).toEqual([256, 204, 600, 530])
      dragChild(-200, -150)
      expect(finalEdges('A')).toEqual([256, 204, 456, 404])
    })

    it('keeps the stored size of the parent, and says that it is stretched', () => {
      dragChild(200, 150)
      const { width, height } = findBox(getScene(), 'A')!.box
      expect([width, height]).toEqual([200, 200])
      expect(label()).toContain('stretched to fit')
      dragChild(-200, -150)
      expect(label()).not.toContain('stretched')
    })

    it('grows to the left while everything else stays in place', () => {
      const other = finalEdges('D')
      dragChild(-60, 0)
      expect(finalEdges('A')).toEqual([206, 204, 456, 404])
      expect(finalEdges('C')[0]).toBe(214)
      expect(finalEdges('D')).toEqual(other)
    })

    it('gives back the room on the left', () => {
      dragChild(-60, 0)
      dragChild(60, 0)
      expect(finalEdges('A')).toEqual([256, 204, 456, 404])
      expect(getScene()).toEqual(start)
    })

    it.each(['static', 'sticky'] as const)(
      'keeps the left edge of a %s parent in place',
      async (position) => {
        const inFlow = { position: 'relative', x: 0, y: 0 } as const
        await renderApp({
          scene: buildScene([
            parent('A', {
              position,
              x: 60,
              y: 30,
              children: [child('C', inFlow)],
            }),
          ]),
        })
        const [left] = finalEdges('A')
        dragChild(-300, 0)
        expect(finalEdges('A')[0]).toBe(left)
        expect(finalEdges('C')[0]).toBe(left! + 8)
      },
    )

    it('makes room for a fixed child only while the parent has a filter', async () => {
      await renderApp()
      const width = () => {
        const [left, , right] = finalEdges('card')
        return right! - left!
      }
      // The same place on screen has other offsets once Card positions Modal.
      const inCard = changeBox(getScene(), 'modal', { x: 148, y: -78 })
      const setFilter = (filter: boolean) => {
        const [header, card, ...rest] = inCard.boxes
        const options = { ...card!.options, filter }
        commit({
          ...getScene(),
          boxes: [header!, { ...card!, options }, ...rest],
        })
      }
      setFilter(true)
      expect(width()).toBe(424)
      setFilter(false)
      expect(width()).toBe(350)
    })

    it('measures two drafts within one action', () => {
      const wide = probe(changeBox(start, 'C', { x: 300 })).boxes.A!
      const back = probe(start).boxes.A!
      expect([wide.right - wide.left, back.right - back.left]).toEqual([
        428, 200,
      ])
    })

    it('shows the starting scene without growing any parent', async () => {
      await renderApp()
      expect(document.getAnimations()).toEqual([])
      expect(getScene()).toBe(zIndexTrap.scene)
    })
  })

  describe('Animation', () => {
    it('eases the right edge, while measurements are final at once', () => {
      dragChild(200, 0)
      expect(finalEdges('A')).toEqual([256, 204, 600, 404])
      expect(freezeAt(0)).toBeGreaterThan(0)
      expect(drawnEdges('A')).toEqual([256, 204, 456, 404])
      freezeAt(100)
      const [, , right] = drawnEdges('A')
      expect(right).toBeGreaterThan(456)
      expect(right).toBeLessThan(600)
      freezeAt(200)
      expect(drawnEdges('A')).toEqual(finalEdges('A'))
    })

    it.each([0, 60, 120, 200])(
      'keeps everything but the left and top edges in place %sms after growing that way',
      (time) => {
        dragChild(-60, -70)
        expect(freezeAt(time)).toBeGreaterThan(0)
        expect(drawnEdges('A').slice(2)).toEqual([456, 404])
        expect(drawnEdges('C')).toEqual(finalEdges('C'))
        expect(drawnEdges('D')).toEqual(finalEdges('D'))
      },
    )

    it('eases the left and top edges from the old to the new position', () => {
      dragChild(-60, -70)
      freezeAt(0)
      expect(drawnEdges('A').slice(0, 2)).toEqual([256, 204])
      freezeAt(60)
      const [left] = drawnEdges('A')
      expect(left).toBeGreaterThan(206)
      expect(left).toBeLessThan(256)
      freezeAt(200)
      expect(drawnEdges('A')).toEqual(finalEdges('A'))
    })

    it('continues from where it is when it changes direction', () => {
      dragChild(200, 0)
      freezeAt(100)
      const [, , halfway] = drawnEdges('A')
      dragChild(-200, 0)
      freezeAt(0)
      expect(drawnEdges('A')[2]).toBeCloseTo(halfway!, -0.5)
      expect(finalEdges('A')[2]).toBe(456)
    })

    it('measures the final size after scrolling during the animation', async () => {
      dragChild(200, 0)
      freezeAt(50)
      const before = finalEdges('A')
      const region = getBox('A').closest('[role="region"]')!
      region.scrollTop = 40
      await expect
        .poll(() => store.get().session.geometry!.frame.top)
        .toBeCloseTo(40)
      expect(finalEdges('A')).toEqual(before)
      expect(drawnEdges('A')[2]).toBeLessThan(600)
    })

    it('follows at once when the parent itself is resized', () => {
      commit(changeBox(getScene(), 'A', { width: 300 }))
      expect(
        document.getAnimations().filter(({ id }) => id === 'growth'),
      ).toEqual([])
      expect(drawnEdges('A')).toEqual([256, 204, 556, 404])
    })
  })
})
