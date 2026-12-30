import { use } from 'react'
import { ExplanationContext } from '../../state/explanation-context.ts'
import { useApp } from '../../state/use-app.ts'
import { Overlay } from './Overlay.tsx'
import { placeAt } from './place-at.ts'
import styles from './CoveredAreas.module.scss'

/** Hatches every part of the selected box that another box covers. */
export function CoveredAreas({ pinned }: { pinned: boolean }) {
  const geometry = useApp((state) => state.session.geometry)
  const areas = use(ExplanationContext)?.coveredAreas ?? []
  if (!geometry || areas.length === 0) return null
  return (
    <Overlay geometry={geometry} pinned={pinned}>
      {areas.map(({ id, area }) => (
        <div
          key={id}
          className={styles.covered}
          style={placeAt(area)}
          data-part="covered"
        />
      ))}
    </Overlay>
  )
}
