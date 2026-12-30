import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../../tests/helpers/build-scene.ts'
import { listLayers } from '../../engine/layers.ts'
import { stepInTree } from './tree-keys.ts'

const start = scene([
  parent('A', { children: [child('C1'), child('C2')] }),
  parent('B'),
])
const open = listLayers(start, [])
const closed = listLayers(start, ['A'])

describe('stepInTree', () => {
  it.each([
    ['ArrowDown', null, 'A'],
    ['ArrowDown', 'A', 'C1'],
    ['ArrowDown', 'B', 'B'],
    ['ArrowUp', 'B', 'C2'],
    ['ArrowUp', 'A', null],
    ['ArrowUp', null, null],
    ['Home', 'C2', null],
    ['End', 'A', 'B'],
    ['ArrowRight', null, 'A'],
    ['ArrowRight', 'A', 'C1'],
    ['ArrowLeft', 'C2', 'A'],
    ['ArrowLeft', 'B', null],
  ])('goes with %s from %s to %s', (key, at, expected) => {
    expect(stepInTree(open, at, key)).toEqual({ select: expected })
  })

  it('skips the rows in a folded box', () => {
    expect(stepInTree(closed, 'A', 'ArrowDown')).toEqual({ select: 'B' })
  })

  it('folds an open box with ArrowLeft', () => {
    const step = { fold: 'A', isFolded: true }
    expect(stepInTree(open, 'A', 'ArrowLeft')).toEqual(step)
  })

  it('leaves a folded box with ArrowLeft, for the Stage', () => {
    expect(stepInTree(closed, 'A', 'ArrowLeft')).toEqual({ select: null })
  })

  it('opens a folded box with ArrowRight', () => {
    const step = { fold: 'A', isFolded: false }
    expect(stepInTree(closed, 'A', 'ArrowRight')).toEqual(step)
  })

  it.each([
    ['ArrowRight', 'B'],
    ['ArrowRight', 'C1'],
    ['ArrowLeft', null],
    ['a', 'A'],
  ])('does nothing with %s on %s', (key, at) => {
    expect(stepInTree(open, at, key)).toBeNull()
  })
})
