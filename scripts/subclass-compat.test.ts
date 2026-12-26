/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import assert from "node:assert/strict";
import { effectiveSubclassesForClass, spellcastingFeatureForClass } from "../src/rules";
import { resolveExpandedSpellResources } from "../src/resources";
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

console.log("子职跨规则资源兼容测试通过");
