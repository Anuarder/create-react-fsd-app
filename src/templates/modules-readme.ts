export function generateModulesReadme(): string {
  return `# Modules

Each folder here is a module: one business area with its own Feature-Sliced Design layers and a public API.

\`\`\`
modules/
└── auth/
    ├── pages/          # Screens
    │   └── sign-in/
    │       ├── ui/
    │       │   └── SignInPage.tsx
    │       └── index.ts
    ├── features/       # User actions and ready blocks
    │   └── sign-in/
    │       ├── ui/
    │       │   └── SignInForm.tsx
    │       └── index.ts
    ├── entities/       # Business objects of this module (optional)
    ├── shared/         # Helpers of this module (optional)
    └── index.ts        # Public API of the module
\`\`\`

- Inside a module, imports go down: \`pages\` → \`features\` → \`entities\` → \`shared\`
- Other code imports a module only through its \`index.ts\`
- Modules do not import each other
- A screen that combines several modules lives in \`src/pages/\`
- What several modules need lives in \`src/features/\` (actions and blocks), \`src/entities/\` (business objects) or \`src/shared/\`

ESLint checks these rules, see \`eslint.boundaries.js\`. All rules with a full example: \`.claude/skills/modular-fsd/SKILL.md\`.
`;
}
