import { askAbout } from '../engine/questions.ts'
import { plainParent, type ChildBox, type ParentBox } from '../engine/scene.ts'
import type { SceneFile } from './scene-file.ts'

const parentDefaults = { ...plainParent, stickyTop: 0, topLayer: null }

const modal: ChildBox = {
  id: 'modal',
  name: 'Modal',
  color: 'purple',
  position: 'fixed',
  zIndex: 9999,
  x: 190,
  y: 74,
  width: 260,
  height: 190,
  stickyTop: 0,
  topLayer: null,
}

const section = {
  ...parentDefaults,
  color: 'gray',
  position: 'static',
  zIndex: null,
  x: 0,
  y: 0,
  width: 600,
  height: 240,
} satisfies Partial<ParentBox>

/** A modal with a huge z-index that still ends up behind the header. */
export const zIndexTrap: SceneFile = {
  title: 'scene.zIndexTrap.title',
  introduction: {
    lead: 'scene.zIndexTrap.lead',
    detail: 'scene.zIndexTrap.detail',
  },
  solved: {
    lead: 'scene.zIndexTrap.solvedLead',
    detail: 'scene.zIndexTrap.solvedDetail',
  },
  isSolved: (scene) => askAbout(scene).isFrontToBack('modal', 'header'),
  selected: modal.id,
  fit: { width: 680, height: 480 },
  scene: {
    file: 'z-index-trap',
    display: 'block',
    boxes: [
      {
        ...parentDefaults,
        id: 'header',
        name: 'Header',
        color: 'blue',
        position: 'fixed',
        zIndex: 10,
        x: 40,
        y: 24,
        width: 600,
        height: 96,
      },
      {
        ...parentDefaults,
        id: 'card',
        name: 'Card',
        color: 'amber',
        position: 'relative',
        zIndex: 1,
        x: 0,
        y: 110,
        width: 350,
        height: 290,
        children: [modal],
      },
      { ...section, id: 'section-1', name: 'Section 1' },
      { ...section, id: 'section-2', name: 'Section 2' },
    ],
  },
}
