/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. */
import type { AbilityKey, CasterLevelMode, CharacterData, ClassResourceData, CounterRuleContext, DerivedStatTarget, DerivedWeaponAttack, EffectiveSubclass, EquipmentDerivedStats, EquipmentEffectDefinition, EquipmentEffectState, InventoryEntry, InventoryWeightSummary, LedgerSummary, RecoveryTrigger, ResourceCounter, ResourceEntry, ResourceFeatureDefinition, RaceResourceData, Ruleset, ScalingValue, SpellcastingFeatureDefinition, SpellSource, SubclassResourceData } from "./types";
import { modifier, hasPowerfulBuild } from "./data";
import { weaponKeys } from "./srd/equipment";
import { evaluateFormula } from "./formula";

export const armorCategoryDefaults = {
  heavy: { label: "重甲", maxDex: 0 },
  medium: { label: "中甲", maxDex: 2 },
  light: { label: "轻甲", maxDex: 10 },
  unarmored: { label: "无甲", maxDex: 10 },
} as const;

export function armorDexContribution(character: CharacterData) {
  return armorDexContributionFor(character, character.combat.armorMaxDex);
}

function armorDexContributionFor(character: CharacterData, maxDex: number) {
  const dexterity = modifier(character.abilities.dex);
  return maxDex === 0 ? 0 : Math.min(dexterity, maxDex);
}

export function calculateMaxHp(character: CharacterData) {
  const constitution = modifier(character.abilities.con);
  const bonusPerDie = character.combat.hp.bonusPerDie;
  let dieIndex = 0;
  let total = character.combat.hp.otherBonus;
  for (const pool of character.combat.hitDicePools) {
    for (let index = 0; index < pool.count; index += 1) {
      const dieValue = dieIndex === 0
        ? pool.die
        : character.combat.hp.mode === "average"
          ? Math.floor(pool.die / 2) + 1
          : Math.max(1, Math.min(pool.die, Number(pool.rolls[index]) || Math.floor(pool.die / 2) + 1));
      total += Math.max(1, dieValue + constitution + bonusPerDie);
      dieIndex += 1;
    }
  }
  return Math.max(1, total);
}

export function totalHitDice(character: CharacterData) {
  return character.combat.hitDicePools.reduce((total, pool) => total + pool.count, 0);
}

export function remainingHitDice(character: CharacterData) {
  return character.combat.hitDicePools.reduce((total, pool) => total + pool.remaining, 0);
}

export function hitDiceRecoveredOnLongRest(ruleset: Ruleset, totalDice: number) {
  const bounded = Math.max(0, Math.floor(totalDice));
  if (!bounded) return 0;
  return ruleset === "5e2024" ? bounded : Math.max(1, Math.floor(bounded / 2));
}

function rawScalingValue(value: ScalingValue, context: CounterRuleContext) {
  let base = 0;
  if (value.kind === "fixed") base = Number(value.value || 0);
  if (value.kind === "proficiencyBonus") base = context.proficiencyBonus;
  if (value.kind === "abilityModifier") base = context.abilityModifiers[value.ability || "int"];
  if (value.kind === "characterLevel") base = context.characterLevel;
  if (value.kind === "classLevel") base = context.classLevels[value.classKey || ""] || 0;
  if (value.kind === "formula") {
    base = evaluateFormula(value.formula || "", {
      ...context.abilityModifiers,
      pb: context.proficiencyBonus,
      level: context.characterLevel,
    });
  }
  const divisor = Number(value.divisor) || 1;
  const scaled = base * Number(value.multiplier ?? 1) / divisor;
  const rounded = value.round === "up"
    ? Math.ceil(scaled)
    : value.round === "nearest"
      ? Math.round(scaled)
      : Math.floor(scaled);
  return rounded;
}

export function evaluateScalingValue(value: ScalingValue, context: CounterRuleContext) {
  const rounded = rawScalingValue(value, context);
  if (!Number.isFinite(rounded)) return Math.max(0, Number(value.minimum || 0));
  return Math.max(0, Number(value.minimum || 0), rounded);
}

export function evaluateModifierValue(value: ScalingValue, context: CounterRuleContext) {
  const minimum = Number.isFinite(Number(value.minimum)) ? Number(value.minimum) : Number.MIN_SAFE_INTEGER;
  try {
    const rounded = rawScalingValue(value, context);
    return Number.isFinite(rounded) ? Math.max(minimum, rounded) : 0;
  } catch {
    return 0;
  }
}

export const equipmentEffectKey = (itemId: string, effectId: string) => `${itemId}:${effectId}`;

function equipmentActivationReason(item: InventoryEntry, requiresAttunement: boolean) {
  if (item.quantity <= 0) return "数量为 0";
  if (!item.equipped) return "尚未装备";
  if (requiresAttunement && !item.attuned) return "需要调谐";
  return "";
}

interface ActiveEquipmentModifier {
  item: InventoryEntry;
  effect: EquipmentEffectDefinition;
  order: number;
}

function applyEquipmentModifiers(
  base: Record<DerivedStatTarget, number>,
  modifiers: ActiveEquipmentModifier[],
  context: CounterRuleContext,
) {
  const result = { ...base };
  for (const { effect } of [...modifiers].sort((left, right) =>
    left.effect.priority - right.effect.priority || left.order - right.order)) {
    const amount = evaluateModifierValue(effect.value, context);
    const current = result[effect.target];
    if (effect.operation === "add") result[effect.target] = current + amount;
    if (effect.operation === "setBase") result[effect.target] = amount;
    if (effect.operation === "minimum") result[effect.target] = Math.max(current, amount);
    if (effect.operation === "maximum") result[effect.target] = Math.min(current, amount);
  }
  return result;
}

export function equipmentDerivedStats(
  character: CharacterData,
  context: CounterRuleContext,
): EquipmentDerivedStats {
  const effectStates: EquipmentEffectState[] = [];
  const armorCandidates = character.inventory.flatMap((item, order) => {
    if (!item.armorEffect) return [];
    const reason = equipmentActivationReason(item, item.armorEffect.requiresAttunement);
    if (reason) {
      effectStates.push({
        key: equipmentEffectKey(item.id, item.armorEffect.id),
        itemId: item.id,
        itemName: item.name,
        effectId: item.armorEffect.id,
        active: false,
        reason,
      });
      return [];
    }
    return [{ item, effect: item.armorEffect, order }];
  }).sort((left, right) =>
    right.effect.priority - left.effect.priority
    || right.effect.baseArmorClass - left.effect.baseArmorClass
    || left.order - right.order);
  const selectedArmor = armorCandidates[0];
  for (const candidate of armorCandidates) {
    const active = candidate === selectedArmor;
    effectStates.push({
      key: equipmentEffectKey(candidate.item.id, candidate.effect.id),
      itemId: candidate.item.id,
      itemName: candidate.item.name,
      effectId: candidate.effect.id,
      active,
      reason: active ? "生效中" : `未采用（已使用 ${selectedArmor?.item.name || "其它护甲"}）`,
    });
  }

  const armorBase = selectedArmor?.effect.baseArmorClass ?? character.combat.armorClass;
  const armorCategory = selectedArmor?.effect.armorCategory ?? character.combat.armorCategory;
  const armorMaxDex = selectedArmor?.effect.maxDex ?? character.combat.armorMaxDex;
  const armorDexterity = armorDexContributionFor(character, armorMaxDex);

  const candidates: ActiveEquipmentModifier[] = [];
  const stackingWinners = new Map<string, ActiveEquipmentModifier>();
  for (const [order, item] of character.inventory.entries()) {
    for (const effect of item.effects) {
      const reason = equipmentActivationReason(item, effect.requiresAttunement);
      const candidate = { item, effect, order };
      if (!reason && effect.stackingKey) {
        const current = stackingWinners.get(effect.stackingKey);
        if (!current || effect.priority > current.effect.priority) stackingWinners.set(effect.stackingKey, candidate);
      }
    }
  }
  for (const [order, item] of character.inventory.entries()) {
    for (const effect of item.effects) {
      let reason = equipmentActivationReason(item, effect.requiresAttunement);
      const winner = effect.stackingKey ? stackingWinners.get(effect.stackingKey) : undefined;
      if (!reason && winner && (winner.item.id !== item.id || winner.effect.id !== effect.id)) {
        reason = `同类效果已由 ${winner.item.name} 提供`;
      }
      const active = !reason;
      const amount = evaluateModifierValue(effect.value, context);
      effectStates.push({
        key: equipmentEffectKey(item.id, effect.id),
        itemId: item.id,
        itemName: item.name,
        effectId: effect.id,
        active,
        reason: active ? "生效中" : reason,
        amount,
      });
      if (active) candidates.push({ item, effect, order });
    }
  }

  const values = applyEquipmentModifiers({
    armorClass: armorBase + armorDexterity,
    speed: character.combat.speed,
    proficiencyBonus: context.proficiencyBonus,
    initiative: 0,
    maxHp: calculateMaxHp(character),
    attunementLimit: 3,
  }, candidates, context);
  return {
    armorClass: values.armorClass,
    armorBase,
    armorCategory,
    armorMaxDex,
    armorDexterity,
    speed: Math.max(0, values.speed),
    proficiencyBonus: Math.max(0, values.proficiencyBonus),
    initiative: values.initiative,
    maxHp: Math.max(1, values.maxHp),
    attunementLimit: Math.max(0, Math.floor(values.attunementLimit)),
    effectStates,
  };
}

export function counterMaximum(counter: ResourceCounter, context: CounterRuleContext) {
  try {
    return evaluateScalingValue(counter.maximum, context);
  } catch {
    return Math.max(0, Number(counter.maximum.minimum || 0));
  }
}

function safeScalingValue(value: ScalingValue, context: CounterRuleContext) {
  try {
    return evaluateScalingValue(value, context);
  } catch {
    return Math.max(0, Number(value.minimum || 0));
  }
}

export function recoverCounters(
  counters: ResourceCounter[],
  triggers: RecoveryTrigger[],
  context: CounterRuleContext,
) {
  const active = new Set(triggers);
  return counters.map((counter) => {
    const maximum = counterMaximum(counter, context);
    let current = Math.max(0, Math.min(maximum, counter.current));
    for (const recovery of counter.recoveries) {
      if (!active.has(recovery.trigger)) continue;
      current = recovery.amount === "all"
        ? maximum
        : Math.min(maximum, current + safeScalingValue(recovery.amount, context));
    }
    return { ...counter, current };
  });
}

export function recoverSpellFreeUses(
  sources: SpellSource[],
  triggers: RecoveryTrigger[],
) {
  const active = new Set(triggers);
  return sources.map((source) => ({
    ...source,
    spells: source.spells.map((spell) =>
      active.has(spell.freeUsesRecovery)
        ? { ...spell, freeUsesCurrent: spell.freeUsesMax }
        : spell,
    ),
  }));
}

export function countersGrantedByFeatures(
  scope: string,
  source: string,
  features: ResourceFeatureDefinition[],
  availableLevel: number,
  context: CounterRuleContext,
) {
  const counters: ResourceCounter[] = [];
  for (const feature of features) {
    if (feature.level > availableLevel) continue;
    for (const grant of feature.counterGrants || []) {
      const id = `auto-counter:${scope}:${feature.id}:${grant.id}`;
      const counter: ResourceCounter = {
        ...grant,
        id,
        source: `${source} · ${feature.name}`,
        sourceRef: id,
        current: 0,
      };
      counter.current = counterMaximum(counter, context);
      counters.push(counter);
    }
  }
  return counters;
}

const sharedSlotProgression: number[][] = [
  [],
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

export function casterLevelContribution(mode: CasterLevelMode, level: number) {
  const bounded = Math.max(0, Math.min(20, Math.floor(level)));
  if (mode === "full") return bounded;
  if (mode === "half-up") return Math.ceil(bounded / 2);
  if (mode === "half-down") return Math.floor(bounded / 2);
  if (mode === "third-down") return Math.floor(bounded / 3);
  return 0;
}

export function combinedCasterLevel(sources: SpellSource[]) {
  const levels: Record<"full" | "half-up" | "half-down" | "third-down", number> = {
    full: 0,
    "half-up": 0,
    "half-down": 0,
    "third-down": 0,
  };
  for (const source of sources) {
    if (source.kind !== "spellcasting" || !(source.casterLevelMode in levels)) continue;
    levels[source.casterLevelMode as keyof typeof levels] += Math.max(
      0,
      Math.min(20, Math.floor(source.casterLevel)),
    );
  }
  // 5.1 pp.30, 35, 57–58. The multiclass divisor applies only when
  // several Spellcasting classes contribute. Pact Magic has its own slots.
  const contributors = sources.filter(s => s.kind === "spellcasting" &&
    s.casterLevel > 0 && ["full", "half-up", "half-down", "third-down"].includes(s.casterLevelMode));
  if (contributors.length === 1 && levels["half-down"] >= 2)
    return Math.ceil(levels["half-down"] / 2);
  const total = levels.full
    + Math.ceil(levels["half-up"] / 2)
    + Math.floor(levels["half-down"] / 2)
    + Math.floor(levels["third-down"] / 3);
  return Math.max(0, Math.min(20, total));
}

export function sharedSlotMaximums(sources: SpellSource[]) {
  const progression = sharedSlotProgression[combinedCasterLevel(sources)] || [];
  return Object.fromEntries(Array.from({ length: 9 }, (_, index) => [String(index + 1), progression[index] || 0]));
}

export function ledgerSummary(ledger: CharacterData["ledger"]): LedgerSummary {
  const startingWealthGp = Math.max(0, Number(ledger.startingWealthGp) || 0);
  let income = 0;
  let expense = 0;
  for (const transaction of ledger.transactions) {
    const amount = Math.max(0, Number(transaction.amountGp) || 0);
    if (transaction.direction === "expense") expense += amount;
    else income += amount;
  }
  const totalIncome = startingWealthGp + income;
  return {
    startingWealthGp,
    totalIncome,
    totalExpense: expense,
    balance: totalIncome - expense,
  };
}

export const spellPointCosts: Record<number, number> = {
  1: 2, 2: 3, 3: 5, 4: 6, 5: 7, 6: 9, 7: 10, 8: 11, 9: 13,
};

export function spellPointCost(level: number) {
  return spellPointCosts[Math.max(1, Math.min(9, Math.floor(level)))] || 0;
}

export function spellPointMaximum(sources: SpellSource[]) {
  return Object.entries(sharedSlotMaximums(sources)).reduce(
    (total, [level, maximum]) => total + spellPointCost(Number(level)) * maximum,
    0,
  );
}

function weaponIsActive(item: InventoryEntry) {
  return Boolean(item.weaponEffect) && item.quantity > 0 && item.equipped;
}

export function weaponAttackAbility(item: InventoryEntry, context: CounterRuleContext): AbilityKey {
  const weapon = item.weaponEffect;
  if (!weapon) return "str";
  if (weapon.finesse)
    return item.finesseAbility ?? (context.abilityModifiers.dex > context.abilityModifiers.str ? "dex" : "str");
  if (weapon.ranged) return "dex";
  return "str";
}

const simpleWeapons = new Set([
  "club", "dagger", "greatclub", "handaxe", "javelin", "light-hammer", "mace",
  "quarterstaff", "sickle", "spear", "dart", "light-crossbow", "shortbow", "sling",
]);
const martialClasses = new Set(["barbarian", "fighter", "paladin", "ranger"]);

// Apply the character's ruleset even if an imported weapon uses a different SRD edition.
export function automaticWeaponProficiency(
  character: CharacterData, item: InventoryEntry, classKeys: (string | undefined)[] = [],
): boolean | undefined {
  const modern = character.ruleset === "5e2024";
  const prefix = modern ? "pcsheet-srd-2024-" : "pcsheet-srd-2014-";
  const id = item.resourceId;
  const weapon = id?.match(/^pcsheet-srd-20(?:14|24)-item-(.+)$/)?.[1] ??
    (id ? weaponKeys.get(item.name) : undefined);
  if (!weapon) return undefined;
  const simple = simpleWeapons.has(weapon);
  const classes = character.classes.map((c,i) => c.classResourceId.startsWith(prefix + "class-")
    ? c.classResourceId.slice(prefix.length + 6) : classKeys[i] ?? "");
  const first = classes[0];
  if (classes.some(c => martialClasses.has(c))) return true;
  if (!["bard","cleric","druid","monk","rogue","sorcerer","warlock","wizard"].includes(first))
    return undefined;
  if (modern) {
    const light = ["scimitar", "shortsword", "hand-crossbow"].includes(weapon);
    if (first && (simple || (first === "monk" && light) ||
        (first === "rogue" && (light || item.weaponEffect?.finesse)))) return true;
  } else {
    if (classes.includes("monk") && (simple || weapon === "shortsword")) return true;
    if (classes.includes("warlock") && simple) return true;
    if (["bard", "rogue"].includes(first) &&
        (simple || ["hand-crossbow", "longsword", "rapier", "shortsword"].includes(weapon))) return true;
    if (first === "cleric" && simple) return true;
    if (["wizard", "sorcerer"].includes(first) &&
        ["dagger", "dart", "sling", "quarterstaff", "light-crossbow"].includes(weapon)) return true;
    if (first === "druid" && ["club", "dagger", "dart", "javelin", "mace",
        "quarterstaff", "scimitar", "sickle", "sling", "spear"].includes(weapon)) return true;
    if (character.origin.raceResourceId === prefix + "race-dwarf" &&
        ["battleaxe", "handaxe", "light-hammer", "warhammer"].includes(weapon)) return true;
    if (character.origin.raceResourceId === prefix + "race-elf" &&
        character.origin.subraceId === "srd-14-elf-high-elf" &&
        ["longsword", "shortsword", "shortbow", "longbow"].includes(weapon)) return true;
  }
  return false;
}

function damageWithModifier(dice: string, modifier: number) {
  if (!modifier) return dice;
  return `${dice}${modifier > 0 ? "+" : ""}${modifier}`;
}

export function derivedWeaponAttacks(
  character: CharacterData,
  context: CounterRuleContext,
  classKeys?: (string | undefined)[],
): DerivedWeaponAttack[] {
  return character.inventory.filter(weaponIsActive).map((item) => {
    const weapon = item.weaponEffect!;
    const ability = weaponAttackAbility(item, context);
    const abilityModifier = context.abilityModifiers[ability];
    const proficient = item.weaponProficient ?? automaticWeaponProficiency(character, item, classKeys);
    const notes = [
      proficient === undefined ? "熟练待确认（已计入）" : proficient ? "熟练" : "不熟练",
      weapon.propertiesText,
      weapon.range ? `射程 ${weapon.range}` : "",
    ].filter(Boolean).join(" · ");
    return {
      itemId: item.id,
      name: item.name,
      ability,
      bonus: abilityModifier + (proficient === false ? 0 : context.proficiencyBonus),
      damage: damageWithModifier(weapon.damage, abilityModifier),
      versatileDamage: weapon.versatileDamage
        ? damageWithModifier(weapon.versatileDamage, abilityModifier)
        : undefined,
      damageType: weapon.damageType,
      notes,
    };
  });
}

export const COINS_PER_POUND = 50;
export const CARRY_CAPACITY_PER_STRENGTH = 15;

export function coinWeight(currency: CharacterData["currency"]) {
  const coins = (["cp", "sp", "ep", "gp", "pp"] as const)
    .reduce((total, coin) => total + Math.max(0, Number(currency[coin]) || 0), 0);
  return coins / COINS_PER_POUND;
}

export function inventoryWeightSummary(character: CharacterData): InventoryWeightSummary {
  const containers = new Map(
    character.inventory
      .filter((item) => item.container && item.quantity > 0)
      .map((item) => [item.id, item]),
  );
  const effectiveContainerOf = (item: InventoryEntry) => {
    if (!item.containerId || item.container) return undefined;
    const target = containers.get(item.containerId);
    return target && target.id !== item.id ? target : undefined;
  };
  const contents = new Map<string, number>();
  let carriedWeight = 0;
  for (const item of character.inventory) {
    const itemWeight = Math.max(0, item.quantity) * Math.max(0, item.weight);
    const holder = effectiveContainerOf(item);
    if (holder) contents.set(holder.id, (contents.get(holder.id) || 0) + itemWeight);
    if (!holder || !holder.container?.excludeFromCarried) carriedWeight += itemWeight;
  }
  const coins = coinWeight(character.currency);
  carriedWeight += coins;
  const powerfulBuild = hasPowerfulBuild(character);
  const capacity = Math.max(0, Number(character.abilities.str) || 0) *
    CARRY_CAPACITY_PER_STRENGTH * (powerfulBuild ? 2 : 1);
  return {
    carriedWeight,
    coinWeight: coins,
    capacity,
    overloaded: carriedWeight > capacity,
    containers: [...containers.values()].map((item) => {
      const contentsWeight = contents.get(item.id) || 0;
      const containerCapacity = item.container?.capacity || 0;
      return {
        itemId: item.id,
        name: item.name,
        capacity: containerCapacity,
        excludeFromCarried: Boolean(item.container?.excludeFromCarried),
        contentsWeight,
        overCapacity: containerCapacity > 0 && contentsWeight > containerCapacity,
      };
    }),
  };
}

export function pactSlotProgression(level: number) {
  const bounded = Math.max(0, Math.min(20, level));
  if (!bounded) return { level: 0, max: 0 };
  const slotLevel = bounded < 3 ? 1 : bounded < 5 ? 2 : bounded < 7 ? 3 : bounded < 9 ? 4 : 5;
  const max = bounded === 1 ? 1 : bounded < 11 ? 2 : bounded < 17 ? 3 : 4;
  return { level: slotLevel, max };
}

export function maximumSpellLevel(source: SpellSource) {
  if (source.kind === "pact") return pactSlotProgression(source.casterLevel).level;
  const maximums = sharedSlotMaximums([source]);
  return Object.entries(maximums).reduce((highest, [level, maximum]) => maximum > 0 ? Math.max(highest, Number(level)) : highest, 0);
}

export function preparedSpellLimit(data: ClassResourceData | null, level: number) {
  if (!data?.preparedSpells?.length) return 0;
  return Number(data.preparedSpells[Math.max(0, Math.min(20, level))] || 0);
}

export function classResourceData(entry: ResourceEntry | undefined): ClassResourceData | null {
  if (!entry || entry.type !== "class" || !entry.data || !Array.isArray(entry.data.features) || !["5e2014", "5e2024"].includes(String(entry.data.ruleset)) || !entry.data.classKey) return null;
  return entry.data as ClassResourceData;
}

export function subclassResourceData(entry: ResourceEntry | undefined): SubclassResourceData | null {
  if (!entry || entry.type !== "subclass" || !entry.data || !Array.isArray(entry.data.features) || !["5e2014", "5e2024"].includes(String(entry.data.ruleset)) || !entry.data.classKey) return null;
  return entry.data as SubclassResourceData;
}

export function raceResourceData(entry: ResourceEntry | undefined): RaceResourceData | null {
  if (!entry || entry.type !== "race" || !entry.data || !Array.isArray(entry.data.features) || !Array.isArray(entry.data.subraces)) return null;
  return entry.data as RaceResourceData;
}

export function subclassLevelForClass(data: ClassResourceData | null) {
  return Math.max(1, Math.min(20, Number(data?.subclassLevel || 1)));
}

const normalizedResourceName = (value: string) => value.toLocaleLowerCase("zh-CN").replace(/[^a-z0-9\u3400-\u9fff]/g, "");

export function effectiveSubclassesForClass(classEntry: ResourceEntry | undefined, subclassEntries: ResourceEntry[]): EffectiveSubclass[] {
  const classData = classResourceData(classEntry);
  if (!classData) return [];
  const candidates = subclassEntries.flatMap((entry) => {
    const data = subclassResourceData(entry);
    if (!data || data.classKey !== classData.classKey) return [];
    const native = data.ruleset === classData.ruleset;
    const compatible = data.compatibility?.mode === "fallback-only"
      && Array.isArray(data.compatibility.targetRulesets)
      && data.compatibility.targetRulesets.includes(classData.ruleset);
    return native || compatible ? [{ entry, data, native }] : [];
  });
  const preferredByName = new Map<string, (typeof candidates)[number]>();
  for (const candidate of candidates) {
    const key = normalizedResourceName(candidate.entry.name);
    const current = preferredByName.get(key);
    if (!current || (!current.native && candidate.native)) preferredByName.set(key, candidate);
  }
  return [...preferredByName.values()]
    .map(({ entry, data, native }) => {
      const levelMap = data.compatibility?.levelMap || {};
      return {
        id: entry.id,
        name: entry.name,
        source: entry.source || entry.packName || "子职",
        sourceRuleset: data.ruleset,
        adapted: !native,
        packId: entry.packId,
        expandedSpells: data.expandedSpells || [],
        features: data.features.map((feature) => ({
          ...feature,
          level: native
            ? feature.level
            : Number(levelMap[String(feature.level)] ?? Math.max(feature.level, subclassLevelForClass(classData))),
        })),
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name, "zh-CN") || Number(left.adapted) - Number(right.adapted));
}

export function spellcastingFeatureForClass(data: ClassResourceData | null, subclass: EffectiveSubclass | undefined, level: number): SpellcastingFeatureDefinition | null {
  if (!data) return null;
  const boundedLevel = Math.max(1, Math.min(20, Math.floor(level)));
  const activeSubclass = boundedLevel >= subclassLevelForClass(data) ? subclass : undefined;
  const feature = [...data.features, ...(activeSubclass?.features || [])]
    .find((entry) => entry.level <= boundedLevel && entry.spellcasting);
  return feature?.spellcasting || null;
}
