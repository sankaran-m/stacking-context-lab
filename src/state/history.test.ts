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

const history = record(record(startHistory(a!), b!, 0), c!, 0)

describe('stepBack', () => {
  it('returns to the scene before', () => {
    const back = stepBack(stepBack(history))
    expect(back.present).toBe(a)
    expect(back.future).toEqual([b, c])
  })

  it('changes nothing when there is nothing to undo', () => {
    const start = startHistory(a!)
    expect(stepBack(start)).toBe(start)
  })
})

describe('stepForward', () => {
  it('returns to the scene that was undone', () => {
    const back = stepBack(stepBack(history))
    expect(stepForward(back).present).toBe(b)
    expect(stepForward(stepForward(back))).toEqual(history)
  })

  it('changes nothing when there is nothing to redo', () => {
    expect(stepForward(history)).toBe(history)
  })
})

describe('record', () => {
  it('clears the steps to redo', () => {
    const changed = record(stepBack(history), d!, 0)
    expect(changed.future).toEqual([])
    expect(stepBack(changed).present).toBe(b)
  })

  it('keeps the last 200 steps', () => {
    const scenes = Array.from({ length: 251 }, () => scene([]))
    let long = startHistory(scenes[0]!)
    for (const next of scenes.slice(1)) long = record(long, next, 0)
    expect(historyLimit).toBe(200)
    expect(long.past).toHaveLength(200)
    expect(long.past[0]).toBe(scenes[50])
    expect(long.present).toBe(scenes[250])
  })

  describe('Grouping', () => {
    const first = record(startHistory(a!), b!, 5000, 'nudge A')

    it('joins changes with one tag, each within a second of the last', () => {
      const second = record(first, c!, 6000, 'nudge A')
      const third = record(second, d!, 7000, 'nudge A')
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

    it('keeps two changes without a tag apart', () => {
      expect(history.past).toHaveLength(2)
    })

    it('starts a new step after undo and redo', () => {
      const again = stepForward(stepBack(first))
      expect(record(again, c!, 5100, 'nudge A').past).toHaveLength(2)
    })
  })
})
