/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { RefObject } from "react";
import type { DiceExportInput } from "../export";
import type { FormulaVariables } from "../formula";
import type {
  AbilityKey,
  BackgroundGrantsDefinition,
  BonusAdjustment,
  CharacterData,
  ClassResourceData,
  ClassSelection,
  CounterRuleContext,
  DerivedWeaponAttack,
  EffectiveSubclass,
  EquipmentDerivedStats,
  EquipmentEffectState,
  InventoryWeightSummary,
  ItemCategory,
  LedgerSummary,
  RaceResourceData,
  ResourceEntry,
  ResourcePack,
  ResourceType,
  RollAdjustment,
  SheetEntry,
  SkillKey,
  SpecialAbilityGrantDefinition,
  SpellcastingFeatureDefinition,
  SubraceResourceDefinition,
} from "../types";
import type { AdjustmentTarget, PageKey } from "./meta";

export interface ClassSummaryEntry {
  className: string;
  subclassName?: string;
  missingSource: boolean;
  selection: ClassSelection;
  resource: ResourceEntry | undefined;
  data: ClassResourceData | null;
  subclass: EffectiveSubclass | undefined;
  availableSubclasses: EffectiveSubclass[];
  subclassLevel: number;
  spellcasting: SpellcastingFeatureDefinition | null;
}

/**
 * 页面组件消费的完整视图模型：App 负责状态与派生计算，
 * 各页面只读取本对象并通过 mutate / 各类 setter 发出命令。
 */
export interface SheetViewModel {
  character: CharacterData;
  editing: boolean;
  packs: ResourcePack[];
  setPacks: (updater: (current: ResourcePack[]) => ResourcePack[]) => void;
  resetCharacter: (ruleset: CharacterData["ruleset"]) => Promise<void>;
  setPage: (page: PageKey) => void;
  mutate: (recipe: (draft: CharacterData) => void) => void;
  notify: (message: string) => void;
  setIdentity: (key: keyof CharacterData["identity"], value: string | number) => void;
  downloadJson: (filename: string, data: unknown) => void;
  portraitInputRef: RefObject<HTMLInputElement | null>;
  resourceImportRef: RefObject<HTMLInputElement | null>;

  setModalType: (type: ResourceType | null) => void;
  setAdjustmentTarget: (target: AdjustmentTarget | null) => void;
  setCounterModalId: (id: string | null) => void;
  setShowHpModal: (show: boolean) => void;
  setShowSpellSourceModal: (show: boolean) => void;
  spellChoices: Map<string, import("../spell-sources").SourceOptions>;
  setPendingSpellSourceId: (id: string | null) => void;
  setPendingFeatureSectionRef: (ref: string | null) => void;
  setPendingItemCategory: (category: ItemCategory | null) => void;
  setPendingFeatCategory: (category: string | null) => void;
  setPendingSpecialAbilityGrant: (grant: SpecialAbilityGrantDefinition | null) => void;

  totalLevel: number;
  scores: CharacterData["abilities"];
  cappedFeats: Set<string>;
  proficiency: number;
  armorClass: number;
  initiative: number;
  passivePerception: number;
  maxHp: number;
  equipmentStats: EquipmentDerivedStats;
  equipmentEffectStateByKey: Map<string, EquipmentEffectState>;
  equipmentTargetActive: (target: string) => boolean;
  equippedArmorActive: boolean;
  counterContext: CounterRuleContext;
  activeCounters: CharacterData["counters"];
  formulaVariables: FormulaVariables;
  abilityMod: (key: AbilityKey) => number;
  checkValue: (ability: AbilityKey) => number;
  saveValue: (ability: AbilityKey) => number;
  effectiveSaveAdjustment: (ability: AbilityKey) => RollAdjustment;
  skillValue: (key: SkillKey) => number;
  effectiveSkillAdjustment: (key: SkillKey) => RollAdjustment;
  safeBonus: (adjustment: BonusAdjustment, variables: FormulaVariables) => number;
  weaponAttacks: DerivedWeaponAttack[];
  weightSummary: InventoryWeightSummary;
  ledgerTotals: LedgerSummary;
  diceExportInput: DiceExportInput;
  copyDiceExport: (target: "seal" | "li") => void;
  sharedSlotMax: Record<string, number>;
  spellPointsMax: number;
  effectiveCasterLevel: number;
  hasDawnRecovery: boolean;

  classOptions: ResourceEntry[];
  raceOptions: ResourceEntry[];
  backgroundOptions: ResourceEntry[];
  selectedRace: ResourceEntry | undefined;
  originWeapons: string[];
  selectedRaceData: RaceResourceData | null;
  selectedSubrace: SubraceResourceDefinition | undefined;
  automaticSpeed: number | undefined;
  followOriginSpeed: () => void;
  selectedBackground: ResourceEntry | undefined;
  backgroundGrants: BackgroundGrantsDefinition | undefined;
  raceGrantedSkills: Set<SkillKey>;
  backgroundGrantedSkills: Set<SkillKey>;
  classSummary: ClassSummaryEntry[];
  raceDisplay: string;
  classDisplay: string;
  subclassDisplay: string;
  raceGrantedFeatures: SheetEntry[];
  backgroundGrantedFeatures: SheetEntry[];
  backgroundFeatEntries: CharacterData["feats"];
  classGrantedFeatures: (selectionId: string) => SheetEntry[];
  activeSpecialAbilityGrants: Array<{
    grant: SpecialAbilityGrantDefinition;
    availableLevel: number;
  }>;
  updateClassSelection: (
    selectionId: string,
    patch: Partial<Pick<ClassSelection, "classResourceId" | "classPackId" | "level" | "subclassId" | "subclassPackId" | "terrain">>,
  ) => void;
  addClassSelection: () => void;
  removeClassSelection: (selectionId: string) => void;
}
