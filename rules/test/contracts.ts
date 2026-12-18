// Compile this consumer without emitting or running it.
import { advance, newGame, type Mode, type Run, type GameEvent } from "../src/app/main.js";

const mode: Mode = "story";
const run: Run = newGame(mode);
const next: Run = advance(run, { type: "pickup" });
void advance(next, { type: "contact", time: 5.5 });
void advance(newGame("free"), { type: "key", index: 0 });

// @ts-expect-error A different game type needs an explicit policy.
void newGame("practice");
// @ts-expect-error Clock input belongs to the caller.
void advance(run, { type: "contact" });
// @ts-expect-error Inventory indexes come from the map as numbers.
void advance(run, { type: "key", index: "1" });
// @ts-expect-error Player movement stays outside the game rules.
void advance(run, { type: "jump" });
// @ts-expect-error A renderer must dispatch an event instead of mutating health.
run.health--;
// @ts-expect-error A renderer must not append keys in place.
run.keys.push(2);
// @ts-expect-error Private transition helpers are not part of the API.
import { collect } from "../src/app/main.js";
void collect;

export function screen(state: Run): string {
  switch (state.result) {
    case "playing": return "Game";
    case "won": return "Victory";
    case "caught": return "Try again";
  }
}

export function describe(event: GameEvent): string {
  switch (event.type) {
    case "pickup": return "Cork gun";
    case "key": return String(event.index);
    case "contact": return String(event.time);
  }
}
