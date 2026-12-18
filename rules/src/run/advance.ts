import { collect, contact, type GameEvent, type Run } from "./domain.js";

export { newGame, type GameEvent, type Mode, type Run } from "./domain.js";

/** A rejected action returns the input object, so the caller can skip effects. */
export function advance(run: Run, event: GameEvent): Run {
  if (run.mode === "free" || run.result !== "playing") return run;
  switch (event?.type) {
    case "pickup": return run.armed ? run : Object.freeze({ ...run, armed: true });
    case "key": return collect(run, event.index);
    case "contact": return contact(run, event.time);
    default: return run;
  }
}
