import { useEffect, useLayoutEffect, useRef } from 'react'
import { isPinned } from '../engine/containing-block.ts'
import { stackBoxes } from '../engine/paint-order.ts'
import { findBox } from '../engine/scene.ts'
import { useText } from '../i18n/use-text.ts'
import { store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { DemoBox } from './DemoBox.tsx'
import { measureStage } from './measure-stage.ts'
import styles from './Stage.module.scss'

/**
 * Draws the scene with real CSS. The frame stands for the browser window and the canvas for the
 * page inside it, so fixed boxes hold still while the canvas scrolls.
 */
export function Stage() {
  const text = useText()
  const scene = useApp((state) => state.scene)
  const scroller = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const boxes = stackBoxes(scene)

  function measure() {
    if (!scroller.current || !canvas.current) return
    const geometry = measureStage(scroller.current, canvas.current)
    store.set({ session: { ...store.get().session, geometry } })
  }

  useLayoutEffect(measure, [scene])

  useEffect(() => {
    const observer = new ResizeObserver(measure)
    observer.observe(scroller.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = scroller.current!
    // React would attach this as a passive listener, which cannot prevent the default action.
    element.addEventListener('wheel', scrollOverPinnedBox, { passive: false })
    return () => element.removeEventListener('wheel', scrollOverPinnedBox)
  }, [])

  return (
    <div className={styles.frame} data-part="frame">
      <div
        ref={scroller}
        className={styles.scroller}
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
            .filter((stacked) => !stacked.parent)
            .map((stacked) => (
              <DemoBox key={stacked.box.id} stacked={stacked} boxes={boxes} />
            ))}
        </div>
      </div>
    </div>
  )
}

/** The browser does not scroll the Stage when the pointer is over a box that holds still. */
function scrollOverPinnedBox(event: WheelEvent) {
  const element = (event.target as Element).closest('[data-box]')
  const found = findBox(
    store.get().scene,
    element?.getAttribute('data-box') ?? '',
  )
  if (!found || event.ctrlKey || !isPinned(found.box, found.parent)) return
  event.preventDefault()
  const scroller = event.currentTarget as Element
  const unit = [1, 16, scroller.clientHeight][event.deltaMode] ?? 1
  scroller.scrollBy({
    left: event.deltaX * unit,
    top: event.deltaY * unit,
    behavior: 'instant',
  })
}
