import { findBox } from '../engine/scene.ts'
import { useText } from '../i18n/use-text.ts'
import { addBox, addChild } from '../state/box-commands.ts'
import type { AppState } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import {
  effectiveZoom,
  maxZoom,
  minZoom,
  set3d,
  toggleContexts,
  zoomIn,
  zoomOut,
  zoomToFit,
} from '../state/view-commands.ts'
import { Button } from '../ui/Button/Button.tsx'
import { Choice } from '../ui/Choice/Choice.tsx'
import { IconButton } from '../ui/IconButton/IconButton.tsx'
import { RichText } from '../ui/RichText/RichText.tsx'
import { Toolbar, ToolbarSeparator } from '../ui/Toolbar/Toolbar.tsx'
import { Tooltip } from '../ui/Tooltip/Tooltip.tsx'
import styles from './StageToolbar.module.scss'

/** Stands beside the Stage and not in it, so no box can cover it. */
export function StageToolbar() {
  const text = useText()
  const selected = useApp((state) => state.view.selected)
  const parentName = useApp(readParentName)
  const showContexts = useApp((state) => state.view.showContexts)
  const zoom = useApp(effectiveZoom)
  const is3d = useApp((state) => state.session.is3d)
  const roundedZoom = Math.round(zoom)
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
        <ToolbarSeparator />
        <Choice
          label={text('stage.view')}
          options={[
            { value: '2d', label: text('stage.view2d') },
            { value: '3d', label: text('stage.view3d') },
          ]}
          value={is3d ? '3d' : '2d'}
          onChange={(mode) => set3d(mode === '3d')}
        />
        <IconButton
          icon="outline"
          label={text('stage.showContexts')}
          pressed={showContexts}
          disabled={is3d}
          shortcut="O"
          tooltipSide="top"
          onClick={toggleContexts}
        />
        <ToolbarSeparator />
        <span className={styles.zoomStep}>
          <IconButton
            icon="minus"
            label={text('stage.zoomOut')}
            disabled={is3d || zoom <= minZoom}
            shortcut="Ctrl -"
            tooltipSide="top"
            onClick={zoomOut}
          />
        </span>
        <Tooltip text={text('stage.zoomFit')} shortcut="Ctrl 0" side="top">
          <Button
            aria-label={text({
              key: 'stage.zoomFitCurrent',
              values: { zoom: roundedZoom },
            })}
            disabled={is3d}
            onClick={zoomToFit}
          >
            <span className={styles.zoomValue}>
              {text({ key: 'stage.zoomLevel', values: { zoom: roundedZoom } })}
            </span>
          </Button>
        </Tooltip>
        <span className={styles.zoomStep}>
          <IconButton
            icon="plus"
            label={text('stage.zoomIn')}
            disabled={is3d || zoom >= maxZoom}
            shortcut="Ctrl +"
            tooltipSide="top"
            onClick={zoomIn}
          />
        </span>
      </Toolbar>
    </div>
  )
}

/** The name of the box that a new child goes into, or undefined if nothing is selected. */
function readParentName({ scene, view }: AppState) {
  const found = view.selected === null ? null : findBox(scene, view.selected)
  return (found?.parent ?? found?.box)?.name
}
