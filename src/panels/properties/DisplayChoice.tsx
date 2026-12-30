import { displays, type Display } from '../../engine/scene.ts'
import { setDisplay } from '../../state/property-commands.ts'
import { ChoiceField } from './ChoiceField.tsx'

interface DisplayChoiceProps {
  /** null is the Stage. */
  id: string | null
  value: Display
  label: string
}

export function DisplayChoice({ id, value, label }: DisplayChoiceProps) {
  return (
    <ChoiceField
      property="display"
      label={label}
      values={displays}
      value={value}
      onChange={(display) => setDisplay(id, display)}
    />
  )
}
