import { describe, expect, it } from 'vitest'
import { child, parent } from '../../tests/helpers/build-scene.ts'
import { findAnchor, isPinned } from './containing-block.ts'
import { options, positions, type Option } from './scene.ts'

const fixed = child('C', { position: 'fixed' })
const absolute = child('C', { position: 'absolute' })
const plain = parent('A', { position: 'static' })
const withOption = (option: Option) =>
  parent('A', { position: 'static', options: [option] })

describe('findAnchor', () => {
  it('measures static, relative and sticky boxes from normal flow', () => {
    for (const position of ['static', 'relative', 'sticky'] as const) {
      expect(findAnchor(parent('A', { position }), null)).toBe('flow')
      expect(findAnchor(child('C', { position }), plain)).toBe('flow')
    }
  })

  it('measures boxes on the Stage from the canvas or the frame', () => {
    const at = (position: 'absolute' | 'fixed') =>
      findAnchor(parent('A', { position }), null)
    expect(at('absolute')).toBe('canvas')
    expect(at('fixed')).toBe('frame')
  })

  it.each(positions)('handles children of a %s parent', (position) => {
    const box = parent('A', { position })
    expect(findAnchor(fixed, box)).toBe('frame')
    expect(findAnchor(absolute, box)).toBe(
      position === 'static' ? 'canvas' : 'parent',
    )
  })

  it.each(options)('handles children of a static parent with %s', (option) => {
    const anchors = option === 'transform' || option === 'filter'
    const box = withOption(option)
    expect(findAnchor(fixed, box)).toBe(anchors ? 'parent' : 'frame')
    expect(findAnchor(absolute, box)).toBe(anchors ? 'parent' : 'canvas')
  })
})

describe('isPinned', () => {
  const header = parent('A', { position: 'fixed' })

  it('is true for fixed boxes and everything positioned inside them', () => {
    expect(isPinned(header, null)).toBe(true)
    for (const position of positions) {
      expect(isPinned(child('C', { position }), header)).toBe(true)
    }
  })

  it('is true for a fixed child, unless its parent anchors it', () => {
    expect(isPinned(fixed, plain)).toBe(true)
    expect(isPinned(fixed, withOption('transform'))).toBe(false)
  })

  it('is false for everything that scrolls with the page', () => {
    expect(isPinned(plain, null)).toBe(false)
    expect(isPinned(absolute, plain)).toBe(false)
    expect(isPinned(parent('A', { position: 'sticky' }), null)).toBe(false)
  })
})
