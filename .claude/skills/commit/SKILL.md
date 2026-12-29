---
name: commit
description: Write a commit message in this project's required format (Description, Tests added, References) and commit only after the developer approves. Use whenever the developer asks to commit, or when a change is ready for review.
---

# Commit

Every commit in this repository uses the same format. Follow it exactly. `chore` commits (including skills) need only the subject and a Description.

## Before committing

1. **Never commit or push until the developer has reviewed the changes and said so.** Showing the draft message and waiting is part of this skill.
2. Stage files by name. Never `git add -A` or `git add .`. Never stage `.env`, `*.vcf` or anything containing secrets or real contact details.
3. One idea per commit. If the diff covers two ideas, say so and propose splitting it.
4. Run these checks and report the results with the draft. None of them edits files (`pnpm lint` and `pnpm format` do, so don't use them as checks):
   - `pnpm exec oxlint .`
   - `pnpm exec eslint .`
   - `pnpm exec oxfmt --check src/`
   - `pnpm type-check`
   - `pnpm test:unit --run`

## Message format

```
<type>(<scope>): <subject>

Description:
- <why the change was made>
- <what changed>

Tests added:
- <test file or case, and what it proves>

References:
- <doc path and section>
```

### Subject line

- [Conventional Commits](https://www.conventionalcommits.org/): `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `ci`, `build`.
- Scope is optional. When used, it is the module, e.g. `numbers`, `vcard`, `file`, `ui`.
- Imperative mood, lower case after the colon, no full stop, 72 characters or fewer.

### Sections

**Description is required in every commit.** **Tests added** and **References** are required in every commit **except `chore` commits** (this includes changes to skills and other assistant configuration), where they are left out. For every other type, never leave them out.

- **Description:** short bullet points, not prose. At least one bullet says **why** the change was made and at least one says **what** changed. Keep each bullet to one line where possible.
- **Tests added:** list the test files or cases and what each proves. If no tests were added, write `- None: <one-line reason>` (for example, a docs-only change). Omitted only for `chore` commits.
- **References:** point to where the change is described in the docs, as a path plus section, e.g. `AGENTS.md, Number rules`, `PLAN.md, 2. feat/number-rules`. Use only sections that exist; check them before writing. Omitted only for `chore` commits.

## Never include

- Any real name, phone number, account number or other content from a contact file.
- Long explanations. If it needs an article, it belongs in the docs and gets a reference.

## Procedure

1. Run `git status` and `git diff` (staged and unstaged) to see exactly what will be committed.
2. Draft the message in the format above and show it with the list of files to be staged and the check results.
3. Wait for the developer's explicit approval.
4. Stage the named files and commit with the approved message. Do not amend or rewrite history without being asked.
5. Push only when the developer asks, from a branch named as in `PLAN.md` (`feat/<idea>` or `chore/<idea>`). Never push to `main`.

## Pull requests

A squash-merged pull request uses the commit subject as its title and the same three sections as its body.
