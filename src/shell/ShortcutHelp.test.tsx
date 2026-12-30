import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { renderApp } from '../test/render-app.tsx'
import { changeSession } from '../state/store.ts'
import { NumberField } from '../ui/NumberField/NumberField.tsx'
import { ShortcutHelp } from './ShortcutHelp.tsx'
import { isMac, type Shortcut } from './shortcuts.ts'
import { useShortcuts } from './use-shortcuts.ts'

const ctrl = isMac ? 'Meta' : 'Control'
const togglePanels = `{${ctrl}>}\\{/${ctrl}}`
const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
const helpButton = page.getByRole('button', { name: 'Keyboard shortcuts' })
const layers = page.getByRole('region', { name: 'Layers' })

const run = { undo: vi.fn(), redo: vi.fn(), contexts: vi.fn() }
const shortcuts: Shortcut[] = [
  {
    label: 'shortcut.showContexts',
    keys: ['O'],
    actions: { O: run.contexts },
  },
  {
    label: 'shortcut.undoRedo',
    keys: ['Ctrl Z', 'Ctrl Shift Z'],
    actions: { 'Ctrl Z': run.undo, 'Ctrl Shift Z': run.redo },
  },
  { label: 'shortcut.moveFar', keys: ['Shift Arrows'] },
]

function Example() {
  useShortcuts(shortcuts)
  return (
    <>
      <div data-shortcuts tabIndex={0} aria-label="Stage" role="group">
        <input aria-label="Name" />
      </div>
      <button>Elsewhere</button>
      <NumberField property="width" value={1} onChange={() => {}} />
      <ShortcutHelp />
    </>
  )
}

async function renderExample() {
  changeSession({ helpOpen: false })
  for (const mock of Object.values(run)) mock.mockClear()
  await render(<Example />)
}

const focus = (role: 'group' | 'button' | 'textbox', name: string) =>
  (page.getByRole(role, { name }).element() as HTMLElement).focus()

it.each([
  ['Escape', () => userEvent.keyboard('{Escape}')],
  ['its close button', () => help.getByRole('button').click()],
  [
    'a click outside',
    () =>
      userEvent.click(document.body, { position: { x: 5, y: 5 }, force: true }),
  ],
])(
  'opens with ? from the top bar, ignores other shortcuts, and closes with %s',
  async (_way, close) => {
    await renderApp()
    ;(helpButton.element() as HTMLElement).focus()
    await userEvent.keyboard('?')
    await expect.element(help).toBeVisible()
    await userEvent.keyboard(togglePanels)
    await close()
    await expect.element(help).not.toBeInTheDocument()
    await expect.element(layers).toBeVisible()
    await expect.element(helpButton).toHaveFocus()
  },
)

it('hides the panels while focus is on the help button', async () => {
  await renderApp()
  ;(helpButton.element() as HTMLElement).focus()
  await userEvent.keyboard(togglePanels)
  await expect.element(layers).not.toBeInTheDocument()
})

it('lists every shortcut in the order of the catalogue', async () => {
  await renderExample()
  await userEvent.keyboard('?')
  await expect.element(help).toBeVisible()
  const rows = [...document.querySelectorAll('dl > div')].map((row) =>
    [...row.children].map((part) =>
      part.textContent.replace(/\s+/g, ' ').trim(),
    ),
  )
  const mod = isMac ? '⌘' : 'Ctrl'
  expect(rows).toEqual([
    ['Undo or redo', `${mod} Z or ${mod} Shift Z`],
    ['Move a box by 20px', 'Shift Arrows'],
    ['Show stacking contexts', 'O'],
    ['Keyboard shortcuts', '?'],
  ])
})

it('runs single keys only on the Stage and outside text fields', async () => {
  await renderExample()
  focus('button', 'Elsewhere')
  await userEvent.keyboard('o')
  expect(run.contexts).not.toHaveBeenCalled()

  focus('textbox', 'Name')
  await userEvent.keyboard('o?')
  expect(run.contexts).not.toHaveBeenCalled()
  await expect.element(page.getByLabelText('Name')).toHaveValue('o?')
  await expect.element(help).not.toBeInTheDocument()

  focus('group', 'Stage')
  await userEvent.keyboard('o')
  expect(run.contexts).toHaveBeenCalledOnce()
})

it('runs shortcuts with Ctrl in text fields, instead of the browser', async () => {
  await renderExample()
  const prevented: boolean[] = []
  const record = (event: KeyboardEvent) => {
    if (event.key.toLowerCase() === 'z') prevented.push(event.defaultPrevented)
  }
  window.addEventListener('keydown', record)
  for (const name of ['Name', 'width']) {
    focus('textbox', name)
    await userEvent.keyboard(`{${ctrl}>}z{Shift>}z{/Shift}{/${ctrl}}`)
  }
  window.removeEventListener('keydown', record)
  expect(run.undo).toHaveBeenCalledTimes(2)
  expect(run.redo).toHaveBeenCalledTimes(2)
  expect(prevented).toEqual([true, true, true, true])
})
