# Keeping rule changes local

The template's `./verify` runs on Node 22.22+ with npm and a POSIX shell. It installs exact dependencies from both lockfiles. The policy fixtures run before the real source scan, compiler contract and behavior checks. Oxlint applies the limits in `.quality/oxlint.json`. Energy State Analyzer fails on high cognitive complexity and on medium coherence, inversion or oversized-block findings.

The [import checker](boundaries.mjs) covers modules under `src`. Each owner has one entry. The policy checks static imports, literal dynamic imports, type references, re-exports, cycles and private paths. It rejects packages, ambient references, aliases and computed imports. It cannot prove purity or police other packages reaching directly into a source folder. The browser should import only `rules/src/app/main.ts`.

Changes to the policy, tests, compiler settings, public contracts and quality tools merit independent review. Describe the new permission, who owns it, a legal use and an adjacent shortcut that still fails. If enabling automated merges, run verification on the combined candidate and require the check and policy reviewers on the host. These scripts affect local checks only.
