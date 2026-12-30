import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Checkbox } from './Checkbox.tsx'

function Example() {
  const [checked, setChecked] = useState(false)
  return (
    <Checkbox property="isolation" checked={checked} onChange={setChecked} />
  )
}

const checkbox = page.getByRole('checkbox', { name: 'isolation' })

describe('Checkbox', () => {
  it('toggles with Space', async () => {
    await render(<Example />)
    await userEvent.tab()
    await expect.element(checkbox).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect.element(checkbox).toBeChecked()
  })

  it('toggles when its label is clicked', async () => {
    await render(<Example />)
    await page.getByText('isolation').click()
    await expect.element(checkbox).toBeChecked()
  })
})
