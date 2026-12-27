/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { classResourceData, effectiveSubclassesForClass, raceResourceData, spellcastingFeatureForClass, subclassLevelForClass } from "./rules";
import { findResource, resourceBackgroundGrants, resourceOptionKey, resourceRuleset, resourceSortLevel, resourcesByType, resourcesByTypeForRuleset } from "./resources";
import type { AbilityKey, CharacterData, FeatureBenefits, ResourceEntry, ResourcePack, Ruleset, SkillKey } from "./types";

export function characterOptions(packs: ResourcePack[], ruleset: Ruleset) {
  const classOptions = resourcesByTypeForRuleset(packs, "class", ruleset);
  const subclasses = resourcesByType(packs, "subclass");
  return {
    classOptions,
    subclasses: new Map(classOptions.map(entry => [entry, effectiveSubclassesForClass(entry, subclasses)])),
    raceOptions: resourcesByTypeForRuleset(packs, "race", ruleset),
    backgroundOptions: resourcesByTypeForRuleset(packs, "background", ruleset),
    feats: resourcesByTypeForRuleset(packs, "feat", ruleset),
  };
}

type Options = ReturnType<typeof characterOptions>;

export function assertImportClasses(pc: CharacterData, options: ResourceEntry[]) {
  if (pc.classes.reduce((n, c) => n + c.level, 0) > 20) throw new Error("职业总等级超过 20 级");
  if (new Set(pc.classes.map(c => c.id)).size !== pc.classes.length) throw new Error("职业记录 ID 重复");
  const keys = new Set<string>();
  for (const row of pc.classes) {
    if (!row.classResourceId) continue;
    const entry = findResource(options, row.classResourceId, row.classPackId);
    const key = classResourceData(entry)?.classKey ?? row.classResourceId;
    if (keys.has(key)) throw new Error("重复职业：" + (entry?.name ?? key));
    keys.add(key);
  }
}

export function characterGrants(pc: CharacterData, options: Options) {
  const { raceOptions, backgroundOptions, classOptions, feats } = options;
  const origin = pc.origin;
  const selectedRace = findResource(raceOptions, origin.raceResourceId, origin.racePackId);
  const selectedRaceData = raceResourceData(selectedRace);
  const selectedSubrace = selectedRaceData?.subraces.find(s => s.id === origin.subraceId);
  const raceFeatures = selectedRaceData?.features.filter(f => !selectedSubrace?.replacesFeatures?.includes(f.id));
  const selectedBackground = findResource(backgroundOptions, origin.backgroundResourceId, origin.backgroundPackId);
  const backgroundGrants = resourceBackgroundGrants(selectedBackground);
  if (origin.backgroundFeat && backgroundGrants?.featChoices?.includes(origin.backgroundFeat))
    backgroundGrants.featName = origin.backgroundFeat;
  const featName = backgroundGrants?.featName;
  const backgroundFeat = featName && selectedBackground ? feats.find(e =>
    e.name === featName && e.packId === selectedBackground.packId) ??
    feats.find(e => e.name === featName && resourceRuleset(e) === resourceRuleset(selectedBackground)) : undefined;
  const level = pc.classes.reduce((sum, c) => sum + c.level, 0);
  const activeFeats = new Map<string, ResourceEntry & { instanceId?: string }>();
  if (backgroundFeat) activeFeats.set(backgroundFeat.name, backgroundFeat);
  for (const feat of pc.feats) {
    const entry = feat.resourceId && findResource(feats, feat.resourceId, feat.resourcePackId);
    if (!entry || level < Math.max(feat.prerequisiteLevel || 0, resourceSortLevel(entry))) continue;
    if (entry.data?.distinctSpellLists === true)
      activeFeats.set(feat.id, { ...entry, instanceId: feat.id });
    else if (!activeFeats.has(entry.name)) activeFeats.set(entry.name, entry);
  }

  const classSummary = pc.classes.map(selection => {
    const resource = findResource(classOptions, selection.classResourceId, selection.classPackId);
    const data = classResourceData(resource);
    const subclassLevel = subclassLevelForClass(data);
    const availableSubclasses = resource ? options.subclasses.get(resource) ?? [] : [];
    const subclass = selection.level >= subclassLevel
      ? findResource(availableSubclasses, selection.subclassId, selection.subclassPackId) : undefined;
    return {
      selection, resource, data, subclass, subclassLevel, availableSubclasses,
      className: resource?.name || (!selection.classResourceId && selection.customClassName) || "职业",
      subclassName: subclass?.name || (!selection.subclassId && selection.level >= subclassLevel ? selection.customSubclassName : undefined),
      missingSource: Boolean((selection.classResourceId && !data) || (selection.subclassId && !subclass)),
      spellcasting: spellcastingFeatureForClass(data, subclass, selection.level),
    };
  });

  const saves = new Set<AbilityKey>(classSummary[0]?.data?.savingThrows ?? []);
  const skills = new Set<SkillKey>();
  const expertise = new Set<SkillKey>();
  const weapons = new Set([...(selectedRaceData?.weaponProficiencies ?? []), ...(selectedSubrace?.weaponProficiencies ?? [])]);
  const hp: { name: string; amount: number }[] = [];
  function apply(name: string, benefit?: FeatureBenefits, classLevel = 0) {
    if (!benefit) return;
    const amount = (benefit.hp ?? 0) + (benefit.hpPerLevel ?? 0) * level + (benefit.hpPerClassLevel ?? 0) * classLevel;
    if (amount) hp.push({ name, amount });
    for (const key of benefit.skills ?? []) skills.add(key);
    for (const key of benefit.expertise ?? []) expertise.add(key);
    for (const key of benefit.saves ?? []) saves.add(key);
    for (const key of benefit.weapons ?? []) weapons.add(key);
  }
  for (const { data, resource, subclass, selection } of classSummary) {
    const choice = resource?.data?.weaponChoice as { id?: string; value?: string } | undefined;
    if (choice?.id && choice.value) {
      const source = pc.spellSources.find(s => s.id === "auto-class-" + selection.id);
      if (source?.spellPicks?.[resourceOptionKey(resource) + "/" + choice.id] === choice.value)
        weapons.add("martial");
    }
    for (const f of [...(data?.features ?? []), ...(subclass?.features ?? [])])
      if (f.level <= selection.level) apply(f.name, f.benefits, selection.level);
  }
  for (const f of [...(raceFeatures ?? []), ...(selectedSubrace?.features ?? [])])
    if (f.level <= level) apply(f.name, f.benefits);
  for (const feat of activeFeats.values()) apply(feat.name, feat.data?.benefits as FeatureBenefits | undefined);

  return {
    classSummary, selectedRace, selectedRaceData, selectedSubrace, selectedBackground, backgroundGrants,
    backgroundFeat, activeFeats: [...activeFeats.values()], raceFeatures, saves, skills, expertise,
    originWeapons: [...weapons], hp, featureHp: hp.reduce((n, h) => n + h.amount, 0),
  };
}

export type CharacterGrants = ReturnType<typeof characterGrants>;
