import { useState } from 'react'
import { expect, it, vi } from 'vitest'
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

it('changes by 1 with arrow keys, and by 10 with Shift', async () => {
  await render(<Example />)
  await userEvent.tab()
  await userEvent.keyboard('{ArrowUp}')
  await expect.element(field).toHaveValue('2')
  await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}')
  await expect.element(field).toHaveValue('12')
})

it('keeps a half-typed value, and applies its limits when done', async () => {
  const onCommit = vi.fn()
  await render(<Example onCommit={onCommit} />)
  await userEvent.clear(field)
  await userEvent.type(field, '-')
  await expect.element(field).toHaveValue('-')
  await userEvent.type(field, '99')
  await userEvent.tab()
  await expect.element(field).toHaveValue('-5')
  expect(onCommit.mock.lastCall?.[0]).toBe(-5)
})

it('cannot be edited while disabled', async () => {
  await render(<NumberField property="z-index" value={40} disabled />)
  await expect.element(field).toBeDisabled()
})
