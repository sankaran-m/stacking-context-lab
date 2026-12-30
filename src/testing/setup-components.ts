import '@fontsource-variable/inter/wght.css'
import { afterEach } from 'vitest'
import { i18n } from '../i18n/i18n.ts'
import { pseudo, pseudoLanguage } from '../i18n/pseudo.ts'
import '../index.scss'

// Components are tested with the real theme, fonts and texts.
i18n.addResourceBundle(pseudoLanguage, 'translation', pseudo)

afterEach(() => i18n.changeLanguage('en'))
