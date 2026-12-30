import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button } from '../Button/Button.tsx'
import { Choice } from '../Choice/Choice.tsx'
import { IconButton } from '../IconButton/IconButton.tsx'
import { Toolbar } from './Toolbar.tsx'

const button = (name: string) => page.getByRole('button', { name, exact: true })

describe('Toolbar', () => {
  beforeEach(async () => {
    await render(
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
            value="2d"
            onChange={() => {}}
          />
        </Toolbar>
        <button>After</button>
      </>,
    )
    await userEvent.tab()
  })

  it('takes one tab stop for all of its controls', async () => {
    await expect.element(button('Box')).toHaveFocus()
    await userEvent.tab()
    await expect.element(button('After')).toHaveFocus()
  })

  it('moves between controls with the arrow keys', async () => {
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect.element(button('2D')).toHaveFocus()
  })

  it('reaches a disabled control, which then explains itself', async () => {
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(button('Child')).toHaveFocus()
    await expect.element(page.getByText('Select a box')).toBeVisible()
  })
})
