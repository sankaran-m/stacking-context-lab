import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { findContexts } from './find-contexts.ts'

let stage: HTMLElement
let box: HTMLElement

describe('findContexts', () => {
  beforeEach(() => {
    document.body.innerHTML = `
    <div data-part="stage"><div data-box="card"><span>Card</span></div></div>`
    stage = document.querySelector('[data-part="stage"]')!
    box = document.querySelector('[data-box="card"]')!
  })
  afterEach(() => document.body.replaceChildren())

  it('returns nothing for plain elements', () => {
    expect(findContexts(stage)).toEqual({})
  })

  it.each([
    ['opacity', '0.9'],
    ['transform', 'scale(1)'],
    ['translate', '0px'],
    ['filter', 'contrast(1)'],
    ['isolation', 'isolate'],
    ['will-change', 'transform'],
    ['mix-blend-mode', 'multiply'],
    ['clip-path', 'inset(0px)'],
    ['container-type', 'size'],
    ['contain', 'paint'],
    ['position', 'fixed'],
    ['position', 'sticky'],
  ])('finds %s: %s on a box', (property, value) => {
    box.style.setProperty(property, value)
    expect(findContexts(stage)).toEqual({ card: [property] })
  })

  it('accepts values that create no stacking context', () => {
    box.style.cssText = 'filter: none; opacity: 1; position: relative'
    expect(findContexts(stage)).toEqual({})
  })

  it('finds a property on the Stage and on its ancestors', () => {
    stage.style.isolation = 'isolate'
    document.body.style.transform = 'scale(1)'
    expect(findContexts(stage)).toEqual({
      body: ['transform'],
      stage: ['isolation'],
    })
  })

  it('names an element inside a box by its tag', () => {
    box.querySelector('span')!.style.opacity = '0.9'
    expect(findContexts(stage)).toEqual({ span: ['opacity'] })
  })

  it.each([
    ['static', 'block', {}],
    ['relative', 'block', { card: ['z-index'] }],
    ['static', 'flex', { card: ['z-index'] }],
  ])(
    'counts a z-index only where it applies: %s in %s',
    (position, display, expected) => {
      stage.style.display = display
      box.style.cssText = `position: ${position}; z-index: 1`
      expect(findContexts(stage)).toEqual(expected)
    },
  )

  it('finds an animation while its value looks harmless', () => {
    box.animate({ opacity: [1, 1] }, 1000)
    expect(findContexts(stage)).toEqual({ card: ['animated opacity'] })
  })
})
