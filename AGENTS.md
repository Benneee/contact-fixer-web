# AGENTS.md

## Project

A web app that adds `+234` to Nigerian mobile numbers in a vCard (`.vcf`) file.

**Why:** the user lives in France and uses WhatsApp with a French number. Contacts
saved as `0...` without the Nigerian country code don't show their names when those
people message.

**User:** anybody with a similar problem

## Stack

- Vite, Vue 3, TypeScript (strict), Vitest
- Static site. No backend, database, accounts or analytics

## Privacy (hard requirements)

Contact files hold highly sensitive data, including bank account numbers saved as
contacts.

- Process the file entirely in the browser. No network requests with file data
- No logging of names or numbers, no storage (localStorage, IndexedDB)
- No third-party scripts
- Never commit a real `.vcf`. Add `*.vcf` to `.gitignore`. Use made-up fixtures,
  written inline in the tests

## User flow

1. Pick or drop a `.vcf` file
2. Preview: changes (name, old, new) and numbers to check by hand
3. Download `<original-name>_fixed.vcf`
4. Remind the user to keep the original and to try importing a few contacts first,
   because importing can create duplicates

## Number rules

Clean the value first: remove whitespace, `- . ( )` and invisible formatting
characters (U+200B-U+200F, U+2010-U+2015, U+202A-U+202E, U+2066-U+2069).

| Cleaned value | Result |
|---|---|
| 11 digits starting `070`, `080`, `081`, `090`, `091` | drop the `0`, add `+234` |
| `+234` followed by a number from the row above | remove the extra `0` |
| Any other value starting `+` | unchanged |
| 10 digits starting `070`, `080`, `081`, `090`, `091` | unchanged, list for review |
| Any other 10 digits, `0` then `1`-`9` (French format) | unchanged |
| Anything else starting `0` or `234` | unchanged, list for review |
| Everything else | unchanged |

A 10-digit value may be French or a Nigerian number missing a digit. Never guess.

## File handling

- A phone line has `TEL` as its property name: `TEL:`, `TEL;type=CELL:`,
  `item1.TEL;...:`, sometimes with a `tel:` value prefix. All labels (mobile, home,
  work) count
- Change only the number on lines that need fixing. Every other byte must stay the
  same, including `\r\n` endings, photos and folded lines (continuations start with
  a space or tab)
- Do not parse and re-serialise the vCard with a library
- `File.text()` can corrupt bytes that aren't valid UTF-8. Read an `ArrayBuffer`,
  map each byte to one character, process, then map back to bytes. Decode as UTF-8
  only for cleaning numbers and displaying names
- A phone value folded across lines: leave it and list it for review
- Real files can be large (about 40,000 lines, mostly photo data)

## Structure

    src/lib/numbers.ts    clean, toInternational, needsReview (pure)
    src/lib/vcard.ts      process(text) -> { output, changes, review } (pure)
    src/lib/file.ts       bytes <-> string, download
    src/components/       upload, preview, download
    src/lib/*.test.ts

## Test cases

| Input | Expected |
|---|---|
| `0803 123-4567` | `+2348031234567` |
| `+234 0803 123 4567` | `+2348031234567` |
| `+234 803 123 4567` | unchanged |
| `06 12 34 56 78` | unchanged |
| `080312345` | unchanged, review |
| `0803123456` | unchanged, review |
| `2348031234567` | unchanged, review |
| `009447000000000` | unchanged, review |

Also test: a number wrapped in U+202A/U+202C, CRLF preserved, non-UTF-8 bytes
preserved, and `TEL` appearing inside photo data left alone.

## Done when

- Tests, type check and build pass
- A fixture run changes only the intended lines
- The app works with the network disconnected after loading
- It is usable on a phone screen and by keyboard

## Out of scope

Other countries, editing contacts in the app, syncing with iCloud or Google.
