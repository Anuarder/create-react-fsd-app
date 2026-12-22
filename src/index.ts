#!/usr/bin/env node

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import prompts from 'prompts';

import { createProject } from './create-project';

function validateProjectName(value: string): true | string {
  if (!/^[a-z0-9-]+$/.test(value)) {
    return 'Project name must be lowercase with hyphens only';
  }

  if (existsSync(join(process.cwd(), value))) {
    return `Directory "${value}" already exists`;
  }

  return true;
}

function cancelProjectCreation(): never {
  console.log('\n❌ Project creation cancelled');
  process.exit(0);
}

async function main(): Promise<void> {
  console.log('🚀 Welcome to create-react-fsd-app!\n');
  console.log('This CLI will help you scaffold a Feature-Sliced Design React application.\n');

  const response = await prompts(
    [
      {
        type: 'text',
        name: 'projectName',
        message: 'What is your project name?',
        initial: 'my-app',
        validate: validateProjectName,
      },
      {
        type: 'confirm',
        name: 'useGitHooks',
        message: 'Create git hooks?',
        initial: true,
      },
      {
        type: (prev: boolean) => (prev ? 'confirm' : null),
        name: 'useBranchNaming',
        message: 'Do you want to enforce branch naming rules?',
        initial: false,
      },
      {
        type: (_prev: boolean, values: { useBranchNaming?: boolean }) =>
          values.useBranchNaming ? 'text' : null,
        name: 'ticketPrefix',
        message: 'What is your ticket prefix? (e.g., "kan" for kan-123)',
        initial: 'ticket',
        validate: (value: string) =>
          value.length > 0 && /^[a-z]+$/.test(value)
            ? true
            : 'Ticket prefix must be lowercase letters only',
      },
    ],
    { onCancel: cancelProjectCreation }
  );

  const { projectName, useGitHooks, ticketPrefix } = response;

  console.log(`\n📦 Creating project: ${projectName}...`);

  await createProject(join(process.cwd(), projectName), {
    projectName,
    useGitHooks,
    ticketPrefix,
  });

  console.log('\n✅ Project created successfully!\n');
  console.log('📝 Next steps:\n');
  console.log(`  cd ${projectName}`);
  console.log('  npm install');
  console.log('  npm run dev\n');

  if (useGitHooks) {
    console.log('🪝 Git hooks have been set up. To activate them:\n');
    console.log('  git init');
    console.log('  chmod +x git-hooks/*');
    console.log('  chmod +x git-hooks/utils/*');
    console.log('  git config core.hooksPath git-hooks\n');

    if (ticketPrefix) {
      console.log(`📋 Branch naming convention: <type>/${ticketPrefix}-<number>`);
      console.log(`   Example: feature/${ticketPrefix}-123\n`);
    }
  }

  console.log('Happy coding! 🎉\n');
}

main().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
