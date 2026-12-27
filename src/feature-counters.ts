/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { CharacterData, CounterRuleContext } from "./types";
import type { CharacterGrants } from "./character-grants";
import { countersGrantedByFeatures } from "./rules";

export function featureCounters(character: CharacterData, benefits: CharacterGrants, counterContext: CounterRuleContext) {
  const { raceFeatures, classSummary, selectedRace, selectedSubrace } = benefits;
  const totalLevel = counterContext.characterLevel;
  const all = [...(character.inactiveCounters ?? []), ...character.counters];
  const existing = new Map(all.map(counter => [counter.id, counter]));
  const counters = character.counters.filter(counter => !counter.sourceRef?.startsWith("auto-counter:"));
  const activeCounters = [...counters];
  const addFeatureCounters = (
    legacyScope: string,
    resource: (string | undefined)[],
    source: string,
    features: Parameters<typeof countersGrantedByFeatures>[2] | undefined,
    availableLevel: number,
  ) => {
    const scope = JSON.stringify([legacyScope, ...resource]);
    const prefix = "auto-counter:" + scope + ":";
    const legacyPrefix = "auto-counter:" + legacyScope + ":";
    // A missing book pauses its selected grants. Keep the snapshot in the
    // archive, but neither spend nor refresh it until the book returns.
    if (!features) {
      for (const counter of character.counters) {
        if (counter.sourceRef?.startsWith(prefix) || counter.sourceRef?.startsWith(legacyPrefix)) {
          counters.push(counter);
          existing.delete(counter.id);
        }
      }
      return;
    }
    for (const counter of countersGrantedByFeatures(scope, source, features, availableLevel, counterContext)) {
      const saved = existing.get(counter.id) ?? existing.get(legacyPrefix + counter.id.slice(prefix.length));
      if (saved) {
        existing.delete(saved.id);
        const max = counter.current;
        const spent = Math.max(0, (saved.lastMaximum ?? max) - saved.current) + (saved.excessSpent ?? 0);
        counter.current = Math.max(0, max - spent);
        counter.excessSpent = Math.max(0, spent - max) || undefined;
      }
      counters.push(counter);
      activeCounters.push(counter);
    }
  };
  const { raceResourceId, racePackId, subraceId } = character.origin;
  if (raceResourceId)
    addFeatureCounters(
      "race",
      [racePackId, raceResourceId],
      selectedRace?.name || "种族",
      raceFeatures,
      totalLevel,
    );
  if (subraceId)
    addFeatureCounters(
      `subrace:${subraceId}`,
      [racePackId, raceResourceId],
      selectedSubrace?.name || "亚种",
      selectedSubrace?.features,
      totalLevel,
    );
  for (const summary of classSummary) {
    const { classResourceId, subclassId } = summary.selection;
    const classPackId = summary.selection.classPackId ?? summary.resource?.packId;
    const subclassPackId = summary.selection.subclassPackId ?? summary.subclass?.packId;
    if (classResourceId)
      addFeatureCounters(
        `class:${summary.selection.id}`,
        [classPackId, classResourceId],
        summary.resource?.name || "职业",
        summary.data?.features,
        summary.selection.level,
      );
    if (subclassId)
      addFeatureCounters(
        `subclass:${summary.selection.id}:${subclassId}`,
        [subclassPackId, classPackId, classResourceId],
        summary.subclass?.name || "子职",
        summary.subclass?.features,
        summary.selection.level,
      );
  }
  const mark = benefits.activeFeats.find(e => e.data?.dragonmarkSlot === true);
  if (mark && benefits.activeFeats.some(e => e.packId === mark.packId && e.data?.dragonmark === true)) {
    // This slot may only pay for dragonmark spells. Never add it to shared slots.
    const tier = Math.min(5, Math.ceil(totalLevel / 2));
    addFeatureCounters("feat", [mark.packId, mark.id], mark.name, [{
      id: "dragonmark", name: "专属法术位", level: 4, description: mark.description ?? "",
      counterGrants: [{
        id: "slot", name: "龙纹法术位（" + tier + "环）",
        maximum: { kind: "fixed", value: 1, minimum: 0, multiplier: 1, divisor: 1, round: "down" },
        recoveries: [{ trigger: "shortRest", amount: "all" }, { trigger: "longRest", amount: "all" }],
      }],
    }], totalLevel);
  }
  // Keep only used pools while a different class, ancestry or level is selected.
  const inactiveCounters = [...existing.values()].filter(c => c.sourceRef?.startsWith("auto-counter:") &&
    (c.excessSpent || c.current < (c.lastMaximum ?? Infinity)));
  return { counters, activeCounters, inactiveCounters };
}
