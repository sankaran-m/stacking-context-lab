import { describe, expect, it } from 'vitest'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { askAbout } from './questions.ts'

const plain = { position: 'static', zIndex: null } as const

describe('askAbout', () => {
  describe('isFrontToBack', () => {
    it('compares boxes by stacking, whether they overlap or not', () => {
      const input = scene([
        parent('A', { zIndex: 2, x: 0 }),
        parent('B', { zIndex: 1, x: 900 }),
      ])
      const { isFrontToBack } = askAbout(input)
      expect(isFrontToBack('A', 'B')).toBe(true)
      expect(isFrontToBack('B', 'A')).toBe(false)
    })

    it('needs every box to be in front of the next one', () => {
      const input = scene([
        parent('A', { zIndex: 1 }),
        parent('B', { zIndex: 3 }),
        parent('C', { zIndex: 2 }),
      ])
      const { isFrontToBack } = askAbout(input)
      expect(isFrontToBack('B', 'C', 'A')).toBe(true)
      expect(isFrontToBack('B', 'A', 'C')).toBe(false)
      expect(isFrontToBack('C', 'B', 'A')).toBe(false)
    })

    it('knows about stacking contexts', () => {
      const { isFrontToBack } = askAbout(startingScene())
      expect(isFrontToBack('Header', 'Modal', 'Card')).toBe(true)
    })

    it('answers no if any of the boxes was deleted', () => {
      const { isFrontToBack } = askAbout(scene([parent('A'), parent('B')]))
      expect(isFrontToBack('X', 'A')).toBe(false)
      expect(isFrontToBack('B', 'X')).toBe(false)
      expect(isFrontToBack('B', 'X', 'A')).toBe(false)
    })
  })

  describe('comesBefore', () => {
    it('compares places in the DOM, where children follow their parent', () => {
      const input = scene([
        parent('A', { zIndex: 9, children: [child('C')] }),
        parent('B'),
      ])
      const { comesBefore } = askAbout(input)
      expect(comesBefore('A', 'C')).toBe(true)
      expect(comesBefore('C', 'B')).toBe(true)
      expect(comesBefore('B', 'A')).toBe(false)
    })

    it('answers no if either box was deleted', () => {
      const { comesBefore } = askAbout(scene([parent('A')]))
      expect(comesBefore('X', 'A')).toBe(false)
      expect(comesBefore('A', 'X')).toBe(false)
    })
  })

  describe('hasPosition', () => {
    it('accepts any of the positions', () => {
      const { hasPosition } = askAbout(startingScene())
      expect(hasPosition('Header', 'sticky', 'fixed')).toBe(true)
      expect(hasPosition('Header', 'sticky')).toBe(false)
    })

    it('answers no if the box was deleted', () => {
      const { hasPosition } = askAbout(startingScene())
      expect(hasPosition('X', 'static')).toBe(false)
    })
  })

  describe('isFixedToViewport', () => {
    const inside = (options: 'transform'[]) =>
      scene([
        parent('A', {
          ...plain,
          options,
          children: [child('C', { position: 'fixed' })],
        }),
      ])

    it('knows that a parent with a transform holds a fixed child', () => {
      expect(askAbout(inside([])).isFixedToViewport('C')).toBe(true)
      expect(askAbout(inside(['transform'])).isFixedToViewport('C')).toBe(false)
    })

    it('answers no for any other position, and for a deleted box', () => {
      const { isFixedToViewport } = askAbout(startingScene())
      expect(isFixedToViewport('Header')).toBe(true)
      expect(isFixedToViewport('Card')).toBe(false)
      expect(isFixedToViewport('X')).toBe(false)
    })
  })

  describe('isCutOffBy and isNeverCutOff', () => {
    const clipping = scene([
      parent('A', {
        clip: true,
        children: [child('C'), child('D', { position: 'fixed' })],
      }),
    ])

    it('depends on the parent, and not on where the child is', () => {
      const { isCutOffBy, isNeverCutOff } = askAbout(clipping)
      expect([isCutOffBy('C', 'A'), isNeverCutOff('C')]).toEqual([true, false])
      expect([isCutOffBy('D', 'A'), isNeverCutOff('D')]).toEqual([false, true])
    })

    it('answers no if the box was deleted', () => {
      const { isCutOffBy, isNeverCutOff } = askAbout(clipping)
      expect([isCutOffBy('X', 'A'), isNeverCutOff('X')]).toEqual([false, false])
    })
  })

  it('finds boxes by the ids of a scene file', () => {
    const { comesBefore } = askAbout(
      scene([parent('one.a'), parent('one.b')]),
      (name) => `one.${name.toLowerCase()}`,
    )
    expect(comesBefore('A', 'B')).toBe(true)
  })
})
