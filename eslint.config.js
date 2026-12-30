import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['dist', 'test-results', 'playwright-report']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
  },
  {
    // The engine is plain TypeScript, so it can be tested without a browser or React.
    files: ['src/engine/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)(state|stage|panels|shell|ui|styles)(/|$)',
              message: 'The engine must not depend on other layers.',
            },
            {
              regex: '^(?!\\.{1,2}/|vitest$)',
              message: 'The engine must not depend on packages.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        'document',
        'localStorage',
        'navigator',
        'window',
      ],
    },
  },
  eslintConfigPrettier,
])
