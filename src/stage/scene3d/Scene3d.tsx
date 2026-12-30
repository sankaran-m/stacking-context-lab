import { useEffect, useRef, useState } from 'react'
import { paintOrder, stackBoxes } from '../../engine/paint-order.ts'
import { useText } from '../../i18n/use-text.ts'
import { select } from '../../state/commands.ts'
import { changeSession, type ViewAngle } from '../../state/store.ts'
import { useApp } from '../../state/use-app.ts'
import { orbitAngle, setAngle } from '../../state/view-commands.ts'
import { RichText } from '../../ui/RichText/RichText.tsx'
import {
  sceneBounds,
  sceneScale,
  sheetGap,
  sheetLevel,
} from './scene3d-layout.ts'
import styles from './Scene3d.module.scss'

const dragDistance = 4

/** Draws each box as a tilted sheet raised by its place in the paint order. */
export function Scene3d() {
  const text = useText()
  const scene = useApp((state) => state.scene)
  const geometry = useApp((state) => state.session.geometry)
  const selected = useApp((state) => state.view.selected)
  const savedAngle = useApp((state) => state.view.angle)
  const container = useRef<HTMLDivElement>(null)
  const stopDrag = useRef<(() => void) | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [liveAngle, setLiveAngle] = useState<ViewAngle | null>(null)

  useEffect(() => {
    const element = container.current
    if (!element) return
    const update = () => {
      const { width, height } = element.getBoundingClientRect()
      setSize({ width, height })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => () => stopDrag.current?.(), [])

  if (!geometry) return null

  const angle = liveAngle ?? savedAngle
  const ordered = paintOrder(stackBoxes(scene))
  const gap = sheetGap(ordered.length)
  const stackHeight = Math.max(ordered.length - 1, 0) * gap
  const bounds = sceneBounds(
    geometry.boxes,
    ordered.map(({ box }) => box.id),
  )
  const scale = sceneScale(bounds, stackHeight, size)

  function handlePointerDown(event: React.PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return
    event.preventDefault()
    const startX = event.clientX
    const startY = event.clientY
    const startAngle = liveAngle ?? savedAngle
    const sheetId =
      event.target instanceof Element
        ? (event.target.closest('[data-sheet]')?.getAttribute('data-sheet') ??
          null)
        : null
    let isOrbiting = false
    let latestX = startX
    let latestY = startY
    let latestAngle = startAngle
    let request = 0
    const listeners = new AbortController()
    const { signal } = listeners

    function stop() {
      listeners.abort()
      cancelAnimationFrame(request)
      stopDrag.current = null
    }

    function apply(clientX: number, clientY: number) {
      request = 0
      const dx = clientX - startX
      const dy = clientY - startY
      if (!isOrbiting && Math.hypot(dx, dy) < dragDistance) return
      isOrbiting = true
      latestAngle = orbitAngle(startAngle, { x: dx, y: dy })
      setLiveAngle(latestAngle)
    }

    window.addEventListener(
      'pointermove',
      (move) => {
        if (move.pointerId !== event.pointerId) return
        latestX = move.clientX
        latestY = move.clientY
        if (!request) {
          request = requestAnimationFrame(() => apply(latestX, latestY))
        }
      },
      { signal },
    )
    const finish = (end: PointerEvent) => {
      if (end.pointerId !== event.pointerId) return
      stop()
      if (end.type === 'pointerup') {
        latestX = end.clientX
        latestY = end.clientY
      }
      apply(latestX, latestY)
      if (isOrbiting) {
        setLiveAngle(null)
        setAngle(latestAngle)
      } else if (sheetId) {
        select(sheetId)
      }
    }
    window.addEventListener('pointerup', finish, { signal })
    window.addEventListener('pointercancel', finish, { signal })
    stopDrag.current = stop
  }

  function handleContextMenu(event: React.MouseEvent) {
    event.preventDefault()
    const sheet =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-sheet]')
        : null
    const id = sheet?.dataset.sheet ?? null
    const anchor = sheet ?? container.current
    if (!anchor) return
    if (id !== null) select(id)
    changeSession({
      contextMenu: {
        kind: id === null ? 'stage' : 'box',
        boxId: id,
        source: 'stage',
        point: { x: event.clientX, y: event.clientY },
        anchor,
      },
    })
  }

  const stageStyle = {
    '--scene-scale': String(scale),
  } as React.CSSProperties

  return (
    <div
      ref={container}
      className={styles.view}
      data-part="view-3d"
      data-orbiting={liveAngle ? '' : undefined}
      data-tilt={angle.tilt}
      data-turn={angle.turn}
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      onContextMenu={handleContextMenu}
    >
      <p className={styles.tip}>{text('view3d.tip')}</p>
      <div className={styles.stage} style={stageStyle}>
        <div
          className={styles.world}
          style={{
            width: bounds.right - bounds.left,
            height: bounds.bottom - bounds.top,
            transform: `translate(-50%, -50%) scale(${scale}) rotateX(${angle.tilt}deg) rotateZ(${angle.turn}deg) translateZ(${-stackHeight / 2}px)`,
          }}
        >
          <div className={styles.floor} />
          {ordered.map((stacked, index) => {
            const edges = geometry.boxes[stacked.box.id]
            if (!edges) return null
            const { box } = stacked
            const isParent = 'children' in box
            return (
              <div
                key={box.id}
                className={styles.sheet}
                data-sheet={box.id}
                data-color={box.color}
                data-solid={isParent && !box.solid ? undefined : ''}
                data-selected={box.id === selected ? '' : undefined}
                data-order={index}
                style={{
                  left: edges.left - bounds.left,
                  top: edges.top - bounds.top,
                  width: edges.right - edges.left,
                  height: edges.bottom - edges.top,
                  transform: `translateZ(${index * gap}px)`,
                }}
              >
                <div className={styles.name}>{box.name}</div>
                <div className={styles.level}>
                  <RichText message={sheetLevel(stacked)} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
