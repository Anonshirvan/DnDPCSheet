/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { classResourceData, effectiveSubclassesForClass, maximumSpellLevel, raceResourceData, spellcastingFeatureForClass } from "../src/rules";
import { classSpellGrants, originSpellOptions, readResourceFiles, resourceOptionKey, resourcesByType, resolveExpandedSpellResources } from "../src/resources";
import { allowsSchool, classSpellChoices, originSpellChoices } from "../src/spell-choices";
import { newClassSource, spellEntryFromResource } from "../src/sheet";
import { characterGrants, characterOptions } from "../src/character-grants";
import { createDefaultCharacter } from "../src/data";
import { featureCounters } from "../src/feature-counters";
import { recoverCounters } from "../src/rules";
import type { ResourceEntry } from "../src/types";

const classResource: ResourceEntry = {
  id: "demo-class-new",
  type: "class",
  name: "巡灯人",
  packId: "2024",
  data: {
    ruleset: "5e2024",
    classKey: "lantern",
    hitDie: 10,
    subclassLabel: "巡灯分支",
    subclassLevel: 3,
    features: [],
  },
};

const fallbackSubclass: ResourceEntry = {
  id: "demo-path-old",
  type: "subclass",
  name: "引路者",
  source: "自制样例",
  packId: "2014",
  data: {
    ruleset: "5e2014",
    classKey: "lantern",
    compatibility: { mode: "fallback-only", targetRulesets: ["5e2024"] },
    expandedSpells: [{ spellId: "demo-spell-old", level: 3, alwaysPrepared: true }],
    features: [
      { id: "early", name: "早期特性", level: 1, description: "" },
      {
        id: "casting",
        name: "施法",
        level: 3,
        description: "",
        spellcasting: { mode: "third-down", ability: "int", spellListClassNames: ["巡灯人"] },
      },
    ],
  },
};

const [fallback] = effectiveSubclassesForClass(classResource, [fallbackSubclass]);
assert(fallback);
assert.equal(fallback.adapted, true);
assert.equal(fallback.features[0].level, 3);
assert.equal(spellcastingFeatureForClass(classResource.data as never, fallback, 3)?.mode, "third-down");

const nativeSubclass: ResourceEntry = {
  ...fallbackSubclass,
  id: "demo-path-new",
  packId: "2024",
  data: { ...fallbackSubclass.data, ruleset: "5e2024", compatibility: undefined },
};
const preferred = effectiveSubclassesForClass(classResource, [fallbackSubclass, nativeSubclass]);
assert.deepEqual(preferred.map((entry) => entry.id), [nativeSubclass.id]);

const undeclared = { ...fallbackSubclass, id: "undeclared", name: "未声明子职", data: { ...fallbackSubclass.data, compatibility: undefined } };
assert.equal(effectiveSubclassesForClass(classResource, [undeclared]).length, 0);

const spell2014: ResourceEntry = { id: "demo-spell-old", type: "spell", name: "映灯", packId: "2014", data: { level: 1 } };
const spell2024: ResourceEntry = { id: "demo-spell-new", type: "spell", name: "映灯", packId: "2024", data: { level: 1 } };
const resolved = resolveExpandedSpellResources(fallback.expandedSpells, fallback, classResource, [spell2014, spell2024]);
assert.equal(resolved[0]?.resource.id, spell2024.id);
assert.equal(resolveExpandedSpellResources(fallback.expandedSpells, fallback, classResource, [spell2014])[0]?.resource.id, spell2014.id);

// An off-school spell already selected in a batch spends one exception.
const restricted = { ...fallback, schoolRestriction: ["防护"] };
const previous = [spellEntryFromResource(spell2014)];
assert.ok(!allowsSchool(restricted, 7, spell2024, previous, []));
assert.ok(allowsSchool(restricted, 8, spell2024, previous, []));

// Source-only builds have no books. When supplied, check every dependency
// and both native and compatible spell tables through the actual importer.
const file = "resources/DnDPCSheet.library.json";
if (existsSync(file)) {
  const packs = readResourceFiles([JSON.parse(readFileSync(file, "utf8"))]);
  // Check the bundled data through the same selectors the sheet uses.
  for (const ruleset of ["5e2014", "5e2024"] as const) {
    const pc = createDefaultCharacter(ruleset);
    const options = characterOptions(packs, ruleset);
    const select = (key: string, level: number, sub?: string) => {
      const base = options.classOptions.find(e => e.data?.classKey === key)!;
      const branch = options.subclasses.get(base)?.find(e => !e.adapted && e.name === sub);
      Object.assign(pc.classes[0], { level, classResourceId: base.id, classPackId: base.packId,
        subclassId: branch?.id ?? "", subclassPackId: branch?.packId });
      return characterGrants(pc, options);
    };
    assert.equal(select("monk", 14).saves.size, 6);
    assert.equal(select("monk", 13).saves.size, 2);
    assert.ok(select("rogue", 15).saves.has("wis"));
    assert.equal(select("rogue", 15).saves.has("cha"), ruleset === "5e2024");
    assert.ok(select("artificer", 3, "战地匠师").originWeapons.includes("martial"));
    assert.ok(select("bard", 3, "勇气学院").originWeapons.includes("martial"));
    if (ruleset === "5e2014") continue;

    pc.origin.raceResourceId = options.raceOptions.find(e => e.name === "矮人" && e.data?.ruleset === ruleset)!.id;
    pc.origin.backgroundResourceId = options.backgroundOptions.find(e => e.name === "农民")!.id;
    assert.equal(select("fighter", 1).featureHp, 3);
    const context = { abilityModifiers: { str: 0, dex: 0, con: 0, int: 3, wis: 0, cha: 0 },
      proficiencyBonus: 3, classLevels: { fighter: 5 }, characterLevel: 5 };
    const sync = (level: number) => {
      context.classLevels.fighter = context.characterLevel = level;
      const pools = featureCounters(pc, select("fighter", level, "灵能武士"), context);
      pc.counters = pools.counters;
      pc.inactiveCounters = pools.inactiveCounters;
      return pc.counters.find(c => c.name === "灵能骰")!;
    };
    sync(5).current = 0;
    sync(4);
    assert.equal(sync(5).current, 0);
    sync(4);
    pc.counters = recoverCounters(pc.counters, ["shortRest"], context);
    assert.equal(sync(4).current, 1);
  }
  const spells = resourcesByType(packs, "spell");
  const subclasses = resourcesByType(packs, "subclass");
  for (const pack of packs) {
    for (const dep of pack.requires ?? []) assert.ok(packs.some(p => p.id === dep.id), pack.name + " → " + dep.name);
  }
  const feats = resourcesByType(packs, "feat");
  for (const entry of [...resourcesByType(packs, "race"), ...resourcesByType(packs, "background"), ...feats]) {
    const ids = entry.data?.spellListAdditions;
    if (Array.isArray(ids)) assert.equal(originSpellOptions(entry, entry, spells).length, ids.length, entry.name);
    if (!entry.data?.originMagic) continue;
    if (entry.name === "医疗龙纹" && Array.isArray(ids)) {
      const upgraded = originSpellChoices(entry, undefined, 10, spells, {}, 4, undefined, undefined, feats);
      assert.equal(upgraded.entries.find(s => s.name === "疗伤术")?.grantedUses, 4);
      assert.equal(upgraded.entries.length, ids.length + 2);
    }
    for (const sub of [undefined, ...(raceResourceData(entry)?.subraces ?? [])]) {
      const choices = (picks = {}) => originSpellChoices(entry, sub, 20, spells, picks, 6);
      const result = choices();
      const label = entry.name + " / " + (sub?.name ?? "");
      assert.ok(result.complete && result.choices.every(c => c.options.length), label);
      const branch = result.choices.find(c => c.options[0]?.type === "class");
      if (!branch) continue;
      for (const option of branch.options) {
        const picks = { [branch.id]: resourceOptionKey(option) };
        const opened = choices(picks);
        assert.ok(opened.choices.every(c => c.options.length), label + " / " + option.name);
        if (entry.name === "魔法学徒") {
          const [, a, b, first] = opened.choices;
          const picked = choices({ ...picks, [a.id]: resourceOptionKey(a.options[0]) });
          assert.ok(!picked.choices[2].options.includes(a.options[0]), b.label);
          assert.ok(first.options.every(s => s.data?.level === 1), label);
          if (entry.data.ruleset === "5e2014" && option.name === "牧师") assert.deepEqual(picked.abilities, ["wis"]);
        }
      }
    }
  }
  for (const entry of resourcesByType(packs, "class")) {
    const data = classResourceData(entry)!;
    assert.ok(classSpellGrants(20, entry, data, undefined, spells).complete, entry.name);
    for (const sub of effectiveSubclassesForClass(entry, subclasses)) {
      const table = sub.expandedSpells;
      const label = entry.name + " / " + sub.name;
      const choices = classSpellChoices(entry, sub, 20, spells);
      assert.ok(choices.complete && choices.choices.every(c => c.options.length), label);
      const resolved = resolveExpandedSpellResources(table, sub, entry, spells);
      assert.equal(resolved.length, table.length, label);
      for (const { definition, resource } of resolved) {
        if (!definition.alwaysPrepared) continue;
        const level = Math.max(definition.level, data.subclassLevel);
        const casting = spellcastingFeatureForClass(data, sub, level);
        assert.ok(casting, label);
        if (casting.mode === "none") continue; // Feature-only spells need no slots.
        const source = newClassSource({ id: "class", classResourceId: entry.id, level, subclassId: sub.id }, casting, label);
        assert.ok(Number(resource.data?.level) <= maximumSpellLevel(source), label + " / " + resource.name);
      }
    }
  }
}

console.log("子职跨规则资源兼容测试通过");
