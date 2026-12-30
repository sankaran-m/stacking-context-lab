import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent, type Locator } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { focus } from '../../test/interact.ts'
import { NumberField } from './NumberField.tsx'

const field = page.getByRole('textbox', { name: 'z-index' })
const onChange = vi.fn<(value: number | null) => void>()

/** A field with a button that changes its value from elsewhere, such as undo does. */
function Example({ live = false }: { live?: boolean }) {
  const [value, setValue] = useState<number | null>(1)
  const change = (next: number | null) => {
    onChange(next)
    setValue(next)
  }
  const props = { property: 'z-index', value, min: -5, max: 9999 }
  return (
    <>
      {live ? (
        <NumberField {...props} live onChange={change} />
      ) : (
        <NumberField {...props} onChange={change} />
      )}
      <button
        onPointerDown={() => onChange(777)}
        onClick={() => setValue(7)}
        aria-label="Elsewhere"
      />
    </>
  )
}

const elsewhere = page.getByRole('button', { name: 'Elsewhere' })

/** Clicks without a pointer, so that focus stays where it is. */
const clickInCode = (locator: Locator) =>
  (locator.element() as HTMLElement).click()

async function type(text: string) {
  await userEvent.clear(field)
  await userEvent.type(field, text)
}

describe('NumberField', () => {
  it.each([
    ['1 with the arrow keys', '{ArrowUp}', '2'],
    ['10 with Shift and the arrow keys', '{Shift>}{ArrowUp}{/Shift}', '11'],
    ['steps up to its limit', '{Shift>}{ArrowDown}{/Shift}', '-5'],
  ])('changes by %s', async (_, keys, expected) => {
    await render(<Example />)
    await userEvent.tab()
    await userEvent.keyboard(keys)
    await expect.element(field).toHaveValue(expected)
    expect(onChange).toHaveBeenLastCalledWith(Number(expected))
  })

  it('steps on from what is typed', async () => {
    await render(<Example />)
    await type('40')
    await userEvent.keyboard('{ArrowUp}')
    await expect.element(field).toHaveValue('41')
    expect(onChange.mock.calls).toEqual([[41]])
  })

  it('refuses changes while disabled', async () => {
    await render(
      <NumberField
        property="z-index"
        value={40}
        disabled
        onChange={onChange}
      />,
    )
    await expect.element(field).toBeDisabled()
  })

  it('ignores letters', async () => {
    await render(<Example />)
    await type('4a2')
    await expect.element(field).toHaveValue('42')
  })

  it('reads a real minus sign and rounds to whole numbers', async () => {
    await render(<Example />)
    await field.fill('\u22123.6')
    await userEvent.keyboard('{Enter}')
    expect(onChange.mock.calls).toEqual([[-4]])
    await expect.element(field).toHaveValue('-4')
  })

  describe('Applied when done', () => {
    it.each([
      ['Enter', () => userEvent.keyboard('{Enter}')],
      ['Tab', () => userEvent.tab()],
    ])('applies a value once, with %s', async (_, finish) => {
      await render(<Example />)
      await type('250')
      expect(onChange).not.toHaveBeenCalled()
      await finish()
      await userEvent.tab()
      expect(onChange.mock.calls).toEqual([[250]])
    })

    it('applies a value before a press elsewhere does anything', async () => {
      await render(<Example />)
      await type('250')
      await elsewhere.click()
      expect(onChange.mock.calls).toEqual([[250], [777]])
    })

    it.each(['', '-'])(
      'goes back to its value when "%s" is typed',
      async (text) => {
        await render(<Example />)
        await userEvent.clear(field)
        if (text) await userEvent.type(field, text)
        await expect.element(field).toHaveValue(text)
        await userEvent.tab()
        await expect.element(field).toHaveValue('1')
        expect(onChange).not.toHaveBeenCalled()
      },
    )

    it('applies its limits', async () => {
      await render(<Example />)
      await type('-99{Enter}')
      expect(onChange.mock.calls).toEqual([[-5]])
      await expect.element(field).toHaveValue('-5')
    })

    it('keeps a typed value when the value changes elsewhere', async () => {
      await render(<Example />)
      await type('25')
      clickInCode(elsewhere)
      await expect.element(field).toHaveValue('25')
    })
  })

  describe('Live', () => {
    it('applies each number while it is typed, and null without one', async () => {
      await render(<Example live />)
      await userEvent.clear(field)
      await userEvent.type(field, '-')
      await expect.element(field).toHaveValue('-')
      await userEvent.type(field, '1')
      await expect.element(field).toHaveValue('-1')
      expect(onChange.mock.lastCall).toEqual([-1])
      expect(onChange.mock.calls[0]).toEqual([null])
    })

    it('shows the applied value when it is done', async () => {
      await render(<Example live />)
      await type('123456')
      await expect.element(field).toHaveValue('123456')
      await userEvent.tab()
      await expect.element(field).toHaveValue('9999')
    })

    it('shows a value that changes elsewhere, and leaves it alone', async () => {
      await render(<Example live />)
      await type('25')
      clickInCode(elsewhere)
      await expect.element(field).toHaveValue('7')
      await expect.element(field).toHaveFocus()
      await userEvent.tab()
      expect(onChange.mock.lastCall).toEqual([25])
      await expect.element(field).toHaveValue('7')
    })
  })

  describe('Dragging the label', () => {
    const label = () => document.querySelector('label')!
    const send = (type: string, x: number, shiftKey = false) =>
      label().dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          button: 0,
          pointerId: 1,
          isPrimary: true,
          clientX: x,
          shiftKey,
        }),
      )

    /** The pointer of a test is not a real one, so the browser cannot capture it. */
    function press() {
      label().setPointerCapture = () => {}
      send('pointerdown', 100)
    }

    it('changes by 1 for each pixel, and by 10 with Shift', async () => {
      await render(<Example />)
      press()
      send('pointermove', 110)
      await expect.element(field).toHaveValue('11')
      send('pointermove', 105, true)
      await expect.element(field).toHaveValue('-5')
    })

    it('does nothing before 3 pixels', async () => {
      await render(<Example />)
      press()
      send('pointermove', 102)
      expect(onChange).not.toHaveBeenCalled()
      send('pointermove', 103)
      expect(onChange.mock.calls).toEqual([[4]])
    })

    it('takes no focus after a drag, but does after a click', async () => {
      await render(<Example />)
      press()
      send('pointermove', 110)
      send('lostpointercapture', 110)
      label().click()
      await expect.element(field).not.toHaveFocus()
      press()
      send('lostpointercapture', 100)
      label().click()
      await expect.element(field).toHaveFocus()
    })

    it('stops when the pointer is released', async () => {
      await render(<Example />)
      press()
      send('lostpointercapture', 100)
      send('pointermove', 200)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('does nothing while disabled', async () => {
      await render(
        <NumberField
          property="z-index"
          value={4}
          disabled
          onChange={onChange}
        />,
      )
      press()
      send('pointermove', 200)
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  it('gives the field focus with a click on its label', async () => {
    await render(<Example />)
    focus(elsewhere)
    await page.getByText('z-index').click()
    await expect.element(field).toHaveFocus()
  })
})
