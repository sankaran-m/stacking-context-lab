import { describe, expect, it } from 'vitest'
import { scene } from '../../tests/helpers/build-scene.ts'
import {
  historyLimit,
  record,
  startHistory,
  stepBack,
  stepForward,
} from './history.ts'

const [a, b, c, d] = Array.from({ length: 4 }, () => scene([]))

describe('history', () => {
  it('goes back and forward again', () => {
    const history = record(record(startHistory(a!), b!, 0), c!, 0)
    const back = stepBack(stepBack(history))
    expect(back.present).toBe(a)
    expect(back.future).toEqual([b, c])
    expect(stepForward(back).present).toBe(b)
    expect(stepForward(stepForward(back))).toEqual(history)
  })

  it('stays the same when there is nothing to undo or redo', () => {
    const history = startHistory(a!)
    expect(stepBack(history)).toBe(history)
    expect(stepForward(history)).toBe(history)
  })

  it('clears the redo steps after a new change', () => {
    const undone = stepBack(record(startHistory(a!), b!, 0))
    const changed = record(undone, c!, 0)
    expect(changed.future).toEqual([])
    expect(stepBack(changed).present).toBe(a)
  })

  it('keeps the last 200 steps', () => {
    const scenes = Array.from({ length: 251 }, () => scene([]))
    let history = startHistory(scenes[0]!)
    for (const next of scenes.slice(1)) history = record(history, next, 0)
    expect(historyLimit).toBe(200)
    expect(history.past).toHaveLength(200)
    expect(history.past[0]).toBe(scenes[50])
    expect(history.present).toBe(scenes[250])
  })
})

describe('grouping', () => {
  const first = record(startHistory(a!), b!, 5000, 'nudge A')

  it('joins changes with one tag, each within a second of the last', () => {
    const third = record(
      record(first, c!, 6000, 'nudge A'),
      d!,
      7000,
      'nudge A',
    )
    expect(third.past).toEqual([a])
    expect(third.present).toBe(d)
  })

  it.each([
    ['more than a second later', 6001, 'nudge A'],
    ['with another tag', 5100, 'nudge B'],
    ['without a tag', 5100, undefined],
  ])('starts a new step %s', (_, time, tag) => {
    const next = record(first, c!, time, tag)
    expect(next.past).toHaveLength(2)
    expect(next.past[1]).toBe(b)
  })

  it('never joins two changes without a tag', () => {
    const history = record(record(startHistory(a!), b!, 0), c!, 0)
    expect(history.past).toHaveLength(2)
  })

  it('starts a new step after undo and redo', () => {
    const again = stepForward(stepBack(first))
    expect(record(again, c!, 5100, 'nudge A').past).toHaveLength(2)
  })
})
