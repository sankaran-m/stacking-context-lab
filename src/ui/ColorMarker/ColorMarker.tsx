import type { BoxColor } from '../../engine/scene.ts'
import styles from './ColorMarker.module.scss'

/** A small square in the color of a box, beside its name. */
export function ColorMarker({ color }: { color: BoxColor }) {
  return <span className={styles.marker} data-color={color} />
}
