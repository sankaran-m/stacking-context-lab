import { useText } from '../i18n/use-text.ts'
import { ExplanationPanel } from '../panels/explanation/ExplanationPanel.tsx'
import { LayersPanel } from '../panels/layers/LayersPanel.tsx'
import { PropertiesPanel } from '../panels/properties/PropertiesPanel.tsx'
import { changeView } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { TabList, TabPanel, Tabs } from '../ui/Tabs/Tabs.tsx'
import { Inspector } from './Inspector.tsx'
import { isNarrow, useWindow } from './use-window.ts'
import styles from './Panels.module.scss'

/**
 * The same three panels in both layouts, so they keep their state. The wide layout shows them all
 * around the Stage, and the narrow layout shows one of them under it.
 */
export function Panels() {
  const text = useText()
  const tab = useApp((state) => state.view.tab)
  const hidden = useApp((state) => state.view.panelsHidden)
  const narrow = useWindow(isNarrow)
  const region = (name: string) => (narrow ? undefined : name)
  return (
    <Tabs
      value={tab}
      onChange={(next) => changeView({ tab: next })}
      className={hidden ? styles.hiddenPanels : styles.panels}
    >
      <div className={styles.tabs}>
        <TabList
          fill
          label={text('shell.panels')}
          tabs={[
            { value: 'layers', label: text('panel.layers') },
            { value: 'properties', label: text('panel.properties') },
            { value: 'explain', label: text('panel.explain') },
          ]}
        />
      </div>
      <TabPanel
        value="layers"
        region={region(text('panel.layers'))}
        className={styles.layers}
      >
        <LayersPanel />
      </TabPanel>
      <Inspector>
        <TabPanel
          value="properties"
          region={region(text('panel.properties'))}
          className={styles.properties}
        >
          <PropertiesPanel />
        </TabPanel>
        <TabPanel
          value="explain"
          region={region(text('panel.explanation'))}
          className={styles.explanation}
        >
          <ExplanationPanel />
        </TabPanel>
      </Inspector>
    </Tabs>
  )
}
