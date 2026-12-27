/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { AbilityKey, EffectiveSubclass, ResourceEntry, SpellEntry, SubraceResourceDefinition } from "./types";
import { findResource, originSpellOptions, resourceOptionKey, resourceRuleset, resourceSpellClasses, resolveExpandedSpellResources,
  type SpellGrant } from "./resources";

type Choice = { id: string; label: string; options: ResourceEntry[]; defaultKey?: string };
type Picks = Record<string, string>;
export interface SpellChoiceResult {
  choices: Choice[];
  entries: SpellGrant[];
  complete: boolean;
  abilities: AbilityKey[];
}

// A fixed spell and a choice both create a grant. Counting against a class
// limit is a separate property (e.g. Mage Hand and 2014 Magical Secrets).
interface ChoiceRule {
  id: string;
  label: string;
  level: number;
  spellId?: string;
  count?: number | "pb";
  classNames?: string[];
  schools?: string[];
  spellIds?: string[];
  chooseList?: string[];
  whenList?: string;
  abilityByList?: Record<string, AbilityKey>;
  minTier?: number;
  maxTier?: number | "caster";
  defaultId?: string;
  ritual?: boolean;
  freeUses?: number | "pb";
  pbUsesWithFeat?: string;
  shortRest?: boolean;
  countsAs?: SpellGrant["countsAs"];
  known?: boolean;
}

type Owner = Pick<ResourceEntry, "id" | "packId" | "packRequires">;
const mental: AbilityKey[] = ["int", "wis", "cha"];
const abilities: AbilityKey[] = ["str", "dex", "con", ...mental];
const list = (v: unknown): string[] => Array.isArray(v) ? v.filter(s => typeof s === "string") : [];
const empty = (): SpellChoiceResult => ({ choices: [], entries: [], complete: true, abilities: [] });

function resolveRules(
  output: SpellChoiceResult, owner: Owner, raw: unknown, level: number, spells: ResourceEntry[],
  picks: Picks, target: ResourceEntry, adapted: boolean, pb: number, fixedList?: unknown, featIds?: Set<string>, excluded?: Set<string>,
) {
  if (!Array.isArray(raw)) return;
  const rules = raw.filter((r): r is ChoiceRule => r && typeof r.id === "string" &&
    typeof r.label === "string" && Number.isInteger(r.level) && r.level <= level);
  if (!rules.length) return;
  const edition = resourceRuleset(target);
  const key = resourceOptionKey(owner);
  const fixed = (spellId: string) => resolveExpandedSpellResources(
    [{ level, spellId, alwaysPrepared: true }], { ...owner, adapted }, target, spells,
  )[0]?.resource;
  let selectedList: string | undefined;
  for (const rule of rules) {
    if (rule.whenList && selectedList !== rule.whenList) continue;
    const id = key + "/" + rule.id;
    const lists = list(rule.chooseList).filter(name => !excluded?.has(name));
    if (!lists.length && list(rule.chooseList).length) break;
    if (lists.length) {
      const options = lists.map(name => ({ type: "class" as const, id: name, name }));
      const required = lists.find(name => name === fixedList);
      if (!required) output.choices.push({ id, label: rule.label, options });
      selectedList = required ?? lists.find(name => name === picks[id]);
      if (!selectedList) break;
      const ability = rule.abilityByList?.[selectedList];
      if (ability && abilities.includes(ability)) output.abilities = [ability];
      continue;
    }
    const uses = rule.freeUses === "pb" || (rule.pbUsesWithFeat && featIds?.has(rule.pbUsesWithFeat))
      ? pb : rule.freeUses;
    const grant = (entry: ResourceEntry) => {
      output.entries.push({ ...entry,
        grantedKnown: rule.known || undefined,
        countsAs: rule.countsAs === "known" || rule.countsAs === "cantrip" ? rule.countsAs : undefined,
        grantedUses: typeof uses === "number" && uses > 0 ? uses : undefined,
        grantedRecovery: rule.shortRest ? "shortRest" : undefined,
      });
    };
    if (rule.spellId) {
      const spell = fixed(rule.spellId);
      if (spell) grant(spell);
      else output.complete = false;
      continue;
    }

    const classes = (rule.classNames ? list(rule.classNames) : selectedList ? [selectedList] : [])
      .map(c => adapted && c === "邪术师" && edition === "5e2024" ? "魔契师" : c);
    const schools = list(rule.schools);
    const ids = list(rule.spellIds);
    const max = rule.maxTier === "caster" ? Math.min(9, Math.ceil(level / 2)) : rule.maxTier ?? 0;
    const candidates = ids.length ? ids.map(fixed).filter((e): e is ResourceEntry => !!e)
      : spells.filter(entry => {
        if (resourceRuleset(entry) !== edition) return false;
        const tier = Number(entry.data?.level);
        if (tier < (rule.minTier ?? 0) || tier > max || (rule.ritual && !entry.data?.ritual)) return false;
        if (schools.length && !schools.includes(String(entry.data?.school).replace(/系$/, ""))) return false;
        const names = resourceSpellClasses(entry);
        return classes.length ? names.some(c => classes.includes(c)) : !!names.length;
      });
    const fallback = candidates.find(entry => entry.id === rule.defaultId);
    const count = rule.count === "pb" ? pb : rule.count ?? 1;
    const slots = Number.isInteger(count) ? Math.min(20, count) : 1;
    for (let i = 0; i < slots; i++) {
      const slot = id + "/" + (selectedList ? selectedList + "/" : "") + i;
      const options = candidates.filter(e => !output.entries.some(g => g.name === e.name));
      const defaultKey = fallback && resourceOptionKey(fallback);
      const pick = picks[slot] || defaultKey;
      const entry = options.find(e => resourceOptionKey(e) === pick);
      output.choices.push({ id: slot, label: slots === 1 ? rule.label : rule.label + " " + (i + 1), options, defaultKey });
      if (entry) grant(entry);
      else if (pick && !spells.some(e => resourceOptionKey(e) === pick)) output.complete = false;
    }
  }
  // A later slot may already hold an option presented by an earlier one.
  for (const choice of output.choices) {
    const pick = picks[choice.id] || choice.defaultKey;
    choice.options = choice.options.filter(e => e.type === "class" || resourceOptionKey(e) === pick ||
      !output.entries.some(entry => entry.name === e.name));
  }
}

export function classSpellChoices(
  resource: ResourceEntry, subclass: EffectiveSubclass | undefined, level: number,
  spells: ResourceEntry[], picks: Picks = {},
) {
  const result = empty();
  resolveRules(result, resource, resource.data?.spellChoices, level, spells, picks, resource, false, 0);
  if (subclass) resolveRules(result, subclass, subclass.spellChoices, level, spells, picks, resource, subclass.adapted, 0);
  return result;
}

export function originSpellChoices(
  origin: ResourceEntry, subrace: SubraceResourceDefinition | undefined, level: number,
  spells: ResourceEntry[], picks: Picks = {}, proficiency = 2, targetRuleset = resourceRuleset(origin),
  background?: ResourceEntry, activeFeats: ResourceEntry[] = [], excluded?: Set<string>,
) {
  const result = empty();
  const magic = origin.data?.originMagic;
  if (!Array.isArray(magic)) return result;
  const adapted = resourceRuleset(origin) !== targetRuleset;
  const target = adapted ? { ...origin, packId: undefined, packRequires: undefined, data: { ruleset: targetRuleset } } : origin;
  const featIds = new Set(activeFeats.filter(f => f.packId === origin.packId).map(f => f.id));
  for (const group of magic) {
    if (!group || typeof group !== "object" || (group.subraceName && group.subraceName !== subrace?.name)) continue;
    result.abilities = list(group.abilities).filter((s): s is AbilityKey => abilities.includes(s as AbilityKey));
    if (!result.abilities.length) result.abilities = [...mental];
    resolveRules(result, origin, group.spells, level, spells, picks, target, adapted, proficiency, background?.data?.spellChoiceList, featIds, excluded);
    if (featIds.has(group.prepareListWithFeat) && Array.isArray(origin.data?.spellListAdditions)) {
      const additions = originSpellOptions(origin, target, spells);
      if (additions.length !== origin.data.spellListAdditions.length) result.complete = false;
      result.entries.push(...additions.map(entry => entry.resource));
    }
  }
  return result;
}

// Supply both already learned spells and earlier picks in a multi-add operation.
export function allowsSchool(
  subclass: EffectiveSubclass | undefined, level: number, entry: ResourceEntry,
  existing: SpellEntry[], spells: ResourceEntry[],
) {
  const schools = list(subclass?.schoolRestriction);
  const allowed = (school: unknown) => schools.includes(String(school).replace(/系$/, ""));
  if (!schools.length || !entry.data?.level || allowed(entry.data.school)) return true;
  const exceptions = [3, 8, 14, 20].filter(l => level >= l).length;
  const used = existing.filter(s => {
    if (!s.level || s.alwaysPrepared || s.arcanum) return false;
    const saved = s.resourceId && findResource(spells, s.resourceId, s.resourcePackId);
    return !allowed(saved ? saved.data?.school : s.school);
  }).length;
  return used < exceptions;
}
