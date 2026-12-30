import { expect, it } from 'vitest'
import { startingScene } from '../../tests/helpers/build-scene.ts'
import { isTrapped, spokenName } from './describe-box.ts'
import { stackBoxes } from './paint-order.ts'

const boxes = stackBoxes(startingScene())

it('finds the fixed box that is trapped in its parent', () => {
  expect(boxes.filter(isTrapped).map(({ box }) => box.name)).toEqual(['Modal'])
})

it('says as much about each box as applies to it', () => {
  const [header, , modal, section] = boxes.map(spokenName)
  expect(header).toEqual({
    key: 'box.spokenContext',
    values: { name: 'Header', position: 'fixed', value: 10 },
  })
  expect(modal).toEqual({
    key: 'box.spokenTrapped',
    values: { name: 'Modal', position: 'fixed', value: 9999, parent: 'Card' },
  })
  expect(section).toEqual({
    key: 'box.spoken',
    values: { name: 'Section 1', position: 'static', value: 'auto' },
  })
})
