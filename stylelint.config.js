// The lab is only truthful if the app never creates a stacking context by accident.
// Every property here can create one on a demo box or its ancestors.
const createsStackingContext = [
  /^(-webkit-)?(opacity|transform|translate|rotate|scale|filter|perspective)$/,
  /^(-webkit-)?(backdrop-filter|backface-visibility|transform-style|clip-path)$/,
  /^(-webkit-)?mask/,
  /^(-webkit-)?animation/,
  /^offset(-path)?$/,
  /^contain(er(-type)?)?$/,
  'content-visibility',
  'isolation',
  'mix-blend-mode',
  'view-transition-name',
  'will-change',
  'z-index',
]

/** @type {import('stylelint').Config} */
export default {
  extends: 'stylelint-config-standard-scss',
  // An approved exception needs a stylelint-disable comment that says why.
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  rules: {
    // Written as in openspec/design/visual-design.md.
    'alpha-value-notation': 'number',
    // Scripts read class names as properties, as in styles.hiddenPanels.
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      { message: 'Write class names in camelCase' },
    ],
    // Three separate properties are easier to read than one grid-template.
    'declaration-block-no-redundant-longhand-properties': [
      true,
      { ignoreShorthands: ['grid-template'] },
    ],
    // Colors come from the tokens in src/styles.
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': [
      /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)$/,
    ],
    'property-disallowed-list': [
      createsStackingContext,
      {
        /** @param {string} property */
        message: (property) =>
          `"${property}" can create a stacking context on a demo box or its ancestors`,
      },
    ],
    'declaration-property-value-disallowed-list': [
      { position: ['fixed', 'sticky'] },
      {
        /** @type {(property: string, value: string) => string} */
        message: (property, value) =>
          `"${property}: ${value}" creates a stacking context on a demo box or its ancestors`,
      },
    ],
  },
  overrides: [
    {
      files: ['src/styles/**/*.scss'],
      rules: {
        'color-no-hex': null,
        'color-named': null,
        'function-disallowed-list': null,
        // The tokens are written as in openspec/design/visual-design.md, and in groups.
        'hue-degree-notation': null,
        'custom-property-empty-line-before': null,
        'value-keyword-case': ['lower', { ignoreProperties: [/^--font-/] }],
      },
    },
    {
      // Never around a demo box. Every other stylesheet is checked, including new folders.
      files: [
        'src/panels/**/*.scss',
        'src/ui/**/*.scss',
        'src/shell/!(AppShell.module).scss',
        'src/stage/{overlay,scene3d,toolbar}/**/*.scss',
      ],
      rules: {
        'property-disallowed-list': null,
        'declaration-property-value-disallowed-list': null,
      },
    },
  ],
}
