/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.6. */
import { validateResourceData } from "./resource-validation";
import type { ArmorEquipmentEffectDefinition, BackgroundGrantsDefinition, ContainerDefinition, EffectiveSubclass, EquipmentEffectDefinition, ExpandedSpellDefinition, ItemCategory, ResourceEntry, ResourcePack, ResourceType, Ruleset, WeaponEffectDefinition } from "./types";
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
    entries,
  };
}

export function readResourceFiles(inputs: unknown[]): ResourcePack[] {
  const imports = inputs.flatMap((input) => {
    if (input && typeof input === "object" && "schema" in input && input.schema === LIBRARY_SCHEMA) {
      if (!("packs" in input) || !Array.isArray(input.packs) || !input.packs.length)
        throw new Error("书库备份缺少资源包");
      return input.packs.map(normalizeResourcePack);
    }
    return [normalizeResourcePack(input)];
  });
  if (new Set(imports.map((pack) => pack.id)).size !== imports.length)
    throw new Error("同一批导入包含重复的资源包 id");
  return imports;
}

// 同名外部包按 id 更新，内置内容永远来自当前应用。
export function mergePacks(current: ResourcePack[], imports: ResourcePack[], builtInId?: string | readonly string[]): ResourcePack[] {
  const ids = typeof builtInId === 'string' ? [builtInId] : builtInId;
  const merged = new Map(current.map((pack) => [pack.id, pack]));
  for (const pack of imports) {
    const core = ids?.includes(pack.id) && merged.get(pack.id);
    merged.set(pack.id, core ? { ...core, enabled: pack.enabled } : pack);
  }
  return [...merged.values()];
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
    .flatMap((pack) => pack.entries.map((entry) => ({ ...entry, packId: pack.id, packName: pack.name })))
    .filter((entry) => entry.type === type)
    .sort(compareResourcesByLevelThenName);

export const resourcesByTypeForRuleset = (
  packs: ResourcePack[],
  type: ResourceType,
  ruleset: Ruleset,
) => resourcesByType(packs, type).filter((entry) => resourceRuleset(entry) === ruleset);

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

const normalizedSpellName = (value: string) => value.toLocaleLowerCase("zh-CN").replace(/[^a-z0-9\u3400-\u9fff]/g, "");

export function resolveExpandedSpellResources(
  definitions: ExpandedSpellDefinition[],
  subclass: EffectiveSubclass,
  classResource: ResourceEntry | undefined,
  spellResources: ResourceEntry[],
) {
  return definitions.flatMap((definition) => {
    const referenced = spellResources.find((entry) => entry.id === definition.spellId && entry.packId === subclass.packId)
      || spellResources.find((entry) => entry.id === definition.spellId);
    if (!referenced) return [];
    const targetRuleset = resourceRuleset(classResource);
    const target = subclass.adapted
      ? spellResources.find((entry) => entry.packId === classResource?.packId && normalizedSpellName(entry.name) === normalizedSpellName(referenced.name))
        || spellResources.find((entry) => resourceRuleset(entry) === targetRuleset && normalizedSpellName(entry.name) === normalizedSpellName(referenced.name))
      : undefined;
    return [{ definition, resource: target || referenced }];
  });
}
