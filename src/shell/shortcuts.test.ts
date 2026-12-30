import { describe, expect, it } from 'vitest'
import { readKeys, usesCmd, type KeyPress } from './shortcuts.ts'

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

describe('usesCmd', () => {
  const safari =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15'
  const iPhone =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Safari/604.1'
  const windows =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Firefox/140.0'
  const linux = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Firefox/140.0'

  it.each([
    ['macOS in Chromium', { userAgentData: { platform: 'macOS' } }],
    ['Safari on a Mac', { userAgent: safari }],
    ['Safari on an iPhone', { userAgent: iPhone }],
    ['a Mac that only gives its platform', { platform: 'MacIntel' }],
  ])('returns true for %s', (_, found) => {
    expect(usesCmd({ platform: '', userAgent: '', ...found })).toBe(true)
  })

  it.each([
    ['Windows in Chromium', { userAgentData: { platform: 'Windows' } }],
    ['Firefox on Windows', { userAgent: windows }],
    ['Firefox on Linux', { userAgent: linux }],
    ['Windows that only gives its platform', { platform: 'Win32' }],
  ])('returns false for %s', (_, found) => {
    expect(usesCmd({ platform: '', userAgent: '', ...found })).toBe(false)
  })
})
