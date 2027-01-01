import { $ } from 'bun';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { createProject } from '../src/create-project';

const CHECKS = [
  'npm run lint -- --max-warnings=0',
  'npx prettier --check .',
  'npm run build',
  'npm run test:coverage',
];

/** Two modules, an import that skips a public API, and a module that imports the other one. */
const BOUNDARY_VIOLATIONS = {
  'src/modules/orders/index.ts': "export { orderTotal } from './entities/order';\n",
  'src/modules/orders/entities/order/index.ts': 'export const orderTotal = 1;\n',
  'src/app/violation.ts': "export { orderTotal } from '~modules/orders/entities/order';\n",
  'src/modules/billing/features/pay/violation.ts':
    "export { orderTotal } from '~modules/orders';\n",
};

async function runCheck(command: string, cwd: string): Promise<boolean> {
  const { exitCode, stdout, stderr } = await $`${{ raw: command }}`.cwd(cwd).nothrow().quiet();
  const hasPassed = exitCode === 0;

  console.log(`${hasPassed ? '✅' : '❌'} ${command}`);

  if (!hasPassed) {
    console.log(stdout.toString(), stderr.toString());
  }

  return hasPassed;
}

async function checkBoundariesAreEnforced(projectDir: string): Promise<boolean> {
  for (const [path, content] of Object.entries(BOUNDARY_VIOLATIONS)) {
    await mkdir(dirname(join(projectDir, path)), { recursive: true });
    await writeFile(join(projectDir, path), content);
  }

  const { stdout } = await $`npx eslint src --format json`.cwd(projectDir).nothrow().quiet();
  const results: { filePath: string; messages: { ruleId: string }[] }[] = JSON.parse(
    stdout.toString()
  );
  const errors = results.flatMap(({ filePath, messages }) =>
    messages.map(({ ruleId }) => `${ruleId} in ${filePath}`)
  );
  const hasPassed =
    errors.length === 2 &&
    errors.every((error) => /^boundaries\/dependencies in .*violation\.ts$/.test(error));

  console.log(`${hasPassed ? '✅' : '❌'} ESLint rejects imports that break the architecture`);

  if (!hasPassed) {
    console.log(errors);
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

  results.push(await checkBoundariesAreEnforced(projectDir));

  process.exitCode = results.every(Boolean) ? 0 : 1;
} finally {
  await rm(projectDir, { recursive: true, force: true });
}
