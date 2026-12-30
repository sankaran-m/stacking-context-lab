import { isPinned } from '../../engine/containing-block.ts'
import type { StackedBox } from '../../engine/paint-order.ts'
import { useText } from '../../i18n/use-text.ts'
import { useApp } from '../../state/use-app.ts'
import { effectiveZoom } from '../../state/view-commands.ts'
import { RichText } from '../../ui/RichText/RichText.tsx'
import { HintLabel } from './HintLabel.tsx'
import { Overlay } from './Overlay.tsx'
import { placeAt } from './place-at.ts'
import styles from './ContextOutlines.module.scss'

interface ContextOutlinesProps {
  boxes: StackedBox[]
  /** When true, outlines are drawn in the frame so top-layer boxes do not cover them. */
  inFrame: boolean
  /** Renders either the pinned outlines or the ones that scroll with the canvas. */
  pinned: boolean
}

/** Outlines the Stage and every box that creates a stacking context. */
export function ContextOutlines({
  boxes,
  inFrame,
  pinned,
}: ContextOutlinesProps) {
  const text = useText()
  const geometry = useApp((state) => state.session.geometry)
  const scale = useApp(effectiveZoom) / 100
  if (!geometry) return null

  const gap = 6 / scale
  const inset = 2 / scale
  const rootEdges = {
    left: geometry.frame.left + inset,
    top: geometry.frame.top + inset,
    right: geometry.frame.right - inset,
    bottom: geometry.frame.bottom - inset,
  }
  const contexts = boxes.filter((stacked) => {
    if (!stacked.createsContext || !geometry.boxes[stacked.box.id]) return false
    const parentBox =
      stacked.parent && 'children' in stacked.parent.box
        ? stacked.parent.box
        : null
    const boxPinned = inFrame || isPinned(stacked.box, parentBox)
    return boxPinned === pinned
  })

  if (!pinned && contexts.length === 0) return null

  return (
    <Overlay geometry={geometry} pinned={pinned}>
      {contexts.map((stacked) => {
        const edges = geometry.boxes[stacked.box.id]
        if (!edges) return null
        const expanded = {
          left: edges.left - gap,
          top: edges.top - gap,
          right: edges.right + gap,
          bottom: edges.bottom + gap,
        }
        return (
          <div
            key={stacked.box.id}
            className={styles.outline}
            style={placeAt(expanded)}
            data-part="context-outline"
            data-context={stacked.box.id}
          >
            {!stacked.parent && (
              <HintLabel place="bottomRight">
                <RichText
                  message={{
                    key: 'hint.boxContext',
                    values: { name: stacked.box.name },
                  }}
                />
              </HintLabel>
            )}
          </div>
        )
      })}
      {pinned && (
        <div
          className={styles.outline}
          style={placeAt(rootEdges)}
          data-part="context-outline"
          data-context="stage"
        >
          <HintLabel place="topLeft">{text('hint.stageContext')}</HintLabel>
        </div>
      )}
    </Overlay>
  )
}
