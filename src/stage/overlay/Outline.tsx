import { useApp } from '../../state/use-app.ts'
import { Overlay } from './Overlay.tsx'
import { placeAt } from './place-at.ts'
import styles from './Outline.module.scss'

interface OutlineProps {
  id: string
  pinned: boolean
  part: 'outline' | 'pointed'
  children?: React.ReactNode
}

/** A line around a box, in front of every other box. */
export function Outline({ id, pinned, part, children }: OutlineProps) {
  const geometry = useApp((state) => state.session.geometry)
  const edges = geometry?.boxes[id]
  if (!edges) return null
  return (
    <Overlay geometry={geometry} pinned={pinned}>
      <div className={styles.outline} data-part={part} style={placeAt(edges)}>
        {children}
      </div>
    </Overlay>
  )
}
