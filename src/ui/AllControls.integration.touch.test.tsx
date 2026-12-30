import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { AllControls } from '../test/AllControls.tsx'

const lowest = (elements: Element[]) =>
  Math.min(...elements.map((element) => element.getBoundingClientRect().height))

describe('AllControls', () => {
  beforeEach(async () => {
    await render(<AllControls />)
  })

  it('runs on a touch device', () => {
    expect(window.matchMedia('(pointer: coarse)').matches).toBe(true)
  })

  it('makes buttons and tabs 40px high', () => {
    const buttons = page.getByRole('button').elements()
    // The two options of a choice share one 40px control.
    const single = buttons.filter((button) => !button.closest('[role=group]'))
    expect(lowest([...single, ...page.getByRole('tab').elements()])).toBe(40)
  })

  it('makes fields 40px high', () => {
    const fields = [
      ...page.getByRole('combobox').elements(),
      ...page.getByRole('textbox').elements(),
      ...page.getByRole('checkbox').elements(),
    ].map((control) => control.closest('label') ?? control.parentElement!)
    expect(lowest(fields)).toBe(40)
  })

  it('makes color swatches 32px high', () => {
    expect(lowest(page.getByRole('radio').elements())).toBe(32)
  })
})
