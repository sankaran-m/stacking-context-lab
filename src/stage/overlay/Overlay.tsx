import { sizeOf } from '../../engine/resize.ts'
import type { Geometry } from '../../engine/geometry.ts'
import styles from './Overlay.module.scss'

interface OverlayProps {
  geometry: Geometry
  /** Drawn inside the frame, and not on the canvas that scrolls. */
  pinned: boolean
  children: React.ReactNode
}

/**
 * Holds what is drawn over the demo boxes. It is as large as what it covers, so it cannot make
 * the Stage scroll further. Its content is placed by `placeAt`, on the canvas in both cases.
 */
export function Overlay({ geometry, pinned, children }: OverlayProps) {
  const area = pinned ? geometry.frame : geometry.canvas
  return (
    <div className={styles.area} style={sizeOf(area)} aria-hidden="true">
      <div
        className={styles.canvas}
        style={{ left: -area.left, top: -area.top }}
      >
        {children}
      </div>
    </div>
  )
}
