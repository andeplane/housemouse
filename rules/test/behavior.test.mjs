import { test } from "node:test";
import assert from "node:assert/strict";
import * as api from "housemouse-rules";

const { advance, newGame } = api;
const pickup = { type: "pickup" };
const key = index => ({ type: "key", index });
const hit = time => ({ type: "contact", time });

test("the packaged API only exposes the two game operations", () => {
  assert.deepEqual(Object.keys(api).sort(), ["advance", "newGame"]);
  assert.throws(() => newGame("other"), RangeError);
});

test("story starts fresh and picking up the gun twice is harmless", () => {
  const start = newGame("story");
  const armed = advance(start, pickup);
  assert.deepEqual(start, {
    mode: "story", health: 3, keys: [], armed: false,
    protectedUntil: 0, result: "playing"
  });
  assert.deepEqual(armed, { ...start, armed: true });
  assert.strictEqual(advance(armed, pickup), armed);
  assert.ok(Object.isFrozen(armed));
});

test("all six key orders work, duplicate events leave the same snapshot", () => {
  for (const a of [0,1,2]) for (const b of [0,1,2]) {
    if (a === b) continue;
    const one = advance(newGame("story"), key(a));
    const two = advance(one, key(b));
    assert.strictEqual(advance(two, key(a)), two);
    assert.deepEqual(one.keys, [a]);
    assert.equal(two.result, "playing");
    const won = advance(two, key(3-a-b));
    assert.deepEqual(won.keys, [a,b,3-a-b]);
    assert.equal(won.result, "won");
    assert.ok(Object.isFrozen(won.keys));
    for (const event of [pickup, key(1), hit(9)]) assert.strictEqual(advance(won, event), won);
  }
});

test("only real keys and finite non-negative contact times count", () => {
  const start = newGame("story");
  for (const index of [NaN, 0.5, -1, 3, "1", Infinity]) assert.strictEqual(advance(start, key(index)), start);
  for (const time of [NaN, -1, Infinity, -Infinity, "0"]) assert.strictEqual(advance(start, hit(time)), start);
  for (const event of [undefined, null, {}, { type: "reset" }]) assert.strictEqual(advance(start, event), start);
});

test("guard contact respects grace even across pickups and out-of-order hits", () => {
  const start = newGame("story");
  const first = advance(start, hit(0));
  assert.equal(first.health, 2);
  assert.equal(first.protectedUntil, 2);
  const armed = advance(advance(first, key(1)), pickup);
  for (const time of [0, 1.99]) assert.strictEqual(advance(armed, hit(time)), armed);
  const second = advance(armed, hit(2));
  assert.equal(second.health, 1);
  assert.equal(second.protectedUntil, 4);
  assert.strictEqual(advance(second, hit(1)), second);
  const caught = advance(second, hit(4.25));
  assert.equal(caught.health, 0);
  assert.equal(caught.result, "caught");
  for (const event of [hit(10), key(2), pickup]) assert.strictEqual(advance(caught, event), caught);
  assert.deepEqual(newGame("story"), start);
});

test("free exploration ignores all story events without losing a life", () => {
  const free = newGame("free");
  for (const event of [pickup, key(0), hit(0), key(1), hit(4), key(2), hit(8)]) {
    assert.strictEqual(advance(free, event), free);
  }
  assert.equal(free.health, 3);
  assert.equal(free.result, "playing");
});
