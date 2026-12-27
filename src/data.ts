/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { AbilityKey, ArmorEquipmentEffectDefinition, BackgroundGrantsDefinition, CharacterData, ContainerDefinition, DerivedStatTarget, EquipmentEffectDefinition, ItemCategory, ModifierOperation, ProficiencyLevel, RecoveryTrigger, RollAdjustment, Ruleset, ScalingRound, ScalingValue, ScalingValueKind, SkillKey, WeaponEffectDefinition } from "./types";
import { CHARACTER_SCHEMA } from "./schema";

export const abilityMeta: Array<{ key: AbilityKey; label: string; abbr: string }> = [
  { key: "str", label: "力量", abbr: "STR" },
  { key: "dex", label: "敏捷", abbr: "DEX" },
  { key: "con", label: "体质", abbr: "CON" },
  { key: "int", label: "智力", abbr: "INT" },
  { key: "wis", label: "感知", abbr: "WIS" },
  { key: "cha", label: "魅力", abbr: "CHA" },
];

export const skillMeta: Array<{ key: SkillKey; label: string; ability: AbilityKey }> = [
  { key: "athletics", label: "运动", ability: "str" },
  { key: "acrobatics", label: "体操", ability: "dex" },
  { key: "sleightOfHand", label: "巧手", ability: "dex" },
  { key: "stealth", label: "隐匿", ability: "dex" },
  { key: "arcana", label: "奥秘", ability: "int" },
  { key: "history", label: "历史", ability: "int" },
  { key: "investigation", label: "调查", ability: "int" },
  { key: "nature", label: "自然", ability: "int" },
  { key: "religion", label: "宗教", ability: "int" },
  { key: "animalHandling", label: "驯兽", ability: "wis" },
  { key: "insight", label: "洞悉", ability: "wis" },
  { key: "medicine", label: "医药", ability: "wis" },
  { key: "perception", label: "察觉", ability: "wis" },
  { key: "survival", label: "求生", ability: "wis" },
  { key: "deception", label: "欺瞒", ability: "cha" },
  { key: "intimidation", label: "威吓", ability: "cha" },
  { key: "performance", label: "表演", ability: "cha" },
  { key: "persuasion", label: "游说", ability: "cha" },
];

export const createId = (prefix = "entry") =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const emptyRollAdjustment = (proficiency: ProficiencyLevel = 0): RollAdjustment => ({
  proficiency,
  bonus: 0,
  formula: "",
});

const abilityAdjustments = () => Object.fromEntries(abilityMeta.map(({ key }) => [key, emptyRollAdjustment()])) as CharacterData["checks"];
const skillAdjustments = () => Object.fromEntries(skillMeta.map(({ key }) => [key, emptyRollAdjustment()])) as CharacterData["skills"];

export const createDefaultCharacter = (ruleset: Ruleset = "5e2024"): CharacterData => {
  const classSelectionId = createId("class-selection");
  return {
    schema: CHARACTER_SCHEMA,
    id: createId("character"),
    updatedAt: new Date().toISOString(),
    ruleset,
    identity: {
      name: "角色名", player: "玩家", pronouns: "", className: "职业", subclass: "", level: 1,
      ancestry: "种族", background: "背景", alignment: "阵营", experience: 0, portrait: "",
    },
    origin: { raceResourceId: "", subraceId: "", backgroundResourceId: "" },
    classes: [{ id: classSelectionId, classResourceId: "", level: 1, subclassId: "" }],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    checks: abilityAdjustments(),
    saves: abilityAdjustments(),
    skills: skillAdjustments(),
    combat: {
      armorClass: 10,
      armorCategory: "unarmored",
      armorMaxDex: 10,
      armorClassAdjustment: { bonus: 0, formula: "" },
      speed: 30,
      initiative: emptyRollAdjustment(),
      proficiencyBonus: 2,
      proficiencyBonusAdjustment: { bonus: 0, formula: "" },
      inspiration: false,
      hp: { current: 8, temporary: 0, mode: "average", bonusPerDie: 0, otherBonus: 0 },
      hitDicePools: [{ id: createId("hd-pool"), sourceId: classSelectionId, sourceName: "职业", die: 8, count: 1, remaining: 1, rolls: [8] }],
      deathSaves: { successes: 0, failures: 0 },
      conditions: [],
    },
    attacks: [], features: [], feats: [], specialAbilities: [], counters: [], inventory: [], companions: [], spellSources: [],
    spellcasting: {
      sharedSlots: Object.fromEntries(Array.from({ length: 9 }, (_, index) => [String(index + 1), { current: 0 }])),
      useSpellPoints: false,
      spellPointsCurrent: 0,
    },
    proficiencies: { armor: "", weapons: "", tools: "", languages: "" },
    currency: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
    ledger: { startingWealthGp: 0, transactions: [] },
    biography: { appearance: "", personality: "", ideals: "", bonds: "", flaws: "", backstory: "", allies: "", treasure: "", notes: "" },
  };
};

const normalizeRoll = (value: unknown): RollAdjustment => {
  if (!value || typeof value !== "object") return emptyRollAdjustment();
  const raw = value as Partial<RollAdjustment>;
  const allowed: ProficiencyLevel[] = [0, 0.5, 1, 2];
  return {
    proficiency: allowed.includes(raw.proficiency as ProficiencyLevel) ? raw.proficiency as ProficiencyLevel : 0,
    ...(raw.proficiencyOverride === true && { proficiencyOverride: true }),
    bonus: Number.isFinite(Number(raw.bonus)) ? Number(raw.bonus) : 0,
    formula: String(raw.formula || ""),
  };
};

export const validClassLevel = (level: number) =>
  Number.isSafeInteger(level) && level >= 1 && level <= 20;

export function checkLevelCounts(character: CharacterData) {
  if (character.classes.some(item => !validClassLevel(item.level)) ||
      character.combat.hitDicePools.some(pool =>
        !Number.isSafeInteger(pool.count) || pool.count < 1 || pool.count > 10000))
    throw new Error("职业等级须为 1 至 20 的整数，生命骰数量须为有效正整数");
}

// 先检查 v9 导出结构，再归一化。缺损档案不能被默认为新角色。
export function readCharacter(input: unknown): CharacterData {
  const raw = asObject(input);
  if (raw.schema !== CHARACTER_SCHEMA) throw new Error("角色档案版本不匹配");
  const invalid = () => { throw new Error("角色档案不完整或字段类型错误"); };
  function checkFields(value: unknown, template: unknown) {
    if (Array.isArray(template)) {
      if (!Array.isArray(value)) invalid();
    } else if (template && typeof template === "object") {
      for (const [key, sample] of Object.entries(template)) {
        checkFields(asObject(value)[key], sample);
      }
    } else if (typeof value !== typeof template || (typeof value === "number" && !Number.isFinite(value))) {
      invalid();
    }
  }
  const defaults = createDefaultCharacter();
  checkFields(raw, defaults);
  const data = raw as unknown as CharacterData;
  if (!data.id.trim() || !["5e2014", "5e2024"].includes(data.ruleset) || !data.classes.length) invalid();
  for (const selection of data.classes) {
    checkFields(selection, defaults.classes[0]);
    if (!selection.id.trim()) invalid();
  }
  for (const pool of data.combat.hitDicePools) {
    checkFields(pool, { id: "", sourceName: "", die: 8, count: 1, remaining: 1, rolls: [] });
  }
  checkLevelCounts(data);
  for (const list of [data.attacks, data.features, data.feats, data.specialAbilities,
    data.counters, data.inventory, data.companions, data.spellSources, data.ledger.transactions]) {
    for (const item of list) checkFields(item, { id: "" });
  }
  for (const attack of data.attacks) {
    checkFields(attack, { name: "", bonus: 0, damage: "", damageType: "", notes: "" });
  }
  return normalizeCharacter(raw);
}

export function originSpeed(raceSpeed?: unknown, subraceSpeed?: unknown) {
  for (const speed of [subraceSpeed, raceSpeed])
    if (typeof speed === "number" && Number.isFinite(speed) && speed >= 0) return speed;
  return 30;
}

export function normalizeCharacter(input: unknown): CharacterData {
  if (!input || typeof input !== "object") return createDefaultCharacter();
  const raw = input as Record<string, unknown>;
  if (raw.schema !== CHARACTER_SCHEMA) return createDefaultCharacter();
  const ruleset: Ruleset = raw.ruleset === "5e2014" ? "5e2014" : "5e2024";
  const defaults = createDefaultCharacter(ruleset);
  const identity = raw.identity && typeof raw.identity === "object" ? raw.identity as Partial<CharacterData["identity"]> : {};
  const combat = raw.combat && typeof raw.combat === "object" ? raw.combat as Record<string, unknown> : {};
  const abilities = raw.abilities && typeof raw.abilities === "object" ? raw.abilities as Partial<CharacterData["abilities"]> : {};
  const checks = asObject(raw.checks);
  const saves = asObject(raw.saves);
  const skills = asObject(raw.skills);
  const next = structuredClone(defaults);

  next.id = String(raw.id || defaults.id);
  next.ruleset = ruleset;
  next.identity = {
    name: safeString(identity.name, defaults.identity.name),
    player: safeString(identity.player, defaults.identity.player),
    pronouns: safeString(identity.pronouns, defaults.identity.pronouns),
    className: safeString(identity.className, defaults.identity.className),
    subclass: safeString(identity.subclass, defaults.identity.subclass),
    level: safeNumber(identity.level, defaults.identity.level),
    ancestry: safeString(identity.ancestry, defaults.identity.ancestry),
    background: safeString(identity.background, defaults.identity.background),
    alignment: safeString(identity.alignment, defaults.identity.alignment),
    experience: safeNumber(identity.experience, defaults.identity.experience),
    portrait: safeString(identity.portrait, defaults.identity.portrait),
  };
  const origin = asObject(raw.origin);
  next.origin = {
    raceResourceId: safeString(origin.raceResourceId, ""),
    racePackId: safeString(origin.racePackId, "") || undefined,
    customSubraceName: safeString(origin.customSubraceName, "") || undefined,
    subraceId: safeString(origin.subraceId, ""),
    backgroundFeat: safeString(origin.backgroundFeat, "") || undefined,
    backgroundResourceId: safeString(origin.backgroundResourceId, ""),
    backgroundPackId: safeString(origin.backgroundPackId, "") || undefined,
  };
  const normalizedClasses = safeRecordArray(raw.classes).map((entry, index) => {
    const item = asObject(entry);
    return {
      id: safeString(item.id, createId(`class-${index}`)),
      customClassName: safeString(item.customClassName, "") || undefined,
      customSubclassName: safeString(item.customSubclassName, "") || undefined,
      classResourceId: safeString(item.classResourceId, ""),
      classPackId: safeString(item.classPackId, "") || undefined,
      terrain: safeString(item.terrain, "") || undefined,
      subclassPackId: safeString(item.subclassPackId, "") || undefined,
      level: Math.max(1, safeNumber(item.level, 1)),
      subclassId: safeString(item.subclassId, ""),
      storedCasting: safeRecordArray(item.storedCasting).map((record, i) => ({
        classResourceId: safeString(record.classResourceId, ""),
        classPackId: safeString(record.classPackId, "") || undefined,
        source: normalizeSpellSource(record.source, i),
      })),
    };
  });
  next.classes = normalizedClasses.length ? normalizedClasses : defaults.classes;
  for (const { key } of abilityMeta) {
    next.abilities[key] = safeNumber(abilities[key], 10);
    next.checks[key] = normalizeRoll(checks[key]);
    next.saves[key] = normalizeRoll(saves[key]);
  }
  for (const { key } of skillMeta) next.skills[key] = normalizeRoll(skills[key]);

  const hp = asObject(combat.hp);
  const deathSaves = asObject(combat.deathSaves);
  const pools = safeRecordArray(combat.hitDicePools).map((entry, index) => normalizeHitDiePool(entry, index));
  next.combat = {
    ...defaults.combat,
    ...(combat as Partial<CharacterData["combat"]>),
    armorClass: safeNumber(combat.armorClass, defaults.combat.armorClass),
    armorCategory: (["heavy", "medium", "light", "unarmored", "barbarian", "monk", "mageArmor"].includes(String(combat.armorCategory)) ? combat.armorCategory : defaults.combat.armorCategory) as CharacterData["combat"]["armorCategory"],
    armorMaxDex: safeNumber(combat.armorMaxDex, defaults.combat.armorMaxDex),
    armorClassAdjustment: normalizeBonus(combat.armorClassAdjustment),
    initiative: normalizeRoll(combat.initiative),
    proficiencyBonus: safeNumber(combat.proficiencyBonus, defaults.combat.proficiencyBonus),
    proficiencyBonusOverride: combat.proficiencyBonusOverride === true || undefined,
    proficiencyBonusAdjustment: normalizeBonus(combat.proficiencyBonusAdjustment),
    speed: safeNumber(combat.speed, defaults.combat.speed),
    speedOverride: Boolean(combat.speedOverride),
    inspiration: Boolean(combat.inspiration ?? defaults.combat.inspiration),
    hp: {
      current: safeNumber(hp.current, defaults.combat.hp.current),
      temporary: safeNumber(hp.temporary, defaults.combat.hp.temporary),
      mode: hp.mode === "rolled" ? "rolled" : "average",
      bonusPerDie: safeNumber(hp.bonusPerDie, 0),
      otherBonus: safeNumber(hp.otherBonus, 0),
    },
    hitDicePools: pools.length ? pools : defaults.combat.hitDicePools,
    deathSaves: { successes: safeNumber(deathSaves.successes, 0), failures: safeNumber(deathSaves.failures, 0) },
    conditions: Array.isArray(combat.conditions) ? combat.conditions.map(String) : [],
  } as CharacterData["combat"];

  next.attacks = safeRecordArray(raw.attacks) as CharacterData["attacks"];
  next.companions = safeRecordArray(raw.companions).map((entry, index) => normalizeCompanion(entry, index));
  const ledger = asObject(raw.ledger);
  const purseAdjustmentGp = safeNumber(ledger.purseAdjustmentGp, 0);
  next.ledger = {
    startingWealthGp: safeNumber(ledger.startingWealthGp, 0),
    ...(purseAdjustmentGp ? { purseAdjustmentGp } : {}),
    transactions: safeRecordArray(ledger.transactions).map((entry, index) => normalizeTransaction(entry, index)),
  };
  next.features = safeRecordArray(raw.features).map((entry, index) => normalizeSheetEntry(entry, index, "feature"));
  next.feats = safeRecordArray(raw.feats).map((entry, index) => normalizeFeatEntry(entry, index));
  next.specialAbilities = safeRecordArray(raw.specialAbilities).map((entry, index) => normalizeSpecialAbilityEntry(entry, index));
  next.counters = safeRecordArray(raw.counters).map((entry, index) => normalizeResourceCounter(entry, index));
  next.inventory = safeRecordArray(raw.inventory).map((entry, index) => normalizeInventoryEntry(entry, index));
  next.inactiveOrigins = safeRecordArray(raw.inactiveOrigins).map(normalizeSpellSource);
  next.inactiveCounters = safeRecordArray(raw.inactiveCounters).map(normalizeResourceCounter);
  next.spellSources = safeRecordArray(raw.spellSources).map((entry, index) => normalizeSpellSource(entry, index));
  const spellcasting = asObject(raw.spellcasting);
  const sharedSlots = asObject(spellcasting.sharedSlots);
  next.spellcasting = {
    sharedSlots: Object.fromEntries(Array.from({ length: 9 }, (_, index) => {
      const level = String(index + 1);
      const slot = asObject(sharedSlots[level]);
      return [level, {
        current: Math.max(0, safeNumber(slot.current, 0)),
        excessSpent: Math.max(0, safeNumber(slot.excessSpent, 0)),
      }];
    })),
    useSpellPoints: Boolean(spellcasting.useSpellPoints),
    spellPointsCurrent: Math.max(0, safeNumber(spellcasting.spellPointsCurrent, 0)),
    excessPointsSpent: Math.max(0, safeNumber(spellcasting.excessPointsSpent, 0)),
  };
  next.proficiencies = { ...defaults.proficiencies, ...asObject(raw.proficiencies) } as CharacterData["proficiencies"];
  const currency = asObject(raw.currency);
  for (const key of ["cp", "sp", "ep", "gp", "pp"] as const)
    next.currency[key] = Math.max(0, Math.trunc(safeNumber(currency[key], 0)));
  next.biography = { ...defaults.biography, ...asObject(raw.biography) } as CharacterData["biography"];
  next.schema = CHARACTER_SCHEMA;
  next.updatedAt = new Date().toISOString();
  return next;
}

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function normalizeBonus(value: unknown) {
  const raw = asObject(value);
  return { bonus: Number.isFinite(Number(raw.bonus)) ? Number(raw.bonus) : 0, formula: String(raw.formula || "") };
}

function safeString(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

function safeNumber(value: unknown, fallback: number) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function safeRecordArray(value: unknown) {
  return Array.isArray(value) ? value.filter((entry) => entry && typeof entry === "object" && !Array.isArray(entry)) : [];
}

const scalingKinds: ScalingValueKind[] = ["fixed", "proficiencyBonus", "abilityModifier", "characterLevel", "classLevel", "formula"];
const scalingRounds: ScalingRound[] = ["down", "up", "nearest"];
const recoveryTriggers: RecoveryTrigger[] = ["shortRest", "longRest", "dawn", "manual"];
const derivedStatTargets: DerivedStatTarget[] = ["armorClass", "speed", "proficiencyBonus", "initiative", "maxHp", "attunementLimit", "savingThrows", "spellAttacks", "spellSaveDCs", "abilityChecks"];
const modifierOperations: ModifierOperation[] = ["add", "setBase", "minimum", "maximum"];

export function fixedScalingValue(value = 1): ScalingValue {
  return { kind: "fixed", value, multiplier: 1, divisor: 1, round: "down", minimum: 0 };
}

function normalizeScalingValue(value: unknown): ScalingValue {
  const raw = asObject(value);
  const kind = scalingKinds.includes(raw.kind as ScalingValueKind) ? raw.kind as ScalingValueKind : "fixed";
  const round = scalingRounds.includes(raw.round as ScalingRound) ? raw.round as ScalingRound : "down";
  return {
    kind,
    byLevel: Array.isArray(raw.byLevel) ? raw.byLevel.slice(0, 21).map(n => safeNumber(n, 0)) : undefined,
    value: safeNumber(raw.value, 1),
    ability: normalizeAbility(raw.ability, "int"),
    classKey: safeString(raw.classKey, ""),
    formula: safeString(raw.formula, ""),
    multiplier: safeNumber(raw.multiplier, 1),
    divisor: safeNumber(raw.divisor, 1) || 1,
    round,
    minimum: Math.max(0, safeNumber(raw.minimum, 0)),
  };
}

function normalizeModifierScalingValue(value: unknown): ScalingValue {
  if (typeof value === "number") {
    return {
      ...fixedScalingValue(value),
      minimum: Number.MIN_SAFE_INTEGER,
    };
  }
  const raw = asObject(value);
  const kind = scalingKinds.includes(raw.kind as ScalingValueKind) ? raw.kind as ScalingValueKind : "fixed";
  const round = scalingRounds.includes(raw.round as ScalingRound) ? raw.round as ScalingRound : "down";
  return {
    kind,
    value: safeNumber(raw.value, 0),
    ability: normalizeAbility(raw.ability, "int"),
    classKey: safeString(raw.classKey, ""),
    formula: safeString(raw.formula, ""),
    multiplier: safeNumber(raw.multiplier, 1),
    divisor: safeNumber(raw.divisor, 1) || 1,
    round,
    minimum: safeNumber(raw.minimum, Number.MIN_SAFE_INTEGER),
  };
}

export function normalizeEquipmentEffectDefinitions(value: unknown): EquipmentEffectDefinition[] {
  return safeRecordArray(value).flatMap((entry, index) => {
    const raw = asObject(entry);
    if (!derivedStatTargets.includes(raw.target as DerivedStatTarget)) return [];
    const operation = modifierOperations.includes(raw.operation as ModifierOperation)
      ? raw.operation as ModifierOperation
      : "add";
    return [{
      id: safeString(raw.id, `effect-${index}`),
      target: raw.target as DerivedStatTarget,
      operation,
      value: normalizeModifierScalingValue(raw.value),
      requiresAttunement: Boolean(raw.requiresAttunement),
      priority: safeNumber(raw.priority, 0),
      condition: raw.condition === "noArmor" || raw.condition === "noArmorOrShield" || raw.condition === "clericOrPaladin"
        ? raw.condition : undefined,
      stackingKey: typeof raw.stackingKey === "string" && raw.stackingKey.trim() ? raw.stackingKey.trim() : undefined,
    }];
  });
}

export function normalizeArmorEquipmentEffect(value: unknown): ArmorEquipmentEffectDefinition | undefined {
  const raw = asObject(value);
  const armorCategory = String(raw.armorCategory || "");
  const baseArmorClass = safeNumber(raw.baseArmorClass, 0);
  if (!(["heavy", "medium", "light"] as string[]).includes(armorCategory) || baseArmorClass <= 0) return undefined;
  return {
    id: safeString(raw.id, "armor"),
    baseArmorClass,
    magicBonus: safeNumber(raw.magicBonus, 0) || undefined,
    armorCategory: armorCategory as ArmorEquipmentEffectDefinition["armorCategory"],
    maxDex: Math.max(0, safeNumber(raw.maxDex, armorCategory === "heavy" ? 0 : armorCategory === "medium" ? 2 : 10)),
    requiresAttunement: Boolean(raw.requiresAttunement),
    priority: safeNumber(raw.priority, 0),
  };
}

export function normalizeWeaponEffect(value: unknown): WeaponEffectDefinition | undefined {
  const raw = asObject(value);
  const damage = safeString(raw.damage, "").trim();
  if (!damage) return undefined;
  return {
    damage,
    weaponKey: safeString(raw.weaponKey, "").trim() || undefined,
    magicBonus: safeNumber(raw.magicBonus, 0) || undefined,
    damageType: safeString(raw.damageType, "").trim(),
    finesse: Boolean(raw.finesse),
    ranged: Boolean(raw.ranged),
    thrown: Boolean(raw.thrown),
    versatileDamage: typeof raw.versatileDamage === "string" && raw.versatileDamage.trim() ? raw.versatileDamage.trim() : undefined,
    range: typeof raw.range === "string" && raw.range.trim() ? raw.range.trim() : undefined,
    propertiesText: safeString(raw.propertiesText, "").trim(),
  };
}

export function normalizeContainer(value: unknown): ContainerDefinition | undefined {
  const raw = asObject(value);
  if (!("capacity" in raw) && !("excludeFromCarried" in raw)) return undefined;
  return {
    capacity: Math.max(0, safeNumber(raw.capacity, 0)),
    excludeFromCarried: Boolean(raw.excludeFromCarried),
  };
}

export function normalizeBackgroundGrants(value: unknown): BackgroundGrantsDefinition | undefined {
  const raw = asObject(value);
  const skillKeys = new Set(skillMeta.map(({ key }) => key));
  const skills = Array.isArray(raw.skills)
    ? raw.skills.filter((key): key is SkillKey => skillKeys.has(key as SkillKey))
    : [];
  const grants: BackgroundGrantsDefinition = {
    skills,
    skillsText: safeString(raw.skillsText, "").trim(),
    toolsText: safeString(raw.toolsText, "").trim(),
    languagesText: safeString(raw.languagesText, "").trim(),
    featChoices: Array.isArray(raw.featChoices) ? raw.featChoices.filter((x): x is string => typeof x === "string" && !!x.trim()) : undefined,
    featName: safeString(raw.featName, "").trim(),
    abilityText: safeString(raw.abilityText, "").trim(),
    equipmentText: safeString(raw.equipmentText, "").trim(),
    featureName: safeString(raw.featureName, "").trim(),
    featureDescription: safeString(raw.featureDescription, "").trim(),
  };
  const hasContent = grants.skills.length > 0 || !!grants.featChoices?.length
    || Boolean(grants.skillsText || grants.toolsText || grants.languagesText || grants.featName
      || grants.abilityText || grants.equipmentText || grants.featureName);
  return hasContent ? grants : undefined;
}

function normalizeResourceCounter(value: unknown, index: number): CharacterData["counters"][number] {
  const raw = asObject(value);
  const recoveries = safeRecordArray(raw.recoveries).flatMap((recovery) => {
    const item = asObject(recovery);
    if (!recoveryTriggers.includes(item.trigger as RecoveryTrigger)) return [];
    return [{
      trigger: item.trigger as RecoveryTrigger,
      amount: item.amount === "all" ? "all" as const : normalizeScalingValue(item.amount),
    }];
  });
  return {
    id: safeString(raw.id, createId(`counter-${index}`)),
    name: safeString(raw.name, "未命名资源"),
    source: safeString(raw.source, "自定义"),
    sourceRef: typeof raw.sourceRef === "string" ? raw.sourceRef : undefined,
    current: Math.max(0, safeNumber(raw.current, 0)),
    excessSpent: Math.max(0, safeNumber(raw.excessSpent, 0)) || undefined,
    lastMaximum: typeof raw.lastMaximum === "number" ? raw.lastMaximum : undefined,
    maximum: normalizeScalingValue(raw.maximum),
    recoveries,
  };
}

function normalizeSheetEntry(value: unknown, index: number, prefix: string): CharacterData["features"][number] {
  const raw = asObject(value);
  return {
    id: safeString(raw.id, createId(`${prefix}-${index}`)),
    name: safeString(raw.name, "未命名条目"),
    description: safeString(raw.description, ""),
    source: safeString(raw.source, "自定义"),
    resourceId: typeof raw.resourceId === "string" ? raw.resourceId : undefined,
    resourcePackId: safeString(raw.resourcePackId, "") || undefined,
    sectionRef: typeof raw.sectionRef === "string" ? raw.sectionRef : undefined,
    sortLevel: Number.isFinite(Number(raw.sortLevel)) ? Math.max(0, Number(raw.sortLevel)) : 0,
  };
}

function normalizeFeatEntry(value: unknown, index: number): CharacterData["feats"][number] {
  const raw = asObject(value);
  const prerequisiteLevel = Math.max(0, safeNumber(raw.prerequisiteLevel, 0));
  const choices = raw.abilityIncreases;
  const choice = (value: unknown) => abilityMeta.find(({ key }) => key === value)?.key ?? "";
  return {
    ...normalizeSheetEntry(value, index, "feat"),
    category: safeString(raw.category, "其它专长"),
    ...(Array.isArray(choices) && {
      abilityIncreases: [choice(choices[0]), choice(choices[1])],
    }),
    prerequisiteLevel,
    sortLevel: prerequisiteLevel,
  };
}

function normalizeSpecialAbilityEntry(value: unknown, index: number): CharacterData["specialAbilities"][number] {
  const raw = asObject(value);
  const prerequisiteLevel = Math.max(0, safeNumber(raw.prerequisiteLevel, 0));
  return {
    ...normalizeSheetEntry(value, index, "special-ability"),
    grantId: safeString(raw.grantId, "custom-special-abilities"),
    prerequisiteLevel,
    sortLevel: prerequisiteLevel,
  };
}

function normalizeInventoryEntry(value: unknown, index: number): CharacterData["inventory"][number] {
  const raw = asObject(value);
  const base = normalizeSheetEntry(value, index, "item");
  const rawCategory = String(raw.category || "");
  const category: ItemCategory = ["weapon", "armor", "adventuring", "magic"].includes(rawCategory) ? rawCategory as ItemCategory : "adventuring";
  return {
    ...base,
    category,
    quantity: Math.max(0, safeNumber(raw.quantity, 1)),
    weight: Math.max(0, safeNumber(raw.weight, 0)),
    equipped: Boolean(raw.equipped),
    attuned: Boolean(raw.attuned),
    optionalAttunement: raw.optionalAttunement === true || undefined,
    requiresAttunement: raw.requiresAttunement === true || undefined,
    effects: normalizeEquipmentEffectDefinitions(raw.effects),
    armorEffect: normalizeArmorEquipmentEffect(raw.armorEffect),
    weaponEffect: normalizeWeaponEffect(raw.weaponEffect),
    weaponProficient: typeof raw.weaponProficient === "boolean" ? raw.weaponProficient : undefined,
    finesseAbility: raw.finesseAbility === "str" || raw.finesseAbility === "dex" ? raw.finesseAbility : undefined,
    container: normalizeContainer(raw.container),
    containerId: typeof raw.containerId === "string" && raw.containerId.trim() ? raw.containerId : undefined,
  };
}

function normalizeTransaction(value: unknown, index: number): CharacterData["ledger"]["transactions"][number] {
  const raw = asObject(value);
  return {
    id: safeString(raw.id, createId(`transaction-${index}`)),
    direction: raw.direction === "expense" ? "expense" : "income",
    amountGp: Math.max(0, safeNumber(raw.amountGp, 0)),
    note: safeString(raw.note, ""),
    createdAt: safeString(raw.createdAt, ""),
  };
}

function normalizeCompanion(value: unknown, index: number): CharacterData["companions"][number] {
  const raw = asObject(value);
  const hp = asObject(raw.hp);
  const abilities = asObject(raw.abilities);
  const attacks = safeRecordArray(raw.attacks).map((entry, attackIndex) => {
    const attack = asObject(entry);
    return {
      id: safeString(attack.id, createId(`companion-attack-${attackIndex}`)),
      name: safeString(attack.name, "攻击"),
      bonus: safeNumber(attack.bonus, 0),
      damage: safeString(attack.damage, "1d6"),
      damageType: safeString(attack.damageType, ""),
      notes: safeString(attack.notes, ""),
    };
  });
  return {
    id: safeString(raw.id, createId(`companion-${index}`)),
    name: safeString(raw.name, "伙伴"),
    kind: safeString(raw.kind, "魔宠"),
    size: safeString(raw.size, ""),
    armorClass: safeNumber(raw.armorClass, 10),
    hp: {
      current: safeNumber(hp.current, 1),
      maximum: Math.max(1, safeNumber(hp.maximum, 1)),
      temporary: Math.max(0, safeNumber(hp.temporary, 0)),
    },
    speed: safeString(raw.speed, "30尺"),
    abilities: Object.fromEntries(
      abilityMeta.map(({ key }) => [key, safeNumber(abilities[key], 10)]),
    ) as CharacterData["companions"][number]["abilities"],
    saves: safeString(raw.saves, ""),
    skills: safeString(raw.skills, ""),
    senses: safeString(raw.senses, ""),
    attacks,
    features: safeString(raw.features, ""),
    notes: safeString(raw.notes, ""),
  };
}

export function resizeHitDice(pool: CharacterData["combat"]["hitDicePools"][number], count: number) {
  const spent = Math.max(0, pool.count - pool.remaining) + (pool.excessSpent ?? 0);
  pool.count = count;
  pool.remaining = Math.max(0, count - spent);
  pool.excessSpent = Math.max(0, spent - count) || undefined;
}

export function hitDieRolls(die: number, count: number, firstPool: boolean, rolls: unknown[]) {
  const average = Math.floor(die / 2) + 1;
  return Array.from({ length: count }, (_, index) => {
    if (firstPool && index === 0) return die;
    const roll = Math.trunc(safeNumber(rolls[index], average));
    return Math.max(1, Math.min(die, roll || average));
  });
}

function normalizeHitDiePool(value: unknown, index: number): CharacterData["combat"]["hitDicePools"][number] {
  const raw = asObject(value);
  const die = [4, 6, 8, 10, 12].includes(safeNumber(raw.die, 8)) ? safeNumber(raw.die, 8) : 8;
  const count = Math.max(1, Math.floor(safeNumber(raw.count, 1)));
  const rolls = hitDieRolls(die, count, index === 0, Array.isArray(raw.rolls) ? raw.rolls : []);
  return { id: safeString(raw.id, createId("hd-pool")), sourceId: typeof raw.sourceId === "string" ? raw.sourceId : undefined, sourceName: safeString(raw.sourceName, "自定义生命骰"), die, count, remaining: Math.max(0, Math.min(count, safeNumber(raw.remaining, count))),
    excessSpent: Math.max(0, safeNumber(raw.excessSpent, 0)) || undefined, rolls };
}

function normalizeSpellEntry(value: unknown, index: number): CharacterData["spellSources"][number]["spells"][number] {
  const raw = asObject(value);
  const alwaysPrepared = Boolean(raw.alwaysPrepared);
  const level = Math.max(0, Math.min(9, safeNumber(raw.level, 0)));
  return {
    id: safeString(raw.id, createId(`spell-${index}`)), name: safeString(raw.name, "未命名法术"), description: safeString(raw.description, ""), source: safeString(raw.source, "角色卡"),
    resourceId: typeof raw.resourceId === "string" ? raw.resourceId : undefined, sortLevel: level, level, school: safeString(raw.school, "未分类"),
    resourcePackId: safeString(raw.resourcePackId, "") || undefined,
    excessSpent: Math.max(0, safeNumber(raw.excessSpent, 0)) || undefined,
    countsAs: raw.countsAs === "known" || raw.countsAs === "cantrip" ? raw.countsAs : undefined,
    arcanum: raw.arcanum === true || undefined,
    grantedKnown: raw.grantedKnown === true || undefined,
    grantedUses: typeof raw.grantedUses === "number" ? raw.grantedUses : undefined,
    preparedBeforeGrant: typeof raw.preparedBeforeGrant === "boolean" ? raw.preparedBeforeGrant : undefined,
    prepared: level === 0 || alwaysPrepared || Boolean(raw.prepared), alwaysPrepared, grantedBy: typeof raw.grantedBy === "string" ? raw.grantedBy : undefined,
    ritual: Boolean(raw.ritual), freeUsesCurrent: Math.max(0, safeNumber(raw.freeUsesCurrent, 0)), freeUsesMax: Math.max(0, safeNumber(raw.freeUsesMax, 0)),
    freeUsesRecovery: recoveryTriggers.includes(raw.freeUsesRecovery as RecoveryTrigger) ? raw.freeUsesRecovery as RecoveryTrigger : "longRest",
  };
}

function normalizeSpellSource(value: unknown, index: number): CharacterData["spellSources"][number] {
  const raw = asObject(value);
  const kind = ["race", "feat", "classFeature", "spellcasting", "pact"].includes(String(raw.kind)) ? raw.kind as CharacterData["spellSources"][number]["kind"] : "classFeature";
  const storedMode = String(raw.casterLevelMode || "");
  const casterLevelMode = ["none", "full", "half-up", "half-down", "third-down", "pact"].includes(storedMode)
    ? storedMode as CharacterData["spellSources"][number]["casterLevelMode"]
    : "none";
  return {
    id: safeString(raw.id, createId(`spell-source-${index}`)), sourceRef: typeof raw.sourceRef === "string" ? raw.sourceRef : undefined, name: safeString(raw.name, "法术来源"), kind,
    ability: normalizeAbility(raw.ability, "int"), casterLevelMode, casterLevel: Math.max(0, safeNumber(raw.casterLevel, 0)), dcAdjustment: normalizeBonus(raw.dcAdjustment), attackAdjustment: normalizeBonus(raw.attackAdjustment),
    spellPicks: raw.spellPicks ? Object.fromEntries(Object.entries(asObject(raw.spellPicks)).filter(([, v]) => typeof v === "string")) as Record<string, string> : undefined,
    spentArcana: Array.isArray(raw.spentArcana) ? raw.spentArcana.filter(n => Number.isInteger(n) && n >= 6 && n <= 9) : undefined,
    inactiveSpells: safeRecordArray(raw.inactiveSpells).map(normalizeSpellEntry),
    inactiveGrants: safeRecordArray(raw.inactiveGrants).map(normalizeSpellEntry),
    excessPactSpent: Math.max(0, safeNumber(raw.excessPactSpent, 0)) || undefined,
    spells: safeRecordArray(raw.spells).map((spell, spellIndex) => normalizeSpellEntry(spell, spellIndex)), pactSlotsCurrent: Math.max(0, safeNumber(raw.pactSlotsCurrent, 0)),
  };
}

function normalizeAbility(value: unknown, fallback: AbilityKey): AbilityKey {
  return abilityMeta.some(({ key }) => key === value) ? value as AbilityKey : fallback;
}

export const modifier = (score: number) => Math.floor((Number(score || 0) - 10) / 2);
export const signed = (value: number) => `${value >= 0 ? "+" : ""}${Number.isInteger(value) ? value : value.toFixed(1)}`;
export const levelProficiency = (level: number) => Math.ceil(Math.max(1, level) / 4) + 1;
