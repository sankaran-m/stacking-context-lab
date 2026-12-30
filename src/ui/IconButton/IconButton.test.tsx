import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { IconButton } from './IconButton.tsx'

const undo = page.getByRole('button', { name: 'Undo' })
const redo = page.getByRole('button', { name: 'Redo' })

describe('IconButton', () => {
  it('changes its background on hover', async () => {
    await render(
      <>
        <IconButton icon="undo" label="Undo" />
        <p>Elsewhere</p>
      </>,
    )
    const background = () => getComputedStyle(undo.element()).backgroundColor
    await page.getByText('Elsewhere').hover()
    const before = background()
    await undo.hover()
    expect(background()).not.toBe(before)
  })

  it('shows its name and shortcut on hover', async () => {
    await render(<IconButton icon="undo" label="Undo" shortcut="Ctrl Z" />)
    await undo.hover()
    await expect.element(page.getByText('UndoCtrl Z')).toBeVisible()
  })

  it('shows a focus ring and its tooltip when reached with a keyboard', async () => {
    await render(<IconButton icon="undo" label="Undo" shortcut="Ctrl Z" />)
    await userEvent.tab()
    await expect.element(undo).toHaveFocus()
    await expect.element(undo).toHaveStyle({ outlineStyle: 'solid' })
    await expect.element(page.getByText('UndoCtrl Z')).toBeVisible()
  })

  it('explains why it is disabled, and does nothing when pressed', async () => {
    const onClick = vi.fn()
    await render(
      <IconButton
        icon="redo"
        label="Redo"
        tooltip="Nothing to redo"
        disabled
        onClick={onClick}
      />,
    )
    await userEvent.tab()
    await expect.element(redo).toHaveFocus()
    await expect.element(redo).toHaveAttribute('aria-disabled', 'true')
    await expect.element(page.getByText('Nothing to redo')).toBeVisible()
    await userEvent.keyboard('{Enter}')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('tells screen readers whether it is on', async () => {
    await render(<IconButton icon="outline" label="Undo" pressed />)
    await expect.element(undo).toHaveAttribute('aria-pressed', 'true')
  })

  it('hides its words in a smaller window, but keeps its name', async () => {
    await page.viewport(1241, 768)
    await render(<IconButton icon="undo" label="Undo" text="Undo it" />)
    await expect.element(page.getByText('Undo it')).toBeVisible()
    await page.viewport(1240, 768)
    await expect.element(page.getByText('Undo it')).not.toBeVisible()
    await expect.element(undo).toBeVisible()
    const { width, height } = undo.element().getBoundingClientRect()
    expect(width).toBe(height)
  })
})
