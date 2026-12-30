import type { Edges } from '../../engine/geometry.ts'
import {
  findHandles,
  handles,
  sizeOf,
  type Handle,
} from '../../engine/resize.ts'
import type { ChildBox } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { useApp } from '../../state/use-app.ts'
import { effectiveZoom } from '../../state/view-commands.ts'
import { Outline } from './Outline.tsx'
import styles from './Selection.module.scss'

interface SelectionProps {
  box: ChildBox
  /** Drawn inside the frame, and not on the canvas that scrolls. */
  pinned: boolean
  onPull: (event: PointerEvent, handle: Handle) => void
}

/** The outline of the selected box, its handles, and its size while it is resized. */
export function Selection({ box, pinned, onPull }: SelectionProps) {
  const geometry = useApp((state) => state.session.geometry)
  const gesture = useApp((state) => state.session.gesture)
  const edges = geometry?.boxes[box.id]
  if (!edges) return null
  const shown = findHandles(box, edges)
  const isResizing = handles.some((handle) => handle === gesture)
  return (
    <Outline id={box.id} pinned={pinned} part="outline">
      {shown.map((handle) => (
        <div
          key={handle}
          className={styles.handle}
          data-handle={handle}
          onPointerDown={(event) => {
            // Keeps focus where it is, and keeps the Stage from clearing the selection.
            event.preventDefault()
            event.stopPropagation()
            if (event.button !== 0 || !event.isPrimary) return
            onPull(event.nativeEvent, handle)
          }}
        />
      ))}
      {isResizing && <SizeLabel edges={edges} frame={geometry.frame} />}
    </Outline>
  )
}

function SizeLabel({ edges, frame }: { edges: Edges; frame: Edges }) {
  const text = useText()
  const zoom = useApp(effectiveZoom)
  const size = sizeOf(edges)
  const width = Math.round(size.width)
  const height = Math.round(size.height)
  return (
    <div
      className={styles.size}
      data-part="size"
      // Below the box, unless that is outside the visible part of the Stage.
      data-inside={
        edges.bottom + 32 / (zoom / 100) > frame.bottom ? '' : undefined
      }
    >
      {text({
        key: width === height ? 'box.sizeSquare' : 'box.size',
        values: { width, height },
      })}
    </div>
  )
}
