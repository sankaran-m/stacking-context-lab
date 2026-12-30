import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { listLayers } from '../../engine/layers.ts'
import { findPlace, type Place } from '../../engine/relocate.ts'
import { useText } from '../../i18n/use-text.ts'
import type { Shortcut } from '../../shell/shortcuts.ts'
import { useShortcuts } from '../../shell/use-shortcuts.ts'
import { revealBox } from '../../stage/reveal-box.ts'
import { deleteBox, moveLayer } from '../../state/box-commands.ts'
import { fold, select } from '../../state/commands.ts'
import { changeSession, store } from '../../state/store.ts'
import { useApp } from '../../state/use-app.ts'
import { Icon } from '../../ui/Icon/Icon.tsx'
import { Tooltip } from '../../ui/Tooltip/Tooltip.tsx'
import { LayerRow } from './LayerRow.tsx'
import { stepInTree } from './tree-keys.ts'
import row from './LayerRow.module.scss'
import styles from './LayerTree.module.scss'

/** Listed for help. The tree handles its keys itself. */
const treeShortcuts: Shortcut[] = [{ label: 'shortcut.rename', keys: ['F2'] }]

/**
 * Every box in DOM order. The rows are siblings with a level, not nested lists, so keys and
 * drop places follow what is on screen.
 */
export function LayerTree() {
  useShortcuts(treeShortcuts)
  const text = useText()
  const scene = useApp((state) => state.scene)
  const selected = useApp((state) => state.view.selected)
  const folded = useApp((state) => state.view.folded)
  const renaming = useApp((state) => state.session.renameLayerId)
  const setRenaming = useCallback(
    (id: string | null) => changeSession({ renameLayerId: id }),
    [],
  )
  const [dragged, setDragged] = useState<string | null>(null)
  const [place, setPlace] = useState<Place | null>(null)
  const tree = useRef<HTMLDivElement>(null)
  const hasFocus = useRef(false)
  const layers = listLayers(scene, folded)
  const line = place && lineFor(place, layers)

  // Keyboard focus follows the selection, also when the row that had it is gone.
  useLayoutEffect(() => {
    const current = findRow(tree.current, selected)
    current?.scrollIntoView({ block: 'nearest' })
    if (hasFocus.current && renaming === null) current?.focus()
  }, [selected, renaming])

  const stopRenaming = useCallback(() => setRenaming(null), [setRenaming])

  function choose(id: string | null) {
    select(id)
    if (id !== null) revealBox(id)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.target instanceof HTMLInputElement) return
    if (
      event.key === 'ContextMenu' ||
      (event.shiftKey && event.key === 'F10')
    ) {
      event.preventDefault()
      const anchor = findRow(tree.current, selected)
      if (!anchor) return
      changeSession({
        contextMenu: {
          kind: selected === null ? 'stage' : 'box',
          boxId: selected,
          source: 'layers',
          point: null,
          anchor,
        },
      })
      return
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = stepInTree(layers, selected, event.key)
    if (step) {
      event.preventDefault()
      if ('select' in step) choose(step.select)
      else fold(step.fold, step.isFolded)
      return
    }
    if (selected === null) return
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      deleteBox(selected)
    } else if (event.key === 'F2' || event.key === 'Enter') {
      event.preventDefault()
      setRenaming(selected)
    }
  }

  function handleDragOver(event: React.DragEvent) {
    const element = findRowElement(event.target)
    if (!dragged || !element) return setPlace(null)
    const { top, height } = element.getBoundingClientRect()
    const next = findPlace(
      scene,
      dragged,
      readId(element),
      (event.clientY - top) / height,
    )
    setPlace(next)
    if (!next) return
    // Tells the browser that the row can be dropped here.
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }

  function handleDrop(event: React.DragEvent) {
    event.preventDefault()
    if (dragged && place) moveLayer(dragged, place)
    stopDragging()
  }

  function stopDragging() {
    setDragged(null)
    setPlace(null)
  }

  return (
    <div
      ref={tree}
      className={styles.tree}
      role="tree"
      aria-label={text('layers.tree')}
      tabIndex={-1}
      data-shortcuts
      onFocus={() => (hasFocus.current = true)}
      onBlur={() => (hasFocus.current = false)}
      onMouseDown={(event) => {
        // The buttons in a row are for the mouse. Keyboard focus stays on the row.
        if (event.target instanceof Element && event.target.closest('button'))
          event.preventDefault()
      }}
      onClick={(event) => {
        const element = findRowElement(event.target)
        if (element && !isControl(event.target)) choose(readId(element))
      }}
      onDoubleClick={(event) => {
        const element = findRowElement(event.target)
        if (element && !isControl(event.target)) setRenaming(readId(element))
      }}
      onContextMenu={(event) => {
        const element = findRowElement(event.target)
        if (!element) return
        event.preventDefault()
        const id = readId(element)
        if (id !== null) select(id)
        changeSession({
          contextMenu: {
            kind: id === null ? 'stage' : 'box',
            boxId: id,
            source: 'layers',
            point: { x: event.clientX, y: event.clientY },
            anchor: element,
          },
        })
      }}
      onKeyDown={handleKeyDown}
      onPointerOver={(event) => {
        if (event.pointerType === 'touch') return
        const element = findRowElement(event.target)
        point(element && readId(element))
      }}
      onPointerLeave={() => point(null)}
      onDragStart={(event) => {
        const element = findRowElement(event.target)
        const id = element && readId(element)
        if (!id) return
        // Firefox only starts a drag that carries data. No text field accepts this type.
        event.dataTransfer.setData('application/x-layer', id)
        event.dataTransfer.effectAllowed = 'move'
        setDragged(id)
      }}
      onDragOver={handleDragOver}
      onDragLeave={(event) => {
        const next = event.relatedTarget
        if (!(next instanceof Node && tree.current?.contains(next)))
          setPlace(null)
      }}
      onDrop={handleDrop}
      onDragEnd={stopDragging}
    >
      <div
        className={row.row}
        role="treeitem"
        aria-level={1}
        aria-posinset={1}
        aria-setsize={1}
        aria-selected={selected === null}
        tabIndex={selected === null ? 0 : -1}
        data-layer=""
        data-drop={place?.target === null ? 'inside' : undefined}
      >
        <Tooltip text={text('layers.rootContext')}>
          <span className={row.context}>
            <Icon name="layers" />
          </span>
        </Tooltip>
        <span className={row.name}>{text('stage.name')}</span>
        <span className={row.values} translate="no">
          {scene.display}
        </span>
      </div>
      {layers.map((layer) => (
        <LayerRow
          key={layer.id}
          layer={layer}
          isSelected={layer.id === selected}
          isRenaming={layer.id === renaming}
          isDragged={layer.id === dragged}
          drop={line?.at === layer.id ? line.kind : undefined}
          onRenamed={stopRenaming}
        />
      ))}
    </div>
  )
}

/** Where a drop shows. After an open box means after its last child. */
export type DropLine = 'before' | 'after' | 'inside' | 'afterParent'

function lineFor(
  { side, target }: Place,
  layers: ReturnType<typeof listLayers>,
): { at: string; kind: DropLine } | null {
  if (target === null) return null
  const lastChild = layers.findLast(({ parent }) => parent?.id === target)
  return side === 'after' && lastChild
    ? { at: lastChild.id, kind: 'afterParent' }
    : { at: target, kind: side }
}

const findRowElement = (target: EventTarget) =>
  target instanceof Element ? target.closest<HTMLElement>('[data-layer]') : null

/** The id of the box, or null for the row of the Stage. */
const readId = (element: HTMLElement) => element.dataset.layer || null

const findRow = (tree: HTMLElement | null, id: string | null) =>
  tree?.querySelector<HTMLElement>(`[data-layer="${CSS.escape(id ?? '')}"]`)

const isControl = (target: EventTarget) =>
  target instanceof Element && target.closest('button, input') !== null

function point(id: string | null) {
  if (store.get().session.pointed !== id) changeSession({ pointed: id })
}
