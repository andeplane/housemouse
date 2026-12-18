export type Mode = "story" | "free";

export type Run = {
  readonly mode: Mode;
  readonly health: number;
  readonly keys: readonly number[];
  readonly armed: boolean;
  readonly protectedUntil: number;
  readonly result: "playing" | "won" | "caught";
};

export type GameEvent =
  | { type: "key"; index: number }
  | { type: "pickup" }
  | { type: "contact"; time: number };

const keyCount = 3;
const graceSeconds = 2;

export function newGame(mode: Mode): Run {
  if (mode !== "story" && mode !== "free") throw new RangeError("Unknown game mode");
  return Object.freeze({
    mode, health: 3, keys: Object.freeze([]), armed: false,
    protectedUntil: 0, result: "playing"
  });
}

export function collect(run: Run, index: number): Run {
  if (!Number.isInteger(index) || index < 0 || index >= keyCount || run.keys.includes(index)) {
    return run;
  }
  const keys = Object.freeze([...run.keys, index]);
  return Object.freeze({ ...run, keys, result: keys.length === keyCount ? "won" : "playing" });
}

export function contact(run: Run, time: number): Run {
  if (!Number.isFinite(time) || time < run.protectedUntil) return run;
  const health = run.health - 1;
  return Object.freeze({
    ...run, health, protectedUntil: time + graceSeconds,
    result: health === 0 ? "caught" : "playing"
  });
}
