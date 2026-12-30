import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { ToolbarContext } from './toolbar-context.ts'
import styles from './Toolbar.module.scss'

interface ToolbarProps {
  /** The name of the toolbar, for screen readers. */
  label: string
  children: React.ReactNode
}

export function Toolbar({ label, children }: ToolbarProps) {
  return (
    <BaseToolbar.Root aria-label={label} className={styles.toolbar}>
      <ToolbarContext value>{children}</ToolbarContext>
    </BaseToolbar.Root>
  )
}

export function ToolbarSeparator() {
  return <BaseToolbar.Separator className={styles.separator} />
}
