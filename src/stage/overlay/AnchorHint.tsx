import { findAnchor } from '../../engine/containing-block.ts'
import { edgesOf } from '../../engine/geometry.ts'
import type { FoundBox } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { useApp } from '../../state/use-app.ts'
import { HintLabel } from './HintLabel.tsx'
import { Overlay } from './Overlay.tsx'
import { placeAt } from './place-at.ts'
import styles from './AnchorHint.module.scss'

/** Shows what the offsets of a box are measured from, where that is not another box. */
export function AnchorHint({
  found: { box, parent },
  pinned,
}: {
  found: FoundBox
  pinned: boolean
}) {
  const text = useText()
  const geometry = useApp((state) => state.session.geometry)
  if (!geometry?.boxes[box.id]) return null

  if (findAnchor(box, parent) === 'frame') {
    return (
      <Overlay geometry={geometry} pinned>
        <div
          className={styles.viewport}
          style={placeAt(geometry.frame)}
          data-part="viewport"
        >
          <HintLabel>{text('hint.viewport')}</HintLabel>
        </div>
      </Overlay>
    )
  }

  if (box.position !== 'relative' || (box.x === 0 && box.y === 0)) return null
  const { left, top, right, bottom } = edgesOf(geometry.boxes, box.id)
  const original = {
    left: left - box.x,
    top: top - box.y,
    right: right - box.x,
    bottom: bottom - box.y,
  }
  return (
    <Overlay geometry={geometry} pinned={pinned}>
      <div
        className={styles.original}
        style={placeAt(original)}
        data-part="original"
      >
        <HintLabel>{text('hint.originalPosition')}</HintLabel>
      </div>
    </Overlay>
  )
}
