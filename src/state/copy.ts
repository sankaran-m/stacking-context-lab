import { showMessage } from '../ui/Messages/message-manager.ts'

/** Writes text to the clipboard and reports whether the browser allowed it. */
export async function copyText(
  value: string,
  success: 'message.cssCopied' | 'message.htmlCopied',
) {
  try {
    await navigator.clipboard.writeText(value)
    showMessage({ key: success })
  } catch {
    showMessage({ key: 'message.copyBlocked' })
  }
}
