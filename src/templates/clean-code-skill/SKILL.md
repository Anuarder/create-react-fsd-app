---
name: clean-code
description: Engineering rules for writing, refactoring and reviewing code so it stays simple, readable and correct. Universal principles (scope discipline, naming, functions, abstractions, state, errors, side effects, tests) plus dedicated rules for JavaScript, TypeScript, CSS, HTML and component architecture. Use this skill whenever you write or change code - implementing a feature, fixing a bug, refactoring, building a component, writing styles or markup, reviewing a diff, or answering "how should I structure this" - even when the user never mentions clean code or quality. Skip it only for trivial one-line edits and non-code tasks.
---

# Clean Code

Goal: a reader understands the code on the first pass, trusts it, and can change it without breaking something elsewhere. Every rule has a reason; where the reason does not apply, neither does the rule — say so in one line and move on.

## Before writing

1. **Project conventions win.** Read the project's `CLAUDE.md` / `AGENTS.md`, linter/formatter config and a neighbouring file, and match them. This skill only fills gaps.
2. **Read the code you change and its callers.** Check that the APIs you call exist with the signature you expect.
3. **Read only the references for what you touch:**

| Writing                            | Read                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------- |
| JavaScript / TypeScript            | [references/javascript-typescript.md](references/javascript-typescript.md) |
| CSS                                | [references/css.md](references/css.md)                                     |
| HTML / JSX markup                  | [references/html.md](references/html.md)                                   |
| UI components, state, data loading | [references/frontend-architecture.md](references/frontend-architecture.md) |
| Unsure how a rule below applies    | [references/principles.md](references/principles.md) — Bad/Good examples   |

## Core rules

**Scope**

- Smallest diff that solves the task properly. No unrelated renames, reformatting or refactors; mention what you noticed instead.
- An interface the user spelled out — prop/parameter names, signatures, file names, return shapes — is a requirement. Build exactly that; propose a better shape in your reply, do not impose it.
- Nothing "for later": no unused options, parameters, extension points or one-call wrappers.
- Fix the root cause, not the symptom. Clean only what your change touches (now-unused imports, a name you now know is wrong).

**Simplicity**

- Simplest thing that works: a function before a class, a conditional before a pattern.
- Abstract on the third occurrence, not the first; a wrong abstraction costs more than duplication.
- Keep related logic together; extract for reuse or for a clarifying name, not to shorten a file.

**Names**

- Domain words; one word per concept across the codebase. Searchable, no abbreviations, no type encodings, no repeated context.
- Booleans as positive assertions (`isLoading`, `hasItems`); functions are verbs; magic numbers and strings become named constants.

**Functions**

- One job, one level of abstraction. A block that needs a label comment is a function to extract.
- At most two positional parameters, then one options object. No boolean flag parameters — split the function.
- Pure where possible; side effects (I/O, DOM, storage, time, randomness) at the edges in functions named for them. Do not mutate arguments.
- Define before use. In a file: imports → constants → types → private helpers → main exported code. Follow the language's or project's convention where it differs.

**Control flow**

- Guard clauses and early returns; more than 2–3 levels of nesting means extract or invert.
- Name compound conditions. Positive conditions, no nested ternaries. A repeated `switch` on a type becomes a lookup table.

**Data and state**

- Make illegal states unrepresentable: a tagged union/enum instead of booleans plus optionals that can contradict.
- Parse external input once at the boundary into a trusted type; do not re-check it inside.
- One source of truth; derive instead of storing copies. Immutable by default. Talk to direct collaborators only.

**Errors**

- Never swallow an error: handle it (recover, tell the user, log with context) or let it propagate.
- No silent fallback that hides broken data. Keep the original error as the cause. Release what you acquire.

**Comments** say why, never what. No commented-out code, journal comments or section banners. A `TODO` names a ticket or owner.

**Structure** — the formatter owns formatting; dependencies point one way with no cycles; pass in what a function needs instead of reaching for globals; compose rather than inherit; delete dead code.

**Tests** — behaviour through the public interface, one concept per test, no real network/clock/randomness; a bug fix comes with a failing test; never weaken a test to pass.

**Safety** — validate and escape external input, parameterise queries; no secrets or personal data in code, logs or analytics.

## Before finishing

- Re-read your diff: only what the task needs? Anything now unused? Any flag parameter, deep nesting, swallowed error, magic value or debug leftover?
- Run the checks the project already has (type check, linter, tests) for the files you touched, and report the result as it is.
- No project or toolchain set up? Do not search the machine or install packages to build one — re-read the code instead and say what was not verified. Exception: a refactor that must keep behaviour — run old and new side by side if a runtime is at hand.

## When rules collide

Correctness and safety → project conventions → readability and simplicity → everything else (DRY, brevity, unmeasured performance).
