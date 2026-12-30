import { findBox } from '../engine/scene.ts'
import { useText } from '../i18n/use-text.ts'
import { addBox, addChild } from '../state/box-commands.ts'
import type { AppState } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { IconButton } from '../ui/IconButton/IconButton.tsx'
import { RichText } from '../ui/RichText/RichText.tsx'
import { Toolbar } from '../ui/Toolbar/Toolbar.tsx'
import styles from './StageToolbar.module.scss'

/** Stands beside the Stage and not in it, so no box can cover it. */
export function StageToolbar() {
  const text = useText()
  const selected = useApp((state) => state.view.selected)
  const parentName = useApp(readParentName)
  const addTo = parentName !== undefined && {
    key: 'stage.addChild' as const,
    values: { name: parentName },
  }
  return (
    <div className={styles.place}>
      <Toolbar label={text('stage.tools')}>
        <IconButton
          icon="box"
          text={text('stage.box')}
          label={text('stage.addBox')}
          tooltipSide="top"
          onClick={addBox}
        />
        <IconButton
          icon="child"
          text={text('stage.child')}
          label={text(addTo || 'layers.addChild')}
          // Tooltips are not read aloud, so this says why the button is disabled.
          aria-description={addTo ? undefined : text('stage.selectFirst')}
          tooltip={
            addTo ? <RichText message={addTo} /> : text('stage.selectFirst')
          }
          tooltipSide="top"
          disabled={!addTo}
          onClick={() => {
            if (selected !== null) addChild(selected)
          }}
        />
      </Toolbar>
    </div>
  )
}

/** The name of the box that a new child goes into, or undefined if nothing is selected. */
function readParentName({ scene, view }: AppState) {
  const found = view.selected === null ? null : findBox(scene, view.selected)
  return (found?.parent ?? found?.box)?.name
}
