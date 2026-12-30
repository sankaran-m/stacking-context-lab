import js from '@eslint/js'
import vitest from '@vitest/eslint-plugin'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
// @ts-expect-error -- This plugin has no types.
import jsxA11y from 'eslint-plugin-jsx-a11y'
import playwright from 'eslint-plugin-playwright'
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

// Helpers may be imported only where docs/conventions.md says so.
const noTestCode = {
  regex: '(^|/)(tests|test|e2e)/',
  message: 'The app must not depend on tests or their helpers.',
}
const noTestFolders = {
  regex: '(^|/)__tests__(/|$)',
  message: 'Shared helpers are in tests/helpers, src/test or e2e/helpers.',
}
const noOtherLayers = {
  regex: '(^|/)(scenes|state|stage|panels|shell|ui|styles|test)(/|$)',
  message: 'The engine must not depend on other layers.',
}
const noI18nCode = {
  regex: '(^|/)i18n(/|$)',
  allowTypeImports: true,
  message: 'The engine returns messages. Only their types may be imported.',
}
const noPackages = {
  regex: '^(?!\\.{1,2}/|vitest$)',
  message: 'The engine must not depend on packages.',
}
/**
 * @param {object[]} patterns
 * @returns {import('eslint').Linter.RulesRecord}
 */
const restrictImports = (...patterns) => ({
  '@typescript-eslint/no-restricted-imports': [
    'error',
    { patterns: [noTestFolders, ...patterns] },
  ],
})

const bareGlobals = [
  'devicePixelRatio',
  'innerHeight',
  'innerWidth',
  'matchMedia',
].map((name) => ({ name, message: `Write window.${name}.` }))

// "stops at the edge" and not "should stop at the edge" or "the edge".
const startsWithVerb = [
  String.raw`^[a-z]+s\b`,
  'Start with a verb in the third person, such as "stops at the edge".',
]
const startsWithThe = [
  '^the\\b',
  'Name the module, or use a short noun phrase without "the".',
]
const vitestFiles = ['{src,tests}/**/*.test.{ts,tsx}']
const playwrightFiles = ['e2e/**/*.spec.ts']

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'test-results', 'playwright-report']),
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.node,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      'no-restricted-globals': ['error', ...bareGlobals],
      ...restrictImports(),
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.ts'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/**/*.tsx'],
    extends: [jsxA11y.flatConfigs.recommended],
    rules: {
      'jsx-a11y/label-has-associated-control': [
        'error',
        { controlComponents: ['BaseCheckbox.Root'] },
      ],
      // The scrolling Stage, the boxes on it and the edge of the inspector work with a keyboard.
      'jsx-a11y/no-noninteractive-tabindex': [
        'error',
        { roles: ['group', 'region', 'separator', 'tabpanel'] },
      ],
    },
  },
  {
    // The app itself.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'error',
      ...restrictImports(noTestCode),
    },
  },
  {
    // The engine is plain TypeScript, so it can be tested without a browser or React.
    files: ['src/engine/**/*.{ts,tsx}'],
    rules: {
      ...restrictImports(noOtherLayers, noI18nCode, noPackages),
      'no-restricted-globals': [
        'error',
        'document',
        'localStorage',
        'navigator',
        'window',
        ...bareGlobals,
      ],
    },
  },
  {
    files: ['src/engine/**/*.ts'],
    ignores: ['src/engine/**/*.test.ts'],
    rules: restrictImports(noOtherLayers, noI18nCode, noPackages, noTestCode),
  },
  {
    // Any kind of test may use these, so they need neither Vitest nor React. One reads code with
    // TypeScript, and works in Node only.
    files: ['tests/helpers/**/*.ts'],
    ignores: ['tests/helpers/**/*.test.ts'],
    rules: restrictImports(noOtherLayers, noI18nCode, {
      regex: '^(?!\\.{1,2}/|typescript$)',
      message: 'Shared helpers must work in every kind of test.',
    }),
  },
  {
    files: ['e2e/**/*.ts'],
    rules: restrictImports({
      regex: '(^|/)src/test/',
      message: 'These helpers need Vitest. Use tests/helpers or e2e/helpers.',
    }),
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
  {
    files: vitestFiles,
    extends: [vitest.configs.recommended],
    rules: {
      'vitest/consistent-test-it': [
        'error',
        { fn: 'it', withinDescribe: 'it' },
      ],
      'vitest/expect-expect': [
        'error',
        { assertFunctionNames: ['expect', 'expect*'] },
      ],
      'vitest/no-disabled-tests': 'error',
      // A hook may wait until something is on screen.
      'vitest/no-standalone-expect': [
        'error',
        { additionalTestBlockFunctions: ['beforeEach'] },
      ],
      'vitest/prefer-each': 'error',
      'vitest/prefer-hooks-on-top': 'error',
      'vitest/require-top-level-describe': 'error',
      // A second argument names the value that failed.
      'vitest/valid-expect': ['error', { maxArgs: 2 }],
      'vitest/valid-title': [
        'error',
        {
          mustMatch: { it: startsWithVerb },
          mustNotMatch: { describe: startsWithThe },
        },
      ],
    },
  },
  {
    files: playwrightFiles,
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/expect-expect': [
        'error',
        { assertFunctionPatterns: ['^expect'] },
      ],
      'playwright/no-skipped-test': 'error',
      'playwright/require-top-level-describe': 'error',
      'playwright/valid-title': [
        'error',
        {
          mustMatch: { test: startsWithVerb },
          mustNotMatch: { describe: startsWithThe },
        },
      ],
    },
  },
  eslintConfigPrettier,
])
