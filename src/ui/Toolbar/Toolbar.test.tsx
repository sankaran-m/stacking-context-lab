import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button } from '../Button/Button.tsx'
import { Choice } from '../Choice/Choice.tsx'
import { IconButton } from '../IconButton/IconButton.tsx'
import { Toolbar } from './Toolbar.tsx'

function Example() {
  const [view, setView] = useState<'2d' | '3d'>('2d')
  return (
    <>
      <Toolbar label="Tools">
        <Button icon="box">Box</Button>
        <IconButton
          icon="child"
          label="Child"
          tooltip="Select a box"
          disabled
        />
        <Choice
          label="View"
          options={[
            { value: '2d', label: '2D' },
            { value: '3d', label: '3D' },
          ]}
          value={view}
          onChange={setView}
        />
      </Toolbar>
      <button>After</button>
    </>
  )
}

const button = (name: string) => page.getByRole('button', { name, exact: true })

it('is one tab stop, with arrow keys inside', async () => {
  await render(<Example />)
  await userEvent.tab()
  await expect.element(button('Box')).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(button('Child')).toHaveFocus()
  await expect.element(page.getByText('Select a box')).toBeVisible()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(button('2D')).toHaveFocus()
  await userEvent.tab()
  await expect.element(button('After')).toHaveFocus()
})

it('always keeps one option of a choice', async () => {
  await render(<Example />)
  await button('3D').click()
  await expect.element(button('3D')).toHaveAttribute('aria-pressed', 'true')
  await expect.element(button('2D')).toHaveAttribute('aria-pressed', 'false')
  await button('3D').click()
  await expect.element(button('3D')).toHaveAttribute('aria-pressed', 'true')
})
