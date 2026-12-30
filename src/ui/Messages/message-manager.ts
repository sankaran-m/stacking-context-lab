import { Toast } from '@base-ui/react/toast'
import type { Message, MessageKey } from '../../i18n/message.ts'

export interface ShownMessage {
  /** More than one is shown as separate lines. */
  messages: Message[]
  action?: { label: MessageKey; run: () => void }
}

export const messageManager = Toast.createToastManager<ShownMessage>()

let current: string | undefined

/**
 * Shows a short message near the bottom of the window, in place of any earlier one. Returns a
 * function that closes this message, and does nothing if it is already gone.
 */
export function showMessage(
  message: Message | Message[],
  action?: ShownMessage['action'],
) {
  closeMessage()
  const id = messageManager.add({
    data: { messages: [message].flat(), action },
  })
  current = id
  return () => messageManager.close(id)
}

export function closeMessage() {
  if (current) messageManager.close(current)
  current = undefined
}
