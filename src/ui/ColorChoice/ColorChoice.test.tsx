import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { boxColors, type BoxColor } from '../../engine/scene.ts'
import { ColorChoice } from './ColorChoice.tsx'

function Example() {
  const [color, setColor] = useState<BoxColor>('blue')
  return <ColorChoice value={color} onChange={setColor} />
}

const group = page.getByRole('radiogroup', { name: 'Color' })

describe('ColorChoice', () => {
  it('names every color', async () => {
    await render(<Example />)
    const names = group
      .getByRole('radio')
      .elements()
      .map((radio) => radio.getAttribute('aria-label'))
    expect(names).toEqual(boxColors)
  })

  it('moves between colors with the arrow keys', async () => {
    await render(<Example />)
    await userEvent.tab()
    await expect
      .element(group.getByRole('radio', { name: 'blue' }))
      .toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect
      .element(group.getByRole('radio', { name: 'green' }))
      .toBeChecked()
  })

  it('shows each color as it looks on the Stage', async () => {
    await render(<Example />)
    const swatches = page.getByRole('radio').elements()
    const shown = swatches.map((s) => getComputedStyle(s).backgroundColor)
    expect(new Set(shown).size).toBe(7)
    expect(shown).not.toContain('rgba(0, 0, 0, 0)')
  })
})
