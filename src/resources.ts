/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { validateResourceData } from "./resource-validation";
import type { CounterRuleContext, ClassResourceData, ArmorEquipmentEffectDefinition, BackgroundGrantsDefinition, ContainerDefinition, EffectiveSubclass, EquipmentEffectDefinition, ExpandedSpellDefinition, ItemCategory, ResourceEntry, ResourcePack, ResourceType, Ruleset, WeaponEffectDefinition } from "./types";
import { LIBRARY_SCHEMA, RESOURCE_SCHEMA } from "./schema";
import { normalizeArmorEquipmentEffect, normalizeBackgroundGrants, normalizeContainer, normalizeEquipmentEffectDefinitions, normalizeWeaponEffect } from "./data";

const allowedTypes = new Set<ResourceType>(["feature", "feat", "specialAbility", "item", "spell", "class", "subclass", "race", "background"]);

const cleanEntry = (entry: unknown, index: number, pack: string): ResourceEntry => {
  if (!entry || typeof entry !== "object") throw new Error(`第 ${index + 1} 条资源不是对象`);
  const value = entry as Record<string, unknown>;
  const type = String(value.type || "") as ResourceType;
  if (!allowedTypes.has(type)) throw new Error(`第 ${index + 1} 条资源的 type 无效`);
  if (typeof value.id !== "string" || !value.id.trim()) throw new Error(`第 ${index + 1} 条资源缺少 id`);
  if (typeof value.name !== "string" || !value.name.trim()) throw new Error(`第 ${index + 1} 条资源缺少 name`);
  validateResourceData(type, value.data, pack + " / " + value.id + " / data");
  return {
    id: String(value.id).trim(),
    type,
    name: String(value.name).trim(),
    source: String(value.source || "导入资源"),
    description: String(value.description || ""),
    tags: Array.isArray(value.tags) ? value.tags.map(String) : [],
    data: value.data && typeof value.data === "object" ? (value.data as Record<string, unknown>) : {},
  };
};

export function normalizeResourcePack(input: unknown): ResourcePack {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("资源包必须是 JSON 对象");
  const value = input as Record<string, unknown>;
  if (value.schema !== RESOURCE_SCHEMA) throw new Error(`资源包 schema 必须是 ${RESOURCE_SCHEMA}`);
  if (typeof value.id !== "string" || !value.id.trim()) throw new Error("资源包缺少 id");
  if (typeof value.name !== "string" || !value.name.trim()) throw new Error("资源包缺少 name");
  if (typeof value.version !== "string" || !value.version.trim()) throw new Error("资源包缺少 version");
  if (!Array.isArray(value.entries)) throw new Error("资源包缺少 entries 数组");
  const packName = value.name;
  if (value.requires !== undefined && (!Array.isArray(value.requires) ||
      value.requires.some(book => !book || typeof book.id !== "string" || typeof book.name !== "string")))
    throw new Error("资源包 requires 必须列出依赖书目的 id 和名称");
  const entries = value.entries.map((entry, index) => cleanEntry(entry, index, packName));
  if (new Set(entries.map((entry) => entry.id)).size !== entries.length)
    throw new Error("资源包存在重复条目 id");
  if (value.enabled !== undefined && typeof value.enabled !== "boolean")
    throw new Error("资源包启用状态无效");
  const id = String(value.id).trim();
  if (!/^[a-zA-Z0-9._-]+$/.test(id)) throw new Error("资源包 id 只能包含字母、数字、点、下划线和连字符");
  return {
    schema: RESOURCE_SCHEMA,
    id,
    name: String(value.name).trim(),
    version: String(value.version).trim(),
    description: String(value.description || ""),
    enabled: value.enabled !== false,
    ...(Array.isArray(value.requires) ? { requires: value.requires.map(({ id, name }) => ({ id, name })) } : {}),
    entries,
  };
}

export function readResourceFiles(inputs: unknown[], current: ResourcePack[] = []): ResourcePack[] {
  const states = new Map(current.map(pack => [pack.id, pack.enabled]));
  const read = (raw: unknown, backup: boolean) => {
    const pack = normalizeResourcePack(raw);
    // Only a library backup can explicitly restore the on/off state of an existing pack.
    if (!backup || !raw || typeof raw !== "object" || !("enabled" in raw) || raw.enabled === undefined)
      pack.enabled = states.get(pack.id) ?? pack.enabled;
    return pack;
  };
  const imports = inputs.flatMap((input) => {
    if (input && typeof input === "object" && "schema" in input && input.schema === LIBRARY_SCHEMA) {
      if (!("packs" in input) || !Array.isArray(input.packs) || !input.packs.length)
        throw new Error("书库备份缺少资源包");
      return input.packs.map(raw => read(raw, true));
    }
    return [read(input, false)];
  });
  if (new Set(imports.map((pack) => pack.id)).size !== imports.length)
    throw new Error("同一批导入包含重复的资源包 id");
  return imports;
}

export function mergePacks(current: ResourcePack[], imports: ResourcePack[]): ResourcePack[] {
  const merged = new Map(current.map(pack => [pack.id, pack]));
  for (const next of imports) {
    const prior = merged.get(next.id);
    if (!prior || JSON.stringify(prior) !== JSON.stringify(next)) merged.set(next.id, next);
  }
  return [...merged.values()];
}

export function bundledLibrary() {
  return document.getElementById("pcsheet-books");
}

// A content comparison for upgrading known editions, excluding the user's
// switch. This is not the authenticity check (the build pins the library).
export function bookFingerprint(pack: ResourcePack) {
  const text = JSON.stringify({ ...pack, enabled: true });
  let a = 2166136261, b = 5381;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b, 33) ^ code;
  }
  return [text.length, a >>> 0, b >>> 0].join("-");
}

interface Edition { edition: string; fingerprints: Record<string, string> }
interface EditionHistory { previous?: Edition; ancestors?: Edition[] }

export function priorEditions(library: EditionHistory) {
  return [...(library.previous ? [library.previous] : []), ...(library.ancestors ?? [])];
}

export function installEdition(current: ResourcePack[], library: EditionHistory, installedEdition?: string) {
  const prior = priorEditions(library);
  const installed = prior.find(item => item.edition === installedEdition)?.fingerprints;
  const next = new Map(readResourceFiles([library]).map(pack => [pack.id, pack]));
  const result = current.map(pack => {
    const update = next.get(pack.id);
    next.delete(pack.id);
    if (!update) return pack;
    const fingerprint = bookFingerprint(pack);
    if (!prior.some(item => item.fingerprints[pack.id] === fingerprint)) return pack;
    return { ...update, enabled: pack.enabled };
  });
  for (const pack of next.values()) {
    if (!installed || !Object.hasOwn(installed, pack.id)) result.push(pack);
  }
  return result;
}

export function addMissingBooks(current: ResourcePack[]): ResourcePack[] {
  const text = bundledLibrary()?.textContent;
  if (!text) return current;
  const installed = new Set(current.map(pack => pack.id));
  const missing = readResourceFiles([JSON.parse(text)]).filter(pack => !installed.has(pack.id));
  return missing.length ? [...current, ...missing] : current;
}

export const resourceTemplate = {
  schema: RESOURCE_SCHEMA,
  id: "my-resource-pack",
  name: "我的资源包",
  version: "1.0.0",
  description: "可导入 PCS 的自定义内容",
  entries: [
    {
      id: "item-example",
      type: "item",
      name: "示例物品",
      source: "自制规则",
      description: "资源描述支持纯文本。",
      tags: ["奇物"],
      data: { ruleset: "5e2024", itemCategory: "adventuring", weight: 1, quantity: 1 },
    },
  ],
};

export const resourcesByType = (packs: ResourcePack[], type: ResourceType) =>
  packs
    .filter((pack) => pack.enabled)
    .flatMap((pack) => pack.entries.filter(entry => entry.type === type)
      .map(entry => ({ ...entry, packId: pack.id, packName: pack.name, packRequires: pack.requires })))
    .sort(compareResourcesByLevelThenName);

// Classes and grants keep their own rules. Only these picker entries can cross editions.
const legacyChoices = new Set<ResourceType>(["race", "background", "feat", "item", "spell"]);

// Resource IDs are unique within a book.
type BookEntry = Pick<ResourceEntry, "id" | "packId">;

export function findResource<T extends BookEntry>(entries: T[], id: string, packId?: string) {
  if (!id) return undefined;
  if (packId) return entries.find(entry => entry.id === id && entry.packId === packId);
  // A legacy reference without a book can only be resolved unambiguously.
  const matches = entries.filter(entry => entry.id === id);
  return matches.length === 1 ? matches[0] : undefined;
}

export function selectionValue(entry: BookEntry | undefined, options: BookEntry[]) {
  if (!entry) return "";
  return options.some(other => other.id === entry.id && other.packId !== entry.packId)
    ? resourceOptionKey(entry) : entry.id;
}

export function resourceOptionKey(entry: BookEntry | undefined) {
  if (!entry) return "";
  return entry.packId ? entry.packId + ":" + entry.id : entry.id;
}

export function isLegacyChoice(entry: ResourceEntry | undefined, ruleset: Ruleset) {
  return ruleset === "5e2024" && !!entry && legacyChoices.has(entry.type) && resourceRuleset(entry) === "5e2014";
}

export const resourcesByTypeForRuleset = (
  packs: ResourcePack[],
  type: ResourceType,
  ruleset: Ruleset,
) => {
  const entries = resourcesByType(packs, type);
  return [...entries.filter(entry => resourceRuleset(entry) === ruleset),
    ...entries.filter(entry => isLegacyChoice(entry, ruleset))];
};

export function preferResourcesByRuleset(
  entries: ResourceEntry[],
  ruleset: Ruleset,
) {
  const native = entries.filter((entry) => resourceRuleset(entry) === ruleset);
  return native.length ? native : entries;
}

export function resourceSortLevel(entry: ResourceEntry) {
  const value = entry.data?.prerequisiteLevel ?? entry.data?.level ?? 0;
  return Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
}

export function compareResourcesByLevelThenName(a: ResourceEntry, b: ResourceEntry) {
  return resourceSortLevel(a) - resourceSortLevel(b)
    || a.name.localeCompare(b.name, "zh-CN");
}

export function resourceFeatCategory(entry: ResourceEntry) {
  return typeof entry.data?.category === "string" && entry.data.category.trim()
    ? entry.data.category.trim()
    : "其它专长";
}

export function resourceSpecialAbilityGrantId(entry: ResourceEntry) {
  return typeof entry.data?.grantId === "string" ? entry.data.grantId : "";
}

export function resourceParentId(entry: ResourceEntry) {
  return typeof entry.data?.parentId === "string" ? entry.data.parentId : "";
}

export function resourceItemCategory(entry: ResourceEntry): ItemCategory {
  const explicit = String(entry.data?.itemCategory || "");
  if (["weapon", "armor", "adventuring", "magic"].includes(explicit)) return explicit as ItemCategory;
  return "adventuring";
}

export function resourceEquipmentEffects(entry: ResourceEntry): EquipmentEffectDefinition[] {
  return normalizeEquipmentEffectDefinitions(entry.data?.effects);
}

export function resourceArmorEffect(entry: ResourceEntry): ArmorEquipmentEffectDefinition | undefined {
  const explicit = normalizeArmorEquipmentEffect(entry.data?.armorEffect);
  if (explicit) return explicit;
  if (resourceItemCategory(entry) !== "armor") return undefined;
  return normalizeArmorEquipmentEffect({
    id: "armor",
    baseArmorClass: entry.data?.baseAc,
    armorCategory: entry.data?.armorCategory,
    maxDex: entry.data?.maxDex,
    requiresAttunement: entry.data?.requiresAttunement,
    priority: entry.data?.priority,
  });
}

export function resourceWeaponEffect(entry: ResourceEntry): WeaponEffectDefinition | undefined {
  return normalizeWeaponEffect(entry.data?.weapon);
}

export function resourceContainer(entry: ResourceEntry): ContainerDefinition | undefined {
  return normalizeContainer(entry.data?.container);
}

export function resourceBackgroundGrants(entry: ResourceEntry | undefined): BackgroundGrantsDefinition | undefined {
  if (!entry || entry.type !== "background") return undefined;
  return normalizeBackgroundGrants(entry.data?.grants);
}

export function resourceSpellClasses(entry: ResourceEntry) {
  return Array.isArray(entry.data?.classes) ? entry.data.classes.map(String) : [];
}

export function resourceRuleset(entry: ResourceEntry | undefined): Ruleset | undefined {
  const value = entry?.data?.ruleset;
  if (value === "5e2014" || value === "5e2024") return value;
  if (entry?.tags?.includes("2014")) return "5e2014";
  if (entry?.tags?.includes("2024")) return "5e2024";
  return undefined;
}

// Do not substitute an unrelated book when a declared dependency is offline.
function bookSpell(candidates: ResourceEntry[], owner?: Pick<ResourceEntry, "packId" | "packRequires">, classPackId?: string) {
  const local = owner?.packId && candidates.find(entry => entry.packId === owner.packId);
  if (local) return local;
  const required = owner?.packRequires;
  if (required?.length) {
    const dependencies = candidates.filter(entry => required.some(book => book.id === entry.packId));
    return dependencies.length === 1 ? dependencies[0] : undefined;
  }
  const fromClass = classPackId && candidates.find(entry => entry.packId === classPackId);
  return fromClass || (candidates.length === 1 ? candidates[0] : undefined);
}

export type SpellGrant = ResourceEntry & { grantedKnown?: boolean; grantedUses?: number; grantedRecovery?: "shortRest" | "longRest"; countsAs?: "known" | "cantrip" };

export function classSpellGrants(
  level: number, resource: ResourceEntry | undefined, data: ClassResourceData | null,
  subclass: EffectiveSubclass | undefined, spells: ResourceEntry[], terrain?: string,
  context?: CounterRuleContext,
) {
  const fixedIds = new Map(data?.features.filter(feature => feature.level <= level)
    .flatMap(feature => (feature.spells ?? []).map(id => [id, feature.freeUsesByLevel?.[level]] as const)));
  const fixed: SpellGrant[] = [];
  for (const [id, grantedUses] of fixedIds) {
    const candidates = spells.filter(entry => entry.id === id && resourceRuleset(entry) === data?.ruleset);
    const spell = bookSpell(candidates, resource);
    if (spell) fixed.push({ ...spell, grantedUses });
  }
  const expanded = subclass?.expandedSpells.filter(g => g.alwaysPrepared && g.level <= level &&
    (!g.terrain || g.terrain === terrain)) ?? [];
  const resolved = subclass ? resolveExpandedSpellResources(expanded, subclass, resource, spells) : [];
  const entries: SpellGrant[] = resolved.map(({ resource, definition }) => {
    const uses = definition.freeUsesFromLevel && level < definition.freeUsesFromLevel ? undefined : definition.freeUses;
    return { ...resource, grantedKnown: definition.grantedKnown || undefined,
      grantedUses: typeof uses === "string"
        ? Math.max(1, (uses === "pb" ? context?.proficiencyBonus : context?.abilityModifiers[uses]) ?? 1)
        : uses };
  });
  return { entries: [...fixed, ...entries], complete: fixed.length === fixedIds.size && resolved.length === expanded.length };
}

const renamed = new Map([["印记斩", "闪耀斩"], ["造水/枯水术", "造水术/枯水术"]]);
const normalizedSpellName = (value: string) => value.toLocaleLowerCase("zh-CN").replace(/[^a-z0-9\u3400-\u9fff]/g, "");

export function resolveExpandedSpellResources(
  definitions: ExpandedSpellDefinition[],
  subclass: Pick<EffectiveSubclass, "adapted" | "packId" | "packRequires">,
  classResource: ResourceEntry | undefined,
  spellResources: ResourceEntry[],
) {
  return definitions.flatMap((definition) => {
    const referenced = bookSpell(spellResources.filter(entry => entry.id === definition.spellId),
      subclass, classResource?.packId);
    if (!referenced) return [];
    const targetRuleset = resourceRuleset(classResource);
    const targetName = normalizedSpellName(renamed.get(referenced.name) ?? referenced.name);
    const target = subclass.adapted
      ? bookSpell(spellResources.filter(entry => (entry.packId === classResource?.packId || resourceRuleset(entry) === targetRuleset) &&
          normalizedSpellName(entry.name) === targetName), classResource)
      : undefined;
    return [{ definition, referenced, resource: target || referenced }];
  });
}

export function originSpellOptions(origin: ResourceEntry, caster: ResourceEntry, spells: ResourceEntry[]) {
  const ids = origin.data?.spellListAdditions;
  if (!Array.isArray(ids)) return [];
  const definitions = ids.filter(id => typeof id === "string")
    .map(spellId => ({ spellId, level: 1, alwaysPrepared: false }));
  const owner = { packId: origin.packId, packRequires: origin.packRequires,
    adapted: resourceRuleset(origin) !== resourceRuleset(caster) };
  return resolveExpandedSpellResources(definitions, owner, caster, spells);
}
