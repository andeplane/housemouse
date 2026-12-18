# Editing Housemouse rules

- Begin with an example in `test/behavior.test.mjs` or `test/contracts.ts`. Check rejected events preserve snapshot identity and successful events keep prior state intact.
- Keep gameplay decisions in `src/run`. Pass external observations as arguments. Never read the clock, the browser or input devices from this package.
- Use direct relative ESM `.js` imports in production TypeScript and expose only the public API in `src/app/main.ts`.
- Run `npm run boundaries` for import changes. Pair permission changes with one positive and one negative fixture. Keep fixtures outside `src`.
- Follow the repository's worker policy for `npm run check` and the clean `./verify`. See [GUARDRAILS.md](GUARDRAILS.md) before changing public contracts, checks or dependency policy.
