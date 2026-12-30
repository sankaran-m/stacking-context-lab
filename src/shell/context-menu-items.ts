import { hasChildren } from '../engine/relocate.ts'
import { findBox, topLayers } from '../engine/scene.ts'
import type { Message } from '../i18n/message.ts'
import {
  addBox,
  addChild,
  deleteBox,
  duplicateBox,
  moveLayer,
  reorderBox,
} from '../state/box-commands.ts'
import { setPortal, setTopLayer } from '../state/property-commands.ts'
import { resetScene } from '../state/scene-commands.ts'
import { changeSession, changeView, type AppState } from '../state/store.ts'
import { toggle3d, toggleContexts } from '../state/view-commands.ts'
import type { MenuEntry } from '../ui/ContextMenu/ContextMenu.tsx'
import { isNarrow } from './use-window.ts'

type Translate = (message: Message['key']) => string

export function buildContextMenuItems(
  state: AppState,
  text: Translate,
  onStartRename: (id: string) => void,
): MenuEntry[] {
  const request = state.session.contextMenu
  if (!request) return []
  if (request.kind === 'stage' || request.boxId === null) {
    return buildStageMenuItems(state, text)
  }
  return buildBoxMenuItems(state, request.boxId, text, onStartRename)
}

function buildStageMenuItems(state: AppState, text: Translate): MenuEntry[] {
  return [
    {
      type: 'item',
      id: 'add-box',
      label: text('stage.addBox'),
      icon: 'box',
      onSelect: addBox,
    },
    {
      type: 'checkbox',
      id: 'show-contexts',
      label: text('stage.showContexts'),
      checked: state.view.showContexts,
      disabled: state.session.is3d,
      onSelect: toggleContexts,
    },
    {
      type: 'item',
      id: 'toggle-3d',
      label: text(
        state.session.is3d
          ? 'contextMenu.switchTo2d'
          : 'contextMenu.switchTo3d',
      ),
      onSelect: toggle3d,
    },
    { type: 'separator', id: 'stage-sep' },
    {
      type: 'item',
      id: 'reset',
      label: text('shell.reset'),
      icon: 'reset',
      onSelect: resetScene,
    },
  ]
}

function buildBoxMenuItems(
  state: AppState,
  id: string,
  text: Translate,
  onStartRename: (id: string) => void,
): MenuEntry[] {
  const { scene } = state
  const found = findBox(scene, id)
  if (!found) return []
  const { box, parent } = found
  const siblings = parent ? parent.children : scene.boxes
  const index = siblings.findIndex((item) => item.id === id)
  const targetParents = scene.boxes.filter(
    (other) => other.id !== id && other.id !== parent?.id,
  )
  const canMoveInto = !hasChildren(box) && targetParents.length > 0

  return [
    ...(!parent
      ? [
          {
            type: 'item' as const,
            id: 'add-child',
            label: text('layers.addChild'),
            icon: 'child' as const,
            onSelect: () => addChild(id),
          },
        ]
      : []),
    {
      type: 'item',
      id: 'duplicate',
      label: text('properties.duplicate'),
      icon: 'copy',
      onSelect: () => void duplicateBox(id),
    },
    {
      type: 'item',
      id: 'rename',
      label: text('contextMenu.rename'),
      onSelect: () => onStartRename(id),
    },
    { type: 'separator', id: 'edit-sep' },
    {
      type: 'item',
      id: 'move-earlier',
      label: text('properties.moveEarlier'),
      icon: 'up',
      disabled: index <= 0,
      onSelect: () => reorderBox(id, -1),
    },
    {
      type: 'item',
      id: 'move-later',
      label: text('properties.moveLater'),
      icon: 'down',
      disabled: index >= siblings.length - 1,
      onSelect: () => reorderBox(id, 1),
    },
    ...(parent
      ? [
          {
            type: 'item' as const,
            id: 'move-to-stage',
            label: text('contextMenu.moveToStage'),
            onSelect: () => moveLayer(id, { side: 'inside', target: null }),
          },
        ]
      : []),
    ...(targetParents.length > 0
      ? [
          {
            type: 'submenu' as const,
            id: 'move-into',
            label: text('contextMenu.moveInto'),
            disabled: !canMoveInto,
            items: targetParents.map((target) => ({
              type: 'item' as const,
              id: `into-${target.id}`,
              label: target.name,
              translate: 'no' as const,
              onSelect: () =>
                moveLayer(id, { side: 'inside', target: target.id }),
            })),
          },
        ]
      : []),
    {
      type: 'submenu',
      id: 'top-layer',
      label: text('topLayer.field'),
      items: [
        {
          type: 'checkbox',
          id: 'top-layer-off',
          label: text('topLayer.off'),
          checked: box.topLayer === null,
          onSelect: () => setTopLayer(id, null),
        },
        ...topLayers.map((mode) => ({
          type: 'checkbox' as const,
          id: `top-layer-${mode}`,
          label: mode,
          translate: 'no' as const,
          checked: box.topLayer === mode,
          onSelect: () => setTopLayer(id, mode),
        })),
      ],
    },
    ...(parent
      ? [
          {
            type: 'checkbox' as const,
            id: 'portal',
            label: text('portal.field'),
            checked: Boolean(box.portal) && box.topLayer === null,
            disabled: box.topLayer !== null,
            onSelect: () => setPortal(id, !box.portal),
          },
        ]
      : []),
    { type: 'separator', id: 'delete-sep' },
    {
      type: 'item',
      id: 'delete',
      label: text('properties.delete'),
      icon: 'trash',
      destructive: true,
      onSelect: () => deleteBox(id),
    },
  ]
}

export function requestRename(id: string, source: 'stage' | 'layers') {
  if (source === 'layers') {
    changeSession({ renameLayerId: id })
    return
  }
  if (isNarrow()) changeView({ tab: 'properties' })
  requestAnimationFrame(() => {
    const input = document.querySelector<HTMLInputElement>(
      'input[data-field="name"]',
    )
    input?.focus()
    input?.select()
  })
}
