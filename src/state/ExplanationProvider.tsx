import { explain } from '../engine/explanation.ts'
import { findBox } from '../engine/scene.ts'
import { ExplanationContext } from './explanation-context.ts'
import { useApp } from './use-app.ts'

/** Explains the selected box once, so the panel, the Stage and screen readers always agree. */
export function ExplanationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const scene = useApp((state) => state.session.measured)
  const geometry = useApp((state) => state.session.geometry)
  const selected = useApp((state) => state.view.selected)
  const explanation =
    scene && geometry && selected !== null && findBox(scene, selected)
      ? explain(scene, geometry, selected)
      : null
  return <ExplanationContext value={explanation}>{children}</ExplanationContext>
}
