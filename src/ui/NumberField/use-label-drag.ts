import { useRef } from 'react'

/** A press on a label only becomes a drag once the pointer has travelled this far. */
const dragDistance = 3

/** Lets people drag the label of a number sideways to change it, ten times faster with Shift. */
export function useLabelDrag(
  pixelsPerStep: number,
  onStep: (by: number) => void,
  disabled = false,
): React.ComponentProps<'label'> {
  const drag = useRef({ x: 0, travelled: 0, steps: 0, isActive: false })
  // A click follows every press. After a drag, it must not move focus into the field.
  const isClickBlocked = useRef(false)

  return {
    onPointerDown(event) {
      isClickBlocked.current = false
      if (disabled || event.button !== 0 || !event.isPrimary) return
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = {
        x: event.clientX,
        travelled: 0,
        steps: 0,
        isActive: true,
      }
    },
    onPointerMove(event) {
      const { current } = drag
      if (!current.isActive) return
      const distance = event.clientX - current.x
      if (!isClickBlocked.current && Math.abs(distance) < dragDistance) return
      isClickBlocked.current = true
      current.x = event.clientX
      current.travelled += distance * (event.shiftKey ? 10 : 1)
      const steps = Math.round(current.travelled / pixelsPerStep)
      const by = steps - current.steps
      current.steps = steps
      if (by !== 0) onStep(by)
    },
    onLostPointerCapture() {
      drag.current.isActive = false
    },
    onClick(event) {
      if (isClickBlocked.current) event.preventDefault()
    },
  }
}
