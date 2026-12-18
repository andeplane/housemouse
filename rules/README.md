# Housemouse game rules

The browser imports [the public entry](src/app/main.ts). It owns the clock, controls, graphics, sound and save policy. The rule package takes a snapshot and one event and returns the next snapshot. Replaying the same inputs makes the same decisions.

```ts
const run = newGame("story")
const next = advance(run, { type: "key", index: 2 })
if (next !== run) playPickupSound()
```

Pass absolute simulation seconds with each contact. A contact at time 0 takes one of three lives, the next one counts from 2 seconds onward. Gun pickup and keys leave the grace period intact. Each of the three distinct key IDs (0, 1, 2) can be collected once, in any order. A win or capture ends the run. Start a fresh run with `newGame`. In `free` mode all story events are inert.

An ignored action returns the input object. The [behavior checks](test/behavior.test.mjs) assert identity so a repeated event cannot trigger another sound or hit effect. Both the snapshot and the key list are frozen. Accept snapshots from this API only. If adding saved games, validate them at the boundary before handing them to the reducer.

## Run the checks

Run `./verify` here with Node 22.22+ and npm for a clean install and full verification. The app runtime has no dependencies. For targeted work after `npm ci --ignore-scripts` use:

- `npm run boundaries` tests allowed and forbidden imports, then checks the real graph.
- `npm test` compiles a [consumer contract](test/contracts.ts), builds declarations and JavaScript and exercises the public package entry.
- `npm run check` runs both.
- `npm run demo` replays the same event list in both modes after a build.

## Ownership

| File | Responsibility | Permitted imports |
| --- | --- | --- |
| `src/app/main.ts` | Public surface for consumers | `run/advance.ts` and private app helpers |
| `src/run/advance.ts` | Ignore free and finished runs, dispatch events | Its own folder |
| `src/run/domain.ts` and `domain/` | Model and transition rules | Domain helpers only |

This package derives from the TypeScript template in [andeplane/ai-codebase-boilerplate](https://github.com/andeplane/ai-codebase-boilerplate/tree/65c5b5660c85697a1248690ebeaca4e156361c3b/typescript). Storage and the sample project's permissions were removed because this operation has no external effects. See [guardrails](GUARDRAILS.md) for checker scope and review guidance.
