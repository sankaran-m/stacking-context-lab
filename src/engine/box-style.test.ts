import { describe, expect, it } from 'vitest'
import { child, parent } from '../../tests/helpers/build-scene.ts'
import { boxStyle } from './box-style.ts'

const box = { zIndex: 5, x: 10, y: 20, width: 200, height: 100 }

describe('boxStyle', () => {
  it.each(['static', 'relative', 'absolute', 'fixed'] as const)(
    'writes the stored values of a %s box',
    (position) => {
      expect(boxStyle(parent('A', { ...box, position }))).toEqual({
        position,
        zIndex: 5,
        left: 10,
        top: 20,
        padding: '10px 14px 14px 14px',
        width: 200,
        height: 100,
      })
    },
  )

  it('writes sticky offsets as margins that cancel each other', () => {
    const style = boxStyle(
      child('C', { ...box, position: 'sticky', stickyTop: 8 }),
    )
    expect(style).toEqual({
      position: 'sticky',
      zIndex: 5,
      top: 8,
      margin: '20px -10px -20px 10px',
      width: 200,
      height: 100,
    })
  })

  it('adds the extra room of a parent to its padding', () => {
    const { padding } = boxStyle(parent('A', { extraLeft: 50, extraTop: 20 }))
    expect(padding).toBe('30px 14px 14px 64px')
  })

  it('leaves out the z-index in the top layer, where browsers ignore it', () => {
    const open = { position: 'fixed', topLayer: 'dialog', zIndex: 5 } as const
    expect(boxStyle(child('C', open)).zIndex).toBe('auto')
  })

  it('writes auto for a box without a z-index', () => {
    expect(boxStyle(child('C', { zIndex: null })).zIndex).toBe('auto')
  })

  it.each([
    ['isolation', 'isolate'],
    ['opacity', '0.95'],
    ['transform', 'translateZ(0)'],
    ['filter', 'contrast(1)'],
  ] as const)('writes %s only while it is on', (option, value) => {
    expect(boxStyle(parent('A', { options: [option] }))).toHaveProperty(
      option,
      value,
    )
    expect(boxStyle(parent('A'))).not.toHaveProperty(option)
  })
})
