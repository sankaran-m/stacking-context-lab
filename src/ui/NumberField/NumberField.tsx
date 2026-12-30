import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import { FieldLabel, type FieldLabelProps } from '../Field/FieldLabel.tsx'
import { useLabelDrag } from './use-label-drag.ts'
import styles from '../Field/Field.module.scss'

type NumberFieldProps = FieldLabelProps & {
  value: number | null
  min?: number
  max?: number
  disabled?: boolean
  /** The id of a note about the value. */
  describedBy?: string
  /** How far the label has to be dragged to change the value by 1. */
  pixelsPerStep?: number
} & (
    | {
        /** Applies the value while it is typed, with null while there is no number yet. */
        live: true
        onChange: (value: number | null) => void
      }
    | {
        live?: false
        /** Applies the value after Enter, Tab, a step or a click elsewhere. */
        onChange: (value: number) => void
      }
  )

/** A field for a whole number. It shows what is typed until the value is applied. */
export function NumberField({
  value,
  min = -Infinity,
  max = Infinity,
  disabled,
  describedBy,
  pixelsPerStep = 1,
  live,
  onChange,
  ...label
}: NumberFieldProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [typed, setTyped] = useState<string | null>(null)

  const limit = (number: number) =>
    Math.max(min, Math.min(max, Math.round(number)))
  const read = (text: string) => (/\d/.test(text) ? limit(Number(text)) : null)

  // If a live value changes elsewhere, for example with undo, the typed text is out of date.
  const isTyping = typed !== null && (!live || read(typed) === value)
  const current = isTyping ? read(typed) : value

  function finish() {
    if (!isTyping) return setTyped(null)
    setTyped(null)
    if (!live && current !== null && current !== value) onChange(current)
  }

  function step(by: number) {
    const next = limit((current ?? value ?? 0) + by)
    setTyped(null)
    if (next !== value) onChange(next)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter') return finish()
    const isStep = event.key === 'ArrowUp' || event.key === 'ArrowDown'
    if (!isStep || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    step((event.key === 'ArrowUp' ? 1 : -1) * (event.shiftKey ? 10 : 1))
  }

  useFinishOutside(root, isTyping, finish)

  return (
    <div
      ref={root}
      className={styles.field}
      data-disabled={disabled ? '' : undefined}
    >
      <label
        htmlFor={id}
        className={styles.label}
        data-draggable={disabled ? undefined : ''}
        {...useLabelDrag(pixelsPerStep, step, disabled)}
      >
        <FieldLabel {...label} />
      </label>
      <input
        id={id}
        className={styles.control}
        type="text"
        // The number keys of iPhones have no minus.
        inputMode={min >= 0 ? 'numeric' : 'text'}
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        aria-describedby={describedBy}
        value={isTyping ? typed : (value ?? '')}
        onChange={(event) => {
          const text = event.target.value.replace('\u2212', '-').trim()
          if (!/^-?\d*\.?\d*$/.test(text)) return
          setTyped(text)
          if (live) onChange(read(text))
        }}
        onKeyDown={handleKeyDown}
        onBlur={finish}
      />
    </div>
  )
}

/**
 * Applies a typed value before a press outside the field does anything. Otherwise, a press on
 * another box would select that box first, and the value would be lost.
 */
function useFinishOutside(
  root: React.RefObject<HTMLElement | null>,
  isTyping: boolean,
  finish: () => void,
) {
  const handlePress = useEffectEvent(({ target }: PointerEvent) => {
    if (!(target instanceof Node && root.current?.contains(target))) finish()
  })
  useEffect(() => {
    if (!isTyping) return
    window.addEventListener('pointerdown', handlePress, true)
    return () => window.removeEventListener('pointerdown', handlePress, true)
  }, [isTyping])
}
