import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Messages } from './Messages.tsx'
import { closeMessage, showMessage } from './message-manager.ts'

const deleted = page.getByText('Card deleted')
const reset = page.getByText('Scene reset')
const showDeleted = (run = () => {}) =>
  showMessage(
    { key: 'message.deleted', values: { name: 'Card' } },
    { label: 'shell.undo', run },
  )

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance'],
  })
})
afterEach(() => {
  closeMessage()
  vi.useRealTimers()
})

it('replaces the earlier message, which leaves after its own 6 seconds', async () => {
  const run = vi.fn()
  await render(<Messages />)
  showDeleted(run)
  await expect.element(deleted).toBeVisible()
  vi.advanceTimersByTime(4000)
  showMessage({ key: 'message.sceneReset' })
  await expect.element(reset).toBeVisible()
  await expect.element(deleted).not.toBeInTheDocument()
  vi.advanceTimersByTime(5900)
  await expect.element(reset).toBeVisible()
  vi.advanceTimersByTime(200)
  await expect.element(reset).not.toBeInTheDocument()
  expect(run).not.toHaveBeenCalled()
})

it('runs its action once and closes', async () => {
  const run = vi.fn()
  await render(<Messages />)
  showDeleted(run)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.element(deleted).not.toBeInTheDocument()
  expect(run).toHaveBeenCalledOnce()
})

it('can be dismissed with a keyboard', async () => {
  const run = vi.fn()
  await render(<Messages />)
  showDeleted(run)
  const dismiss = page.getByRole('button', { name: 'Dismiss' })
  await expect.element(dismiss).toBeVisible()
  ;(dismiss.element() as HTMLElement).focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(deleted).not.toBeInTheDocument()
  expect(run).not.toHaveBeenCalled()
})
