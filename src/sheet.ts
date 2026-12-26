/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. */
import type { ClassSelection, CharacterData, ResourceEntry, SheetEntry, SpellSource } from "./types";
import { createId } from "./data";
import { resourceOptionKey, resourceSortLevel } from "./resources";
import { sharedSlotMaximums, spellPointMaximum } from "./rules";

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

function markGrantedSpell(spell: SpellSource["spells"][number], grantedBy: string) {
  if (spell.alwaysPrepared) return;
  spell.preparedBeforeGrant = spell.prepared;
  spell.grantedBy = grantedBy;
  spell.alwaysPrepared = true;
  spell.prepared = true;
}

export function reconcileGrantedSpells(
  source: SpellSource, grantedBy: string, grants: ResourceEntry[], preserveMissing = false,
) {
  let changed = false;
  const remaining = new Map(grants.map(entry => [resourceOptionKey(entry), entry]));
  source.spells = source.spells.filter(spell => {
    const match = spell.resourceId && grants.find(entry => matchesSpell(spell, entry));
    if (match && remaining.delete(resourceOptionKey(match))) {
      if (!spell.alwaysPrepared) changed = true;
      markGrantedSpell(spell, grantedBy);
    } else if (!preserveMissing && spell.grantedBy === grantedBy) {
      changed = true;
      if (spell.preparedBeforeGrant === undefined) {
        (source.inactiveGrants ??= []).push(spell);
        return false;
      }
      spell.prepared = spell.preparedBeforeGrant;
      spell.alwaysPrepared = false;
      delete spell.grantedBy;
      delete spell.preparedBeforeGrant;
    }
    return true;
  });
  for (const entry of remaining.values()) {
    const stored = source.inactiveGrants;
    const index = stored?.findIndex(s => matchesSpell(s, entry) && s.grantedBy === grantedBy) ?? -1;
    const prior = stored && index >= 0 ? stored.splice(index, 1)[0] : undefined;
    source.spells.push(prior ?? spellEntryFromResource(entry, { prepared: true, alwaysPrepared: true, grantedBy }));
    changed = true;
  }
  return changed;
}

// A temporary loss of Spellcasting must not act as a long rest. Carry the
// part of the spent balance that no longer fits under a reduced maximum.
function reconcilePool(current: number, prior: number, next: number, excess = 0, switching = false) {
  if (!switching && !excess)
    return { current: current >= prior ? next : Math.min(current, next), excessSpent: 0 };
  const spent = Math.max(0, prior - current) + excess;
  return { current: Math.max(0, next - spent), excessSpent: Math.max(0, spent - next) };
}

export function reconcileSharedSlotCurrents(
  character: CharacterData,
  previousMaximums: Record<string, number>,
  switching = false,
) {
  const nextMaximums = sharedSlotMaximums(character.spellSources);
  Object.entries(nextMaximums).forEach(([level, maximum]) => {
    const target = character.spellcasting.sharedSlots[level] || { current: 0 };
    const previousMaximum = previousMaximums[level] || 0;
    character.spellcasting.sharedSlots[level] = reconcilePool(
      target.current, previousMaximum, maximum, target.excessSpent, switching,
    );
  });
}

export function reconcileSpellPointCurrent(
  character: CharacterData,
  previousMaximum: number,
  switching = false,
) {
  const nextMaximum = spellPointMaximum(character.spellSources);
  const current = character.spellcasting.spellPointsCurrent;
  const result = reconcilePool(current, previousMaximum, nextMaximum, character.spellcasting.excessPointsSpent, switching);
  character.spellcasting.spellPointsCurrent = result.current;
  character.spellcasting.excessPointsSpent = result.excessSpent;
}
