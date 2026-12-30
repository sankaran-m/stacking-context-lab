import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { AllControls } from './__tests__/AllControls.tsx'

it('controls are at least 40px high on touch devices', async () => {
  await render(<AllControls />)
  expect(matchMedia('(pointer: coarse)').matches).toBe(true)
  const heights = (elements: Element[]) =>
    elements.map((element) => element.getBoundingClientRect().height)
  const buttons = page.getByRole('button').elements()
  const tabs = page.getByRole('tab').elements()
  const fields = [
    ...page.getByRole('combobox').elements(),
    ...page.getByRole('textbox').elements(),
    ...page.getByRole('checkbox').elements(),
  ].map((control) => control.closest('label') ?? control.parentElement!)
  // The two options of a choice share one 40px control.
  const single = buttons.filter((button) => !button.closest('[role=group]'))
  expect(Math.min(...heights([...single, ...tabs, ...fields]))).toBe(40)

  const swatches = page.getByRole('radio').elements()
  expect(Math.min(...heights(swatches))).toBe(32)
})
