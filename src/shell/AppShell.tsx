import { Stage } from '../stage/Stage.tsx'
import styles from './AppShell.module.scss'

export function AppShell() {
  return (
    <div className={styles.shell} data-part="shell">
      <Stage />
    </div>
  )
}
