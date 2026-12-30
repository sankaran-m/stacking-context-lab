import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { findBox, maxZIndex, type Position } from '../engine/scene.ts'
import { modalAndMenu } from '../scenes/modal-and-menu.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { getBox } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'
import { moveLayer } from './box-commands.ts'
import { redo, undo } from './commands.ts'
import {
  keepSize,
  makeRelative,
  setAuto,
  setDisplay,
  setOffset,
  setOption,
  setPosition,
  setSize,
  setStickyTop,
  setTopLayer,
  setZIndex,
} from './property-commands.ts'
import { store } from './store.ts'

const readBox = (id: string) => findBox(store.get().scene, id)!.box
const readOffsets = (id: string) => [readBox(id).x, readBox(id).y]
const countSteps = () => store.get().history.past.length

/** Where a box is drawn, from the top left corner of the frame. */
function readPlace(id: string) {
  // A parent that grows takes a moment to reach its new edges.
  for (const animation of document.getAnimations()) animation.finish()
  const frame = document
    .querySelector('[data-part="scroller"]')!
    .getBoundingClientRect()
  const { left, top } = getBox(id).getBoundingClientRect()
  return [left - frame.left, top - frame.top]
}

const scrollTo = async (top: number) => {
  document.querySelector('[data-part="scroller"]')!.scrollTo({ top })
  await expect.poll(() => store.get().session.geometry!.frame.top).toBe(top)
}

const messages = page.getByRole('region', { name: 'Messages' })

describe('Property commands', () => {
  beforeEach(() => renderApp())

  describe('setPosition', () => {
    it('keeps Card in place through every position and back', () => {
      const start = readPlace('card')
      const seen = (
        ['absolute', 'fixed', 'sticky', 'static', 'sticky'] as Position[]
      ).map((position) => {
        setPosition('card', position)
        return { offsets: readOffsets('card'), place: readPlace('card') }
      })
      const flow = [40, 40]
      expect(seen).toEqual([
        { offsets: [40, 150], place: start },
        { offsets: [40, 150], place: start },
        { offsets: [0, 110], place: start },
        { offsets: [0, 110], place: flow },
        { offsets: [0, 110], place: start },
      ])
    })

    it.each([
      ['absolute', 'absolute', true],
      ['relative', 'sticky', true],
      ['sticky', 'relative', true],
      ['relative', 'absolute', false],
      ['fixed', 'absolute', false],
    ] as const)(
      'goes from %s through static to %s, and back to the old place: %s',
      (from, to, goesBack) => {
        changeScene(scene([parent('A', { position: from, x: 300, y: 200 })]))
        const start = readPlace('A')
        setPosition('A', 'static')
        const inFlow = readPlace('A')
        setPosition('A', to)
        expect(readPlace('A')).toEqual(goesBack ? start : inFlow)
      },
    )

    it('remembers the old place of the scene that undo brings back', () => {
      changeScene(scene([parent('A', { x: 300, y: 200 })]))
      setPosition('A', 'static')
      undo()
      setPosition('A', 'fixed')
      setPosition('A', 'static')
      undo()
      undo()
      setPosition('A', 'static')
      setPosition('A', 'absolute')
      expect(readOffsets('A')).toEqual([300, 200])
    })

    it('forgets the old place of a box that gets another parent', () => {
      changeScene(scene([parent('A', { children: [child('C')] }), parent('B')]))
      setPosition('C', 'static')
      moveLayer('C', { side: 'inside', target: null })
      expect(readBox('C').positionBefore).toBeUndefined()
    })

    it('puts a box that becomes fixed inside the visible frame', async () => {
      await scrollTo(500)
      setPosition('header', 'absolute')
      await scrollTo(0)
      const [, top] = readPlace('header')
      expect(top).toBe(524)
      await scrollTo(600)
      setPosition('header', 'fixed')
      expect(readPlace('header')).toEqual([40, 0])
    })

    it('leaves a trapped child outside the frame where it is', async () => {
      const inside = child('C', { position: 'absolute', y: 48 })
      changeScene(
        scene([
          parent('A', { options: ['transform'], y: 20, children: [inside] }),
          parent('B', { y: 1200 }),
        ]),
      )
      await scrollTo(400)
      const start = readPlace('C')
      setPosition('C', 'fixed')
      expect(readPlace('C')).toEqual(start)
    })

    it('measures a sticky box where it is, and not where it sticks', async () => {
      changeScene(
        scene([parent('A', { position: 'fixed', y: 24 }), parent('B')]),
      )
      await scrollTo(400)
      const start = readPlace('A')
      setPosition('A', 'sticky')
      expect(readBox('A').y).toBe(384)
      expect(readPlace('A')).toEqual(start)
    })

    it('holds the children of a parent that becomes static', async () => {
      changeScene(
        scene([
          parent('A', {
            children: [child('K1', { x: 40 }), child('K2', { y: 60 })],
          }),
        ]),
      )
      const start = [readPlace('K1'), readPlace('K2')]
      setPosition('A', 'static')
      expect([readPlace('K1'), readPlace('K2')]).toEqual(start)
      const message = 'K1 and K2 are now positioned from the Stage'
      await expect.element(messages.getByText(message)).toBeVisible()
    })

    it.each(['absolute', 'fixed'] as const)(
      'holds the children of a static parent that becomes %s',
      (position) => {
        const children = [child('K', { x: 300, y: 200 })]
        const plain = { position: 'static', zIndex: null, children } as const
        changeScene(scene([parent('A', { ...plain, x: 0, y: 0 })]))
        const start = [readPlace('A'), readPlace('K')]
        setPosition('A', position)
        expect([readPlace('A'), readPlace('K')]).toEqual(start)
      },
    )
  })

  describe('setOption', () => {
    it('keeps Modal in place while Card starts and stops anchoring it', async () => {
      const start = readPlace('modal')
      setOption('card', 'transform', true)
      expect(readOffsets('modal')).toEqual([148, -78])
      expect(readPlace('modal')).toEqual(start)
      await expect
        .element(messages.getByText('Modal is now positioned from Card'))
        .toBeVisible()
      setOption('card', 'transform', false)
      expect(readOffsets('modal')).toEqual([190, 74])
      await expect
        .element(
          messages.getByText('Modal is now positioned from the viewport'),
        )
        .toBeVisible()
      expect(countSteps()).toBe(2)
    })

    it('says nothing while filter still anchors the children', () => {
      setOption('card', 'filter', true)
      setOption('card', 'transform', true)
      const offsets = readOffsets('modal')
      setOption('card', 'transform', false)
      expect(readOffsets('modal')).toEqual(offsets)
    })

    it('names both anchors when children get different ones', async () => {
      const children = [child('K1'), child('K2', { position: 'fixed' })]
      changeScene(
        scene([
          parent('A', { position: 'static', options: ['filter'], children }),
        ]),
      )
      const start = [readPlace('K1'), readPlace('K2')]
      setOption('A', 'filter', false)
      expect([readPlace('K1'), readPlace('K2')]).toEqual(start)
      await expect
        .element(messages.getByText('K1 is now positioned from the Stage'))
        .toBeVisible()
      await expect
        .element(messages.getByText('K2 is now positioned from the viewport'))
        .toBeVisible()
    })
  })

  describe('makeRelative', () => {
    it('leaves a box and its children where they are, in one step', () => {
      const children = [child('K', { x: 300, y: 300 })]
      changeScene(
        scene([parent('A', { position: 'static', x: 60, y: 30, children })]),
      )
      const start = [readPlace('A'), readPlace('K')]
      makeRelative('A')
      expect(readBox('A')).toMatchObject({ position: 'relative', x: 0, y: 0 })
      expect([readPlace('A'), readPlace('K')]).toEqual(start)
      expect(countSteps()).toBe(1)
    })

    it('does not go back to the place before the box was static', () => {
      setPosition('card', 'static')
      const place = readPlace('card')
      makeRelative('card')
      expect(readPlace('card')).toEqual(place)
    })
  })

  describe('setTopLayer', () => {
    it('makes a box fixed and holds it in place, in one step', () => {
      changeScene(modalAndMenu.scene)
      const menu = 'modal-and-menu.menu'
      const place = readPlace(menu)
      setTopLayer(menu, 'popover')
      expect(readBox(menu)).toMatchObject({
        topLayer: 'popover',
        position: 'fixed',
        x: 222,
        y: 272,
      })
      expect(readPlace(menu)).toEqual(place)
      expect(countSteps()).toBe(1)
      undo()
      expect(readBox(menu)).toMatchObject({
        topLayer: null,
        position: 'absolute',
        x: 180,
        y: 150,
      })
    })

    it('leaves a box fixed and in place when it closes', () => {
      setOption('card', 'transform', true)
      setTopLayer('modal', 'dialog')
      expect(readOffsets('modal')).toEqual([190, 74])
      const place = readPlace('modal')
      setTopLayer('modal', null)
      expect(readBox('modal')).toMatchObject({
        topLayer: null,
        position: 'fixed',
      })
      // It is positioned from Card again.
      expect(readOffsets('modal')).not.toEqual([190, 74])
      expect(readPlace('modal')).toEqual(place)
    })

    it('changes nothing else between dialog and popover', () => {
      setTopLayer('header', 'dialog')
      const before = readBox('header')
      setTopLayer('header', 'popover')
      expect(readBox('header')).toEqual({ ...before, topLayer: 'popover' })
    })

    it('holds the children of a static box in place too', () => {
      const children = [child('K', { x: 300, y: 200 })]
      const input = scene([
        parent('A', { position: 'static', zIndex: null, children }),
      ])
      changeScene(input)
      const start = [readPlace('A'), readPlace('K')]
      setTopLayer('A', 'popover')
      expect([readPlace('A'), readPlace('K')]).toEqual(start)
    })
  })

  describe('setZIndex', () => {
    it.each([
      [99999999999, maxZIndex],
      [-99999999999, -maxZIndex],
      [2.4, 2],
      [null, null],
    ])('turns %s into %s', (value, expected) => {
      setZIndex('card', value)
      expect(readBox('card').zIndex).toBe(expected)
    })

    it('joins quick changes in one step', () => {
      vi.spyOn(performance, 'now').mockReturnValue(100)
      setZIndex('card', 1)
      setZIndex('card', 12)
      setZIndex('card', 123)
      expect(countSteps()).toBe(1)
    })
  })

  describe('setAuto', () => {
    const toggle = (id: string) => {
      setAuto(id, true)
      expect(readBox(id).zIndex).toBeNull()
      setAuto(id, false)
      return readBox(id).zIndex
    }

    it('brings back the last number', () => {
      expect(toggle('header')).toBe(10)
      setZIndex('header', 50)
      expect(toggle('header')).toBe(50)
    })

    it('starts with 1 for a box that never had a number', () => {
      setAuto('section-1', false)
      expect(readBox('section-1').zIndex).toBe(1)
    })
  })

  describe('Sizes and offsets', () => {
    it.each([
      ['card', 'width', 5000, 1200],
      ['card', 'width', 1, 120],
      ['card', 'height', 1, 80],
      ['modal', 'width', 5000, 900],
      ['modal', 'height', 1, 40],
    ] as const)('limits %s %s from %s to %s', (id, side, value, expected) => {
      setSize(id, side, value)
      expect(readBox(id)[side]).toBe(expected)
    })

    it('limits offsets to the visible frame, like dragging', () => {
      setOffset('header', 'x', 5000)
      setOffset('header', 'y', -5000)
      // The frame is 880px wide, and Header 600px.
      expect(readOffsets('header')).toEqual([280, 0])
    })

    it.each([
      [-5, 0],
      [5000, 1000],
      [12, 12],
    ])('turns a sticky top of %s into %s', (value, expected) => {
      setStickyTop('card', value)
      expect(readBox('card').stickyTop).toBe(expected)
    })

    it('ignores offsets of a static box', () => {
      setOffset('section-1', 'x', 50)
      expect(store.get().scene).toBe(zIndexTrap.scene)
    })
  })

  describe('setDisplay', () => {
    it.each([null, 'card'])('changes the display of %s', (id) => {
      setDisplay(id, 'flex')
      const { scene } = store.get()
      expect(scene.display).toBe(id === null ? 'flex' : 'block')
      expect(readBox('card')).toHaveProperty(
        'display',
        id === null ? 'block' : 'flex',
      )
    })
  })

  describe('keepSize', () => {
    it('keeps everything in place, also children in normal flow', () => {
      const children = [
        child('K1', { x: -80, y: -60, position: 'relative' }),
        child('K2', { x: 260 }),
      ]
      changeScene(scene([parent('A', { children })]))
      setOffset('K1', 'x', -100)
      const before = ['A', 'K1', 'K2'].map(readPlace)
      const { width } = getBox('A').getBoundingClientRect()
      expect(readBox('A')).toMatchObject({ extraLeft: 92, extraTop: 26 })
      keepSize('A')
      expect(['A', 'K1', 'K2'].map(readPlace)).toEqual(before)
      expect(readBox('A')).toMatchObject({ width, extraLeft: 0, extraTop: 0 })
    })

    it('is undone and redone like any change', () => {
      changeScene(scene([parent('A', { children: [child('K', { x: 200 })] })]))
      keepSize('A')
      const { width } = readBox('A')
      undo()
      expect(readBox('A').width).toBe(200)
      redo()
      expect(readBox('A').width).toBe(width)
    })
  })
})
