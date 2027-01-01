import skill from './SKILL.md' with { type: 'text' };
import moduleExample from './references/module-example.md' with { type: 'text' };

/** Skill-relative path → file content. */
export function generateModularFsdSkill(): Record<string, string> {
  return {
    'SKILL.md': skill,
    'references/module-example.md': moduleExample,
  };
}
