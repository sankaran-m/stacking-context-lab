import { memo } from 'react'
import type { Layer } from '../../engine/layers.ts'
import { useText } from '../../i18n/use-text.ts'
import { addChild } from '../../state/box-commands.ts'
import { fold } from '../../state/commands.ts'
import { isEqual } from '../../state/is-equal.ts'
import { ColorMarker } from '../../ui/ColorMarker/ColorMarker.tsx'
import { Icon } from '../../ui/Icon/Icon.tsx'
import { IconButton } from '../../ui/IconButton/IconButton.tsx'
import { RichText } from '../../ui/RichText/RichText.tsx'
import { Tooltip } from '../../ui/Tooltip/Tooltip.tsx'
import type { DropLine } from './LayerTree.tsx'
import { RenameField } from './RenameField.tsx'
import styles from './LayerRow.module.scss'

interface LayerRowProps {
  layer: Layer
  isSelected: boolean
  isRenaming: boolean
  isDragged: boolean
  drop: DropLine | undefined
  onRenamed: () => void
}

/** One box. It is drawn again only when something in it changes, and not while a box moves. */
export const LayerRow = memo(function LayerRow({
  layer,
  isSelected,
  isRenaming,
  isDragged,
  drop,
  onRenamed,
}: LayerRowProps) {
  const text = useText()
  const {
    id,
    name,
    parent,
    position,
    zIndex,
    isInTopLayer,
    isPortaled,
    isFolded,
  } = layer
  const isPlain = position === 'static' && zIndex === null
  const level = zIndex ?? 'auto'
  return (
    <div
      className={styles.row}
      role="treeitem"
      aria-label={text(layer.spokenName)}
      aria-level={parent ? 3 : 2}
      aria-posinset={layer.place}
      aria-setsize={layer.siblings}
      aria-selected={isSelected}
      aria-expanded={layer.hasChildren ? !isFolded : undefined}
      tabIndex={isSelected ? 0 : -1}
      draggable={!isRenaming}
      data-layer={id}
      data-rail={parent && (parent.createsContext ? 'context' : 'plain')}
      data-dragged={isDragged ? '' : undefined}
      data-drop={drop}
    >
      {!parent && (
        <span className={styles.arrow}>
          {layer.hasChildren && (
            <button
              type="button"
              className={styles.fold}
              tabIndex={-1}
              aria-label={text({
                key: isFolded ? 'layers.expand' : 'layers.collapse',
                values: { name },
              })}
              data-open={isFolded ? undefined : ''}
              onClick={() => fold(id, !isFolded)}
            >
              <Icon name="caret" />
            </button>
          )}
        </span>
      )}
      <ColorMarker color={layer.color} />
      {isRenaming ? (
        <RenameField id={id} name={name} onClose={onRenamed} />
      ) : (
        <span className={styles.name} translate="no">
          {name}
        </span>
      )}
      {layer.createsContext && (
        <Tooltip text={text('layers.keyContext')}>
          <span className={styles.context}>
            <Icon name="layers" />
          </span>
        </Tooltip>
      )}
      {parent && isPortaled && (
        <Tooltip text={text('portal.layerHint')}>
          <span className={styles.portal}>
            <Icon name="portal" />
          </span>
        </Tooltip>
      )}
      {parent && layer.isTrapped && (
        <Tooltip
          text={
            <RichText
              message={{
                key: 'layers.trappedIn',
                values: { parent: parent.name },
              }}
            />
          }
        >
          <span className={styles.trapped}>
            <Icon name="lock" />
          </span>
        </Tooltip>
      )}
      <Tooltip text={<RichText message={{ key: 'layers.values' }} />}>
        <span className={styles.values}>
          <span className={styles.position} translate="no">
            {position}
          </span>{' '}
          {isInTopLayer ? (
            <span className={styles.level}>{text('topLayer.name')}</span>
          ) : (
            !isPlain && (
              <span className={styles.level} translate="no">
                {level}
              </span>
            )
          )}
        </span>
      </Tooltip>
      {!parent && (
        <span className={styles.add}>
          <IconButton
            icon="plus"
            tabIndex={-1}
            label={text({ key: 'stage.addChild', values: { name } })}
            tooltip={text('layers.addChild')}
            onClick={() => addChild(id)}
          />
        </span>
      )}
    </div>
  )
}, isEqual)
