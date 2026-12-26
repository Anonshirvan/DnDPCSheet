/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.6. */
import { checkLevelCounts, createId, createDefaultCharacter, readCharacter } from "./data";
import { advanceVersion, guardedWrite, readWriteVersion, requestResult, SHEET_STORE, withTransaction } from "./database";
import { mergePacks, normalizeResourcePack, readResourceFiles } from "./resources";
import { makeSrd } from "./srd";
import { storageKeys } from "./schema";
import { localEdition, localPack } from "./edition";
import type { CharacterData, ResourcePack } from "./types";

const core = localEdition ? normalizeResourcePack(localPack) : undefined;
const builtIns = core ? [core] : [true,false].map(modern => normalizeResourcePack(makeSrd(modern)));
export const builtInPackIds = builtIns.map(p => p.id);
const initialPacks = () => builtIns;
export type SheetState = { character: CharacterData; packs: ResourcePack[] };
type Key = keyof typeof storageKeys;

function externalLibrary(packs: ResourcePack[]) {
  return {
    coreEnabled: core ? packs.find(p=>p.id===core.id)?.enabled ?? false : false,
    ...(!core ? { srdEnabled: builtIns.map(p=>packs.find(item=>item.id===p.id)?.enabled ?? true) } : {}),
    external: packs.filter((pack) => !builtInPackIds.includes(pack.id)),
  };
}

function loadLibrary(input: unknown, legacy: boolean) {
  if (legacy && Array.isArray(input)) return mergePacks(initialPacks(), readResourceFiles(input), builtInPackIds);
  if (!legacy && input && typeof input === "object" &&
    "coreEnabled" in input && typeof input.coreEnabled === "boolean" &&
    "external" in input && Array.isArray(input.external)) {
    // Earlier public databases stored coreEnabled=false even though they had no built-in data.
    const flags = "srdEnabled" in input && Array.isArray(input.srdEnabled) ? input.srdEnabled : [];
    const external = readResourceFiles(input.external);
    const defaults = builtIns.map((p,i) => ({...p, enabled: core ? Boolean(input.coreEnabled) :
      typeof flags[i] === "boolean" ? flags[i] : !external.some(pack => pack.enabled &&
        pack.entries.some(e => e.type === "class" && e.data?.ruleset === p.entries[0].data?.ruleset))}));
    return mergePacks(defaults, external, builtInPackIds);
  }
  throw new Error("书库结构无效");
}

type Repair = { label: string; preview: string; value: unknown };

// Only offer a repair when the resulting record passes the normal reader.
function proposeRepair(key: Key, raw: string): Repair | undefined {
  try {
    const input = JSON.parse(raw);
    if (key === "resources") {
      const legacy = Array.isArray(input);
      const packs: unknown[] = legacy ? input : input.external;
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
      const checked = loadLibrary(legacy ? kept : { ...input, external: kept }, legacy);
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
  // 只有目标记录不存在时才读取旧存储。两项都能解析才提交首次迁移。
  return withTransaction([SHEET_STORE], "readwrite", async (tx) => {
    const store = tx.objectStore(SHEET_STORE);
    await readWriteVersion(store);
    async function read<T>(key: Key, parse: (value: unknown, legacy: boolean) => T, initial: () => T) {
      const stored = await requestResult(store.get(storageKeys[key]));
      const legacy = stored === undefined;
      if (legacy && !localEdition) return { legacy, value: initial() };
      const input = legacy ? localStorage.getItem(storageKeys[key]) : stored;
      try {
        const value = legacy && input === null ? initial() : parse(legacy ? JSON.parse(input) : input, legacy);
        return { legacy, value };
      } catch (cause) {
        throw new DamagedRecord(key, legacy ? input : JSON.stringify(input), cause);
      }
    }
    const character = await read("character", readCharacter, createDefaultCharacter);
    const packs = await read("resources", loadLibrary, initialPacks);
    if (character.legacy || packs.legacy) advanceVersion(tx);
    if (character.legacy) store.put(character.value, storageKeys.character);
    if (packs.legacy) store.put(externalLibrary(packs.value), storageKeys.resources);
    return { character: character.value, packs: packs.value };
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
  key === "character" ? saveCharacter(createDefaultCharacter()) : saveLibrary(initialPacks());

// 顺序提交，避免较早的自动保存晚于导入、恢复或新编辑落盘。
export function createWriteQueue() {
  let tail = Promise.resolve();
  return function enqueue<T>(operation: () => Promise<T>) {
    const result = tail.then(operation);
    tail = result.then(() => undefined, () => undefined);
    return result;
  };
}
