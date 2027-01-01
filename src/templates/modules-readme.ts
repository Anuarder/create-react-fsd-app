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
    ├── features/       # User actions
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
- A business object that several modules need lives in \`src/entities/\`

ESLint checks these rules, see \`eslint.boundaries.js\`. All rules with a full example: \`.claude/skills/modular-fsd/SKILL.md\`.
`;
}
