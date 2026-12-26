/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.8. */
import { CHARACTER_SCHEMA, storageKeys } from "./schema";
import type {
  CharacterData,
  CharacterHistory,
  CharacterRevision,
  CharacterRevisionHead,
  CharacterRevisionReason,
  CharacterRevisionTree,
  CharacterRevisionTreeNode,
} from "./types";

import { checkLevelCounts, readCharacter } from "./data";
import {
  REVISION_STORE, HEAD_STORE, SHEET_STORE, CREATED_AT_INDEX,
  requestResult, withTransaction, guardedWrite,
} from "./database";

export const CHARACTER_REVISION_LIMIT = 100;

export function sameCharacterContent(left: CharacterData, right: CharacterData, resetting = false) {
  if (left === right) return true;
  if (left.ruleset !== right.ruleset || (!resetting && left.id !== right.id) ||
      left.identity?.portrait !== right.identity?.portrait) return false;

  // Compare the shape that survives a save/load round trip, including optional defaults.
  const content = (character: CharacterData) => {
    const copy = readCharacter(character);
    copy.updatedAt = "";
    copy.identity.portrait = ""; // Already compared without serializing a large image.
    if (resetting && copy.classes.length === 1 && copy.combat.hitDicePools.length === 1) {
      // A fresh blank sheet generates three new IDs. Preserve any unrelated references.
      const selection = copy.classes[0];
      const pool = copy.combat.hitDicePools[0];
      if (pool.sourceId === selection.id) pool.sourceId = "";
      copy.id = selection.id = pool.id = "";
    }
    return JSON.stringify(copy, (_, value) =>
      value && typeof value === "object" && !Array.isArray(value)
        ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
        : value);
  };
  try {
    return content(left) === content(right);
  } catch {
    // A damaged history entry cannot substitute for a restorable snapshot.
    return false;
  }
}

export function compareRevisionsNewestFirst(
  left: CharacterRevision,
  right: CharacterRevision,
): number {
  return (
    right.createdAt.localeCompare(left.createdAt) ||
    right.id.localeCompare(left.id)
  );
}

function compareRevisionsOldestFirst(
  left: CharacterRevision,
  right: CharacterRevision,
): number {
  return -compareRevisionsNewestFirst(left, right);
}

export function retainNewestRevisions(
  revisions: CharacterRevision[],
  limit = CHARACTER_REVISION_LIMIT,
): CharacterRevision[] {
  return [...revisions]
    .sort(compareRevisionsNewestFirst)
    .slice(0, Math.max(0, limit));
}

export function createCharacterRevision(
  character: CharacterData,
  reason: CharacterRevisionReason,
  options: {
    id?: string;
    createdAt?: string;
    parentRevisionId?: string;
  } = {},
): CharacterRevision {
  const createdAt = options.createdAt || new Date().toISOString();
  const id =
    options.id ||
    (typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `revision-${createdAt}-${Math.random().toString(36).slice(2)}`);

  return {
    id,
    parentRevisionId: options.parentRevisionId,
    createdAt,
    reason,
    characterId: character.id,
    characterName: character.identity.name.trim() || "未命名角色",
    ruleset: character.ruleset,
    level: character.classes.reduce(
      (total, selection) => total + Math.max(0, selection.level),
      0,
    ),
    character: structuredClone(character),
  };
}

function isCurrentRevision(value: unknown): value is CharacterRevision {
  if (!value || typeof value !== "object") return false;
  const revision = value as Partial<CharacterRevision>;
  return (
    typeof revision.id === "string" &&
    typeof revision.createdAt === "string" &&
    revision.character?.schema === CHARACTER_SCHEMA
  );
}

function hasValidParentChain(
  revision: CharacterRevision,
  byId: Map<string, CharacterRevision>,
): boolean {
  let parentId = revision.parentRevisionId;
  const visited = new Set([revision.id]);
  while (parentId) {
    if (visited.has(parentId)) return false;
    visited.add(parentId);
    const parent = byId.get(parentId);
    // 丢失直接父节点时成为根，祖父节点被裁剪不影响现有父子关系。
    if (!parent || parent.characterId !== revision.characterId)
      return parentId !== revision.parentRevisionId;
    parentId = parent.parentRevisionId;
  }
  return Boolean(revision.parentRevisionId);
}

export function buildCharacterRevisionTrees(
  revisions: CharacterRevision[],
): CharacterRevisionTree[] {
  const byId = new Map(revisions.map((revision) => [revision.id, revision]));
  const nodeById = new Map<string, CharacterRevisionTreeNode>(
    revisions.map((revision) => [
      revision.id,
      { revision, children: [] },
    ]),
  );
  const rootsByCharacter = new Map<string, CharacterRevisionTreeNode[]>();

  [...revisions].sort(compareRevisionsOldestFirst).forEach((revision) => {
    const node = nodeById.get(revision.id)!;
    if (hasValidParentChain(revision, byId)) {
      nodeById.get(revision.parentRevisionId!)!.children.push(node);
      return;
    }
    const roots = rootsByCharacter.get(revision.characterId) || [];
    roots.push(node);
    rootsByCharacter.set(revision.characterId, roots);
  });

  const sortChildren = (node: CharacterRevisionTreeNode) => {
    node.children.sort((left, right) =>
      compareRevisionsOldestFirst(left.revision, right.revision),
    );
    node.children.forEach(sortChildren);
  };

  return [...rootsByCharacter.entries()]
    .map(([characterId, roots]) => {
      roots.sort((left, right) =>
        compareRevisionsOldestFirst(left.revision, right.revision),
      );
      roots.forEach(sortChildren);
      const characterRevisions = revisions
        .filter((revision) => revision.characterId === characterId)
        .sort(compareRevisionsNewestFirst);
      return {
        characterId,
        characterName: characterRevisions[0]?.characterName || "未命名角色",
        latestAt: characterRevisions[0]?.createdAt || "",
        revisionCount: characterRevisions.length,
        roots,
      };
    })
    .sort((left, right) => right.latestAt.localeCompare(left.latestAt));
}

export function revisionSubtreeIds(
  revisions: CharacterRevision[],
  rootId: string,
): string[] {
  const byId = new Map(revisions.map((revision) => [revision.id, revision]));
  const childrenByParent = new Map<string, string[]>();
  revisions.forEach((revision) => {
    if (!revision.parentRevisionId || !hasValidParentChain(revision, byId)) return;
    const children = childrenByParent.get(revision.parentRevisionId) || [];
    children.push(revision.id);
    childrenByParent.set(revision.parentRevisionId, children);
  });
  const result: string[] = [];
  const pending = [rootId];
  const visited = new Set<string>();
  while (pending.length) {
    const id = pending.pop()!;
    if (visited.has(id)) continue;
    visited.add(id);
    result.push(id);
    pending.push(...(childrenByParent.get(id) || []));
  }
  return result;
}

export async function listCharacterHistory(): Promise<CharacterHistory> {
  return withTransaction([REVISION_STORE, HEAD_STORE], "readonly", async (transaction) => {
    const [revisionValues, headValues] = await Promise.all([
      requestResult(transaction.objectStore(REVISION_STORE).getAll()),
      requestResult(transaction.objectStore(HEAD_STORE).getAll()),
    ]);
    const revisions = (revisionValues as unknown[])
      .filter(isCurrentRevision)
      .sort(compareRevisionsNewestFirst);
    const revisionIds = new Set(revisions.map((revision) => revision.id));
    const heads = Object.fromEntries(
      (headValues as CharacterRevisionHead[])
        .filter((head) => revisionIds.has(head.revisionId))
        .map((head) => [head.characterId, head.revisionId]),
    );
    return { revisions, heads };
  });
}

async function appendRevision(
  tx: IDBTransaction,
  character: CharacterData,
  reason: CharacterRevisionReason,
  protectedId?: string,
): Promise<CharacterRevision | null> {
  const revisions = tx.objectStore(REVISION_STORE);
  const heads = tx.objectStore(HEAD_STORE);
  const currentHead = await requestResult<CharacterRevisionHead | undefined>(heads.get(character.id));
  if (currentHead) {
    const head = await requestResult(revisions.get(currentHead.revisionId));
    if (isCurrentRevision(head) && head.characterId === character.id &&
        sameCharacterContent(head.character, character)) return null;
  }
  const revision = createCharacterRevision(character, reason, {
    parentRevisionId: currentHead?.revisionId,
  });
  revisions.add(revision);
  heads.put({ characterId: character.id, revisionId: revision.id });
  const keys = await requestResult(revisions.index(CREATED_AT_INDEX).getAllKeys());
  const excess = Math.max(0, keys.length - CHARACTER_REVISION_LIMIT);
  if (excess) {
    const pruned = new Set(keys.filter((key) => key !== revision.id && key !== protectedId).slice(0, excess));
    pruned.forEach((key) => revisions.delete(key));
    const allHeads: CharacterRevisionHead[] = await requestResult(heads.getAll());
    for (const head of allHeads) {
      if (pruned.has(head.revisionId)) heads.delete(head.characterId);
    }
  }
  return revision;
}

const revisionStores = [REVISION_STORE, HEAD_STORE, SHEET_STORE];

export function saveCharacterRevision(character: CharacterData, reason: CharacterRevisionReason) {
  return guardedWrite(revisionStores, async (tx) => {
    checkLevelCounts(character);
    tx.objectStore(SHEET_STORE).put(character, storageKeys.character);
    return appendRevision(tx, character, reason);
  });
}

type Replacement =
  | { reason: "before-restore"; revisionId: string; characterId: string }
  | { reason: "before-import" | "before-reset"; next: CharacterData };

// An archive carries the character, not its history node. Scan newest first
// without loading a whole history of portraits into memory at once.
async function importedRevisionId(tx: IDBTransaction, character: CharacterData) {
  const request = tx.objectStore(REVISION_STORE).index(CREATED_AT_INDEX).openCursor(null, "prev");
  for (let cursor = await requestResult(request); cursor; cursor = await requestResult(request)) {
    const revision = cursor.value;
    if (isCurrentRevision(revision) && revision.characterId === character.id &&
        sameCharacterContent(revision.character, character)) return revision.id;
    cursor.continue();
  }
}

export async function replaceCharacter(current: CharacterData, change: Replacement): Promise<CharacterData> {
  checkLevelCounts(current);
  if (change.reason !== "before-restore") {
    checkLevelCounts(change.next);
    if (sameCharacterContent(current, change.next, change.reason === "before-reset")) return current;
  }
  return guardedWrite(revisionStores, async (tx) => {
    let next: CharacterData;
    if (change.reason === "before-restore") {
      const target = await requestResult(tx.objectStore(REVISION_STORE).get(change.revisionId));
      if (!isCurrentRevision(target) || target.characterId !== change.characterId ||
        target.character.id !== change.characterId) throw new Error("所选历史节点无效或已被删除");
      next = readCharacter(target.character);
      if (sameCharacterContent(current, next)) return current;
      await appendRevision(tx, current, change.reason, target.id);
      tx.objectStore(HEAD_STORE).put({ characterId: target.characterId, revisionId: target.id });
    } else {
      next = change.next;
      const targetId = change.reason === "before-import" ? await importedRevisionId(tx, next) : undefined;
      await appendRevision(tx, current, change.reason, targetId);
      if (targetId) tx.objectStore(HEAD_STORE).put({ characterId: next.id, revisionId: targetId });
    }
    tx.objectStore(SHEET_STORE).put(next, storageKeys.character);
    return next;
  }, result => result !== current);
}

export async function deleteCharacterRevision(id: string, confirmedIds?: string[]): Promise<string[]> {
  return guardedWrite(revisionStores, async (transaction) => {
    const revisionStore = transaction.objectStore(REVISION_STORE);
    const headStore = transaction.objectStore(HEAD_STORE);
    const [revisionValues, headValues] = await Promise.all([
      requestResult(revisionStore.getAll()),
      requestResult(headStore.getAll()),
    ]);
    const revisions = (revisionValues as unknown[]).filter(isCurrentRevision);
    const root = revisions.find((revision) => revision.id === id);
    if (!root) throw new Error("历史节点不存在");
    const deletedIds = revisionSubtreeIds(revisions, id);
    const deletedIdSet = new Set(deletedIds);
    if (confirmedIds && (confirmedIds.length !== deletedIds.length ||
      confirmedIds.some((key) => !deletedIdSet.has(key)))) throw new Error("历史分支已变化，请重新打开历史版本");
    deletedIds.forEach((revisionId) => revisionStore.delete(revisionId));
    (headValues as CharacterRevisionHead[]).forEach((head) => {
      if (!deletedIdSet.has(head.revisionId)) return;
      const validParent = revisions.some(
        (revision) =>
          revision.id === root.parentRevisionId && revision.characterId === root.characterId &&
          !deletedIdSet.has(revision.id),
      );
      if (root.parentRevisionId && validParent) {
        headStore.put({
          characterId: head.characterId,
          revisionId: root.parentRevisionId,
        });
      } else {
        headStore.delete(head.characterId);
      }
    });
    return deletedIds;
  });
}
