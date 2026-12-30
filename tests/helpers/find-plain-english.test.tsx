import { afterEach, describe, expect, it } from 'vitest'
import { findPlainEnglish } from './find-plain-english.ts'

const show = (html: string) => (document.body.innerHTML = html)

describe('findPlainEnglish', () => {
  afterEach(() => document.body.replaceChildren())

  it.each([
    '<p>Nothing selected</p>',
    '<button aria-label="Nothing selected"></button>',
    '<input placeholder="Nothing selected" />',
    '<p>Ŝééļééçţ <b>Nothing selected</b></p>',
  ])('finds the text in %s', (html) => {
    show(html)
    expect(findPlainEnglish()).toEqual(['Nothing selected'])
  })

  it.each([
    '<p>ŠŠééţ ţóó × 100%</p>',
    '<p>ŠŠééţ <strong translate="no">Card</strong></p>',
    '<code translate="no">z-index: 1</code>',
    '<p translate="no">Card</p><button aria-label="Ðééļééţéé Card"></button>',
    '<button aria-label="z-index ŠŠ"></button>',
  ])('accepts %s', (html) => {
    show(html)
    expect(findPlainEnglish()).toEqual([])
  })
})
