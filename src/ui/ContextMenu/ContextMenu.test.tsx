import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ContextMenu } from './ContextMenu.tsx'

describe('ContextMenu', () => {
  it('runs a selected item and closes on Escape', async () => {
    const onSelect = vi.fn()
    const onOpenChange = vi.fn()
    await render(
      <ContextMenu
        open
        point={{ x: 100, y: 100 }}
        anchor={null}
        finalFocus={false}
        onOpenChange={onOpenChange}
        items={[
          { type: 'item', id: 'dup', label: 'Duplicate', onSelect },
          {
            type: 'checkbox',
            id: 'portal',
            label: 'Portal',
            checked: true,
            onSelect: vi.fn(),
          },
          { type: 'separator', id: 'sep' },
          {
            type: 'item',
            id: 'del',
            label: 'Delete',
            destructive: true,
            disabled: true,
            onSelect: vi.fn(),
          },
        ]}
      />,
    )
    await expect.element(page.getByRole('menu')).toBeVisible()
    await expect
      .element(page.getByRole('menuitemcheckbox', { name: 'Portal' }))
      .toHaveAttribute('aria-checked', 'true')
    const checkbox = page
      .getByRole('menuitemcheckbox', { name: 'Portal' })
      .element()
    const itemRect = checkbox.getBoundingClientRect()
    const labelRect = checkbox
      .querySelector('span > span')!
      .getBoundingClientRect()
    const checkRect = checkbox
      .querySelector(':scope > span:last-child')!
      .getBoundingClientRect()
    expect(labelRect.left - itemRect.left).toBeLessThan(20)
    expect(checkRect.left).toBeGreaterThan(labelRect.right)
    await expect
      .element(page.getByRole('menuitem', { name: 'Delete' }))
      .toHaveAttribute('aria-disabled', 'true')
    await page.getByRole('menuitem', { name: 'Duplicate' }).click()
    expect(onSelect).toHaveBeenCalledOnce()
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalled()
  })
})
