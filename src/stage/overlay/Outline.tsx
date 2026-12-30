import { sizeOf } from '../../engine/resize.ts'
import { useApp } from '../../state/use-app.ts'
import styles from './Outline.module.scss'

interface OutlineProps {
  id: string
  /** Drawn inside the frame, and not on the canvas that scrolls. */
  pinned: boolean
  part: 'outline' | 'pointed'
  children?: React.ReactNode
}

/** A line around a box, in front of every other box. */
export function Outline({ id, pinned, part, children }: OutlineProps) {
  const geometry = useApp((state) => state.session.geometry)
  const edges = geometry?.boxes[id]
  if (!edges) return null
  const area = pinned ? geometry.frame : geometry.canvas
  return (
    // The area is as large as what it covers, so it cannot make the Stage scroll further.
    <div className={styles.area} style={sizeOf(area)} aria-hidden="true">
      <div
        className={styles.outline}
        data-part={part}
        style={{
          left: edges.left - area.left,
          top: edges.top - area.top,
          ...sizeOf(edges),
        }}
      >
        {children}
      </div>
    </div>
  )
}
