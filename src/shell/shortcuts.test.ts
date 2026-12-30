import { describe, expect, it } from 'vitest'
import { readKeys, type KeyPress } from './shortcuts.ts'

const press = (
  key: string,
  {
    altGraph = false,
    ...event
  }: Partial<KeyPress> & { altGraph?: boolean } = {},
): KeyPress => ({
  key,
  code: '',
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  getModifierState: (name) => name === 'AltGraph' && altGraph,
  ...event,
})

const onWindows = (...event: Parameters<typeof press>) =>
  readKeys(press(...event), false)
const onMac = (...event: Parameters<typeof press>) =>
  readKeys(press(...event), true)

describe('readKeys', () => {
  it('reads Ctrl on Windows and Linux', () => {
    expect(onWindows('z', { ctrlKey: true })).toBe('Ctrl Z')
    expect(onWindows('z', { metaKey: true })).toBeNull()
  })

  it('reads Cmd as Ctrl on a Mac', () => {
    expect(onMac('z', { metaKey: true })).toBe('Ctrl Z')
    expect(onMac('z', { ctrlKey: true })).toBeNull()
  })

  it('includes Shift with letters and with keys that type nothing', () => {
    const both = { ctrlKey: true, shiftKey: true }
    expect(onWindows('Z', both)).toBe('Ctrl Shift Z')
    expect(onWindows('ArrowDown', { shiftKey: true })).toBe('Shift ArrowDown')
  })

  it('ignores Caps Lock', () => {
    expect(onWindows('Z', { ctrlKey: true })).toBe('Ctrl Z')
    expect(onWindows('o')).toBe('O')
  })

  it('reads symbols as typed, however the keyboard makes them', () => {
    expect(onWindows('?', { shiftKey: true })).toBe('?')
    expect(onWindows('+', { ctrlKey: true, shiftKey: true })).toBe('Ctrl +')
    expect(onMac('[', { altKey: true })).toBe('[')
    const altGr = { ctrlKey: true, altKey: true, altGraph: true }
    expect(onWindows('\\', altGr)).toBe('\\')
  })

  it('uses the position of a letter on keyboards for other alphabets', () => {
    expect(onWindows('я', { code: 'KeyZ', ctrlKey: true })).toBe('Ctrl Z')
  })

  it('leaves other combinations with Alt alone', () => {
    expect(onWindows('d', { altKey: true })).toBeNull()
    expect(onMac('ø', { code: 'KeyO', altKey: true })).toBeNull()
  })
})
