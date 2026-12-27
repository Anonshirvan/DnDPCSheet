/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { AbilityKey, CasterLevelMode, ItemCategory, RecoveryTrigger, Ruleset, SkillKey } from "../types";
import type { IconName } from "./icons";

export function formatRevisionTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export type AdjustmentTarget =
  | { kind: "armorClass" | "proficiency" | "initiative" }
  | { kind: "check" | "save"; key: AbilityKey }
  | { kind: "skill"; key: SkillKey };

export type PageKey =
  | "overview"
  | "character"
  | "features"
  | "inventory"
  | "spells"
  | "companions"
  | "journal"
  | "resources";

export const pages: Array<{
  key: PageKey;
  label: string;
  short: string;
  icon: IconName;
}> = [
  { key: "overview", label: "战斗总览", short: "总览", icon: "shield" },
  { key: "character", label: "角色档案", short: "角色", icon: "user" },
  { key: "features", label: "特性专长", short: "特性", icon: "spark" },
  { key: "inventory", label: "物品行囊", short: "物品", icon: "bag" },
  { key: "spells", label: "法术书", short: "法术", icon: "scroll" },
  { key: "companions", label: "魔宠伙伴", short: "伙伴", icon: "heart" },
  { key: "journal", label: "旅途札记", short: "札记", icon: "feather" },
  { key: "resources", label: "资源书库", short: "资源", icon: "database" },
];

export const casterLevelModeLabels: Record<CasterLevelMode, string> = {
  none: "非施法者",
  full: "全施法者",
  "half-up": "1/2 施法者 · 向上取整",
  "half-down": "1/2 施法者 · 合并法术位时向下取整",
  "third-down": "1/3 施法者 · 合并法术位时向下取整",
  pact: "契约施法者",
};

export const rulesetLabels: Record<Ruleset, string> = {
  "5e2014": "D&D 5E 2014",
  "5e2024": "D&D 5E 2024",
};

export const recoveryTriggerLabels: Record<RecoveryTrigger, string> = {
  shortRest: "短休",
  longRest: "长休",
  dawn: "黎明",
  manual: "手动",
};

export const itemCategoryMeta: Array<{ key: ItemCategory; label: string }> = [
  { key: "weapon", label: "武器" },
  { key: "armor", label: "护甲" },
  { key: "adventuring", label: "冒险装备" },
  { key: "magic", label: "其它魔法物品" },
];

export const derivedStatLabels: Record<string, string> = {
  armorClass: "AC",
  speed: "速度",
  proficiencyBonus: "熟练加值",
  initiative: "先攻",
  maxHp: "最大生命",
  attunementLimit: "同调上限",
  savingThrows: "全部豁免",
  spellAttacks: "法术攻击",
  spellSaveDCs: "法术豁免 DC",
  abilityChecks: "属性与技能检定",
};

export const modifierOperationLabels: Record<string, string> = {
  add: "调整",
  setBase: "设为",
  minimum: "至少",
  maximum: "至多",
};

export const featCategoryMeta = [
  "起源专长",
  "通用专长",
  "战斗风格专长",
  "传奇恩惠专长",
  "其它专长",
];
