import type { Vector } from '../engine/geometry.ts'

export interface PointerMove {
  /** How far the pointer is from where it started. */
  pointer: Vector
  /** How far the Stage has scrolled since then. */
  scrolled: Vector
  shiftKey: boolean
}

/**
 * Follows the pointer until it is released, with at most one update for each frame drawn.
 * Returns a function that stops it early, without calling `onEnd`.
 */
export function trackPointer(
  start: PointerEvent,
  scroller: Element,
  onMove: (move: PointerMove) => void,
  onEnd: () => void,
): () => void {
  const startLeft = scroller.scrollLeft
  const startTop = scroller.scrollTop
  let latest = start
  let request = 0

  function update() {
    request = 0
    onMove({
      pointer: {
        x: latest.clientX - start.clientX,
        y: latest.clientY - start.clientY,
      },
      scrolled: {
        x: scroller.scrollLeft - startLeft,
        y: scroller.scrollTop - startTop,
      },
      shiftKey: latest.shiftKey,
    })
  }
  function schedule() {
    request ||= requestAnimationFrame(update)
  }
  function handleMove(event: PointerEvent) {
    if (event.pointerId !== start.pointerId) return
    latest = event
    schedule()
  }
  function stop() {
    listeners.abort()
    cancelAnimationFrame(request)
  }
  function handleEnd(event: PointerEvent) {
    if (event.pointerId !== start.pointerId) return
    stop()
    // A cancelled pointer has no useful position, so the last one counts.
    if (event.type === 'pointerup') latest = event
    update()
    onEnd()
  }

  const listeners = new AbortController()
  const { signal } = listeners
  window.addEventListener('pointermove', handleMove, { signal })
  window.addEventListener('pointerup', handleEnd, { signal })
  window.addEventListener('pointercancel', handleEnd, { signal })
  scroller.addEventListener('scroll', schedule, { signal })
  return stop
}
