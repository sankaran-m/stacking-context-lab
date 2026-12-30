import { describe, expect, it } from 'vitest'
import { startingScene } from '../../tests/helpers/build-scene.ts'
import { isTrapped, spokenName } from './describe-box.ts'
import { stackBoxes } from './paint-order.ts'

const boxes = stackBoxes(startingScene())
const get = (name: string) => boxes.find(({ box }) => box.name === name)!

describe('isTrapped', () => {
  it('finds the fixed box that is trapped in its parent', () => {
    expect(boxes.filter(isTrapped).map(({ box }) => box.name)).toEqual([
      'Modal',
    ])
  })
})

describe('spokenName', () => {
  it('gives the position and level of a plain box', () => {
    expect(spokenName(get('Section 1'))).toEqual({
      key: 'box.spoken',
      values: { name: 'Section 1', position: 'static', value: 'auto' },
    })
  })

  it('mentions a stacking context', () => {
    expect(spokenName(get('Header'))).toEqual({
      key: 'box.spokenContext',
      values: { name: 'Header', position: 'fixed', value: 10 },
    })
  })

  it('names the parent that a box is trapped in', () => {
    expect(spokenName(get('Modal'))).toEqual({
      key: 'box.spokenTrapped',
      values: { name: 'Modal', position: 'fixed', value: 9999, parent: 'Card' },
    })
  })
})
