import { Stage } from '../stage/Stage.tsx'
import { StageToolbar } from '../stage/StageToolbar.tsx'
import { ExplanationProvider } from '../state/ExplanationProvider.tsx'
import { Announcer, SolvedAnnouncer } from './Announcer.tsx'
import { AppContextMenu } from './AppContextMenu.tsx'
import { Introduction } from './Introduction.tsx'
import { Panels } from './Panels.tsx'
import { TopBar } from './TopBar.tsx'
import styles from './AppShell.module.scss'

/** In the order of the narrow layout, so keyboard focus goes from the Stage down to the panels. */
export function AppShell() {
  return (
    <ExplanationProvider>
      <div className={styles.shell} data-part="shell">
        <TopBar />
        <main className={styles.main}>
          <Introduction />
          <div className={styles.stage}>
            <Stage />
          </div>
          <StageToolbar />
        </main>
        <Panels />
        <Announcer />
        <SolvedAnnouncer />
        <AppContextMenu />
      </div>
    </ExplanationProvider>
  )
}
