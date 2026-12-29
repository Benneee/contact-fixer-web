# Contact Fixer

Adds `+234` to Nigerian mobile numbers in a vCard (`.vcf`) file, so WhatsApp on a
non-Nigerian number can show your contacts' names.

**Use it here: <https://contact-fixer-web.vercel.app>**

## Demo

![Loading a sample contacts file, reviewing the changes and downloading the fixed file](docs/demo.gif)

All names and numbers in the demo are invented.

## How to use it

1. Export your contacts as a vCard (`.vcf`) file. Keep it as your backup.
2. Choose the file in the app, or drop it onto the page.
3. Review the numbers to change and the ones to check by hand.
4. Download `<original-name>_fixed.vcf`.
5. Import a few contacts first, because importing can create duplicates.

## What changes

| Number in your file | Result |
| --- | --- |
| Nigerian mobile, such as `0803 123 4567` | `+2348031234567` |
| `+234` followed by an extra `0` | The `0` is removed |
| Other numbers starting `+`, and French numbers | Unchanged |
| Unclear, such as a number with a digit missing | Unchanged, listed to check by hand |

Only the numbers being fixed are edited. The rest of the file stays as it was.

## Privacy

Your file is processed in your browser. It is not uploaded or stored, and there
are no analytics. Once the page has loaded, the app works without a connection.

## Development

Needs Node `^22.18.0` or `>=24.12.0`, and pnpm.

```sh
pnpm install
pnpm dev                # local server
pnpm build              # type check and production build
pnpm test:unit --run    # unit tests
pnpm test:e2e           # browser tests on a build (first run: pnpm exec playwright install)
```

Never commit a real `.vcf` file to this repository. The rules the app follows are
in [AGENTS.md](AGENTS.md).
