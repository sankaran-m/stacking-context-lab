import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Dialog } from './Dialog.tsx'

function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Dialog title="Shortcuts" open={open} onOpenChange={setOpen}>
        <p>Content</p>
      </Dialog>
    </>
  )
}

const dialog = page.getByRole('dialog', { name: 'Shortcuts' })

describe('Dialog', () => {
  it.each([
    ['Escape', () => userEvent.keyboard('{Escape}')],
    [
      'its close button',
      () => dialog.getByRole('button', { name: 'Close' }).click(),
    ],
    [
      'a click outside',
      () =>
        userEvent.click(document.body, {
          position: { x: 5, y: 5 },
          force: true,
        }),
    ],
  ])('closes with %s and returns focus', async (_way, close) => {
    await render(<Example />)
    const open = page.getByRole('button', { name: 'Open' })
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect.element(dialog).toBeVisible()
    await close()
    await expect.element(dialog).not.toBeInTheDocument()
    await expect.element(open).toHaveFocus()
  })
})
