import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { assertDefined } from '../engine/assert-defined.ts'
import { isPinned } from '../engine/containing-block.ts'
import type { Vector } from '../engine/geometry.ts'
import { stackBoxes } from '../engine/paint-order.ts'
import type { Handle } from '../engine/resize.ts'
import { findBox } from '../engine/scene.ts'
import { useText } from '../i18n/use-text.ts'
import { useShortcuts } from '../shell/use-shortcuts.ts'
import { deleteBox } from '../state/box-commands.ts'
import { nudge, select } from '../state/commands.ts'
import { changeSession, store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { findBoxId } from './box-elements.ts'
import { DemoBox } from './DemoBox.tsx'
import { explainStaticBox, startMove, startResize } from './gestures.ts'
import { layOutStage, measureStage } from './lay-out-stage.ts'
import { AnchorHint } from './overlay/AnchorHint.tsx'
import { CoveredAreas } from './overlay/CoveredAreas.tsx'
import { MissingParts } from './overlay/MissingParts.tsx'
import { Outline } from './overlay/Outline.tsx'
import { Selection } from './overlay/Selection.tsx'
import { stageShortcuts } from './stage-shortcuts.ts'
import styles from './Stage.module.scss'

/**
 * Draws the scene with real CSS. The frame stands for the browser window and the canvas for the
 * page inside it, so fixed boxes hold still while the canvas scrolls.
 */
export function Stage() {
  const text = useText()
  const scene = useApp((state) => state.scene)
  const selected = useApp((state) => state.view.selected)
  const isMoving = useApp((state) => state.session.gesture === 'move')
  const pointed = useApp((state) => state.session.pointed)
  const frame = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const focused = useRef<string | null>(null)
  const boxes = stackBoxes(scene)
  const selection = selected === null ? undefined : findBox(scene, selected)
  useShortcuts(stageShortcuts)

  const measure = useCallback(() => {
    if (!scroller.current || !canvas.current) return
    changeSession({ geometry: measureStage(scroller.current, canvas.current) })
  }, [])

  useLayoutEffect(() => {
    if (!scroller.current || !canvas.current) return
    changeSession({
      geometry: layOutStage(scene, scroller.current, canvas.current),
      measured: scene,
    })
  }, [scene])

  // Without this, keyboard focus would be lost together with a box that is deleted or undone.
  useLayoutEffect(() => {
    if (focused.current === null || findBox(scene, focused.current)) return
    scroller.current?.focus()
  }, [scene])

  useEffect(() => {
    if (!scroller.current) return
    const observer = new ResizeObserver(measure)
    observer.observe(scroller.current)
    return () => observer.disconnect()
  }, [measure])

  useEffect(() => {
    const element = scroller.current
    if (!element) return
    // React would attach this as a passive listener, which cannot prevent the default action.
    element.addEventListener('wheel', scrollOverPinnedBox, { passive: false })
    return () => element.removeEventListener('wheel', scrollOverPinnedBox)
  }, [])

  const getElements = () => ({
    frame: assertDefined(frame.current, 'frame of the Stage'),
    scroller: assertDefined(scroller.current, 'scroller of the Stage'),
  })

  function handlePointerDown(event: React.PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return
    // A press on the scroller itself is on a scrollbar.
    if (event.target === scroller.current) return
    const id = findBoxId(event.target)
    select(id)
    if (id) startMove(event.nativeEvent, id, getElements())
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    const id = findBoxId(event.target)
    if (!id) return
    if (event.key === 'Escape') {
      select(null)
      scroller.current?.focus()
      return
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      deleteBox(id)
      return
    }
    const direction = directions[event.key]
    if (!direction) return
    event.preventDefault()
    const box = findBox(scene, id)?.box
    if (!box) return
    if (box.position === 'static') return explainStaticBox(id, box.name)
    const distance = event.shiftKey ? 20 : 4
    nudge(id, { x: direction.x * distance, y: direction.y * distance })
  }

  const underPointer =
    pointed === null || pointed === selected
      ? undefined
      : findBox(scene, pointed)
  const isPointedPinned =
    underPointer !== undefined &&
    isPinned(underPointer.box, underPointer.parent)
  const pointedOutline = underPointer && (
    <Outline id={underPointer.box.id} pinned={isPointedPinned} part="pointed" />
  )
  const isSelectionPinned =
    selection !== undefined && isPinned(selection.box, selection.parent)
  const outline = selection && (
    <>
      <AnchorHint found={selection} pinned={isSelectionPinned} />
      <CoveredAreas pinned={isSelectionPinned} />
      <MissingParts pinned={isSelectionPinned} />
      <Selection
        box={selection.box}
        pinned={isSelectionPinned}
        onPull={(event: PointerEvent, handle: Handle) =>
          startResize(event, selection.box.id, handle, getElements())
        }
      />
    </>
  )

  return (
    <div
      ref={frame}
      className={styles.frame}
      data-part="frame"
      data-moving={isMoving ? '' : undefined}
      data-shortcuts
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Handles events of the boxes inside, which can all be reached with a keyboard. */}
      <div
        ref={scroller}
        className={styles.scroller}
        data-part="scroller"
        role="region"
        aria-label={text('stage.region')}
        tabIndex={0}
        onScroll={measure}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          const id = findBoxId(event.target)
          focused.current = id
          if (id) select(id)
        }}
        onBlur={() => {
          focused.current = null
        }}
      >
        <div
          ref={canvas}
          className={styles.canvas}
          data-part="canvas"
          data-display={scene.display}
        >
          {boxes
            .filter((stacked) => !stacked.parent)
            .map((stacked) => (
              <DemoBox key={stacked.box.id} stacked={stacked} boxes={boxes} />
            ))}
        </div>
        {!isPointedPinned && pointedOutline}
        {!isSelectionPinned && outline}
      </div>
      {isPointedPinned && pointedOutline}
      {isSelectionPinned && outline}
    </div>
  )
}

const directions: Record<string, Vector> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

/** The browser does not scroll the Stage when the pointer is over a box that holds still. */
function scrollOverPinnedBox(event: WheelEvent) {
  const scroller = event.currentTarget
  const id = findBoxId(event.target)
  if (id === null || !(scroller instanceof Element)) return
  const found = findBox(store.get().scene, id)
  if (!found || event.ctrlKey || !isPinned(found.box, found.parent)) return
  event.preventDefault()
  const unit = [1, 16, scroller.clientHeight][event.deltaMode] ?? 1
  scroller.scrollBy({
    left: event.deltaX * unit,
    top: event.deltaY * unit,
    behavior: 'instant',
  })
}
