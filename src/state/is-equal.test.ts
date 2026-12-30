import { describe, expect, it } from 'vitest'
import { startingScene } from '../../tests/helpers/build-scene.ts'
import { changeBox } from '../engine/scene.ts'
import { isEqual } from './is-equal.ts'

describe('isEqual', () => {
  it('accepts a copy of a scene', () => {
    expect(isEqual(startingScene(), structuredClone(startingScene()))).toBe(
      true,
    )
  })

  it.each([
    ['a box on the Stage', 'Card'],
    ['a child', 'Modal'],
  ])('notices one changed value in %s', (_, id) => {
    const scene = startingScene()
    expect(isEqual(scene, changeBox(scene, id, { x: 999 }))).toBe(false)
  })

  it('ignores the order of properties', () => {
    expect(isEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true)
  })

  it.each([
    ['a longer list', [1], [1, 2]],
    ['a list in another order', [1, 2], [2, 1]],
    ['a list and an object', [], {}],
    ['null and an object', null, {}],
    ['null and zero', null, 0],
    ['a missing property', { a: 1 }, {}],
    ['another property', { a: undefined }, { b: undefined }],
  ])('tells %s apart', (_, a, b) => {
    expect(isEqual(a, b)).toBe(false)
    expect(isEqual(b, a)).toBe(false)
  })
})
