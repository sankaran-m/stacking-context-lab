import { useState } from 'react'
import { maxNameLength } from '../engine/scene.ts'
import { rename, toName } from '../state/box-commands.ts'

/**
 * For a text field that renames a box on each key press. The field keeps what was typed, such as
 * nothing at all, until the name changes somewhere else, for example with undo.
 */
export function useNameField(id: string, name: string) {
  const [typed, setTyped] = useState(name)
  return {
    field: {
      value: toName(typed) === name ? typed : name,
      maxLength: maxNameLength,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        setTyped(event.target.value)
        rename(id, event.target.value)
      },
    },
    /** Shows the name the box really has, when typing is over. */
    showName: () => setTyped(name),
  }
}
