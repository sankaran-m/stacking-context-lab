import { useState } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Choice } from './Choice.tsx'

const button = (name: string) => page.getByRole('button', { name, exact: true })

function Example() {
  const [view, setView] = useState<'2d' | '3d'>('2d')
  return (
    <Choice
      label="View"
      options={[
        { value: '2d', label: '2D' },
        { value: '3d', label: '3D' },
      ]}
      value={view}
      onChange={setView}
    />
  )
}

describe('Choice', () => {
  beforeEach(async () => {
    await render(<Example />)
    await button('3D').click()
  })

  it('switches to the option that is pressed', async () => {
    await expect.element(button('3D')).toHaveAttribute('aria-pressed', 'true')
    await expect.element(button('2D')).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps an option on when it is pressed again', async () => {
    await button('3D').click()
    await expect.element(button('3D')).toHaveAttribute('aria-pressed', 'true')
  })
})
