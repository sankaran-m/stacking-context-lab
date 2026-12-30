import { use } from 'react'
import { sizeOf } from '../../engine/resize.ts'
import type { Edges } from '../../engine/geometry.ts'
import { useText } from '../../i18n/use-text.ts'
import { ExplanationContext } from '../../state/explanation-context.ts'
import { useApp } from '../../state/use-app.ts'
import { HintLabel } from './HintLabel.tsx'
import { Overlay } from './Overlay.tsx'
import { placeAt } from './place-at.ts'
import styles from './MissingParts.module.scss'

/** Outlines every part of the selected box that its parent cuts off. */
export function MissingParts({ pinned }: { pinned: boolean }) {
  const text = useText()
  const geometry = useApp((state) => state.session.geometry)
  const missing = use(ExplanationContext)?.cutOff?.missing ?? []
  if (!geometry || missing.length === 0) return null
  const [largest] = missing.toSorted((a, b) => areaOf(b) - areaOf(a))
  return (
    <Overlay geometry={geometry} pinned={pinned}>
      {missing.map((part) => (
        <div
          key={`${part.left} ${part.top}`}
          className={styles.missing}
          style={placeAt(part)}
          data-part="missing"
        >
          {part === largest && <HintLabel>{text('clip.hint')}</HintLabel>}
        </div>
      ))}
    </Overlay>
  )
}

function areaOf(edges: Edges) {
  const { width, height } = sizeOf(edges)
  return width * height
}
