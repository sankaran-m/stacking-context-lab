import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import { assertDefined } from '../engine/assert-defined.ts'
import { isPinned } from '../engine/containing-block.ts'
import type { Vector } from '../engine/geometry.ts'
import { stackBoxes } from '../engine/paint-order.ts'
import type { Handle } from '../engine/resize.ts'
import {
  findBox,
  isPortaled,
  type ChildBox,
  type ParentBox,
} from '../engine/scene.ts'
import { useText } from '../i18n/use-text.ts'
import { fileOf } from '../scenes/scene-files.ts'
import { useShortcuts } from '../shell/use-shortcuts.ts'
import { deleteBox } from '../state/box-commands.ts'
import { nudge, select } from '../state/commands.ts'
import { changeSession, store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import {
  effectiveZoom,
  setFitZoom,
  zoomByWheel,
} from '../state/view-commands.ts'
import { findBoxId, focusBox } from './box-elements.ts'
import { DemoBox } from './DemoBox.tsx'
import { explainStaticBox, startMove, startResize } from './gestures.ts'
import {
  layOutStage,
  measureStage,
  type StageElements,
} from './lay-out-stage.ts'
import { AnchorHint } from './overlay/AnchorHint.tsx'
import { ContextOutlines } from './overlay/ContextOutlines.tsx'
import { CoveredAreas } from './overlay/CoveredAreas.tsx'
import { MissingParts } from './overlay/MissingParts.tsx'
import { Outline } from './overlay/Outline.tsx'
import { Selection } from './overlay/Selection.tsx'
import { Scene3d } from './scene3d/Scene3d.tsx'
import { stageShortcuts } from './stage-shortcuts.ts'
import styles from './Stage.module.scss'

/**
 * Draws the scene with real CSS. The frame stands for the browser window and the canvas for the
 * page inside it, so fixed boxes hold still while the canvas scrolls. A box in the real top layer
 * would cover the lab itself, so the lab draws it last in the frame, where it looks the same.
 */
export function Stage() {
  const text = useText()
  const scene = useApp((state) => state.scene)
  const selected = useApp((state) => state.view.selected)
  const showContexts = useApp((state) => state.view.showContexts)
  const zoom = useApp(effectiveZoom)
  const is3d = useApp((state) => state.session.is3d)
  const isMoving = useApp((state) => state.session.gesture === 'move')
  const pointed = useApp((state) => state.session.pointed)
  const scale = zoom / 100
  const frame = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const focused = useRef<string | null>(null)
  const boxes = stackBoxes(scene)
  const selection = selected === null ? undefined : findBox(scene, selected)
  useShortcuts(stageShortcuts)

  const getElements = useCallback(
    (): StageElements => ({
      frame: assertDefined(frame.current, 'frame of the Stage'),
      scroller: assertDefined(scroller.current, 'scroller of the Stage'),
      canvas: assertDefined(canvas.current, 'canvas of the Stage'),
    }),
    [],
  )
  const measure = useCallback(() => {
    const currentScale = effectiveZoom(store.get()) / 100
    changeSession({ geometry: measureStage(getElements(), currentScale) })
  }, [getElements])

  useLayoutEffect(() => {
    const { frame, scroller } = getElements()
    const fitArea = frame.parentElement ?? scroller
    const { width, height } = fitArea.getBoundingClientRect()
    setFitZoom({ width, height }, fileOf(scene).fit)
  }, [scene, getElements])

  useLayoutEffect(() => {
    const geometry = layOutStage(scene, getElements(), scale)
    changeSession({ geometry, measured: scene })
  }, [scene, scale, getElements])

  // Without this, keyboard focus would be lost together with a box that is deleted or undone. A
  // box that enters or leaves the top layer gets a new element.
  useLayoutEffect(() => {
    const id = focused.current
    if (id === null || findBoxId(document.activeElement) === id) return
    if (findBox(scene, id)) focusBox(id, { preventScroll: true })
    else scroller.current?.focus()
  }, [scene])

  useEffect(() => {
    const { frame, scroller } = getElements()
    const fitArea = frame.parentElement ?? scroller
    const fitObserver = new ResizeObserver(() => {
      const { width, height } = fitArea.getBoundingClientRect()
      setFitZoom({ width, height }, fileOf(store.get().scene).fit)
    })
    fitObserver.observe(fitArea)
    const measureObserver = new ResizeObserver(measure)
    measureObserver.observe(scroller)
    return () => {
      fitObserver.disconnect()
      measureObserver.disconnect()
    }
  }, [measure, getElements])

  useEffect(() => {
    const { frame, scroller } = getElements()
    const listeners = new AbortController()
    // React would attach this as a passive listener, which cannot prevent the default action.
    frame.addEventListener('wheel', (event) => handleWheel(event, scroller), {
      passive: false,
      signal: listeners.signal,
    })
    return () => listeners.abort()
  }, [getElements])

  function handlePointerDown(event: React.PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return
    // A press on the scroller itself is on a scrollbar.
    if (event.target === scroller.current) return
    const id = findBoxId(event.target)
    select(id)
    if (id) startMove(event.nativeEvent, id, getElements())
  }

  function handleContextMenu(event: React.MouseEvent) {
    if (store.get().session.gesture !== null) return
    event.preventDefault()
    const id = findBoxId(event.target)
    if (id !== null) select(id)
    const anchor =
      event.target instanceof Element
        ? (event.target.closest<HTMLElement>('[data-box]') ??
          getElements().scroller)
        : getElements().scroller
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

  function handleKeyDown(event: React.KeyboardEvent) {
    if (
      event.key === 'ContextMenu' ||
      (event.shiftKey && event.key === 'F10')
    ) {
      event.preventDefault()
      const id = findBoxId(event.target)
      const anchor =
        event.target instanceof HTMLElement
          ? event.target
          : getElements().scroller
      if (id !== null) select(id)
      changeSession({
        contextMenu: {
          kind: id === null ? 'stage' : 'box',
          boxId: id,
          source: 'stage',
          point: null,
          anchor,
        },
      })
      return
    }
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

  const inTopLayer = boxes.filter(({ box }) => box.topLayer)
  // A box in the top layer would cover the outline of a box that scrolls with the canvas.
  const isDrawnOnFrame = (box: ChildBox, parent: ParentBox | null) =>
    inTopLayer.length > 0 || isPinned(box, parent)

  const underPointer =
    pointed === null || pointed === selected
      ? undefined
      : findBox(scene, pointed)
  const isPointedPinned =
    underPointer !== undefined &&
    isDrawnOnFrame(underPointer.box, underPointer.parent)
  const pointedOutline = underPointer && (
    <Outline id={underPointer.box.id} pinned={isPointedPinned} part="pointed" />
  )
  const isSelectionPinned =
    selection !== undefined && isDrawnOnFrame(selection.box, selection.parent)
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

  const frameStyle =
    zoom === 100
      ? undefined
      : ({
          width: `${100 / scale}%`,
          height: `${100 / scale}%`,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
          '--zoom': String(scale),
        } as React.CSSProperties)

  return (
    <>
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Handles events of the boxes inside, which can all be reached with a keyboard. */}
      <div
        ref={frame}
        className={styles.frame}
        style={frameStyle}
        data-part="frame"
        data-zoom={zoom}
        data-moving={isMoving ? '' : undefined}
        data-shortcuts
        inert={is3d}
        onPointerDown={handlePointerDown}
        onContextMenu={handleContextMenu}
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
          ref={scroller}
          className={styles.scroller}
          data-part="scroller"
          role="region"
          aria-label={text('stage.region')}
          tabIndex={0}
          onScroll={measure}
        >
          <div
            ref={canvas}
            className={styles.canvas}
            data-part="canvas"
            data-display={scene.display}
          >
            {boxes
              .filter(({ box, parent }) => !parent && !box.topLayer)
              .map((stacked) => (
                <DemoBox key={stacked.box.id} stacked={stacked} boxes={boxes} />
              ))}
            {boxes
              .filter(({ box, parent }) => parent && isPortaled(box))
              .map((stacked) => (
                <DemoBox key={stacked.box.id} stacked={stacked} boxes={boxes} />
              ))}
          </div>
          {showContexts && (
            <ContextOutlines
              boxes={boxes}
              inFrame={inTopLayer.length > 0}
              pinned={false}
            />
          )}
          {!isPointedPinned && pointedOutline}
          {!isSelectionPinned && outline}
        </div>
        {inTopLayer.map((stacked) => (
          <Fragment key={stacked.box.id}>
            {stacked.box.topLayer === 'dialog' && (
              <div className={styles.backdrop} data-part="backdrop" />
            )}
            <DemoBox stacked={stacked} boxes={boxes} />
          </Fragment>
        ))}
        {showContexts && (
          <ContextOutlines
            boxes={boxes}
            inFrame={inTopLayer.length > 0}
            pinned
          />
        )}
        {isPointedPinned && pointedOutline}
        {isSelectionPinned && outline}
      </div>
      {is3d && <Scene3d />}
    </>
  )
}

const directions: Record<string, Vector> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

function handleWheel(event: WheelEvent, scroller: Element) {
  if (store.get().session.is3d) return
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault()
    const unit = [1, 16, scroller.clientHeight][event.deltaMode] ?? 1
    zoomByWheel(event.deltaY * unit)
    return
  }
  scrollOverPinnedBox(event, scroller)
}

/** The browser does not scroll the Stage when the pointer is over a box that holds still. */
function scrollOverPinnedBox(event: WheelEvent, scroller: Element) {
  const id = findBoxId(event.target)
  if (id === null) return
  const found = findBox(store.get().scene, id)
  if (!found || !isPinned(found.box, found.parent)) return
  event.preventDefault()
  const unit = [1, 16, scroller.clientHeight][event.deltaMode] ?? 1
  scroller.scrollBy({
    left: event.deltaX * unit,
    top: event.deltaY * unit,
    behavior: 'instant',
  })
}
