import assert from "node:assert/strict";
import { test } from "node:test";
import { check } from "../boundaries.mjs";

const app = "app/main.ts";
const core = "run/domain.ts";
const useCase = "run/advance.ts";
const empty = new Map([app, core, useCase].map(file => [file, ""]));

const fixtures = [
  [app, 'export { advance, type Run } from "../run/advance.js";', null],
  [app, 'import type { Run } from "../run/advance.js";', null],
  [app, 'const next = import("../run/advance.js");', null],
  [useCase, 'import { collect } from "./domain.js";', null],
  ["run/domain/helper.ts", 'import type { Run } from "../domain.js";', null],
  [core, 'import { readFile } from "node:fs";', "Forbidden import"],
  [core, 'import type { Mesh } from "three";', "Forbidden import"],
  [core, 'import type { Run } from "../app/main.js";', "Forbidden import"],
  [core, 'import { advance } from "./advance.js";', "Forbidden import"],
  [useCase, 'export * from "../app/main.js";', "Forbidden import"],
  [app, 'export * from "../run/domain.js";', "Forbidden import"],
  [app, 'type T = import("../run/domain.js").Run;', "Forbidden import"],
  [app, 'const m = import("../run/domain.js");', "Forbidden import"],
  [app, 'const m = import(path);', "literal module"],
  [app, 'const m = require("../run/domain.js");', "CommonJS"],
  [app, 'import "../../src/run/domain.js";', "Forbidden import"],
  [app, 'import "../run/%64omain.js";', "Forbidden import"],
  [app, 'import "./not-here.js";', "Missing target"],
  ["app/client.ts", 'import "../run/advance.js";', "Forbidden import"],
  ["app/client.ts", 'import { type Run, advance } from "../run/advance.js";', "Forbidden import"],
  ["app/client.ts", 'const m = import("../run/advance.js");', "Forbidden import"],
  ["app/client.ts", 'import * as x from "../run/advance.js";', "Forbidden import"],
  [core, '/// <reference lib="dom" />', "ambient"],
  ["misc/helpers.ts", "export const ok = 1;", "Unregistered"],
  ["run/helper.mts", "export const ok = 1;", "Unregistered"]
];

for (const [file, source, expected] of fixtures) {
  test(file + " | " + source, () => {
    const errors = check(new Map(empty).set(file, source));
    if (expected) assert.ok(errors.some(e => e.includes(expected)), errors.join("\n"));
    else assert.deepEqual(errors, []);
  });
}

test("type-only dependencies also participate in cycle detection", () => {
  const modules = new Map(empty)
    .set(useCase, 'import type { Value } from "./helper.js";')
    .set("run/helper.ts", 'export type { Value } from "./advance.js";');
  assert.match(check(modules).join("\n"), /Dependency cycle/);
});

test("missing entry points fail closed", () => {
  assert.match(check(new Map()).join("\n"), /Missing entry/);
});
