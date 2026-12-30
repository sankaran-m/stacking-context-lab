import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useText } from '../../i18n/use-text.ts'
import { Button } from '../Button/Button.tsx'
import styles from './Dialog.module.scss'

interface DialogProps {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

/** Closes with Escape, its close button or a click outside, and then returns focus. */
export function Dialog({ title, open, onOpenChange, children }: DialogProps) {
  const text = useText()
  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop} />
        <BaseDialog.Popup className={styles.dialog}>
          <header className={styles.header}>
            <BaseDialog.Title className={styles.title}>
              {title}
            </BaseDialog.Title>
            <BaseDialog.Close
              render={<Button icon="x" aria-label={text('shell.close')} />}
            />
          </header>
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
