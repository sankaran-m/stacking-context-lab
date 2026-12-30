import { useEffect, useRef } from 'react'
import { useText } from '../../i18n/use-text.ts'
import { changeView } from '../../state/store.ts'
import { useApp } from '../../state/use-app.ts'
import { TabList, TabPanel, Tabs } from '../../ui/Tabs/Tabs.tsx'
import { CssView } from './CssView.tsx'
import { ExplainView } from './ExplainView.tsx'
import styles from './ExplanationPanel.module.scss'

/** Why the selected box is covered, or its CSS. */
export function ExplanationPanel() {
  const text = useText()
  const view = useApp((state) => state.view.explanation)
  const selected = useApp((state) => state.view.selected)
  const explain = useRef<HTMLDivElement>(null)
  const css = useRef<HTMLDivElement>(null)

  // Another box starts with its title in view.
  useEffect(() => {
    explain.current?.scrollTo(0, 0)
    css.current?.scrollTo(0, 0)
  }, [selected])

  return (
    <Tabs
      value={view}
      onChange={(explanation) => changeView({ explanation })}
      className={styles.panel}
    >
      <div className={styles.views}>
        <TabList
          label={text('explain.views')}
          tabs={[
            { value: 'explain', label: text('panel.explain') },
            { value: 'css', label: text('explain.css') },
          ]}
        />
      </div>
      <TabPanel ref={explain} value="explain" className={styles.view}>
        <ExplainView />
      </TabPanel>
      <TabPanel ref={css} value="css" className={styles.view}>
        <CssView />
      </TabPanel>
    </Tabs>
  )
}
