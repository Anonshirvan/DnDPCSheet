/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
// Validate nested structures that the rule engine iterates or renders directly.
type Fields = Record<string, unknown>;
function invalid(path: string): never {
  throw new Error(path + " 格式无效");
}
function object(value: unknown, path: string): Fields {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid(path);
  return value as Fields;
}
function list(value: unknown, path: string, check: (entry: Fields, path: string) => void) {
  if (value === undefined) return;
  if (!Array.isArray(value)) invalid(path);
  value.forEach((item, i) => {
    const key = path + "[" + i + "]";
    check(object(item, key), key);
  });
}
function text(value: unknown, path: string) {
  if (typeof value !== "string" || !value.trim()) invalid(path);
}
function names(value: unknown, path: string) {
  if (!Array.isArray(value)) invalid(path);
  value.forEach((name, i) => text(name, path + "[" + i + "]"));
}
function progression(value: unknown, path: string) {
  if (value !== undefined && (!Array.isArray(value) || value.length !== 21 ||
      !value.every(n => Number.isSafeInteger(n) && n >= 0))) invalid(path);
}
function scaling(value: unknown, path: string) {
  const rule = object(value, path);
  text(rule.kind, path + ".kind");
  progression(rule.byLevel, path + ".byLevel");
  for (const key of ["value", "multiplier", "divisor", "minimum"])
    if (rule[key] !== undefined && !Number.isFinite(rule[key])) invalid(path + "." + key);
}
function benefits(value: unknown, path: string) {
  if (value === undefined) return;
  const fields = object(value, path);
  for (const k of ["skills", "expertise", "saves", "weapons"])
    if (fields[k] !== undefined) names(fields[k], path + "." + k);
  for (const k of ["hp", "hpPerLevel", "hpPerClassLevel"])
    if (fields[k] !== undefined && !Number.isFinite(fields[k])) invalid(path + "." + k);
}

function feature(item: Fields, path: string) {
  benefits(item.benefits, path + ".benefits");
  text(item.id, path + ".id");
  text(item.name, path + ".name");
  if (!Number.isSafeInteger(item.level)) invalid(path + ".level");
  for (const key of ["description", "source"])
    if (item[key] !== undefined && typeof item[key] !== "string") invalid(path + "." + key);
  progression(item.freeUsesByLevel, path + ".freeUsesByLevel");
  if (item.spells !== undefined) names(item.spells, path + ".spells");
  if (item.spellcasting !== undefined) {
    const casting = object(item.spellcasting, path + ".spellcasting");
    if (!["pact", "full", "half-up", "half-down", "third-down"].includes(String(casting.mode)))
      invalid(path + ".spellcasting.mode");
    if (!["str", "dex", "con", "int", "wis", "cha"].includes(String(casting.ability)))
      invalid(path + ".spellcasting.ability");
    for (const key of ["cantripsKnown", "spellsKnown", "preparedSpells"]) {
      const table = casting[key];
      if (table !== undefined && (!Array.isArray(table) ||
          !table.every(value => Number.isSafeInteger(value) && value >= 0)))
        invalid(path + ".spellcasting." + key);
    }
    if (casting.preparation !== undefined && casting.preparation !== "ability-plus-level" &&
        casting.preparation !== "ability-plus-half-level") invalid(path + ".spellcasting.preparation");
    if (casting.spellListClassNames !== undefined)
      names(casting.spellListClassNames, path + ".spellcasting.spellListClassNames");
  }
  list(item.specialAbilityGrants, path + ".specialAbilityGrants", (grant, key) => {
    text(grant.id, key + ".id");
    text(grant.label, key + ".label");
  });
  list(item.counterGrants, path + ".counterGrants", (grant, key) => {
    text(grant.id, key + ".id");
    text(grant.name, key + ".name");
    scaling(grant.maximum, key + ".maximum");
    if (!Array.isArray(grant.recoveries)) invalid(key + ".recoveries");
    list(grant.recoveries, key + ".recoveries", (recovery, field) => {
      text(recovery.trigger, field + ".trigger");
      if (recovery.amount !== "all") scaling(recovery.amount, field + ".amount");
    });
  });
}

export function validateResourceData(type: string, input: unknown, path: string) {
  if (type === "feat" && input && typeof input === "object") benefits((input as Fields).benefits, path + ".benefits");
  if (!["class", "race", "subclass"].includes(type)) return;
  const data = object(input, path);
  // Some older races contain only a name and a ruleset.
  if (type !== "race") {
    text(data.classKey, path + ".classKey");
    if (!Array.isArray(data.features)) invalid(path + ".features");
    if (data.ruleset !== "5e2024" && data.ruleset !== "5e2014") invalid(path + ".ruleset");
  }
  if (data.grantAbility !== undefined && !["str", "dex", "con", "int", "wis", "cha"].includes(String(data.grantAbility)))
    invalid(path + ".grantAbility");
  list(data.features, path + ".features", feature);
  if (type === "class" && data.savingThrows !== undefined &&
      (!Array.isArray(data.savingThrows) ||
       !data.savingThrows.every(key => ["str", "dex", "con", "int", "wis", "cha"].includes(key))))
    invalid(path + ".savingThrows");
  if (type === "race" && data.skills !== undefined) names(data.skills, path + ".skills");
  if (data.armorBonus !== undefined && !Number.isFinite(data.armorBonus)) invalid(path + ".armorBonus");
  if (data.weaponProficiencies !== undefined) names(data.weaponProficiencies, path + ".weaponProficiencies");
  list(data.subraces, path + ".subraces", (sub, key) => {
    if (sub.replacesFeatures !== undefined) names(sub.replacesFeatures, key + ".replacesFeatures");
    if (sub.skills !== undefined) names(sub.skills, key + ".skills");
    if (sub.weaponProficiencies !== undefined) names(sub.weaponProficiencies, key + ".weaponProficiencies");
    text(sub.id, key + ".id");
    text(sub.name, key + ".name");
    if (!Array.isArray(sub.features)) invalid(key + ".features");
    list(sub.features, key + ".features", feature);
  });
  for (const key of ["subclassLevel", "hitDie"])
    if (data[key] !== undefined && !Number.isSafeInteger(data[key])) invalid(path + "." + key);
  if (data.subclassLabel !== undefined) text(data.subclassLabel, path + ".subclassLabel");
  if (data.preparedSpells !== undefined &&
      (!Array.isArray(data.preparedSpells) || !data.preparedSpells.every(Number.isFinite)))
    invalid(path + ".preparedSpells");
  list(data.expandedSpells, path + ".expandedSpells", (spell, key) => {
    text(spell.spellId, key + ".spellId");
    if (spell.terrain !== undefined) text(spell.terrain, key + ".terrain");
    if (spell.freeUses !== undefined && !["pb", "str", "dex", "con", "int", "wis", "cha"].includes(String(spell.freeUses)) && (!Number.isSafeInteger(spell.freeUses) || Number(spell.freeUses) < 0)) invalid(key + ".freeUses");
    if (!Number.isSafeInteger(spell.level)) invalid(key + ".level");
  });
  list(data.spellListExpansion, path + ".spellListExpansion", (entry, key) => {
    if (!Number.isSafeInteger(entry.level)) invalid(key + ".level");
    names(entry.classNames, key + ".classNames");
  });
}
