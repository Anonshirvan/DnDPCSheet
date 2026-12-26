/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import assert from "node:assert/strict";
import { createDefaultCharacter, readCharacter } from "../src/data";
import { mergePacks, readResourceFiles } from "../src/resources";
import { LIBRARY_SCHEMA, RESOURCE_SCHEMA } from "../src/schema";
import { createWriteQueue } from "../src/storage";

for (const ruleset of ["5e2014", "5e2024"] as const) {
  const character = createDefaultCharacter(ruleset);
  character.identity.name = "新角色";
  assert.equal(readCharacter(JSON.parse(JSON.stringify(character))).identity.name, "新角色");
  for (const change of [
    { schema: "pcsheet.character/v8" }, { identity: {} }, { abilities: null },
    { classes: [] }, { combat: {} }, { id: "" }, { attacks: [{}] }, { inventory: [null] },
  ]) assert.throws(() => readCharacter({ ...character, ...change }));
  assert.throws(() => readCharacter({ schema: character.schema }));
}

const core = { schema: RESOURCE_SCHEMA, id: "core", name: "内置", enabled: true, version: "1", entries: [] };
const external = { ...core, id: "user", name: "个人", enabled: false };
const library = { schema: LIBRARY_SCHEMA, packs: [{ ...core, name: "过期", enabled: false }, external] };
const merged = mergePacks([core], readResourceFiles([library]), core.id);
assert.deepEqual(merged.map((p) => [p.name, p.enabled]), [["内置", false], ["个人", false]]);
assert.deepEqual(mergePacks(merged, readResourceFiles([library]), core.id), merged);
assert.deepEqual(mergePacks([], [external]), [external]);
assert.deepEqual(mergePacks([external], [{ ...external, name: "新版" }])[0].name, "新版");
assert.equal(readResourceFiles([external])[0].id, "user");
for (const packs of [[], [external, {}], [external, external], [{ ...core, enabled: "false" }]]) {
  assert.throws(() => readResourceFiles([{ ...library, packs }]));
}
for (const level of [0, 1.5, 21, NaN, Infinity]) {
  const c = createDefaultCharacter();
  c.classes[0].level = level;
  assert.throws(() => readCharacter(c));
}
const trial = { id: "trial", type: "class", name: "测试职业" };
const info = { ruleset: "5e2024", classKey: "trial", features: [] };
const feature = { id: "test", name: "特性", level: 1 };
for (const change of [
  { features: [null] },
  { features: [{ ...feature, counterGrants: [null] }] },
  { features: [{ ...feature, specialAbilityGrants: {} }] },
  { features: [{ ...feature, spellcasting: { mode: "full", ability: "int", spellListClassNames: [null] } }] },
  { spellListExpansion: [{ level: 2, classNames: null }] },
  { expandedSpells: [null] },
  { subraces: [{ id: "test", name: "测试", features: [null] }] },
]) {
  const malformed = { ...external, entries: [{ ...trial, data: { ...info, ...change } }] };
  assert.throws(() => readResourceFiles([core, malformed]), /trial.*data\./);
}
const enqueue = createWriteQueue();
const order: number[] = [];
const first = enqueue(async () => {
  await new Promise((resolve) => setTimeout(resolve, 10));
  order.push(1);
  throw new Error("模拟失败");
});
const second = enqueue(async () => order.push(2));
await assert.rejects(first);
await second;
assert.deepEqual(order, [1, 2]);
console.log("角色校验、书库合并、存储队列测试通过");
