import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { focus } from '../../test/interact.ts'
import { Messages } from './Messages.tsx'
import { showMessage } from './message-manager.ts'

const deleted = page.getByText('Card deleted')
const reset = page.getByText('Scene reset')

/** Waiting moves the fake clock too, so a longer wait would let a message leave by itself. */
const expectDeletedToClose = () =>
  expect.element(deleted, { timeout: 1000 }).not.toBeInTheDocument()

describe('Messages', () => {
  const run = vi.fn()

  beforeEach(async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'],
    })
    run.mockClear()
    await render(<Messages />)
    showMessage(
      { key: 'message.deleted', values: { name: 'Card' } },
      { label: 'shell.undo', run },
    )
    await expect.element(deleted).toBeVisible()
  })

  it('removes a message after 6 seconds', async () => {
    vi.advanceTimersByTime(5900)
    await expect.element(deleted).toBeVisible()
    vi.advanceTimersByTime(200)
    await expect.element(deleted).not.toBeInTheDocument()
  })

  it('replaces the earlier message', async () => {
    showMessage({ key: 'message.sceneReset' })
    await expect.element(reset).toBeVisible()
    await expectDeletedToClose()
  })

  it('leaves the next message alone when an earlier one is closed late', async () => {
    const closeFirst = showMessage({ key: 'message.sceneReset' })
    showMessage({ key: 'message.deleted', values: { name: 'Header' } })
    const header = page.getByText('Header deleted')
    await expect.element(header).toBeVisible()
    closeFirst()
    vi.advanceTimersByTime(1000)
    await expect.element(header).toBeVisible()
  })

  it('gives a message that replaces another its own 6 seconds', async () => {
    vi.advanceTimersByTime(4000)
    showMessage({ key: 'message.sceneReset' })
    await expect.element(reset).toBeVisible()
    vi.advanceTimersByTime(5900)
    await expect.element(reset).toBeVisible()
    vi.advanceTimersByTime(200)
    await expect.element(reset).not.toBeInTheDocument()
  })

  it('runs the action once and closes', async () => {
    await page.getByRole('button', { name: 'Undo' }).click()
    await expectDeletedToClose()
    expect(run).toHaveBeenCalledOnce()
  })

  it('closes with a keyboard, without running the action', async () => {
    focus(page.getByRole('button', { name: 'Dismiss' }))
    await userEvent.keyboard('{Enter}')
    await expectDeletedToClose()
    expect(run).not.toHaveBeenCalled()
  })

  it('leaves the action alone when the message leaves by itself', async () => {
    vi.advanceTimersByTime(6100)
    await expect.element(deleted).not.toBeInTheDocument()
    expect(run).not.toHaveBeenCalled()
  })
})
