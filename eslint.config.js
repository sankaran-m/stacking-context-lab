import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const textAttributes =
  '/^(alt|label|placeholder|title|aria-(label|description|roledescription|valuetext))$/'
const writtenText =
  ':matches(Literal[value=/\\p{L}/u], TemplateLiteral:has(TemplateElement[value.raw=/\\p{L}/u]))'
// Places where a written text would reach the user. A call such as text('shell.undo') is fine.
const textPlaces = [
  ':matches(JSXElement, JSXFragment) > JSXExpressionContainer',
  `JSXAttribute[name.name=${textAttributes}] > JSXExpressionContainer`,
]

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
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)(scenes|state|stage|panels|shell|ui|styles)(/|$)',
              message: 'The engine must not depend on other layers.',
            },
            {
              regex: '(^|/)i18n(/|$)',
              allowTypeImports: true,
              message:
                'The engine returns messages. Only their types may be imported.',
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
  {
    // Every text comes from the catalogue in src/i18n/en.json.
    files: ['src/**/*.tsx'],
    ignores: ['src/**/*.test.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          'JSXText[value=/\\p{L}/u]',
          `JSXAttribute[name.name=${textAttributes}] > Literal`,
          ...textPlaces.flatMap((place) => [
            `${place} > ${writtenText}`,
            `${place} > :matches(ConditionalExpression, LogicalExpression) > ${writtenText}`,
          ]),
        ].map((selector) => ({
          selector,
          message: 'Add this text to src/i18n/en.json and use its key.',
        })),
      ],
    },
  },
  eslintConfigPrettier,
])
