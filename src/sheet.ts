/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { ClassSelection, CharacterData, ResourceEntry, SheetEntry, SpellcastingFeatureDefinition, SpellSource } from "./types";
import { createId } from "./data";
import type { SpellGrant } from "./resources";
import { resourceOptionKey, resourceSortLevel } from "./resources";
import { pactSlotProgression, maximumSpellLevel, sharedSlotMaximums, spellPointMaximum } from "./rules";

export const compareByLevelThenName =
  <T,>(levelOf: (item: T) => number, nameOf: (item: T) => string) =>
  (a: T, b: T) =>
    levelOf(a) - levelOf(b) || nameOf(a).localeCompare(nameOf(b), "zh-CN");

export const compareSheetEntries = compareByLevelThenName<SheetEntry>(
  (entry) => Number(entry.sortLevel || 0),
  (entry) => entry.name,
);

export function sheetEntryFromResource(
  entry: ResourceEntry,
  sectionRef?: string,
): SheetEntry {
  return {
    id: createId(entry.type),
    name: entry.name,
    description: entry.description || "",
    source: entry.source || "导入资源",
    resourceId: entry.id,
    resourcePackId: entry.packId,
    sectionRef,
    sortLevel: resourceSortLevel(entry),
  };
}

export function spellEntryFromResource(
  entry: ResourceEntry,
  overrides: Partial<SpellSource["spells"][number]> = {},
): SpellSource["spells"][number] {
  return {
    ...sheetEntryFromResource(entry),
    level: Number(entry.data?.level || 0),
    school: String(entry.data?.school || "未分类"),
    prepared: Number(entry.data?.level || 0) === 0,
    ritual: Boolean(entry.data?.ritual),
    freeUsesCurrent: 0,
    freeUsesMax: 0,
    freeUsesRecovery: "longRest",
    ...overrides,
  };
}

export function newClassSource(selection: ClassSelection, casting: SpellcastingFeatureDefinition, name: string): SpellSource {
  return {
    id: "auto-class-" + selection.id, sourceRef: selection.id, name,
    kind: casting.mode === "pact" ? "pact" : casting.mode === "none" ? "classFeature" : "spellcasting",
    ability: casting.ability, casterLevelMode: casting.mode, casterLevel: selection.level,
    dcAdjustment: { bonus: 0, formula: "" }, attackAdjustment: { bonus: 0, formula: "" },
    spells: [], pactSlotsCurrent: casting.mode === "pact" ? pactSlotProgression(selection.level).max : 0,
  };
}

// Park a source outside spellSources so it cannot contribute slots, DCs or rest effects.
export function switchCastingSource(
  character: CharacterData, selection: ClassSelection, previousClass: string, canCast: boolean, previousPack?: string,
) {
  const id = "auto-class-" + selection.id;
  const index = character.spellSources.findIndex(s => s.id === id);
  if (index >= 0 && (previousClass !== selection.classResourceId || previousPack !== selection.classPackId || !canCast)) {
    const [source] = character.spellSources.splice(index, 1);
    (selection.storedCasting ??= []).push({ classResourceId: previousClass, classPackId: previousPack, source });
  }
  if (!canCast) return undefined;
  const active = character.spellSources.find(s => s.id === id);
  if (active) return active;
  const stored = selection.storedCasting;
  const restore = stored?.findIndex(s => s.classResourceId === selection.classResourceId &&
    s.classPackId === selection.classPackId) ?? -1;
  if (!stored || restore < 0) return undefined;
  const [{ source }] = stored.splice(restore, 1);
  source.id = id;
  source.sourceRef = selection.id;
  character.spellSources.push(source);
  return source;
}

export function matchesSpell(spell: SheetEntry, entry: ResourceEntry) {
  return spell.resourceId === entry.id && (!spell.resourcePackId || spell.resourcePackId === entry.packId);
}

function updateGrant(spell: SpellSource["spells"][number], owner: string, grant: SpellGrant) {
  if (spell.alwaysPrepared && spell.grantedBy !== owner) return false;
  // A player-configured pool (including its recovery trigger) takes precedence.
  const uses = spell.grantedUses === undefined && spell.freeUsesMax > 0 ? undefined : grant.grantedUses;
  const recovery = grant.grantedRecovery ?? "longRest";
  const changed = !spell.alwaysPrepared || spell.grantedKnown !== grant.grantedKnown ||
    spell.countsAs !== grant.countsAs || (uses !== undefined && recovery !== spell.freeUsesRecovery) ||
    spell.grantedUses !== uses;
  if (!changed) return false;
  if (!spell.alwaysPrepared) spell.preparedBeforeGrant = spell.prepared;
  spell.grantedBy = owner;
  spell.alwaysPrepared = spell.prepared = true;
  spell.grantedKnown = grant.grantedKnown;
  spell.countsAs = grant.countsAs;
  if (uses !== undefined) spell.freeUsesRecovery = recovery;
  if (uses !== spell.grantedUses) {
    const max = uses ?? 0;
    const spent = Math.max(0, spell.freeUsesMax - spell.freeUsesCurrent) + (spell.excessSpent ?? 0);
    spell.freeUsesMax = max;
    spell.grantedUses = uses;
    spell.freeUsesCurrent = Math.max(0, max - spent);
    spell.excessSpent = Math.max(0, spent - max) || undefined;
  }
  return true;
}

export function arcanumLevels(source: SpellSource) {
  return source.kind === "pact" ? [6, 7, 8, 9].filter(level => source.casterLevel >= level * 2 - 1) : [];
}

function rememberArcanum(source: SpellSource, level: number, current: number) {
  const spent = new Set(source.spentArcana);
  if (current > 0) spent.delete(level);
  else spent.add(level);
  source.spentArcana = spent.size ? [...spent] : undefined;
}

// The use belongs to the tier, even when the player clears the selection.
export function pickArcanum(source: SpellSource, level: number, entry?: ResourceEntry) {
  if (!arcanumLevels(source).includes(level) || (entry && entry.data?.level !== level)) return;
  const previous = source.spells.find(s => s.arcanum && s.level === level);
  if (previous) rememberArcanum(source, level, previous.freeUsesCurrent);
  source.spells = source.spells.filter(s => !s.arcanum || s.level !== level);
  source.inactiveSpells = source.inactiveSpells?.filter(s => !s.arcanum || s.level !== level);
  if (entry) source.spells.push(spellEntryFromResource(entry, {
    arcanum: true, prepared: true, alwaysPrepared: true,
    freeUsesMax: 1, freeUsesCurrent: source.spentArcana?.includes(level) ? 0 : 1,
  }));
}

// Keep manual notes and expended uses while a
// level is unavailable, separately from spells tied to a particular grant.
function reconcileSpellLevels(source: SpellSource, availableArcana?: ResourceEntry[]) {
  const max = maximumSpellLevel(source);
  const arcana = arcanumLevels(source);
  const legal = (s: SpellSource["spells"][number]) =>
    s.arcanum ? arcana.includes(s.level) && (!availableArcana || availableArcana.some(e => matchesSpell(s, e)))
      : s.alwaysPrepared || s.level <= max;
  const suspended = source.spells.filter(s => !legal(s));
  const restored = source.inactiveSpells?.filter(legal) ?? [];
  if (!suspended.length && !restored.length) return false;
  for (const spell of suspended)
    if (spell.arcanum) rememberArcanum(source, spell.level, spell.freeUsesCurrent);
  for (const spell of restored)
    if (spell.arcanum) spell.freeUsesCurrent = source.spentArcana?.includes(spell.level) ? 0 : 1;
  source.spells = [...source.spells.filter(legal), ...restored];
  source.inactiveSpells = [...(source.inactiveSpells ?? []).filter(s => !legal(s)), ...suspended];
  return true;
}

export function reconcileGrantedSpells(
  source: SpellSource, grantedBy: string, grants: SpellGrant[], preserveMissing = false, availableArcana?: ResourceEntry[],
) {
  let changed = reconcileSpellLevels(source, availableArcana);
  const remaining = new Map(grants.map(entry => [resourceOptionKey(entry), entry]));
  source.spells = source.spells.filter(spell => {
    const match = spell.resourceId && grants.find(entry => matchesSpell(spell, entry));
    if (match && remaining.delete(resourceOptionKey(match))) {
      if (updateGrant(spell, grantedBy, match)) changed = true;
    } else if (!preserveMissing && spell.grantedBy === grantedBy) {
      changed = true;
      if (spell.preparedBeforeGrant === undefined) {
        (source.inactiveGrants ??= []).push(spell);
        return false;
      }
      spell.prepared = spell.preparedBeforeGrant;
      spell.alwaysPrepared = false;
      if (spell.grantedUses !== undefined) {
        spell.freeUsesCurrent = spell.freeUsesMax = 0;
        delete spell.grantedUses;
      }
      delete spell.countsAs;
      delete spell.grantedKnown;
      delete spell.grantedBy;
      delete spell.preparedBeforeGrant;
    }
    return true;
  });
  for (const entry of remaining.values()) {
    const stored = source.inactiveGrants;
    const index = stored?.findIndex(s => matchesSpell(s, entry) && s.grantedBy === grantedBy) ?? -1;
    const prior = stored && index >= 0 ? stored.splice(index, 1)[0] : undefined;
    const spell = prior ?? spellEntryFromResource(entry, { prepared: true, alwaysPrepared: true, grantedBy });
    updateGrant(spell, grantedBy, entry);
    source.spells.push(spell);
    changed = true;
  }
  return reconcileSpellLevels(source, availableArcana) || changed;
}

// A temporary loss of Spellcasting must not act as a long rest. Carry the
// part of the spent balance that no longer fits under a reduced maximum.
function reconcilePool(current: number, prior: number, next: number, excess = 0) {
  const spent = Math.max(0, prior - current) + excess;
  return { current: Math.max(0, next - spent), excessSpent: Math.max(0, spent - next) };
}

export function reconcilePactSlots(source: SpellSource, previousMaximum: number) {
  const next = source.kind === "pact" ? pactSlotProgression(source.casterLevel).max : 0;
  const result = reconcilePool(source.pactSlotsCurrent, previousMaximum, next, source.excessPactSpent);
  source.pactSlotsCurrent = result.current;
  source.excessPactSpent = result.excessSpent || undefined;
}

export function reconcileSharedSlotCurrents(
  character: CharacterData,
  previousMaximums: Record<string, number>,
) {
  const nextMaximums = sharedSlotMaximums(character.spellSources);
  Object.entries(nextMaximums).forEach(([level, maximum]) => {
    const target = character.spellcasting.sharedSlots[level] || { current: 0 };
    const previousMaximum = previousMaximums[level] || 0;
    character.spellcasting.sharedSlots[level] = reconcilePool(
      target.current, previousMaximum, maximum, target.excessSpent,
    );
  });
}

export function reconcileSpellPointCurrent(
  character: CharacterData,
  previousMaximum: number,
) {
  const nextMaximum = spellPointMaximum(character.spellSources);
  const current = character.spellcasting.spellPointsCurrent;
  const result = reconcilePool(current, previousMaximum, nextMaximum, character.spellcasting.excessPointsSpent);
  character.spellcasting.spellPointsCurrent = result.current;
  character.spellcasting.excessPointsSpent = result.excessSpent;
}
