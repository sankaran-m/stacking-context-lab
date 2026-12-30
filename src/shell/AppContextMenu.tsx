import { useText } from '../i18n/use-text.ts'
import { changeSession, store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { ContextMenu } from '../ui/ContextMenu/ContextMenu.tsx'
import { buildContextMenuItems, requestRename } from './context-menu-items.ts'

/** Renders the shared context menu for boxes, 3D sheets, layer rows and empty Stage space. */
export function AppContextMenu() {
  const text = useText()
  const request = useApp((state) => state.session.contextMenu)
  // Subscribe to scene/view changes so checked states stay fresh while open.
  useApp((state) => state.scene)
  useApp((state) => state.view.showContexts)
  useApp((state) => state.session.is3d)

  const items = buildContextMenuItems(store.get(), text, (id) => {
    const source = store.get().session.contextMenu?.source ?? 'stage'
    requestRename(id, source)
  })

  return (
    <ContextMenu
      open={request !== null}
      point={request?.point ?? null}
      anchor={request?.anchor ?? null}
      items={items}
      finalFocus={() => {
        if (store.get().session.renameLayerId !== null) return false
        if (document.activeElement?.matches('input[data-field="name"]')) {
          return false
        }
        return request?.anchor ?? true
      }}
      onOpenChange={(open) => {
        if (!open) changeSession({ contextMenu: null })
      }}
    />
  )
}
