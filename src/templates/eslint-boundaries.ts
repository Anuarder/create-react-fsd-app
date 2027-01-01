export function generateEslintBoundaries(): string {
  return `import boundaries from 'eslint-plugin-boundaries';
import { join } from 'node:path';

// Import rules of the modular FSD architecture: .claude/skills/modular-fsd/SKILL.md

// What a layer can import from the product level and from the layers of its own module
const ALLOWED_IMPORTS = {
  app: { product: ['page', 'module', 'feature', 'entity', 'shared'] },
  page: { product: ['module', 'feature', 'entity', 'shared'] },
  feature: { product: ['entity', 'shared'] },
  entity: { product: ['shared'] },

  module: { ownModule: ['module-page', 'module-feature', 'module-entity', 'module-shared'] },
  'module-page': {
    product: ['feature', 'entity', 'shared'],
    ownModule: ['module-feature', 'module-entity', 'module-shared'],
  },
  'module-feature': {
    product: ['feature', 'entity', 'shared'],
    ownModule: ['module-entity', 'module-shared'],
  },
  'module-entity': { product: ['entity', 'shared'], ownModule: ['module-shared'] },
  'module-shared': { product: ['shared'] },
};

const MODULE_LAYERS = ['module-page', 'module-feature', 'module-entity', 'module-shared'];
const SLICES = ['page', 'feature', 'entity', 'module-page', 'module-feature', 'module-entity'];

const SAME_MODULE = { module: '{{ from.element.captured.module }}' };
const ANOTHER_MODULE = { module: '!{{ from.element.captured.module }}' };

const layerImports = {
  name: 'app/boundaries',
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['src/*.d.ts'],
  plugins: {
    boundaries,
  },
  settings: {
    'import/resolver': {
      // Absolute, so that aliases also resolve when an IDE runs ESLint from another folder
      typescript: { project: join(import.meta.dirname, 'tsconfig.app.json') },
    },
    'boundaries/root-path': import.meta.dirname,
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app' },
      { type: 'page', pattern: 'src/pages/*' },
      { type: 'module-page', pattern: 'src/modules/*/pages/*', capture: ['module'] },
      { type: 'module-feature', pattern: 'src/modules/*/features/*', capture: ['module'] },
      { type: 'module-entity', pattern: 'src/modules/*/entities/*', capture: ['module'] },
      { type: 'module-shared', pattern: 'src/modules/*/shared', capture: ['module'] },
      { type: 'module', pattern: 'src/modules/*', capture: ['module'] },
      { type: 'feature', pattern: 'src/features/*' },
      { type: 'entity', pattern: 'src/entities/*' },
      { type: 'shared', pattern: 'src/shared' },
    ].map((element) => ({ ...element, partialMatch: false })),
  },
  rules: {
    'boundaries/no-unknown-files': 'error',
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        message:
          'The layer "{{ from.element.types.[0] }}" cannot import from "{{ to.element.types.[0] }}".',
        checkInternals: true,
        // The last matching policy wins
        policies: [
          ...Object.entries(ALLOWED_IMPORTS).map(([layer, { product = [], ownModule = [] }]) => ({
            from: { element: { type: layer } },
            allow: [
              { to: { element: { type: product } } },
              { to: { element: { type: ownModule, captured: SAME_MODULE } } },
            ],
          })),
          {
            disallow: {
              to: { element: { type: ['page', 'module', 'feature', 'entity', 'shared'] } },
              dependency: { source: '!~{pages,modules,features,entities,shared}/**' },
            },
            message: 'Use an alias here, for example "~entities/user" or "~shared/api".',
          },
          {
            from: { element: { type: SLICES } },
            disallow: { to: { element: { type: '{{ from.element.types.[0] }}' } } },
            message:
              'Slices of one layer do not import each other: combine them one layer up, or move the common part down.',
          },
          {
            disallow: [
              { to: { element: { type: ['module', ...SLICES], fileInternalPath: '!index.ts' } } },
              { dependency: { source: '~{pages,modules,features,entities}/*/*/**' } },
            ],
            message: 'Import from the public API (index.ts) of the module or slice.',
          },
          {
            disallow: {
              to: { element: { type: 'shared', fileInternalPath: '!{**/index.ts,assets/**}' } },
            },
            message: 'Import a segment of shared, for example "~shared/api".',
          },
          {
            from: { element: { type: ['module', ...MODULE_LAYERS] } },
            disallow: {
              to: { element: { type: ['module', ...MODULE_LAYERS], captured: ANOTHER_MODULE } },
            },
            message:
              'Modules do not import each other: combine them in src/pages, or move the common part to src/features or src/entities.',
          },
          { allow: { dependency: { relationship: { to: 'internal' } } } },
          {
            disallow: { to: { element: { type: 'module', captured: SAME_MODULE } } },
            message:
              'Inside a module import from its layers (pages, features, entities, shared) by a relative path.',
          },
          {
            from: { element: { type: SLICES } },
            disallow: {
              to: { element: { fileInternalPath: 'index.ts' } },
              dependency: { relationship: { to: 'internal' } },
            },
            message: 'Import the file itself: importing your own index.ts is a circular import.',
          },
        ],
      },
    ],
  },
};

const publicApi = {
  name: 'app/public-api',
  files: ['src/**/index.ts'],
  rules: {
    'no-restricted-syntax': [
      'error',
      {
        selector: 'ExportAllDeclaration',
        message: 'Re-export by name: "export *" hides what the public API is.',
      },
    ],
  },
};

export default [layerImports, publicApi];
`;
}
