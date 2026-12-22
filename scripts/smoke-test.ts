import { $ } from 'bun';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createProject } from '../src/create-project';

const CHECKS = [
  'npm run lint -- --max-warnings=0',
  'npx prettier --check .',
  'npm run build',
  'npm run test:coverage',
];

async function runCheck(command: string, cwd: string): Promise<boolean> {
  const { exitCode, stdout, stderr } = await $`${{ raw: command }}`.cwd(cwd).nothrow().quiet();
  const hasPassed = exitCode === 0;

  console.log(`${hasPassed ? '✅' : '❌'} ${command}`);

  if (!hasPassed) {
    console.log(stdout.toString(), stderr.toString());
  }

  return hasPassed;
}

const projectDir = await mkdtemp(join(tmpdir(), 'fsd-app-smoke-'));

try {
  await createProject(projectDir, {
    projectName: 'smoke-app',
    useGitHooks: true,
    ticketPrefix: 'kan',
  });
  await $`npm install --no-audit --no-fund`.cwd(projectDir);

  const results = await Promise.all(CHECKS.map((command) => runCheck(command, projectDir)));

  process.exitCode = results.every(Boolean) ? 0 : 1;
} finally {
  await rm(projectDir, { recursive: true, force: true });
}
