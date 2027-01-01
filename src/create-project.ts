import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { generateClaudeRules } from './templates/claude-rules';
import { generateCleanCodeSkill } from './templates/clean-code-skill';
import { generateEnvFile, generateEnvTemplate } from './templates/env';
import { generateEslintBoundaries } from './templates/eslint-boundaries';
import { generateEslintConfig } from './templates/eslint-config';
import {
  generateCommitMsgHook,
  generateFrontendLintScript,
  generateGitHooksReadme,
  generatePostCheckoutHook,
  generatePostCheckoutHookWithoutBranchNaming,
  generatePreCommitHook,
} from './templates/git-hooks';
import { generateGitignore } from './templates/gitignore';
import { generateIndexHtml } from './templates/index-html';
import { generateModularFsdSkill } from './templates/modular-fsd-skill';
import { generateModulesReadme } from './templates/modules-readme';
import { generateNpmrc } from './templates/npmrc';
import { generatePackageJson } from './templates/package-json';
import { generatePrettierConfig } from './templates/prettier-config';
import { generateAppIndex } from './templates/react/app-index';
import { generateProvidersIndex } from './templates/react/providers-index';
import { generateRoutesProvider } from './templates/react/routes-provider';
import { generateRoutesProviderTest } from './templates/react/routes-provider-test';
import { generateTanstackQueryProvider } from './templates/react/tanstack-query-provider';
import { generateSharedConfig } from './templates/shared/config';
import { generateStylesCss } from './templates/styles-css';
import { generateTsConfig } from './templates/tsconfig';
import { generateTsConfigApp } from './templates/tsconfig-app';
import { generateTsConfigNode } from './templates/tsconfig-node';
import { generateViteConfig } from './templates/vite-config';
import { generateViteEnv } from './templates/vite-env';
import { generateViteSvg } from './templates/vite-svg';
import { generateVitestConfig } from './templates/vitest-config';

export interface ProjectConfig {
  projectName: string;
  useGitHooks: boolean;
  /** Set only when branch names must be validated. */
  ticketPrefix?: string;
}

/** Project-relative path → file content. */
type ProjectFiles = Record<string, string>;

function getProjectFiles(projectName: string): ProjectFiles {
  const sharedConfig = generateSharedConfig();

  return {
    'CLAUDE.md': generateClaudeRules(projectName),
    '.gitignore': generateGitignore(),
    'package.json': generatePackageJson(projectName),
    '.npmrc': generateNpmrc(),
    '.prettierrc': generatePrettierConfig(),
    'eslint.config.js': generateEslintConfig(),
    'eslint.boundaries.js': generateEslintBoundaries(),
    'tsconfig.json': generateTsConfig(),
    'tsconfig.app.json': generateTsConfigApp(),
    'tsconfig.node.json': generateTsConfigNode(),
    'vite.config.ts': generateViteConfig(),
    'vitest.config.ts': generateVitestConfig(),
    '.env': generateEnvFile(),
    '.env.example': generateEnvTemplate(),
    'public/vite.svg': generateViteSvg(),

    'src/vite-env.d.ts': generateViteEnv(),
    'src/app/index.html': generateIndexHtml(projectName),
    'src/app/index.tsx': generateAppIndex(),
    'src/app/css/styles.css': generateStylesCss(),
    'src/app/providers/index.ts': generateProvidersIndex(),
    'src/app/providers/routes/index.tsx': generateRoutesProvider(),
    'src/app/providers/routes/RoutesProvider.test.tsx': generateRoutesProviderTest(),
    'src/app/providers/tanstack-query/index.tsx': generateTanstackQueryProvider(),

    'src/entities/.gitkeep': '',
    'src/modules/README.md': generateModulesReadme(),

    'src/shared/config/index.ts': sharedConfig.index,
    'src/shared/config/env.ts': sharedConfig.env,
    'src/shared/api/.gitkeep': '',
    'src/shared/assets/.gitkeep': '',
    'src/shared/lib/.gitkeep': '',
    'src/shared/ui/.gitkeep': '',
  };
}

function getSkillFiles(skillName: string, files: Record<string, string>): ProjectFiles {
  return Object.fromEntries(
    Object.entries(files).map(([path, content]) => [`.claude/skills/${skillName}/${path}`, content])
  );
}

function getGitHookFiles(ticketPrefix?: string): ProjectFiles {
  return {
    'git-hooks/commit-msg': generateCommitMsgHook(),
    'git-hooks/pre-commit': generatePreCommitHook(),
    'git-hooks/post-checkout': ticketPrefix
      ? generatePostCheckoutHook(ticketPrefix)
      : generatePostCheckoutHookWithoutBranchNaming(),
    'git-hooks/utils/lint.sh': generateFrontendLintScript(),
    'git-hooks/README.md': generateGitHooksReadme(ticketPrefix),
  };
}

export async function createProject(projectDir: string, config: ProjectConfig): Promise<void> {
  const files: ProjectFiles = {
    ...getProjectFiles(config.projectName),
    ...getSkillFiles('clean-code', generateCleanCodeSkill()),
    ...getSkillFiles('modular-fsd', generateModularFsdSkill()),
    ...(config.useGitHooks ? getGitHookFiles(config.ticketPrefix) : {}),
  };

  for (const [path, content] of Object.entries(files)) {
    const filePath = join(projectDir, path);

    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, content);
  }
}
