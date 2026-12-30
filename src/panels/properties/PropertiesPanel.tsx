import { findBox } from '../../engine/scene.ts'
import { useApp } from '../../state/use-app.ts'
import { Identity } from './Identity.tsx'
import { Layout } from './Layout.tsx'
import { Stacking } from './Stacking.tsx'
import { StageProperties } from './StageProperties.tsx'

export function PropertiesPanel() {
  const scene = useApp((state) => state.scene)
  const selected = useApp((state) => state.view.selected)
  const found = selected === null ? undefined : findBox(scene, selected)
  if (!found) return <StageProperties display={scene.display} />
  return (
    <>
      <Identity scene={scene} found={found} />
      <Stacking scene={scene} found={found} />
      <Layout found={found} />
    </>
  )
}
