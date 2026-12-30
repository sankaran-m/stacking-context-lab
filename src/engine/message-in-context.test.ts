import { describe, expect, it } from 'vitest'
import { parent, scene } from '../../tests/helpers/build-scene.ts'
import { messageInContext } from './message-in-context.ts'
import { stackBoxes } from './paint-order.ts'

describe('messageInContext', () => {
  const say = (context: Parameters<typeof messageInContext>[0]) =>
    messageInContext(context, 'reason.sameLevel', 'reason.sameLevelInside', {
      level: 1,
    })

  it('uses the text for the Stage without a parent', () => {
    expect(say(null)).toEqual({ key: 'reason.sameLevel', values: { level: 1 } })
  })

  it('names the parent in the text for its inside', () => {
    const [context] = stackBoxes(scene([parent('A')]))
    expect(say(context!)).toEqual({
      key: 'reason.sameLevelInside',
      values: { level: 1, parent: 'A' },
    })
  })
})
