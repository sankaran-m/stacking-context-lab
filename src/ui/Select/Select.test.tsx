import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { positions, type Position } from '../../engine/scene.ts'
import { Select } from './Select.tsx'

const options = positions.map((value) => ({
  value,
  label: value,
  translate: 'no' as const,
}))
const select = page.getByRole('combobox', { name: 'position' })
const menu = page.getByRole('listbox')

function Example({ disabled }: { disabled?: boolean }) {
  const [value, setValue] = useState<Position>('static')
  return (
    <Select
      property="position"
      value={value}
      options={options}
      disabled={disabled}
      onChange={setValue}
    />
  )
}

it('chooses the next option with a keyboard and returns focus', async () => {
  await render(<Example />)
  await userEvent.tab()
  await expect.element(select).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect
    .element(page.getByRole('option', { name: 'static' }))
    .toHaveFocus()
  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect.element(select).toHaveTextContent('relative')
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(select).toHaveFocus()
})

it('opens from its label too, and closes with Escape', async () => {
  await render(<Example />)
  await page.getByText('position').click({ force: true })
  await expect.element(menu).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(select).toHaveTextContent('static')
})

it('stays closed while disabled', async () => {
  await render(<Example disabled />)
  await select.click({ force: true })
  await expect.element(menu).not.toBeInTheDocument()
})
