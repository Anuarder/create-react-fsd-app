# create-react-fsd-app

[![npm version](https://img.shields.io/npm/v/create-react-fsd-app.svg)](https://www.npmjs.com/package/create-react-fsd-app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.22.2-brightgreen)](https://nodejs.org/)

🚀 A modern CLI tool to scaffold **Feature-Sliced Design** React applications with best practices baked in.

Get started with a production-ready React app featuring TypeScript, Vite, TanStack Query, Tailwind CSS, and comprehensive tooling in seconds!

## Why modular FSD?

The project combines modular architecture with [Feature-Sliced Design (FSD)](https://feature-sliced.design/). The module is the center: the app is split into modules by business area, and every module has its own FSD layers (`pages`, `features`, `entities`, `shared`) and a public API in `index.ts`. The same layers on the product level hold what no single module owns:

```
app → pages → modules → features → entities → shared
                 └─ pages → features → entities → shared
```

This gives you:

- 📦 **Clear project structure** - Easy to navigate and understand
- 🔒 **Isolation** - Modules don't import each other, the rest of the app sees only their public API
- 🎯 **Scalability** - Grows with your project without becoming messy
- 👥 **Team collaboration** - Multiple developers can work without conflicts
- 🧪 **Testability** - Well-structured code is easier to test

## Features

- 🎨 **Modular Feature-Sliced Design** architecture out of the box
- ⚡ **Vite** for blazing fast development
- 🎯 **TypeScript** with strict configuration
- 🎨 **Tailwind CSS** for styling
- 🔄 **TanStack Query** for server state management
- 🐻 **Zustand** ready for client state
- 🧪 **Vitest** for testing
- 📏 **ESLint** with comprehensive rules, including the import rules of the architecture
- 💅 **Prettier** with import sorting
- 🪝 **Optional Git Hooks** for branch naming and commit validation
- 🤖 **AI-ready** - `CLAUDE.md` project rules, `modular-fsd` and `clean-code` skills for Claude Code

## Quick Start

Create a new React FSD app with a single command:

```bash
# Using npm
npm create react-fsd-app@latest

# Using yarn
yarn create react-fsd-app

# Using pnpm
pnpm create react-fsd-app

# Using bun
bun create react-fsd-app
```

Or use npx:

```bash
npx create-react-fsd-app@latest
```

### Interactive Prompts

The CLI will guide you through a simple setup process:

```bash
🚀 Welcome to create-react-fsd-app!

This CLI will help you scaffold a Feature-Sliced Design React application.

✔ What is your project name? … my-awesome-app
✔ Create git hooks? … yes
✔ Do you want to enforce branch naming rules? … yes
✔ What is your ticket prefix? (e.g., "kan" for kan-123) … jira

📦 Creating project: my-awesome-app...
✅ Project created successfully!

📝 Next steps:

  cd my-awesome-app
  npm install
  npm run dev

🪝 Git hooks have been set up. To activate them:

  git init
  chmod +x git-hooks/*
  chmod +x git-hooks/utils/*
  git config core.hooksPath git-hooks

📋 Branch naming convention: <type>/jira-<number>
   Example: feature/jira-123

Happy coding! 🎉
```

**Prompts explained:**

1. **Project name** - Name of your project (lowercase with hyphens)
2. **Create git hooks?** - Whether to include git hooks for linting and commit validation
3. **Enforce branch naming rules?** - (Only if git hooks enabled) Whether to validate branch names
4. **Ticket prefix** - (Only if branch naming enabled) Your ticket system prefix (e.g., "kan", "jira", "ticket")

## Generated Project Structure

```
my-app/
├── CLAUDE.md                    # AI coding rules and standards
├── .claude/
│   └── skills/
│       ├── clean-code/          # Clean code skill for Claude Code
│       │   ├── SKILL.md
│       │   └── references/
│       └── modular-fsd/         # Architecture skill for Claude Code
│           ├── SKILL.md
│           └── references/
├── .gitignore
├── package.json
├── .npmrc                       # NPM configuration
├── .prettierrc
├── eslint.config.js
├── eslint.boundaries.js         # Import rules between layers and modules
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── vitest.config.ts
├── .env
├── .env.example
├── git-hooks/                   # Optional: Git hooks
│   ├── commit-msg              # Validates commit message length
│   ├── pre-commit              # Runs linting on staged files
│   ├── post-checkout           # Validates branch naming
│   ├── README.md
│   └── utils/
│       └── lint.sh
├── public/
│   └── vite.svg
└── src/
    ├── vite-env.d.ts
    ├── app/
    │   ├── index.html
    │   ├── index.tsx
    │   ├── css/
    │   │   └── styles.css
    │   └── providers/
    │       ├── index.ts
    │       ├── routes/
    │       │   ├── index.tsx
    │       │   └── RoutesProvider.test.tsx
    │       └── tanstack-query/
    │           └── index.tsx
    ├── entities/
    │   └── .gitkeep
    ├── modules/
    │   └── README.md
    └── shared/
        ├── api/
        │   └── .gitkeep
        ├── assets/
        │   └── .gitkeep
        ├── config/
        │   ├── index.ts
        │   └── env.ts
        ├── lib/
        │   └── .gitkeep
        └── ui/
            └── .gitkeep
```

## After Project Creation

1. Navigate to your project:
   ```bash
   cd my-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. (Optional) If you enabled git hooks:
   ```bash
   git init
   chmod +x git-hooks/*
   chmod +x git-hooks/utils/*
   git config core.hooksPath git-hooks
   ```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run test` - Run tests
- `npm run test:ui` - Run tests with UI
- `npm run test:coverage` - Generate coverage report

## Path Aliases

The project comes with pre-configured path aliases:

- `~` - Source root (`./src`)
- `~app` - App directory (`./src/app`)
- `~shared` - Shared modules (`./src/shared`)
- `~entities` - Business objects that several modules need (`./src/entities`)
- `~features` - Actions and blocks that several modules need (`./src/features`)
- `~modules` - Modules by business area (`./src/modules`)
- `~pages` - Screens that combine several modules (`./src/pages`)

`src/features` and `src/pages` are not generated: create them when the first file appears.

Example:
```typescript
import { env } from '~shared/config';
import { UserCard } from '~entities/user';
import { SignInPage } from '~modules/auth';
```

## Coding Standards

The generated project includes comprehensive coding standards in `CLAUDE.md`:

- **File naming**: PascalCase for React components, kebab-case for TypeScript files
- **Component naming**: Must have at least 2 words (e.g., `UiButton`, not `Button`)
- **Styling**: Tailwind CSS only, no custom CSS
- **State management**: TanStack Query for server state, Zustand for client state
- **Import order**: Enforced by Prettier
- **TypeScript**: Strict mode with explicit return types
- **Testing**: Vitest with React Testing Library

### Claude Code skills

The project also ships two [Claude Code skills](https://code.claude.com/docs/en/skills) in `.claude/skills`. Claude uses them on its own, or you can call them by name:

- `/modular-fsd` - the architecture: where code goes, what it may import, how to write a public API and how modules use each other, with a full example module
- `/clean-code` - how to write simple, readable code

If a skill and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Git Hooks (Optional)

If enabled, the project includes:

### commit-msg
Validates commit message length (3-100 characters)

### pre-commit
Runs ESLint and Prettier on staged files

### post-checkout
- **With branch naming validation**: Validates branch naming convention
  - Format: `<type>/<ticket-prefix>-<number>`
  - Allowed types: `feature`, `feat`, `fix`, `hotfix`, `bugfix`, `maintenance`, `infra`, `epic`
  - Example: `feature/kan-123`
- **Without branch naming validation**: Placeholder hook for future extensions

## Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| UI Library | React | 19 |
| Language | TypeScript | 6.0 |
| Build Tool | Vite | 8 |
| Styling | Tailwind CSS | 4 |
| Server State | TanStack Query | 5 |
| Client State | Zustand | 5 |
| Routing | React Router | 8 |
| Testing | Vitest | 5 |
| Linting | ESLint | 10 |
| Formatting | Prettier | 3 |

## Comparison with Other Tools

| Feature | create-react-fsd-app | create-react-app | Vite | Next.js |
|---------|---------------------|------------------|------|---------|
| Feature-Sliced Design | ✅ | ❌ | ❌ | ❌ |
| TypeScript (Strict) | ✅ | ⚠️ Basic | ⚠️ Basic | ✅ |
| Modern Build Tool | ✅ Vite | ❌ Webpack | ✅ Vite | ✅ Turbopack |
| State Management | ✅ Pre-configured | ❌ | ❌ | ❌ |
| Path Aliases | ✅ | ❌ | ⚠️ Manual | ✅ |
| Git Hooks | ✅ Optional | ❌ | ❌ | ❌ |
| Coding Standards | ✅ CLAUDE.md + 2 skills | ❌ | ❌ | ❌ |
| Architecture Guide | ✅ | ❌ | ❌ | ⚠️ App Router |

## FAQ

### How is this different from standard Feature-Sliced Design?

Standard [FSD](https://feature-sliced.design/) starts from the page: code stays in a page and moves down when a second page needs it. Here the module takes that role. Pages and features live inside a module, so everything about one business area is in one folder. Code moves to the product level when a second module needs it, and a screen that combines several modules is a page on the product level. The import rule and the public API rule stay the same. See `.claude/skills/modular-fsd/SKILL.md` in the generated project for all the rules. `npm run lint` checks the imports: the rules are in `eslint.boundaries.js`, built on [eslint-plugin-boundaries](https://www.jsboundaries.dev/).

### Can I use this with an existing project?

This tool is designed for new projects. For existing projects, you'll need to manually migrate to the FSD structure.

### Do I need to use all the included technologies?

The generated project includes opinionated choices for best practices. However, you can remove or replace any technology after generation (e.g., swap Zustand for Redux, or remove TanStack Query if you don't need it).

### What's the difference between `entities` and `modules`?

- **entities** - Business objects that several modules need (e.g., User, Product). Modules import them, they know nothing about modules
- **modules** - Self-contained business areas with their own pages and features (e.g., auth module with login/register). A module can have its own `entities` for objects that nobody else needs

### Can I customize the generated project structure?

Currently, the CLI generates a fixed structure. If you need customization, you can fork the repository and modify the templates in `src/templates/`.

### Which Node.js version do I need?

Node.js 22.22.2+, 24.15.0+ or 26+. This is the range that the tools in the generated project (React Router 8, Vitest 5, jsdom) support.

### Why TypeScript 6 and not 7?

`typescript-eslint` does not support TypeScript 7 yet, so the generated project stays on 6.0.

### Is this production-ready?

Yes! The generated project includes:
- Strict TypeScript configuration
- Comprehensive linting rules
- Testing setup with Vitest
- Production build optimization with Vite
- Environment variable management
- Optional git hooks for code quality

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT © [Anuar Ibrayev](https://github.com/Anuarder)

## Support

If you encounter any issues or have questions:
- 🐛 [Report a bug](https://github.com/Anuarder/create-react-fsd-app/issues)
- 💡 [Request a feature](https://github.com/Anuarder/create-react-fsd-app/issues)
- 📧 Contact: anuarder.dev@gmail.com

