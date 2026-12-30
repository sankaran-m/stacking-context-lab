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
  customSyntax: 'postcss-scss',
  // An approved exception needs a stylelint-disable comment that says why.
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  rules: {
    'property-disallowed-list': [
      createsStackingContext,
      {
        message: (property) =>
          `"${property}" can create a stacking context on a demo box or its ancestors`,
      },
    ],
    'declaration-property-value-disallowed-list': [
      { position: ['fixed', 'sticky'] },
      {
        message: (property, value) =>
          `"${property}: ${value}" creates a stacking context on a demo box or its ancestors`,
      },
    ],
  },
  overrides: [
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
