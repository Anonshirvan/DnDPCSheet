/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { CHARACTER_SCHEMA, RESOURCE_SCHEMA } from "./schema";

export type AbilityKey = "str" | "dex" | "con" | "int" | "wis" | "cha";

export type SkillKey =
  | "athletics"
  | "acrobatics"
  | "sleightOfHand"
  | "stealth"
  | "arcana"
  | "history"
  | "investigation"
  | "nature"
  | "religion"
  | "animalHandling"
  | "insight"
  | "medicine"
  | "perception"
  | "survival"
  | "deception"
  | "intimidation"
  | "performance"
  | "persuasion";

export type ProficiencyLevel = 0 | 0.5 | 1 | 2;
export type ResourceType = "feature" | "feat" | "specialAbility" | "item" | "spell" | "class" | "subclass" | "race" | "background";
export type Ruleset = "5e2014" | "5e2024";
export type ArmorCategory = "heavy" | "medium" | "light" | "unarmored";
export type ArmorMethod = ArmorCategory | "barbarian" | "monk" | "mageArmor";
export type ItemCategory = "weapon" | "armor" | "adventuring" | "magic";
export type CasterLevelMode = "none" | "full" | "half-up" | "half-down" | "third-down" | "pact";
export type SpellSourceKind = "race" | "feat" | "classFeature" | "spellcasting" | "pact";
export type ScalingValueKind = "fixed" | "proficiencyBonus" | "abilityModifier" | "characterLevel" | "classLevel" | "formula";
export type ScalingRound = "down" | "up" | "nearest";
export type RecoveryTrigger = "shortRest" | "longRest" | "dawn" | "manual";
export type DerivedStatTarget = "armorClass" | "speed" | "proficiencyBonus" | "initiative" | "maxHp" | "attunementLimit" | "savingThrows" | "spellAttacks" | "spellSaveDCs" | "abilityChecks";
export type ModifierOperation = "add" | "setBase" | "minimum" | "maximum";
export type CharacterRevisionReason =
  | "edit-commit"
  | "before-restore"
  | "before-import"
  | "before-reset"
  | "manual";

export interface BonusAdjustment {
  bonus: number;
  formula: string;
}

export interface RollAdjustment extends BonusAdjustment {
  proficiency: ProficiencyLevel;
  proficiencyOverride?: boolean;
}

export interface ScalingValue {
  kind: ScalingValueKind;
  byLevel?: number[];
  value?: number;
  ability?: AbilityKey;
  classKey?: string;
  formula?: string;
  multiplier: number;
  divisor: number;
  round: ScalingRound;
  minimum: number;
}

export interface EquipmentEffectDefinition {
  id: string;
  target: DerivedStatTarget;
  operation: ModifierOperation;
  value: ScalingValue;
  requiresAttunement: boolean;
  priority: number;
  stackingKey?: string;
  condition?: "noArmor" | "noArmorOrShield" | "clericOrPaladin";
}

export interface ArmorEquipmentEffectDefinition {
  id: string;
  baseArmorClass: number;
  magicBonus?: number;
  armorCategory: Exclude<ArmorCategory, "unarmored">;
  maxDex: number;
  requiresAttunement: boolean;
  priority: number;
}

export interface WeaponEffectDefinition {
  weaponKey?: string;
  magicBonus?: number;
  damage: string;
  damageType: string;
  finesse: boolean;
  ranged: boolean;
  thrown: boolean;
  versatileDamage?: string;
  range?: string;
  propertiesText: string;
}

export interface ContainerDefinition {
  capacity: number;
  excludeFromCarried: boolean;
}

export interface BackgroundGrantsDefinition {
  skills: SkillKey[];
  skillsText: string;
  toolsText: string;
  languagesText: string;
  featName: string;
  featChoices?: string[];
  abilityText: string;
  equipmentText: string;
  featureName: string;
  featureDescription: string;
}

export interface CounterRecovery {
  requiresAttunement?: boolean;
  fromLevel?: number;
  trigger: RecoveryTrigger;
  amount: "all" | ScalingValue;
}

export interface CounterGrantDefinition {
  throughLevel?: number;
  id: string;
  name: string;
  maximum: ScalingValue;
  recoveries: CounterRecovery[];
}

export interface ResourceCounter extends CounterGrantDefinition {
  lastMaximum?: number;
  excessSpent?: number;
  source: string;
  sourceRef?: string;
  current: number;
}

export interface CounterRuleContext {
  attunementCount?: number;
  racialArmorBonus?: number;
  featureHp?: number;
  abilityModifiers: Record<AbilityKey, number>;
  proficiencyBonus: number;
  characterLevel: number;
  classLevels: Record<string, number>;
}

export interface ResourceEntry {
  id: string;
  type: ResourceType;
  name: string;
  source?: string;
  description?: string;
  tags?: string[];
  data?: Record<string, unknown>;
  packId?: string;
  packName?: string;
  packRequires?: ResourcePack["requires"];
}

export interface FeatureBenefits {
  hpPerLevel?: number;
  hpPerClassLevel?: number;
  hp?: number;
  skills?: SkillKey[];
  expertise?: SkillKey[];
  saves?: AbilityKey[];
  weapons?: string[];
}

export interface ResourceFeatureDefinition {
  benefits?: FeatureBenefits;
  id: string;
  name: string;
  level: number;
  description: string;
  abilityScoreIncrease?: boolean;
  source?: string;
  spells?: string[];
  freeUsesByLevel?: number[];
  spellcasting?: SpellcastingFeatureDefinition;
  specialAbilityGrants?: SpecialAbilityGrantDefinition[];
  counterGrants?: CounterGrantDefinition[];
}

export interface SpecialAbilityGrantDefinition {
  id: string;
  label: string;
}

export interface SpellcastingFeatureDefinition {
  mode: CasterLevelMode;
  ability: AbilityKey;
  spellListClassNames?: string[];
  // Progression tables are indexed by class level, including a level-zero placeholder.
  cantripsKnown?: number[];
  spellsKnown?: number[];
  preparedSpells?: number[];
  preparation?: "ability-plus-level" | "ability-plus-half-level";
}

export interface SubraceResourceDefinition {
  replacesFeatures?: string[];
  powerfulBuild?: boolean;
  skills?: SkillKey[];
  speed?: number;
  weaponProficiencies?: string[];
  id: string;
  name: string;
  description?: string;
  features: ResourceFeatureDefinition[];
}

export interface ExpandedSpellDefinition {
  spellId: string;
  level: number;
  alwaysPrepared: boolean;
  terrain?: string;
  grantedKnown?: boolean;
  freeUses?: number | "pb" | AbilityKey;
  freeUsesFromLevel?: number;
}

export interface SubclassCompatibilityDefinition {
  mode: "fallback-only" | "selectable";
  targetRulesets: Ruleset[];
  levelMap?: Record<string, number>;
}

export interface SubclassResourceData extends Record<string, unknown> {
  grantAbility?: AbilityKey;
  spellListExpansion?: ClassResourceData["spellListExpansion"];
  ruleset: Ruleset;
  classKey: string;
  compatibility?: SubclassCompatibilityDefinition;
  expandedSpells?: ExpandedSpellDefinition[];
  features: ResourceFeatureDefinition[];
}

export interface EffectiveSubclass {
  spellChoices?: unknown;
  schoolRestriction?: unknown;
  grantAbility?: AbilityKey;
  spellListExpansion?: ClassResourceData["spellListExpansion"];
  id: string;
  name: string;
  source: string;
  sourceRuleset: Ruleset;
  adapted: boolean;
  packId?: string;
  packName?: string;
  packRequires?: ResourcePack["requires"];
  expandedSpells: ExpandedSpellDefinition[];
  terrainLabel?: string;
  features: ResourceFeatureDefinition[];
}

export interface RaceResourceData extends Record<string, unknown> {
  skills?: SkillKey[];
  armorBonus?: number;
  speed?: number;
  weaponProficiencies?: string[];
  powerfulBuild?: boolean;
  features: ResourceFeatureDefinition[];
  subraces: SubraceResourceDefinition[];
}

export interface ClassResourceData extends Record<string, unknown> {
  ruleset: Ruleset;
  classKey: string;
  savingThrows?: AbilityKey[];
  hitDie: number;
  subclassLabel: string;
  subclassLevel: number;
  spellListExpansion?: Array<{ level: number; classNames: string[]; leveledOnly?: boolean }>;
  preparedSpells?: number[];
  spellbook?: boolean;
  features: ResourceFeatureDefinition[];
}

export interface ResourcePack {
  schema: typeof RESOURCE_SCHEMA;
  id: string;
  name: string;
  version: string;
  description?: string;
  enabled: boolean;
  requires?: { id: string; name: string }[];
  entries: ResourceEntry[];
}

export interface SheetEntry {
  id: string;
  name: string;
  description: string;
  source: string;
  resourceId?: string;
  resourcePackId?: string;
  sectionRef?: string;
  sortLevel: number;
}

export interface FeatEntry extends SheetEntry {
  category: string;
  prerequisiteLevel: number;
  abilityIncreases?: [AbilityKey | "", AbilityKey | ""];
}

export interface SpecialAbilityEntry extends SheetEntry {
  grantId: string;
  prerequisiteLevel: number;
}

export interface InventoryEntry extends SheetEntry {
  category: ItemCategory;
  quantity: number;
  weight: number;
  equipped: boolean;
  attuned: boolean;
  optionalAttunement?: boolean;
  requiresAttunement?: boolean;
  effects: EquipmentEffectDefinition[];
  armorEffect?: ArmorEquipmentEffectDefinition;
  weaponEffect?: WeaponEffectDefinition;
  weaponProficient?: boolean;
  finesseAbility?: "str" | "dex";
  container?: ContainerDefinition;
  containerId?: string;
}

export interface DerivedWeaponAttack {
  itemId: string;
  name: string;
  ability: AbilityKey;
  bonus: number;
  damage: string;
  versatileDamage?: string;
  damageType: string;
  notes: string;
}

export interface ContainerWeightSummary {
  itemId: string;
  name: string;
  capacity: number;
  excludeFromCarried: boolean;
  contentsWeight: number;
  overCapacity: boolean;
}

export interface InventoryWeightSummary {
  carriedWeight: number;
  coinWeight: number;
  capacity: number;
  overloaded: boolean;
  containers: ContainerWeightSummary[];
}

export interface EquipmentEffectState {
  key: string;
  itemId: string;
  itemName: string;
  effectId: string;
  active: boolean;
  reason: string;
  amount?: number;
}

export interface EquipmentDerivedStats {
  armorClass: number;
  armorBase: number;
  armorCategory: ArmorMethod;
  armorMaxDex: number;
  armorDexterity: number;
  armorSource?: string;
  armorAbilityBonus: number;
  armorModifiers: { name: string; delta: number }[];
  shieldActive: boolean;
  speed: number;
  proficiencyBonus: number;
  initiative: number;
  maxHp: number;
  attunementLimit: number;
  attunementCount: number;
  blockedAttunements: Map<string, string>;
  abilityChecks: number;
  spellAttacks: number;
  spellSaveDCs: number;
  savingThrows: number;
  effectStates: EquipmentEffectState[];
}

export interface SpellEntry extends SheetEntry {
  level: number;
  school: string;
  prepared: boolean;
  alwaysPrepared?: boolean;
  grantedKnown?: boolean;
  arcanum?: boolean;
  grantedUses?: number;
  countsAs?: "known" | "cantrip";
  excessSpent?: number;
  grantedBy?: string;
  preparedBeforeGrant?: boolean;
  ritual: boolean;
  freeUsesCurrent: number;
  freeUsesMax: number;
  freeUsesRecovery: RecoveryTrigger;
}

export interface ClassSelection {
  id: string;
  customClassName?: string;
  customSubclassName?: string;
  classResourceId: string;
  classPackId?: string;
  level: number;
  subclassId: string;
  subclassPackId?: string;
  terrain?: string;
  storedCasting?: { classResourceId: string; classPackId?: string; source: SpellSource }[];
}

export interface HitDiePool {
  id: string;
  sourceId?: string;
  sourceName: string;
  die: number;
  count: number;
  remaining: number;
  excessSpent?: number;
  rolls: number[];
}

export interface SpellSource {
  id: string;
  sourceRef?: string;
  name: string;
  kind: SpellSourceKind;
  ability: AbilityKey;
  casterLevelMode: CasterLevelMode;
  casterLevel: number;
  dcAdjustment: BonusAdjustment;
  attackAdjustment: BonusAdjustment;
  spells: SpellEntry[];
  inactiveGrants?: SpellEntry[];
  inactiveSpells?: SpellEntry[];
  spellPicks?: Record<string, string>;
  spentArcana?: number[];
  pactSlotsCurrent: number;
  excessPactSpent?: number;
}

export interface AttackEntry {
  id: string;
  name: string;
  bonus: number;
  damage: string;
  damageType: string;
  notes: string;
}

export type TransactionDirection = "income" | "expense";

export interface Transaction {
  id: string;
  direction: TransactionDirection;
  amountGp: number;
  note: string;
  createdAt: string;
}

export interface LedgerSummary {
  startingWealthGp: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface Companion {
  id: string;
  name: string;
  kind: string;
  size: string;
  armorClass: number;
  hp: { current: number; maximum: number; temporary: number };
  speed: string;
  abilities: Record<AbilityKey, number>;
  saves: string;
  skills: string;
  senses: string;
  attacks: AttackEntry[];
  features: string;
  notes: string;
}

export interface CharacterData {
  schema: typeof CHARACTER_SCHEMA;
  id: string;
  updatedAt: string;
  ruleset: Ruleset;
  identity: {
    name: string;
    player: string;
    pronouns: string;
    className: string;
    subclass: string;
    level: number;
    ancestry: string;
    background: string;
    alignment: string;
    experience: number;
    portrait: string;
  };
  origin: {
    raceResourceId: string;
    racePackId?: string;
    customSubraceName?: string;
    subraceId: string;
    backgroundResourceId: string;
    backgroundFeat?: string;
    backgroundPackId?: string;
  };
  classes: ClassSelection[];
  abilities: Record<AbilityKey, number>;
  checks: Record<AbilityKey, RollAdjustment>;
  saves: Record<AbilityKey, RollAdjustment>;
  skills: Record<SkillKey, RollAdjustment>;
  combat: {
    armorClass: number;
    armorCategory: ArmorMethod;
    armorMaxDex: number;
    armorClassAdjustment: BonusAdjustment;
    speed: number;
    speedOverride?: boolean;
    initiative: RollAdjustment;
    proficiencyBonus: number;
    proficiencyBonusOverride?: boolean;
    proficiencyBonusAdjustment: BonusAdjustment;
    inspiration: boolean;
    hp: {
      current: number;
      temporary: number;
      mode: "average" | "rolled";
      bonusPerDie: number;
      otherBonus: number;
    };
    hitDicePools: HitDiePool[];
    deathSaves: { successes: number; failures: number };
    conditions: string[];
  };
  attacks: AttackEntry[];
  features: SheetEntry[];
  feats: FeatEntry[];
  specialAbilities: SpecialAbilityEntry[];
  counters: ResourceCounter[];
  inactiveCounters?: ResourceCounter[];
  inactiveOrigins?: SpellSource[];
  inventory: InventoryEntry[];
  companions: Companion[];
  spellSources: SpellSource[];
  spellcasting: {
    sharedSlots: Record<string, { current: number; excessSpent?: number }>;
    useSpellPoints: boolean;
    spellPointsCurrent: number;
    excessPointsSpent?: number;
  };
  proficiencies: {
    armor: string;
    weapons: string;
    tools: string;
    languages: string;
  };
  currency: { cp: number; sp: number; ep: number; gp: number; pp: number };
  ledger: {
    startingWealthGp: number;
    purseAdjustmentGp?: number;
    transactions: Transaction[];
  };
  biography: {
    appearance: string;
    personality: string;
    ideals: string;
    bonds: string;
    flaws: string;
    backstory: string;
    allies: string;
    treasure: string;
    notes: string;
  };
}

export interface CharacterExport {
  exportedAt: string;
  app: "PCSheet";
  character: CharacterData;
}

export interface CharacterRevision {
  id: string;
  parentRevisionId?: string;
  createdAt: string;
  reason: CharacterRevisionReason;
  characterId: string;
  characterName: string;
  ruleset: Ruleset;
  level: number;
  character: CharacterData;
}

export interface CharacterRevisionHead {
  characterId: string;
  revisionId: string;
}

export interface CharacterRevisionTreeNode {
  revision: CharacterRevision;
  children: CharacterRevisionTreeNode[];
}

export interface CharacterRevisionTree {
  characterId: string;
  characterName: string;
  latestAt: string;
  revisionCount: number;
  roots: CharacterRevisionTreeNode[];
}

export interface CharacterHistory {
  revisions: CharacterRevision[];
  heads: Record<string, string>;
}
