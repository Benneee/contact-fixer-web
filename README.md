# Contact Fixer

Adds `+234` to Nigerian mobile numbers in a vCard (`.vcf`) file, so WhatsApp on a
non-Nigerian number can show your contacts' names.

The app is still being built. See [PLAN.md](PLAN.md) for progress and
[AGENTS.md](AGENTS.md) for the rules it follows.

## Demo

![Loading a sample contacts file, reviewing the changes and downloading the fixed file](docs/demo.gif)

All names and numbers in the demo are invented.

## Privacy

Your contact file is meant to stay on your device: no uploads, storage or
analytics. Never commit a real `.vcf` file to this repository.

## Development

Needs Node `^22.18.0` or `>=24.12.0`, and pnpm.

```sh
pnpm install
pnpm dev                # local server
pnpm build              # type check and production build
pnpm test:unit --run    # unit tests
pnpm test:e2e           # browser tests on a build (first run: pnpm exec playwright install)
```
