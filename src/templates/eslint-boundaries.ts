export function generateEslintBoundaries(): string {
  return `import boundaries from 'eslint-plugin-boundaries';
import { join } from 'node:path';

// Import rules of the modular FSD architecture: .claude/skills/modular-fsd/SKILL.md
const SLICES = ['page', 'feature', 'module-entity', 'entity'];

const SAME_MODULE = { module: '{{ from.element.captured.module }}' };
const ANOTHER_MODULE = { module: '!{{ from.element.captured.module }}' };

const TO_ANOTHER_MODULE = { to: { element: { type: 'module', captured: ANOTHER_MODULE } } };

function toLayers(types) {
  return { to: { element: { type: types } } };
}

function toModuleLayers(types) {
  return { to: { element: { type: types, captured: SAME_MODULE } } };
}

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
      { type: 'page', pattern: 'src/modules/*/pages/*', capture: ['module', 'slice'] },
      { type: 'feature', pattern: 'src/modules/*/features/*', capture: ['module', 'slice'] },
      { type: 'module-entity', pattern: 'src/modules/*/entities/*', capture: ['module', 'slice'] },
      { type: 'module-shared', pattern: 'src/modules/*/shared', capture: ['module'] },
      { type: 'module', pattern: 'src/modules/*', capture: ['module'] },
      { type: 'entity', pattern: 'src/entities/*', capture: ['slice'] },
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
          // Which layers a layer can import
          {
            from: { element: { type: 'app' } },
            allow: toLayers(['module', 'entity', 'shared']),
          },
          {
            from: { element: { type: 'module' } },
            allow: toModuleLayers(['page', 'feature', 'module-entity', 'module-shared']),
          },
          {
            from: { element: { type: 'page' } },
            allow: [
              toModuleLayers(['feature', 'module-entity', 'module-shared']),
              toLayers(['entity', 'shared']),
              TO_ANOTHER_MODULE,
            ],
          },
          {
            from: { element: { type: 'feature' } },
            allow: [
              toModuleLayers(['module-entity', 'module-shared']),
              toLayers(['entity', 'shared']),
              TO_ANOTHER_MODULE,
            ],
          },
          {
            from: { element: { type: 'module-entity' } },
            allow: [toModuleLayers(['module-shared']), toLayers(['entity', 'shared'])],
          },
          {
            from: { element: { type: ['module-shared', 'entity'] } },
            allow: toLayers(['shared']),
          },

          // How to import them
          {
            disallow: {
              to: { element: { type: ['module', 'entity', 'shared'] } },
              dependency: { source: '!~{modules,entities,shared}/**' },
            },
            message: 'Use an alias here: "~modules/*", "~entities/*" or "~shared/*".',
          },
          {
            from: { element: { type: SLICES } },
            disallow: { to: { element: { type: '{{ from.element.types.[0] }}' } } },
            message: 'Slices of one layer do not import each other: combine them one layer up.',
          },
          {
            disallow: [
              { to: { element: { type: ['module', ...SLICES], fileInternalPath: '!index.ts' } } },
              { dependency: { source: '~{modules,entities}/*/*/**' } },
            ],
            message: 'Import from the public API (index.ts) of the module or slice.',
          },
          {
            disallow: {
              to: { element: { type: 'shared', fileInternalPath: '!{**/index.ts,assets/**}' } },
            },
            message: 'Import a segment of shared, for example "~shared/api".',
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
