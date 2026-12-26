/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import assert from "node:assert/strict";
import { createDefaultCharacter } from "../src/data";
import {
  buildCharacterRevisionTrees,
  createCharacterRevision,
  retainNewestRevisions,
  revisionSubtreeIds,
} from "../src/history";

const character = createDefaultCharacter("5e2024");
character.identity.name = "历史测试角色";
character.classes = [
  { id: "one", classResourceId: "fighter", level: 3, subclassId: "" },
  { id: "two", classResourceId: "wizard", level: 2, subclassId: "" },
];

const revision = createCharacterRevision(character, "edit-commit", {
  id: "revision-a",
  createdAt: "2026-07-25T01:00:00.000Z",
});

assert.equal(revision.characterName, "历史测试角色");
assert.equal(revision.level, 5, "历史摘要应使用所有职业等级之和");
assert.equal(revision.reason, "edit-commit");

character.identity.name = "修改后的名字";
assert.equal(
  revision.character.identity.name,
  "历史测试角色",
  "历史快照必须与后续角色修改隔离",
);

const revisions = [
  revision,
  createCharacterRevision(character, "manual", {
    id: "revision-c",
    createdAt: "2026-07-25T03:00:00.000Z",
  }),
  createCharacterRevision(character, "before-restore", {
    id: "revision-b",
    createdAt: "2026-07-25T02:00:00.000Z",
  }),
];

assert.deepEqual(
  retainNewestRevisions(revisions, 2).map((item) => item.id),
  ["revision-c", "revision-b"],
  "历史应按时间倒序排列并只保留最新记录",
);
assert.deepEqual(retainNewestRevisions(revisions, 0), []);

const branchRoot = createCharacterRevision(character, "edit-commit", {
  id: "root",
  createdAt: "2026-07-25T04:00:00.000Z",
});
const branchLeft = createCharacterRevision(character, "edit-commit", {
  id: "left",
  parentRevisionId: "root",
  createdAt: "2026-07-25T05:00:00.000Z",
});
const branchRight = createCharacterRevision(character, "edit-commit", {
  id: "right",
  parentRevisionId: "root",
  createdAt: "2026-07-25T06:00:00.000Z",
});
const branchLeaf = createCharacterRevision(character, "edit-commit", {
  id: "leaf",
  parentRevisionId: "left",
  createdAt: "2026-07-25T07:00:00.000Z",
});
const tree = buildCharacterRevisionTrees([
  branchRight,
  branchLeaf,
  branchRoot,
  branchLeft,
])[0];

assert.equal(tree.roots.length, 1);
assert.equal(tree.roots[0].revision.id, "root");
assert.deepEqual(
  tree.roots[0].children.map((node) => node.revision.id),
  ["left", "right"],
  "同一父节点下的分支应按创建时间排列",
);
assert.equal(tree.roots[0].children[0].children[0].revision.id, "leaf");
assert.deepEqual(
  new Set(revisionSubtreeIds([branchRoot, branchLeft, branchRight, branchLeaf], "left")),
  new Set(["left", "leaf"]),
  "删除分支必须覆盖所选节点的全部后代",
);

const orphan = createCharacterRevision(character, "manual", {
  id: "orphan",
  parentRevisionId: "missing",
  createdAt: "2026-07-25T08:00:00.000Z",
});
assert.equal(
  buildCharacterRevisionTrees([orphan])[0].roots[0].revision.id,
  "orphan",
  "父节点缺失时应将节点安全降级为树根",
);

const orphanChild = { ...branchLeft, parentRevisionId: "orphan" };
const mixed = [orphan, orphanChild, branchLeaf, { ...branchRight, characterId: "other", parentRevisionId: "orphan" }];
assert.deepEqual(revisionSubtreeIds(mixed, "orphan"), ["orphan", "left", "leaf"]);
const retained = buildCharacterRevisionTrees(mixed).find((entry) => entry.characterId === character.id)!;
assert.equal(retained.roots.length, 1);
assert.equal(retained.roots[0].children[0].children[0].revision.id, "leaf");
const cyclic = [{ ...orphan, parentRevisionId: "left" }, orphanChild];
assert.equal(buildCharacterRevisionTrees(cyclic)[0].roots.length, 2);
assert.deepEqual(revisionSubtreeIds(cyclic, "left"), ["left"]);

console.log("Version history tests passed.");
