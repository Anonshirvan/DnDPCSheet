/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { classSpellChoices, originSpellChoices, type SpellChoiceResult } from "./spell-choices";
import { classSpellGrants, isLegacyChoice, resolveExpandedSpellResources, resourceOptionKey, resourceRuleset, resourceSpellClasses } from "./resources";
import { newClassSource, reconcileGrantedSpells } from "./sheet";
import type { CharacterGrants } from "./character-grants";
import type { CharacterData, CounterRuleContext, ResourceEntry, SpellSource } from "./types";

export interface SourceOptions extends SpellChoiceResult {
  arcana?: ResourceEntry[];
}

type ClassInfo = CharacterGrants["classSummary"][number];

export function classSourceOptions(
  info: Pick<ClassInfo, "resource" | "selection" | "data" | "subclass">,
  source: SpellSource, spells: ResourceEntry[], context: CounterRuleContext,
) {
  const { selection, data, resource, subclass } = info;
  if (!resource) return;
  const { level, terrain } = selection;
  const options: SourceOptions = classSpellChoices(resource, subclass, level, spells, source.spellPicks);
  const fixed = classSpellGrants(level, resource, data, subclass, spells, terrain, context);
  options.complete &&= fixed.complete;
  options.entries.push(...fixed.entries);
  if (data?.classKey === "warlock") {
    const expanded = subclass ? resolveExpandedSpellResources(subclass.expandedSpells.filter(g =>
      !g.alwaysPrepared && g.level <= level && (!g.terrain || g.terrain === terrain)), subclass, resource, spells) : [];
    const extra = new Set(expanded.map(g => resourceOptionKey(g.resource)));
    options.arcana = spells.filter(e => Number(e.data?.level) >= 6 &&
      (resourceRuleset(e) === data.ruleset || isLegacyChoice(e, data.ruleset)) &&
      (extra.has(resourceOptionKey(e)) || resourceSpellClasses(e).some(n => n === "邪术师" || n === "魔契师")));
  }
  return options;
}

export function syncClassSpells(
  source: SpellSource, options: SourceOptions, preserveMissing: boolean,
) {
  return reconcileGrantedSpells(source, "subclass-spells-" + source.sourceRef, options.entries,
    preserveMissing && !options.complete, options.arcana);
}

// The source identity includes the book and ancestry branch. Replacing a feat
// or temporarily disabling a book must not refill its uses or erase its picks.
export function spellSourcesFor(pc: CharacterData, benefits: CharacterGrants, spells: ResourceEntry[], context: CounterRuleContext) {
  const choices = new Map<string, SourceOptions>();
  const sources = new Map(pc.spellSources.map(s => [s.id, s]));
  const stored = new Map((pc.inactiveOrigins ?? []).map(s => [s.id, s]));
  let changed = false;
  for (const info of benefits.classSummary) {
    const { resource, selection, spellcasting, subclass } = info;
    if (info.missingSource || !resource) continue;
    const active = sources.get("auto-class-" + selection.id);
    if (!active && spellcasting?.mode !== "none") continue;
    const source = active ? structuredClone(active) : newClassSource(selection, spellcasting!, resource.name + " · " + subclass?.name);
    const options = classSourceOptions(info, source, spells, context)!;
    choices.set(source.id, options);
    if (syncClassSpells(source, options, true) || !active) {
      sources.set(source.id, source);
      changed = true;
    }
  }
  // Resolve the background first so its fixed list is unavailable to repeated feats.
  const usedLists = new Map<string, Set<string>>();
  const origins: (ResourceEntry & { instanceId?: string } | undefined)[] = [benefits.selectedRace, ...benefits.activeFeats];
  for (const origin of origins) {
    if (!origin || !origin.data?.originMagic) continue;
    const sub = origin.type === "race" ? benefits.selectedSubrace : undefined;
    const key = resourceOptionKey(origin);
    const id = "auto-origin:" + JSON.stringify([key, origin.instanceId ?? sub?.id]);
    const active = sources.get(id);
    const saved = active ?? stored.get(id);
    const background = origin === benefits.backgroundFeat ? benefits.selectedBackground : undefined;
    const taken = usedLists.get(key) ?? new Set<string>();
    const distinct = origin.data?.distinctSpellLists === true;
    const options = originSpellChoices(origin, sub, context.characterLevel, spells, saved?.spellPicks,
      context.proficiencyBonus, pc.ruleset, background, benefits.activeFeats, distinct ? taken : undefined);
    const listChoice = options.choices.find(c => c.options.some(o => o.type === "class"));
    const list = background?.data?.spellChoiceList ?? listChoice?.options.find(o => o.id === saved?.spellPicks?.[listChoice.id])?.id;
    if (distinct && typeof list === "string") usedLists.set(key, taken.add(list));
    if (!options.entries.length && !options.choices.length && (options.complete || !saved)) continue;
    const source: SpellSource = saved ? structuredClone(saved) : {
      id, sourceRef: id, kind: origin.type === "race" ? "race" : "feat", name: sub?.name ?? origin.name,
      ability: options.abilities[0] ?? "int", casterLevelMode: "none", casterLevel: 0,
      dcAdjustment: { bonus: 0, formula: "" }, attackAdjustment: { bonus: 0, formula: "" },
      spells: [], pactSlotsCurrent: 0,
    };
    choices.set(id, options);
    stored.delete(id);
    const title = distinct && list ? origin.name + " · " + list : origin.name;
    const renamed = distinct && source.name !== title;
    if (renamed) source.name = title;
    const fixAbility = options.abilities.length && !options.abilities.includes(source.ability);
    if (fixAbility) source.ability = options.abilities[0];
    if (reconcileGrantedSpells(source, id, options.entries, !options.complete) || !active || fixAbility || renamed) {
      sources.set(id, source);
      changed = true;
    }
  }
  for (const [id, source] of sources) {
    if (id.startsWith("auto-origin:") && !choices.has(id)) {
      sources.delete(id);
      stored.set(id, source);
      changed = true;
    }
  }
  return { choices, changes: changed ? { spellSources: [...sources.values()], inactiveOrigins: [...stored.values()] } : undefined };
}
