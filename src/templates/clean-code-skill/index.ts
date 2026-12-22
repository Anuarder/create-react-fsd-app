import skill from './SKILL.md' with { type: 'text' };
import css from './references/css.md' with { type: 'text' };
import frontendArchitecture from './references/frontend-architecture.md' with { type: 'text' };
import html from './references/html.md' with { type: 'text' };
import javascriptTypescript from './references/javascript-typescript.md' with { type: 'text' };
import principles from './references/principles.md' with { type: 'text' };

/** Skill-relative path → file content. */
export function generateCleanCodeSkill(): Record<string, string> {
  return {
    'SKILL.md': skill,
    'references/css.md': css,
    'references/frontend-architecture.md': frontendArchitecture,
    'references/html.md': html,
    'references/javascript-typescript.md': javascriptTypescript,
    'references/principles.md': principles,
  };
}
