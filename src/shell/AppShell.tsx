import { Stage } from '../stage/Stage.tsx'
import { Panels } from './Panels.tsx'
import { TopBar } from './TopBar.tsx'
import styles from './AppShell.module.scss'

/** In the order of the narrow layout, so keyboard focus goes from the Stage down to the panels. */
export function AppShell() {
  return (
    <div className={styles.shell} data-part="shell">
      <TopBar />
      <main className={styles.stage}>
        <Stage />
      </main>
      <Panels />
    </div>
  )
}
