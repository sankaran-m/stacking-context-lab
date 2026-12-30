import { describe, expect, it } from 'vitest'
import { i18n } from './i18n.ts'

describe('i18n', () => {
  const other = i18n.cloneInstance({ lng: 'de' })
  other.addResourceBundle('de', 'translation', {
    shell: { redo: 'Wiederholen' },
  })

  it('uses the text of the language', () => {
    expect(other.t('shell.redo')).toBe('Wiederholen')
  })

  it('falls back to English for a missing text', () => {
    expect(other.t('shell.undo')).toBe('Undo')
  })
})
