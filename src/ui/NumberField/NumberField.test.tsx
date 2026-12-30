import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { NumberField } from './NumberField.tsx'

const field = page.getByRole('textbox', { name: 'z-index' })

function Example({ onCommit }: { onCommit?: (value: number | null) => void }) {
  const [value, setValue] = useState<number | null>(1)
  return (
    <NumberField
      property="z-index"
      value={value}
      min={-5}
      max={9999}
      onChange={setValue}
      onCommit={onCommit}
    />
  )
}

describe('NumberField', () => {
  it.each([
    ['1 with the arrow keys', '{ArrowUp}', '2'],
    ['10 with Shift and the arrow keys', '{Shift>}{ArrowUp}{/Shift}', '11'],
  ])('changes by %s', async (_, keys, expected) => {
    await render(<Example />)
    await userEvent.tab()
    await userEvent.keyboard(keys)
    await expect.element(field).toHaveValue(expected)
  })

  it('keeps a half-typed value', async () => {
    await render(<Example />)
    await userEvent.clear(field)
    await userEvent.type(field, '-')
    await expect.element(field).toHaveValue('-')
  })

  it('applies its limits when the user is done', async () => {
    const onCommit = vi.fn()
    await render(<Example onCommit={onCommit} />)
    await userEvent.clear(field)
    await userEvent.type(field, '-99')
    await userEvent.tab()
    await expect.element(field).toHaveValue('-5')
    expect(onCommit.mock.lastCall?.[0]).toBe(-5)
  })

  it('refuses changes while disabled', async () => {
    await render(<NumberField property="z-index" value={40} disabled />)
    await expect.element(field).toBeDisabled()
  })
})
