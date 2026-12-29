# Plan

The spec is in `AGENTS.md`. Each branch starts from `main` and is squash-merged
back through a pull request once its tests, type check and build pass. Tests go in
the same commit as the code they cover. Commits follow the `commit` skill.

## 0. First setup (`main`)

- [x] `chore: add Vue starter and project spec`, with `*.vcf` ignored

## 1. `chore/clean-starter`

- [x] `chore: remove router, pinia and devtools`
- [x] `chore: replace sample page and tests` (keep Playwright)
- [x] `docs: rewrite README`

Done when a blank app with the right title and page language builds.

## 2. `feat/number-rules`

- [x] `feat: clean phone values`
- [x] `feat: convert Nigerian numbers to +234`
- [x] `feat: flag numbers for review`

Done when every number in the spec's test table passes.

## 3. `feat/vcard-processing`

- [x] `feat: map file bytes to text and back`
- [x] `feat: find and fix TEL lines`
- [x] `feat: report changes and review items with names`

Done when only the intended bytes change, including with CRLF, photos and folded
lines.

## 4. `feat/upload-preview`

- [x] `feat: add file picker and drop zone`
- [x] `feat: preview changes and review list` (all changes apply, no unticking)

Done when you can load a file and check the results.

## 5. `feat/download`

- [x] `feat: download fixed file`
- [x] `feat: add backup and test-import reminder`

Done when the `_fixed.vcf` file downloads correctly. Then try a real export and
import a few contacts first. Keep that file outside the project folder.

## 6. `feat/polish`

- [x] `style: fit phone screens`
- [x] `fix: keyboard and focus handling`
- [x] `test: cover full flow, offline use and no network requests`

Done when everything under "Done when" in the spec is met.

## Later: `chore/vercel-deploy`

- [ ] `chore: add Vercel config and security headers`

Done when the live site works.
