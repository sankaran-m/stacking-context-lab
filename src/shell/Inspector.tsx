import { useId, useRef } from 'react'
import { useText } from '../i18n/use-text.ts'
import { changeView, defaultInspectorWidth } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { Tooltip } from '../ui/Tooltip/Tooltip.tsx'
import { useWindow } from './use-window.ts'
import styles from './Inspector.module.scss'

const minWidth = 260
const readMaxWidth = () => Math.min(520, Math.round(window.innerWidth * 0.4))

/** Holds the panels on the right. Its left edge can be dragged. */
export function Inspector({ children }: { children: React.ReactNode }) {
  const text = useText()
  const id = useId()
  const maxWidth = useWindow(readMaxWidth)
  const limit = (value: number) =>
    Math.round(Math.max(minWidth, Math.min(maxWidth, value)))
  const width = limit(useApp((state) => state.view.inspectorWidth))
  const drag = useRef<{ x: number; width: number }>(null)

  const setWidth = (value: number) =>
    changeView({ inspectorWidth: limit(value) })

  function handleKeyDown(event: React.KeyboardEvent) {
    const next = {
      ArrowLeft: width + 20,
      ArrowRight: width - 20,
      Home: minWidth,
      End: maxWidth,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setWidth(next)
  }

  function handlePointerDown(event: React.PointerEvent) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, width }
  }

  function handlePointerMove(event: React.PointerEvent) {
    if (!drag.current) return
    setWidth(drag.current.width + drag.current.x - event.clientX)
  }

  return (
    <div
      id={id}
      className={styles.inspector}
      role="region"
      aria-label={text('shell.inspector')}
      style={{ width }}
    >
      <Tooltip text={text('shell.resizeInspectorHint')} side="left">
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- A separator that can be focused and moved is a control. */}
        <div
          className={styles.edge}
          role="separator"
          aria-label={text('shell.resizeInspector')}
          aria-controls={id}
          aria-orientation="vertical"
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          aria-valuenow={width}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onLostPointerCapture={() => (drag.current = null)}
          onDoubleClick={() => setWidth(defaultInspectorWidth)}
        />
      </Tooltip>
      {children}
    </div>
  )
}
