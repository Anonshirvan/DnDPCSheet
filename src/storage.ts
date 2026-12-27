/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { checkLevelCounts, createId, createDefaultCharacter, readCharacter } from "./data";
import { advanceVersion, guardedWrite, readWriteVersion, requestResult, SHEET_STORE, withTransaction } from "./database";
import { addMissingBooks, bundledLibrary, installEdition, priorEditions, normalizeResourcePack, readResourceFiles } from "./resources";
import { storageKeys } from "./schema";
import type { CharacterData, ResourcePack } from "./types";

export type SheetState = { character: CharacterData; packs: ResourcePack[] };
type Key = keyof typeof storageKeys;

function externalLibrary(packs: ResourcePack[]) {
  return { external: packs };
}

function loadLibrary(input: unknown) {
  if (!input || typeof input !== "object" || !("external" in input) || !Array.isArray(input.external))
    throw new Error("书库结构无效");
  return readResourceFiles(input.external);
}

type Repair = { label: string; preview: string; value: unknown };

// Only offer a repair when the resulting record passes the normal reader.
function proposeRepair(key: Key, raw: string): Repair | undefined {
  try {
    const input = JSON.parse(raw);
    if (key === "resources") {
      const packs: unknown[] = input.external;
      const rejected: string[] = [];
      const kept = packs.filter((pack, index) => {
        try { normalizeResourcePack(pack); return true; }
        catch {
          rejected.push(pack && typeof pack === "object" && "id" in pack && typeof pack.id === "string"
            ? pack.id : "第 " + (index + 1) + " 个包");
          return false;
        }
      });
      if (!rejected.length) return;
      const checked = loadLibrary({ external: kept });
      return {
        label: "隔离异常资源包",
        preview: "将隔离 " + rejected.join("、") + "，保留其余 " + kept.length + " 个外部包。",
        value: externalLibrary(checked),
      };
    }

    const character = input as CharacterData;
    const changes: string[] = [];
    for (const row of character.classes) {
      if (!Number.isFinite(row.level) || row.level < 1 || row.level > 20 || Number.isInteger(row.level)) continue;
      const old = row.level;
      const pool = character.combat.hitDicePools.find(item => item.sourceId === row.id);
      row.level = Math.floor(old);
      changes.push(old + " → " + row.level);
      if (pool && pool.count === old) {
        pool.count = row.level;
        pool.remaining = Math.floor(Math.min(pool.remaining, pool.count));
      }
      for (const source of character.spellSources) {
        if (source.id === "auto-class-" + row.id && source.casterLevel === old)
          source.casterLevel = row.level;
      }
    }
    if (!changes.length) return;
    character.identity.level = character.classes.reduce((sum, row) => sum + row.level, 0);
    return {
      label: "修复等级",
      preview: "将小数等级向下取整，并同步对应的生命骰和施法等级（" + changes.join("、") + "）。",
      value: readCharacter(character),
    };
  } catch {
    return;
  }
}

export function applyRepair(record: DamagedRecord) {
  const repair = record.repair;
  if (!repair) throw new Error("没有可用修复方案");
  return guardedWrite([SHEET_STORE], async tx => {
    const store = tx.objectStore(SHEET_STORE);
    store.put(record.raw, createId("pcsheet.recovery." + record.key));
    store.put(repair.value, storageKeys[record.key]);
  });
}

export class DamagedRecord extends Error {
  constructor(key: Key, raw: string, cause: unknown) {
    super((key === "character" ? "角色" : "书库") + "数据损坏或版本不匹配，已暂停加载");
    this.key = key;
    this.raw = raw;
    this.detail = cause instanceof Error ? cause.message : "";
    this.repair = proposeRepair(key, raw);
  }
  readonly key: Key;
  readonly raw: string;
  readonly detail: string;
  readonly repair?: Repair;
}

export async function loadSheet(): Promise<SheetState> {
  return withTransaction([SHEET_STORE], "readwrite", async (tx) => {
    const store = tx.objectStore(SHEET_STORE);
    await readWriteVersion(store);
    async function read<T>(key: Key, parse: (value: unknown) => T, initial: () => T) {
      const stored = await requestResult(store.get(storageKeys[key]));
      if (stored === undefined) return { fresh: true, value: initial() };
      try {
        return { fresh: false, value: parse(stored) };
      } catch (cause) {
        throw new DamagedRecord(key, JSON.stringify(stored), cause);
      }
    }
    const character = await read("character", readCharacter, createDefaultCharacter);
    const packs = await read("resources", loadLibrary, () => []);
    // Seed once in the same transaction as the marker. Preserve all local edits,
    // disabled books and intentional deletions on subsequent opens.
    const bundle = bundledLibrary();
    const edition = bundle?.dataset.edition;
    const marker = "pcsheet.bundled." + edition;
    const install = !!edition && (packs.fresh || !await requestResult(store.get(marker)));
    let library = packs.value;
    if (install && bundle?.textContent) {
      const incoming = JSON.parse(bundle.textContent);
      let installed: string | undefined;
      if (!packs.fresh) {
        for (const prior of priorEditions(incoming)) {
          if (await requestResult(store.get("pcsheet.bundled." + prior.edition))) {
            installed = prior.edition;
            break;
          }
        }
      }
      library = installEdition(packs.value, incoming, installed);
    }
    if (character.fresh || packs.fresh || install) advanceVersion(tx);
    if (character.fresh) store.put(character.value, storageKeys.character);
    if (packs.fresh || library !== packs.value) store.put(externalLibrary(library), storageKeys.resources);
    if (install) store.put(true, marker);
    return { character: character.value, packs: library };
  });
}

function write(key: Key, value: unknown) {
  return guardedWrite([SHEET_STORE], async (tx) => {
    await requestResult(tx.objectStore(SHEET_STORE).put(value, storageKeys[key]));
  });
}

export function saveCharacter(character: CharacterData) {
  checkLevelCounts(character);
  return write("character", character);
}
export const saveLibrary = (packs: ResourcePack[]) => write("resources", externalLibrary(packs));
export const resetDamaged = (key: Key) =>
  key === "character" ? saveCharacter(createDefaultCharacter()) : saveLibrary(addMissingBooks([]));

// 顺序提交，避免较早的自动保存晚于导入、恢复或新编辑落盘。
export function createWriteQueue() {
  let tail = Promise.resolve();
  return function enqueue<T>(operation: () => Promise<T>) {
    const result = tail.then(operation);
    tail = result.then(() => undefined, () => undefined);
    return result;
  };
}
