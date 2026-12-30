import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { focus, pressWithCtrl } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import { NumberField } from '../ui/NumberField/NumberField.tsx'
import { ShortcutHelp } from './ShortcutHelp.tsx'
import { isMac, type Shortcut } from './shortcuts.ts'
import { useShortcuts } from './use-shortcuts.ts'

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

describe('ShortcutHelp', () => {
  describe('In the app', () => {
    beforeEach(async () => {
      await renderApp()
      focus(helpButton)
    })

    it.each([
      ['Escape', () => userEvent.keyboard('{Escape}')],
      ['its close button', () => help.getByRole('button').click()],
      [
        'a click outside',
        () =>
          userEvent.click(document.body, {
            position: { x: 5, y: 5 },
            force: true,
          }),
      ],
    ])('opens with ?, closes with %s and returns focus', async (_, close) => {
      await userEvent.keyboard('?')
      await expect.element(help).toBeVisible()
      await close()
      await expect.element(help).not.toBeInTheDocument()
      await expect.element(helpButton).toHaveFocus()
    })

    it('runs other shortcuts while it is closed', async () => {
      await pressWithCtrl('\\')
      await expect.element(layers).not.toBeInTheDocument()
    })

    it('ignores other shortcuts while it is open', async () => {
      await userEvent.keyboard('?')
      await expect.element(help).toBeVisible()
      await pressWithCtrl('\\')
      await userEvent.keyboard('{Escape}')
      await expect.element(help).not.toBeInTheDocument()
      await expect.element(layers).toBeVisible()
    })
  })

  describe('With shortcuts of its own', () => {
    /** Whether the browser was kept from handling each Z that was pressed. */
    let prevented: boolean[] = []
    const record = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'z')
        prevented.push(event.defaultPrevented)
    }

    beforeEach(async () => {
      prevented = []
      window.addEventListener('keydown', record)
      await render(<Example />)
    })
    afterEach(() => {
      window.removeEventListener('keydown', record)
      for (const mock of Object.values(run)) mock.mockClear()
    })

    it('lists every shortcut in the order of help', async () => {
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

    it('runs a single key on the Stage', async () => {
      focus(page.getByRole('group', { name: 'Stage' }))
      await userEvent.keyboard('o')
      expect(run.contexts).toHaveBeenCalledOnce()
    })

    it('ignores a single key outside the Stage', async () => {
      focus(page.getByRole('button', { name: 'Elsewhere' }))
      await userEvent.keyboard('o')
      expect(run.contexts).not.toHaveBeenCalled()
    })

    it('leaves single keys to a text field on the Stage', async () => {
      const name = page.getByRole('textbox', { name: 'Name' })
      focus(name)
      await userEvent.keyboard('o?')
      await expect.element(name).toHaveValue('o?')
      expect(run.contexts).not.toHaveBeenCalled()
      await expect.element(help).not.toBeInTheDocument()
    })

    it.each(['Name', 'width'])(
      'runs shortcuts with Ctrl in the text field %s, instead of the browser',
      async (name) => {
        focus(page.getByRole('textbox', { name }))
        await pressWithCtrl('z{Shift>}z{/Shift}')
        expect(run.undo).toHaveBeenCalledOnce()
        expect(run.redo).toHaveBeenCalledOnce()
        expect(prevented).toEqual([true, true])
      },
    )
  })
})
