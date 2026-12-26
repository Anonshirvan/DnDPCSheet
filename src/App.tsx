/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. */
import { LIBRARY_SCHEMA } from "./schema";
import { conflictEvent } from "./database";
import { editionName } from "./edition";
import { version as appVersion } from "../package.json";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import "./App.css";
import {
  abilityMeta,
  createDefaultCharacter,
  createId,
  levelProficiency,
  modifier,
  readCharacter,
  validClassLevel,
  skillMeta,
} from "./data";
import { adjustmentBonus, rollTotal } from "./formula";
import type { FormulaVariables } from "./formula";
import {
  deleteCharacterRevision,
  listCharacterHistory,
  revisionSubtreeIds,
  saveCharacterRevision,
  replaceCharacter,
} from "./history";
import {
  mergePacks,
  readResourceFiles,
  resourceFeatCategory,
  resourceArmorEffect,
  resourceBackgroundGrants,
  resourceContainer,
  resourceEquipmentEffects,
  resourceItemCategory,
  resourceParentId,
  resourceRuleset,
  resourceSortLevel,
  resourceSpecialAbilityGrantId,
  resourceSpellClasses,
  resourceWeaponEffect,
  resolveExpandedSpellResources,
  resourcesByType,
  resourcesByTypeForRuleset,
  preferResourcesByRuleset,
} from "./resources";
import { builtInPackIds, createWriteQueue, saveCharacter, saveLibrary } from "./storage";
import type { SheetState } from "./storage";
import { liDiceText, sealDiceCommand } from "./export";
import type { DiceExportInput } from "./export";
import {
  calculateMaxHp,
  classResourceData,
  combinedCasterLevel,
  countersGrantedByFeatures,
  derivedWeaponAttacks,
  effectiveSubclassesForClass,
  equipmentDerivedStats,
  inventoryWeightSummary,
  ledgerSummary,
  maximumSpellLevel,
  pactSlotProgression,
  raceResourceData,
  remainingHitDice,
  sharedSlotMaximums,
  spellcastingFeatureForClass,
  spellPointMaximum,
  subclassLevelForClass,
  totalHitDice,
} from "./rules";
import {
  compareSheetEntries,
  reconcileSharedSlotCurrents,
  reconcileSpellPointCurrent,
  sheetEntryFromResource,
  spellEntryFromResource,
  reconcileGrantedSpells,
  markGrantedSpell,
  switchCastingSource,
} from "./sheet";
import { Icon } from "./ui/icons";
import { formatRevisionTime, itemCategoryMeta, pages } from "./ui/meta";
import type { AdjustmentTarget, PageKey } from "./ui/meta";
import { ToolbarButton } from "./ui/primitives";
import { AdjustmentModal } from "./ui/modals/adjustment-modal";
import { ArmorModal } from "./ui/modals/armor-modal";
import { CounterModal } from "./ui/modals/counter-modal";
import { EntryLibraryModal } from "./ui/modals/entry-library-modal";
import { HistoryModal } from "./ui/modals/history-modal";
import { HpCalculationModal } from "./ui/modals/hp-modal";
import { SpellSourceModal } from "./ui/modals/spell-source-modal";
import { CharacterPage } from "./ui/pages/character-page";
import { CompanionsPage } from "./ui/pages/companions-page";
import { FeaturesPage } from "./ui/pages/features-page";
import { InventoryPage } from "./ui/pages/inventory-page";
import { JournalPage } from "./ui/pages/journal-page";
import { OverviewPage } from "./ui/pages/overview-page";
import { ResourcesPage } from "./ui/pages/resources-page";
import { SpellsPage } from "./ui/pages/spells-page";
import type { SheetViewModel } from "./ui/view-model";
import type {
  AbilityKey,
  BonusAdjustment,
  CharacterData,
  CharacterExport,
  CharacterRevision,
  ClassSelection,
  CounterRuleContext,
  ItemCategory,
  ResourceEntry,
  ResourceCounter,
  ResourcePack,
  ResourceType,
  RollAdjustment,
  SheetEntry,
  SpecialAbilityGrantDefinition,
  SkillKey,
  SpellSource,
} from "./types";

function App({ initial }: { initial: SheetState }) {
  const [page, setPage] = useState<PageKey>("overview");
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState("");
  const [modalType, setModalType] = useState<ResourceType | null>(null);
  const [showHpModal, setShowHpModal] = useState(false);
  const [showSpellSourceModal, setShowSpellSourceModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [revisions, setRevisions] = useState<CharacterRevision[]>([]);
  const [revisionHeads, setRevisionHeads] = useState<Record<string, string>>(
    {},
  );
  const [counterModalId, setCounterModalId] = useState<string | null>(null);
  const [pendingSpellSourceId, setPendingSpellSourceId] = useState<
    string | null
  >(null);
  const [pendingFeatureSectionRef, setPendingFeatureSectionRef] = useState<
    string | null
  >(null);
  const [pendingItemCategory, setPendingItemCategory] =
    useState<ItemCategory | null>(null);
  const [pendingFeatCategory, setPendingFeatCategory] = useState<string | null>(
    null,
  );
  const [pendingSpecialAbilityGrant, setPendingSpecialAbilityGrant] =
    useState<SpecialAbilityGrantDefinition | null>(null);
  const [adjustmentTarget, setAdjustmentTarget] =
    useState<AdjustmentTarget | null>(null);
  const licenseDialog = useRef<HTMLDialogElement>(null);
  const characterImportRef = useRef<HTMLInputElement>(null);
  const resourceImportRef = useRef<HTMLInputElement>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);
  const [character, setCharacter] = useState(initial.character);
  const [packs, showPacks] = useState(initial.packs);
  const committedPacks = useRef(initial.packs);
  const [enqueue] = useState(createWriteQueue);
  const lastScheduled = useRef<CharacterData | null>(initial.character);
  const [conflict, setConflict] = useState(false);
  useEffect(() => {
    const onConflict = () => setConflict(true);
    window.addEventListener(conflictEvent, onConflict);
    return () => window.removeEventListener(conflictEvent, onConflict);
  }, []);
  const [saveError, setSaveError] = useState("");
  const [retry, setRetry] = useState(0);
  const toastTimer = useRef(0);

  const notify = (message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 3600);
  };

  const commitPacks = useCallback((update: (existing: ResourcePack[]) => ResourcePack[]) =>
    enqueue(async () => {
      const next = update(committedPacks.current);
      await saveLibrary(next);
      committedPacks.current = next;
      showPacks(next);
    }), [enqueue]);

  const setPacks = (update: (existing: ResourcePack[]) => ResourcePack[]) => {
    void commitPacks(update).catch(() => notify("书库未保存，已保留原内容。请检查可用空间。"));
  };

  // 未完成或失败的写入要提醒用户，不能显示已成功保存。
  useEffect(() => {
    if (lastScheduled.current === character) return;
    lastScheduled.current = character;
    let active = true;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    enqueue(() => saveCharacter(character)).then(() => {
      window.removeEventListener("beforeunload", warn);
      if (active) setSaveError("");
    }, () => {
      if (active) setSaveError("当前修改未保存。请检查浏览器存储权限或可用空间，离开前请导出角色。");
    });
    return () => {
      active = false;
      window.removeEventListener("beforeunload", warn);
    };
  }, [character, enqueue, retry]);

  const showCommitted = (next: CharacterData) => {
    lastScheduled.current = next;
    setCharacter(next);
    setSaveError("");
  };

  const refreshHistory = async () => {
    const next = await listCharacterHistory();
    setRevisions(next.revisions);
    setRevisionHeads(next.heads);
    return next;
  };

  const openHistory = async () => {
    setRevisions([]);
    setShowHistoryModal(true);
    setHistoryLoading(true);
    try {
      await refreshHistory();
    } catch (error) {
      notify(error instanceof Error ? error.message : "版本历史读取失败");
    } finally {
      setHistoryLoading(false);
    }
  };

  const toggleEditing = async () => {
    if (!editing) {
      setEditing(true);
      notify("编辑模式已开启");
      return;
    }

    setHistoryBusy(true);
    try {
      await enqueue(() => saveCharacterRevision(character, "edit-commit"));
      showCommitted({ ...character });
      setEditing(false);
      notify("编辑已完成，并提交了一个历史版本");
    } catch {
      notify("历史版本未提交，已保留编辑状态。请检查存储空间。");
    } finally {
      setHistoryBusy(false);
    }
  };

  const restoreRevision = async (revision: CharacterRevision) => {
    if (
      !window.confirm(
        `恢复「${revision.characterName}」在 ${formatRevisionTime(revision.createdAt)} 的版本？`,
      )
    )
      return;

    setHistoryBusy(true);
    try {
      const next = await enqueue(() => replaceCharacter(character, {
        reason: "before-restore", characterId: revision.characterId, revisionId: revision.id,
      }));
      showCommitted(next);
      setEditing(false);
      setShowHistoryModal(false);
      notify(`已恢复 ${revision.characterName} 的历史版本`);
    } catch (error) {
      notify(`恢复失败，未更改角色和历史。${error instanceof Error ? error.message : ""}`);
    } finally {
      setHistoryBusy(false);
    }
  };

  const removeRevision = async (revision: CharacterRevision) => {
    const subtreeIds = revisionSubtreeIds(revisions, revision.id);
    const description =
      subtreeIds.length > 1
        ? `此操作会同时删除它的 ${subtreeIds.length - 1} 个后代节点。`
        : "此节点没有后代。";
    if (
      !window.confirm(
        `永久删除 ${formatRevisionTime(revision.createdAt)} 的版本分支？${description}`,
      )
    )
      return;
    setHistoryBusy(true);
    try {
      const deletedIds = await deleteCharacterRevision(revision.id, subtreeIds);
      await refreshHistory();
      notify(`已删除 ${deletedIds.length} 个历史节点`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "历史版本删除失败");
    } finally {
      setHistoryBusy(false);
    }
  };

  useEffect(() => {
    const opened: HTMLDetailsElement[] = [];
    const beforePrint = () => {
      document
        .querySelectorAll<HTMLDetailsElement>("details:not([open])")
        .forEach((details) => {
          details.open = true;
          opened.push(details);
        });
    };
    const afterPrint = () => {
      while (opened.length) opened.pop()!.open = false;
    };
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, []);

  useEffect(() => {
    const api = {
      importPack: async (input: unknown) => {
        const imports = readResourceFiles([typeof input === "string" ? JSON.parse(input) : input]);
        await commitPacks((current) => mergePacks(current, imports, builtInPackIds));
        const summaries = imports.map(({ id, name, entries }) => ({ id, name, entries: entries.length }));
        return summaries.length === 1 ? summaries[0] : summaries;
      },
      listPacks: () =>
        packs.map(({ id, name, version, enabled, entries }) => ({
          id,
          name,
          version,
          enabled,
          entries: entries.length,
        })),
      exportPacks: () => JSON.parse(JSON.stringify(packs)),
    };
    (window as Window & { PCSheetResources?: typeof api }).PCSheetResources =
      api;
    return () => {
      delete (window as Window & { PCSheetResources?: typeof api })
        .PCSheetResources;
    };
  }, [packs, commitPacks]);

  const mutate = (recipe: (draft: CharacterData) => void) => {
    setCharacter((current) => {
      const next = structuredClone(current);
      recipe(next);
      next.updatedAt = new Date().toISOString();
      return next;
    });
  };

  const setIdentity = (
    key: keyof CharacterData["identity"],
    value: string | number,
  ) =>
    mutate((draft) => {
      (draft.identity as Record<string, string | number>)[key] = value;
    });
  const downloadJson = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const exportCharacter = () => {
    const payload: CharacterExport = {
      app: "PCSheet",
      exportedAt: new Date().toISOString(),
      character,
    };
    downloadJson(
      `${character.identity.name || "未命名角色"}.pcsheet.json`,
      payload,
    );
    notify("角色档案已导出");
  };
  const resetCharacter = async (ruleset = character.ruleset) => {
    const switching = ruleset !== character.ruleset;
    if (!window.confirm(switching
      ? "切换规则会重建空白角色，当前角色将备份到历史版本。继续吗？"
      : "恢复空白角色卡？当前角色将备份到历史版本。")) return;
    setHistoryBusy(true);
    try {
      const next = await enqueue(() => replaceCharacter(character, {
        reason: "before-reset", next: createDefaultCharacter(ruleset),
      }));
      showCommitted(next);
      if (!switching) setEditing(false);
      setPage(switching ? "character" : "overview");
      notify("已备份原角色并建立空白角色卡");
    } catch {
      notify("备份或重置失败，已保留当前角色");
    } finally {
      setHistoryBusy(false);
    }
  };

  const importCharacter = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setHistoryBusy(true);
    try {
      const parsed = JSON.parse(await file.text()) as Partial<CharacterExport>;
      if (parsed?.app !== "PCSheet") throw new Error("角色档案格式无效");
      const next = readCharacter(parsed.character);
      const name = next.identity.name || "未命名角色";
      if (!window.confirm(`载入「${name}」并替换「${character.identity.name || "未命名角色"}」？当前角色将先备份到历史版本。`)) return;
      const saved = await enqueue(() => replaceCharacter(character, { reason: "before-import", next }));
      showCommitted(saved);
      setEditing(false);
      setPage("overview");
      notify(`已载入「${name}」，原角色已备份`);
    } catch (error) {
      notify(`未导入，原角色已保留。${error instanceof Error ? error.message : "请检查文件和存储空间"}`);
    } finally {
      setHistoryBusy(false);
    }
  };

  const importResourcePack = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    setHistoryBusy(true);
    try {
      const inputs = await Promise.all(files.map(async (file) => JSON.parse(await file.text())));
      const imports = readResourceFiles(inputs);
      await commitPacks((current) => mergePacks(current, imports, builtInPackIds));
      notify(`已导入 ${imports.length} 个资源包，共 ${imports.reduce((sum, pack) => sum + pack.entries.length, 0)} 条`);
    } catch (error) {
      notify(`导入失败，书库未更改。${error instanceof Error ? error.message : "请检查文件和可用空间"}`);
    } finally {
      setHistoryBusy(false);
    }
  };
  const uploadPortrait = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify("图片请控制在 3 MB 以内");
      return;
    }
    const reader = new FileReader();
    setHistoryBusy(true);
    reader.onload = () => setIdentity("portrait", String(reader.result || ""));
    reader.onerror = () => notify("头像读取失败，原头像已保留");
    reader.onloadend = () => setHistoryBusy(false);
    reader.readAsDataURL(file);
  };
  const addFromResource = (entry: ResourceEntry) => {
    mutate((draft) => {
      const base = sheetEntryFromResource(
        entry,
        pendingFeatureSectionRef || undefined,
      );
      if (entry.type === "feature") draft.features.push(base);
      if (entry.type === "feat")
        draft.feats.push({
          ...base,
          category: pendingFeatCategory || resourceFeatCategory(entry),
          prerequisiteLevel: resourceSortLevel(entry),
        });
      if (entry.type === "specialAbility")
        draft.specialAbilities.push({
          ...base,
          grantId:
            pendingSpecialAbilityGrant?.id ||
            resourceSpecialAbilityGrantId(entry),
          prerequisiteLevel: resourceSortLevel(entry),
        });
      if (entry.type === "item")
        draft.inventory.push({
          ...base,
          category: pendingItemCategory || resourceItemCategory(entry),
          quantity: Number(entry.data?.quantity || 1),
          weight: Number(entry.data?.weight || 0),
          equipped: false,
          attuned: false,
          effects: resourceEquipmentEffects(entry),
          armorEffect: resourceArmorEffect(entry),
          weaponEffect: resourceWeaponEffect(entry),
          container: resourceContainer(entry),
        });
      if (entry.type === "spell") {
        const source = draft.spellSources.find(
          (item) => item.id === pendingSpellSourceId,
        );
        if (
          source &&
          !source.spells.some((spell) => spell.resourceId === entry.id)
        )
          source.spells.push(spellEntryFromResource(entry));
      }
    });
    notify(`已加入「${entry.name}」`);
  };
  const closeEntryModal = () => {
    setModalType(null);
    setPendingSpellSourceId(null);
    setPendingFeatureSectionRef(null);
    setPendingItemCategory(null);
    setPendingFeatCategory(null);
    setPendingSpecialAbilityGrant(null);
  };
  const addCustomEntry = (entry: ResourceEntry) => {
    addFromResource(entry);
    closeEntryModal();
  };

  const abilityMod = (key: AbilityKey) => modifier(character.abilities[key]);
  const totalLevel =
    character.classes.reduce((sum, selection) => sum + selection.level, 0) || 1;
  const baseProficiency = Number.isFinite(character.combat.proficiencyBonus)
    ? character.combat.proficiencyBonus
    : levelProficiency(totalLevel);
  const equipmentRuleContext: CounterRuleContext = {
    abilityModifiers: Object.fromEntries(
      abilityMeta.map(({ key }) => [key, modifier(character.abilities[key])]),
    ) as CounterRuleContext["abilityModifiers"],
    proficiencyBonus: baseProficiency,
    characterLevel: totalLevel,
    classLevels: character.classes.reduce<Record<string, number>>((levels, selection) => {
      const resource = packs
        .filter((pack) => pack.enabled)
        .flatMap((pack) => pack.entries)
        .find((entry) => entry.type === "class" && entry.id === selection.classResourceId);
      const classKey = classResourceData(resource)?.classKey;
      if (classKey) levels[classKey] = (levels[classKey] || 0) + selection.level;
      return levels;
    }, {}),
  };
  const equipmentStats = equipmentDerivedStats(character, equipmentRuleContext);
  const equipmentEffectStateByKey = new Map(
    equipmentStats.effectStates.map((state) => [state.key, state]),
  );
  const equipmentTargetActive = (target: string) =>
    character.inventory.some((item) => item.effects.some((effect) =>
      effect.target === target && equipmentEffectStateByKey.get(`${item.id}:${effect.id}`)?.active));
  const equippedArmorActive = character.inventory.some((item) =>
    item.armorEffect && equipmentEffectStateByKey.get(`${item.id}:${item.armorEffect.id}`)?.active);
  const baseVariables: FormulaVariables = {
    str: abilityMod("str"),
    dex: abilityMod("dex"),
    con: abilityMod("con"),
    int: abilityMod("int"),
    wis: abilityMod("wis"),
    cha: abilityMod("cha"),
    pb: equipmentStats.proficiencyBonus,
    level: totalLevel,
  };
  const safeBonus = (
    adjustment: BonusAdjustment,
    variables: FormulaVariables,
  ) => {
    try {
      return adjustmentBonus(adjustment, variables);
    } catch {
      return Number(adjustment.bonus || 0);
    }
  };
  const proficiencyAdjustment = /\bpb\b/i.test(
    character.combat.proficiencyBonusAdjustment.formula,
  )
    ? Number(character.combat.proficiencyBonusAdjustment.bonus || 0)
    : safeBonus(character.combat.proficiencyBonusAdjustment, {
        ...baseVariables,
        pb: 0,
      });
  const proficiency = equipmentStats.proficiencyBonus + proficiencyAdjustment;
  const formulaVariables: FormulaVariables = {
    ...baseVariables,
    pb: proficiency,
  };
  const safeRoll = (base: number, adjustment: RollAdjustment) => {
    try {
      return rollTotal(base, adjustment, formulaVariables);
    } catch {
      return (
        base +
        Math.floor(proficiency * adjustment.proficiency) +
        Number(adjustment.bonus || 0)
      );
    }
  };
  const checkValue = (ability: AbilityKey) =>
    safeRoll(abilityMod(ability), character.checks[ability]);
  const saveValue = (ability: AbilityKey) =>
    safeRoll(abilityMod(ability), character.saves[ability]);
  const backgroundOptions = useMemo(
    () => resourcesByTypeForRuleset(packs, "background", character.ruleset),
    [packs, character.ruleset],
  );
  const selectedBackground = backgroundOptions.find(
    (entry) => entry.id === character.origin.backgroundResourceId,
  );
  const backgroundGrants = resourceBackgroundGrants(selectedBackground);
  const backgroundGrantedSkills = new Set<SkillKey>(
    backgroundGrants?.skills || [],
  );
  const effectiveSkillAdjustment = (key: SkillKey): RollAdjustment => {
    const stored = character.skills[key];
    if (stored.proficiency === 0 && backgroundGrantedSkills.has(key))
      return { ...stored, proficiency: 1 };
    return stored;
  };
  const skillValue = (key: SkillKey) => {
    const ability =
      skillMeta.find((item) => item.key === key)?.ability || "str";
    return safeRoll(abilityMod(ability), effectiveSkillAdjustment(key));
  };
  const armorClass =
    equipmentStats.armorClass +
    safeBonus(character.combat.armorClassAdjustment, formulaVariables);
  const initiative = safeRoll(
    abilityMod("dex") + equipmentStats.initiative,
    character.combat.initiative,
  );
  const passivePerception = 10 + skillValue("perception");
  const maxHp = equipmentStats.maxHp;
  const classOptions = useMemo(
    () => resourcesByTypeForRuleset(packs, "class", character.ruleset),
    [packs, character.ruleset],
  );
  const subclassOptions = useMemo(() => resourcesByType(packs, "subclass"), [packs]);
  const raceOptions = useMemo(
    () => resourcesByTypeForRuleset(packs, "race", character.ruleset),
    [packs, character.ruleset],
  );
  const spellOptions = useMemo(() => resourcesByType(packs, "spell"), [packs]);
  const selectedRace = raceOptions.find(
    (entry) => entry.id === character.origin.raceResourceId,
  );
  const selectedRaceData = raceResourceData(selectedRace);
  const selectedSubrace = selectedRaceData?.subraces.find(
    (entry) => entry.id === character.origin.subraceId,
  );
  const classSummary = useMemo(
    () =>
      character.classes.map((selection) => {
        const resource = classOptions.find(
          (entry) => entry.id === selection.classResourceId,
        );
        const data = classResourceData(resource);
        const subclassLevel = subclassLevelForClass(data);
        const availableSubclasses = effectiveSubclassesForClass(
          resource,
          subclassOptions,
        );
        const subclass =
          selection.level >= subclassLevel
            ? availableSubclasses.find((entry) => entry.id === selection.subclassId)
            : undefined;
        const spellcasting = spellcastingFeatureForClass(
          data,
          subclass,
          selection.level,
        );
        return {
          selection,
          resource,
          data,
          subclass,
          availableSubclasses,
          missingSource: Boolean((selection.classResourceId && !data) ||
            (selection.subclassId && !subclass)),
          subclassLevel,
          spellcasting,
        };
      }),
    [character.classes, classOptions, subclassOptions],
  );
  // Older saves can have an ordinary hand-picked spell in place of a subclass grant.
  // Repair only matching rows here. A temporarily disabled pack must never erase spells.
  useEffect(() => {
    for (const { selection, resource, subclass } of classSummary) {
      if (!subclass?.expandedSpells.length) continue;
      const source = character.spellSources.find(s => s.id === "auto-class-" + selection.id);
      if (!source?.spells.some(s => s.resourceId && !s.alwaysPrepared)) continue;
      const grants = resolveExpandedSpellResources(
        subclass.expandedSpells.filter(g => g.alwaysPrepared && g.level <= selection.level),
        subclass, resource, spellOptions,
      );
      const ids = new Set(grants.map(g => g.resource.id));
      if (!source.spells.some(s => s.resourceId && !s.alwaysPrepared && ids.has(s.resourceId))) continue;
      setCharacter(current => {
        if (current.spellSources !== character.spellSources) return current;
        const next = structuredClone(current.spellSources);
        const target = next.find(s => s.id === source.id)!;
        for (const spell of target.spells) {
          if (spell.resourceId && ids.has(spell.resourceId))
            markGrantedSpell(spell, "subclass-spells-" + selection.id);
        }
        return { ...current, spellSources: next };
      });
    }
  }, [character.spellSources, classSummary, spellOptions]);

  const counterContext: CounterRuleContext = useMemo(
    () => ({
      abilityModifiers: Object.fromEntries(
        abilityMeta.map(({ key }) => [key, modifier(character.abilities[key])]),
      ) as CounterRuleContext["abilityModifiers"],
      proficiencyBonus: proficiency,
      characterLevel: totalLevel,
      classLevels: classSummary.reduce<Record<string, number>>((levels, summary) => {
        if (summary.data?.classKey)
          levels[summary.data.classKey] =
            (levels[summary.data.classKey] || 0) + summary.selection.level;
        return levels;
      }, {}),
    }),
    [character.abilities, classSummary, proficiency, totalLevel],
  );
  const weaponAttacks = derivedWeaponAttacks(character, counterContext, classSummary.map(c => c.data?.classKey));
  const weightSummary = inventoryWeightSummary(character);
  const ledgerTotals = ledgerSummary(character.ledger);
  const spellDcCandidates = character.spellSources.map(
    (source) =>
      8 +
      proficiency +
      abilityMod(source.ability) +
      safeBonus(source.dcAdjustment, formulaVariables),
  );
  const diceExportInput: DiceExportInput = {
    name: character.identity.name,
    totalLevel,
    abilities: character.abilities,
    saveProficient: Object.fromEntries(
      abilityMeta.map(({ key }) => [key, character.saves[key].proficiency > 0]),
    ) as DiceExportInput["saveProficient"],
    hpCurrent: character.combat.hp.current,
    hpMax: equipmentStats.maxHp,
    hpTemporary: character.combat.hp.temporary,
    proficiencyBonus: proficiency,
    armorClass,
    spellDc: spellDcCandidates.length
      ? Math.max(...spellDcCandidates)
      : 8 + proficiency,
    passivePerception,
    hitDiceCurrent: remainingHitDice(character),
    hitDiceMax: totalHitDice(character),
    hitDiceLabel:
      [...new Set(character.combat.hitDicePools.map((pool) => pool.die))]
        .map((die) => `D${die}`)
        .join("/") || "D8",
    skills: skillMeta.map(({ key }) => ({
      key,
      total: skillValue(key),
      proficiency: effectiveSkillAdjustment(key).proficiency,
    })),
  };
  const copyDiceExport = async (target: "seal" | "li") => {
    const text =
      target === "seal"
        ? sealDiceCommand(diceExportInput)
        : liDiceText(diceExportInput);
    try {
      await navigator.clipboard.writeText(text);
      notify(target === "seal" ? "海豹骰指令已复制" : "梨骰录卡文本已复制");
    } catch {
      notify("复制失败，请展开“查看导出内容”手动复制");
    }
  };
  const automaticCounters = useMemo(() => {
    const counters: ResourceCounter[] = [];
    const addFeatureCounters = (
      scope: string,
      source: string,
      features: Parameters<typeof countersGrantedByFeatures>[2],
      availableLevel: number,
    ) => counters.push(
      ...countersGrantedByFeatures(
        scope,
        source,
        features,
        availableLevel,
        counterContext,
      ),
    );
    if (selectedRaceData)
      addFeatureCounters(
        "race",
        selectedRace?.name || "种族",
        selectedRaceData.features,
        totalLevel,
      );
    if (selectedSubrace)
      addFeatureCounters(
        `subrace:${selectedSubrace.id}`,
        selectedSubrace.name,
        selectedSubrace.features,
        totalLevel,
      );
    for (const summary of classSummary) {
      if (summary.data)
        addFeatureCounters(
          `class:${summary.selection.id}`,
          summary.resource?.name || "职业",
          summary.data.features,
          summary.selection.level,
        );
      if (summary.subclass)
        addFeatureCounters(
          `subclass:${summary.selection.id}:${summary.subclass.id}`,
          summary.subclass.name,
          summary.subclass.features,
          summary.selection.level,
        );
    }
    return counters;
  }, [classSummary, counterContext, selectedRace, selectedRaceData, selectedSubrace, totalLevel]);
  useEffect(() => {
    setCharacter((current) => {
      const existingAutomatic = new Map(
        current.counters
          .filter((counter) => counter.sourceRef?.startsWith("auto-counter:"))
          .map((counter) => [counter.id, counter]),
      );
      const manual = current.counters.filter(
        (counter) => !counter.sourceRef?.startsWith("auto-counter:"),
      );
      const nextAutomatic = automaticCounters.map((counter) => ({
        ...counter,
        current: existingAutomatic.get(counter.id)?.current ?? counter.current,
      }));
      const next = [...manual, ...nextAutomatic];
      if (JSON.stringify(next) === JSON.stringify(current.counters)) return current;
      return { ...current, counters: next, updatedAt: new Date().toISOString() };
    });
  }, [automaticCounters]);
  const hasDawnRecovery =
    character.counters.some((counter) =>
      counter.recoveries.some((recovery) => recovery.trigger === "dawn"),
    ) ||
    character.spellSources.some((source) =>
      source.spells.some(
        (spell) => spell.freeUsesMax > 0 && spell.freeUsesRecovery === "dawn",
      ),
    );
  const sharedSlotMax = sharedSlotMaximums(character.spellSources);
  const spellPointsMax = spellPointMaximum(character.spellSources);
  const effectiveCasterLevel = combinedCasterLevel(character.spellSources);
  const raceDisplay = selectedRace?.name || "种族";
  const classDisplay = classSummary
    .map(
      ({ selection, resource }) =>
        `${resource?.name || "职业"} ${selection.level}`,
    )
    .join(" / ");
  const subclassDisplay = classSummary
    .map(({ subclass }) => subclass?.name)
    .filter(Boolean)
    .join(" / ");
  const raceGrantedFeatures: SheetEntry[] = [
    ...(selectedRaceData?.features || [])
      .filter((feature) => feature.level <= totalLevel)
      .map((feature) => ({
        id: feature.id,
        name: feature.name,
        description: feature.description,
        source: selectedRace?.name || "种族",
        resourceId: feature.id,
        sortLevel: feature.level,
      })),
    ...(selectedSubrace?.features || [])
      .filter((feature) => feature.level <= totalLevel)
      .map((feature) => ({
        id: feature.id,
        name: feature.name,
        description: feature.description,
        source: `${selectedRace?.name || "种族"} · ${selectedSubrace!.name}`,
        resourceId: feature.id,
        sortLevel: feature.level,
      })),
  ];
  const backgroundGrantedFeatures: SheetEntry[] = backgroundGrants?.featureName
    ? [
        {
          id: `background-feature-${selectedBackground?.id || "none"}`,
          name: backgroundGrants.featureName,
          description: backgroundGrants.featureDescription,
          source: `${selectedBackground?.name || "背景"} · 背景特性`,
          resourceId: selectedBackground?.id,
          sortLevel: 0,
        },
      ]
    : [];
  const backgroundFeatEntries: SheetEntry[] = (() => {
    if (!backgroundGrants?.featName || !selectedBackground) return [];
    const featResource = resourcesByTypeForRuleset(
      packs,
      "feat",
      character.ruleset,
    ).find(
      (entry) =>
        entry.name === backgroundGrants.featName ||
        entry.name.startsWith(backgroundGrants.featName),
    );
    return [
      {
        id: `background-feat-${selectedBackground.id}`,
        name: featResource?.name || backgroundGrants.featName,
        description:
          featResource?.description ||
          "背景授予的起源专长；书库中未找到同名专长资源，详见背景描述。",
        source: `${selectedBackground.name} · 背景`,
        resourceId: featResource?.id,
        sortLevel: 0,
      },
    ];
  })();
  const classGrantedFeatures = (selectionId: string) => {
    const summary = classSummary.find(
      ({ selection }) => selection.id === selectionId,
    );
    if (!summary) return [];
    const { selection, resource, data, subclass } = summary;
    return [
      ...(data?.features || [])
        .filter((feature) => feature.level <= selection.level)
        .map((feature) => ({
          id: `${selection.id}-${feature.id}`,
          name: feature.name,
          description: feature.description,
          source: `${resource?.name || "职业"} ${feature.level}级`,
          resourceId: feature.id,
          sortLevel: feature.level,
        })),
      ...(subclass?.features || [])
        .filter((feature) => feature.level <= selection.level)
        .map((feature) => ({
          id: `${selection.id}-${feature.id}`,
          name: feature.name,
          description: feature.description,
          source: `${subclass!.name} ${feature.level}级`,
          resourceId: feature.id,
          sortLevel: feature.level,
        })),
    ].sort(compareSheetEntries) as SheetEntry[];
  };

  const activeSpecialAbilityGrants = classSummary
    .flatMap(({ selection, data, subclass }) =>
      [
        ...(data?.features || []).filter(
          (feature) => feature.level <= selection.level,
        ),
        ...(subclass?.features || []).filter(
          (feature) => feature.level <= selection.level,
        ),
      ].flatMap((feature) =>
        (feature.specialAbilityGrants || []).map((grant) => ({
          grant,
          availableLevel: selection.level,
        })),
      ),
    )
    .filter(
      ({ grant }, index, grants) =>
        grants.findIndex((candidate) => candidate.grant.id === grant.id) ===
        index,
    );

  const updateClassSelection = (
    selectionId: string,
    patch: Partial<
      Pick<ClassSelection, "classResourceId" | "level" | "subclassId">
    >,
  ) => {
    const previous = classSummary.find(row => row.selection.id === selectionId);
    if (!previous) return;
    if (patch.level !== undefined) {
      if (!validClassLevel(patch.level) || previous.missingSource) return;
      if (patch.level < previous.selection.level && !window.confirm(
        "降低等级可能移除子职、法术和已记录的生命骰。确认降低等级？",
      )) return;
    }
    if (previous.missingSource && patch.classResourceId === undefined) return;
    const replacing = patch.classResourceId !== undefined &&
      patch.classResourceId !== previous.selection.classResourceId;
    const oldCasting = character.spellSources.find(s => s.id === "auto-class-" + selectionId);
    if (replacing && (oldCasting || previous.missingSource)) {
      const names = oldCasting?.spells.map(s => s.name) ?? [];
      const impact = names.length ? names.length + " 道法术（" +
        names.slice(0, 6).join("、") + (names.length > 6 ? "等" : "") + "）" : "原有施法记录";
      if (!window.confirm("更换职业将停用" + impact +
        "，保留在原职业下。换回并解锁施法时恢复，子职授予随所选子职重新计算。确认更换？")) return;
    }
    mutate((draft) => {
      const selection = draft.classes.find((item) => item.id === selectionId);
      if (!selection) return;
      const previousSharedMaximums = sharedSlotMaximums(draft.spellSources);
      const previousSpellPointMax = spellPointMaximum(draft.spellSources);
      const previousTotal =
        draft.classes.reduce((sum, item) => sum + item.level, 0) || 1;
      const followedStandardPb =
        draft.combat.proficiencyBonus === levelProficiency(previousTotal);
      const previousClass = selection.classResourceId;
      if (patch.classResourceId !== undefined) {
        selection.classResourceId = patch.classResourceId;
        selection.subclassId = "";
      }
      if (patch.level !== undefined)
        selection.level = patch.level;
      if (patch.subclassId !== undefined)
        selection.subclassId = patch.subclassId;

      const resource = classOptions.find(
        (entry) => entry.id === selection.classResourceId,
      );
      const data = classResourceData(resource);
      const subclassLevel = subclassLevelForClass(data);
      if (selection.level < subclassLevel) selection.subclassId = "";
      let pool = draft.combat.hitDicePools.find(
        (entry) => entry.sourceId === selection.id,
      );
      if (!pool) {
        pool = {
          id: createId("hd-pool"),
          sourceId: selection.id,
          sourceName: resource?.name || "职业",
          die: data?.hitDie || 8,
          count: selection.level,
          remaining: selection.level,
          rolls: [],
        };
        draft.combat.hitDicePools.push(pool);
      }
      const oldCount = pool.count;
      pool.sourceName = resource?.name || "职业";
      pool.die = data?.hitDie || pool.die || 8;
      pool.count = selection.level;
      pool.remaining = Math.min(
        selection.level,
        pool.remaining + Math.max(0, selection.level - oldCount),
      );
      pool.rolls = Array.from(
        { length: selection.level },
        (_, index) =>
          pool!.rolls[index] ??
          (index === 0 && draft.combat.hitDicePools[0] === pool
            ? pool!.die
            : Math.floor(pool!.die / 2) + 1),
      );

      const availableSubclasses = effectiveSubclassesForClass(resource, subclassOptions);
      const subclass = availableSubclasses.find((entry) => entry.id === selection.subclassId);
      const spellcasting = spellcastingFeatureForClass(
        data,
        subclass,
        selection.level,
      );
      const sourceId = `auto-class-${selection.id}`;
      const existing = switchCastingSource(draft, selection, previousClass, !!spellcasting);
      if (spellcasting) {
        const source: SpellSource = existing ?? {
          id: sourceId,
          sourceRef: selection.id,
          name: resource?.name || "职业施法",
          kind: spellcasting.mode === "pact" ? "pact" : "spellcasting",
          ability: spellcasting.ability,
          casterLevelMode: spellcasting.mode,
          casterLevel: selection.level,
          dcAdjustment: { bonus: 0, formula: "" },
          attackAdjustment: { bonus: 0, formula: "" },
          spells: [],
          pactSlotsCurrent: pactSlotProgression(selection.level).max,
        };
        const wasPactSource = source.kind === "pact";
        const previousPactMaximum = wasPactSource
          ? pactSlotProgression(source.casterLevel).max
          : 0;
        const pactSlotsWereFull =
          wasPactSource && source.pactSlotsCurrent >= previousPactMaximum;
        source.name = `${resource?.name || "职业"}${data?.spellbook ? " · 法术书" : subclass ? ` · ${subclass.name}` : ""}`;
        source.kind = spellcasting.mode === "pact" ? "pact" : "spellcasting";
        source.casterLevelMode = spellcasting.mode;
        source.casterLevel = selection.level;
        if (previousClass === selection.classResourceId && source.ability === previous.spellcasting?.ability)
          source.ability = spellcasting.ability;
        if (source.kind === "pact") {
          const nextPactMaximum = pactSlotProgression(source.casterLevel).max;
          source.pactSlotsCurrent =
            !wasPactSource || pactSlotsWereFull
              ? nextPactMaximum
              : Math.min(source.pactSlotsCurrent, nextPactMaximum);
        } else {
          source.pactSlotsCurrent = 0;
        }
        const grantedBy = `subclass-spells-${selection.id}`;
        const activeGrantedSpells = subclass
          ? resolveExpandedSpellResources(
              subclass.expandedSpells.filter(
                (definition) => definition.alwaysPrepared && definition.level <= selection.level,
              ),
              subclass,
              resource,
              spellOptions,
            )
          : [];
        reconcileGrantedSpells(source, grantedBy, activeGrantedSpells.map(g => g.resource));
        if (!existing) draft.spellSources.push(source);
      }
      const sourceChanged = replacing || !!oldCasting !== !!spellcasting;
      reconcileSharedSlotCurrents(draft, previousSharedMaximums, sourceChanged);
      reconcileSpellPointCurrent(draft, previousSpellPointMax, sourceChanged);
      const newTotal =
        draft.classes.reduce((sum, item) => sum + item.level, 0) || 1;
      draft.identity.level = newTotal;
      draft.identity.className = draft.classes
        .map(
          (item) =>
            classOptions.find((entry) => entry.id === item.classResourceId)
              ?.name || "职业",
        )
        .join(" / ");
      if (followedStandardPb)
        draft.combat.proficiencyBonus = levelProficiency(newTotal);
    });
  };

  const addClassSelection = () => {
    const selectionId = createId("class-selection");
    mutate((draft) => {
      draft.classes.push({
        id: selectionId,
        classResourceId: "",
        level: 1,
        subclassId: "",
      });
      draft.combat.hitDicePools.push({
        id: createId("hd-pool"),
        sourceId: selectionId,
        sourceName: "职业",
        die: 8,
        count: 1,
        remaining: 1,
        rolls: [5],
      });
      draft.identity.level = draft.classes.reduce(
        (sum, item) => sum + item.level,
        0,
      );
    });
  };

  const removeClassSelection = (selectionId: string) => {
    const stored = character.classes.find(c => c.id === selectionId)?.storedCasting ?? [];
    const sources = character.spellSources.filter(s => s.sourceRef === selectionId);
    if ((stored.length || sources.length) && !window.confirm(
      "移除该职业会同时删除其施法来源和 " + stored.length + " 份保留的施法记录。确认移除？",
    )) return;
    mutate((draft) => {
      if (draft.classes.length <= 1) return;
      const previousSharedMaximums = sharedSlotMaximums(draft.spellSources);
      const previousSpellPointMax = spellPointMaximum(draft.spellSources);
      draft.classes = draft.classes.filter((item) => item.id !== selectionId);
      draft.combat.hitDicePools = draft.combat.hitDicePools.filter(
        (pool) => pool.sourceId !== selectionId,
      );
      draft.spellSources = draft.spellSources.filter(
        (source) => source.sourceRef !== selectionId,
      );
      reconcileSharedSlotCurrents(draft, previousSharedMaximums);
      reconcileSpellPointCurrent(draft, previousSpellPointMax);
      draft.identity.level =
        draft.classes.reduce((sum, item) => sum + item.level, 0) || 1;
    });
  };

  const sheet: SheetViewModel = {
    character,
    editing,
    packs,
    setPacks,
    resetCharacter,
    setPage,
    mutate,
    notify,
    setIdentity,
    downloadJson,
    portraitInputRef,
    resourceImportRef,
    builtInPackIds,
    setModalType,
    setAdjustmentTarget,
    setCounterModalId,
    setShowHpModal,
    setShowSpellSourceModal,
    setPendingSpellSourceId,
    setPendingFeatureSectionRef,
    setPendingItemCategory,
    setPendingFeatCategory,
    setPendingSpecialAbilityGrant,
    totalLevel,
    proficiency,
    armorClass,
    initiative,
    passivePerception,
    maxHp,
    equipmentStats,
    equipmentEffectStateByKey,
    equipmentTargetActive,
    equippedArmorActive,
    counterContext,
    formulaVariables,
    abilityMod,
    checkValue,
    saveValue,
    skillValue,
    effectiveSkillAdjustment,
    safeBonus,
    weaponAttacks,
    weightSummary,
    ledgerTotals,
    diceExportInput,
    copyDiceExport,
    sharedSlotMax,
    spellPointsMax,
    effectiveCasterLevel,
    hasDawnRecovery,
    classOptions,
    raceOptions,
    backgroundOptions,
    selectedRace,
    selectedRaceData,
    selectedSubrace,
    selectedBackground,
    backgroundGrants,
    backgroundGrantedSkills,
    classSummary,
    raceDisplay,
    classDisplay,
    subclassDisplay,
    raceGrantedFeatures,
    backgroundGrantedFeatures,
    backgroundFeatEntries,
    classGrantedFeatures,
    activeSpecialAbilityGrants,
    updateClassSelection,
    addClassSelection,
    removeClassSelection,
  };

  const renderPage = () => {
    if (page === "overview") return <OverviewPage sheet={sheet} />;
    if (page === "character") return <CharacterPage sheet={sheet} />;
    if (page === "features") return <FeaturesPage sheet={sheet} />;
    if (page === "inventory") return <InventoryPage sheet={sheet} />;
    if (page === "spells") return <SpellsPage sheet={sheet} />;
    if (page === "companions") return <CompanionsPage sheet={sheet} />;
    if (page === "journal") return <JournalPage sheet={sheet} />;
    return <ResourcesPage sheet={sheet} />;
  };

  const renderAdjustmentModal = () => {
    if (!adjustmentTarget) return null;
    const target = adjustmentTarget;
    if (target.kind === "armorClass")
      return (
        <ArmorModal
          character={character}
          variables={formulaVariables}
          onClose={() => setAdjustmentTarget(null)}
          onSave={(value) => {
            mutate((draft) => {
              draft.combat.armorCategory = value.category;
              draft.combat.armorClass = value.base;
              draft.combat.armorMaxDex = value.maxDex;
              draft.combat.armorClassAdjustment = value.adjustment;
            });
            setAdjustmentTarget(null);
            notify("护甲等级配置已保存");
          }}
        />
      );
    let title = "数值配置";
    let baseLabel = "基础值";
    let baseValue = 0;
    let baseEditable = false;
    let allowProficiency = false;
    let adjustment: BonusAdjustment | RollAdjustment = {
      bonus: 0,
      formula: "",
    };
    let variables = formulaVariables;
    const targetKey = "key" in target ? target.key : "";

    if (target.kind === "proficiency") {
      title = "熟练加值";
      baseLabel = "基础 PB";
      baseValue = character.combat.proficiencyBonus;
      baseEditable = true;
      adjustment = character.combat.proficiencyBonusAdjustment;
      variables = baseVariables;
    } else if (target.kind === "initiative") {
      title = "先攻检定";
      baseLabel = "DEX 调整值";
      baseValue = abilityMod("dex");
      allowProficiency = true;
      adjustment = character.combat.initiative;
    } else if (target.kind === "check") {
      const ability = abilityMeta.find(
        (item) => item.key === (targetKey as AbilityKey),
      )!;
      title = `${ability.label}属性检定`;
      baseLabel = `${ability.abbr} 调整值`;
      baseValue = abilityMod(ability.key);
      allowProficiency = true;
      adjustment = character.checks[ability.key];
    } else if (target.kind === "save") {
      const ability = abilityMeta.find(
        (item) => item.key === (targetKey as AbilityKey),
      )!;
      title = `${ability.label}豁免检定`;
      baseLabel = `${ability.abbr} 调整值`;
      baseValue = abilityMod(ability.key);
      allowProficiency = true;
      adjustment = character.saves[ability.key];
    } else {
      const skill = skillMeta.find(
        (item) => item.key === (targetKey as SkillKey),
      )!;
      title = `${skill.label}技能检定`;
      baseLabel = `${abilityMeta.find((item) => item.key === skill.ability)?.abbr} 调整值`;
      baseValue = abilityMod(skill.ability);
      allowProficiency = true;
      adjustment = character.skills[skill.key];
    }

    const saveAdjustment = (
      next: BonusAdjustment | RollAdjustment,
      nextBase: number,
    ) => {
      mutate((draft) => {
        if (target.kind === "armorClass") {
          draft.combat.armorClass = nextBase;
          draft.combat.armorClassAdjustment = next as BonusAdjustment;
        } else if (target.kind === "proficiency") {
          draft.combat.proficiencyBonus = nextBase;
          draft.combat.proficiencyBonusAdjustment = next as BonusAdjustment;
        } else if (target.kind === "initiative")
          draft.combat.initiative = next as RollAdjustment;
        else if (target.kind === "check")
          draft.checks[target.key] = next as RollAdjustment;
        else if (target.kind === "save")
          draft.saves[target.key] = next as RollAdjustment;
        else if (target.kind === "skill")
          draft.skills[target.key] = next as RollAdjustment;
      });
      setAdjustmentTarget(null);
      notify(`${title}配置已保存`);
    };
    return (
      <AdjustmentModal
        key={`${target.kind}-${targetKey}`}
        title={title}
        baseLabel={baseLabel}
        baseValue={baseValue}
        baseEditable={baseEditable}
        adjustment={adjustment}
        allowProficiency={allowProficiency}
        allowPbVariable={target.kind !== "proficiency"}
        variables={variables}
        onClose={() => setAdjustmentTarget(null)}
        onSave={saveAdjustment}
      />
    );
  };

  const pendingSpellSource = character.spellSources.find(
    (source) => source.id === pendingSpellSourceId,
  );
  const pendingClassContext = pendingSpellSource?.sourceRef
    ? classSummary.find(
        ({ selection }) => selection.id === pendingSpellSource.sourceRef,
      )
    : undefined;
  const entryModalContextLabel =
    modalType === "feature"
      ? pendingFeatureSectionRef === "race"
        ? selectedRace?.name || "种族"
        : pendingFeatureSectionRef === "other"
          ? "其它"
          : classSummary.find(
              ({ selection }) => selection.id === pendingFeatureSectionRef,
            )?.resource?.name || "职业"
      : modalType === "feat"
        ? pendingFeatCategory || undefined
        : modalType === "specialAbility"
          ? pendingSpecialAbilityGrant?.label
          : modalType === "item"
            ? itemCategoryMeta.find(
                (category) => category.key === pendingItemCategory,
              )?.label
            : modalType === "spell"
              ? pendingSpellSource?.name
              : undefined;
  const entryOptionFilter = (entry: ResourceEntry) => {
    const matchesCharacterRuleset = resourceRuleset(entry) === character.ruleset;
    if (modalType === "feature") {
      const parentId = resourceParentId(entry);
      if (pendingFeatureSectionRef === "race")
        return [selectedRace?.id, selectedSubrace?.id]
          .filter(Boolean)
          .includes(parentId);
      if (pendingFeatureSectionRef === "other")
        return !parentId && matchesCharacterRuleset;
      const context = classSummary.find(
        ({ selection }) => selection.id === pendingFeatureSectionRef,
      );
      return [context?.resource?.id, context?.subclass?.id]
        .filter(Boolean)
        .includes(parentId);
    }
    if (modalType === "item" && pendingItemCategory)
      return matchesCharacterRuleset && resourceItemCategory(entry) === pendingItemCategory;
    if (modalType === "feat" && pendingFeatCategory)
      return matchesCharacterRuleset && resourceFeatCategory(entry) === pendingFeatCategory;
    if (modalType === "specialAbility" && pendingSpecialAbilityGrant) {
      const grantOptions = resourcesByType(packs, "specialAbility").filter(
        (candidate) =>
          resourceSpecialAbilityGrantId(candidate) === pendingSpecialAbilityGrant.id,
      );
      const preferredKeys = new Set(
        preferResourcesByRuleset(grantOptions, character.ruleset).map(
          (candidate) => `${candidate.packId || ""}:${candidate.id}`,
        ),
      );
      return (
        preferredKeys.has(`${entry.packId || ""}:${entry.id}`) &&
        resourceSpecialAbilityGrantId(entry) ===
          pendingSpecialAbilityGrant.id &&
        resourceSortLevel(entry) <=
          (activeSpecialAbilityGrants.find(
            ({ grant }) => grant.id === pendingSpecialAbilityGrant.id,
          )?.availableLevel || 0)
      );
    }
    if (modalType === "spell" && pendingSpellSource) {
      if (
        pendingSpellSource.spells.some((spell) => spell.resourceId === entry.id)
      )
        return false;
      if (!pendingClassContext) return matchesCharacterRuleset;
      const { selection, resource, data, subclass, spellcasting } =
        pendingClassContext;
      const classNames = new Set(
        spellcasting?.spellListClassNames?.length
          ? spellcasting.spellListClassNames
          : resource
            ? [resource.name]
            : [],
      );
      for (const expansion of data?.spellListExpansion || [])
        if (expansion.level <= selection.level)
          expansion.classNames.forEach((className) =>
            classNames.add(className),
          );
      const expandedIds = new Set(
        subclass
          ? resolveExpandedSpellResources(
              subclass.expandedSpells.filter((definition) => definition.level <= selection.level),
              subclass,
              resource,
              spellOptions,
            ).map(({ resource: spellResource }) => spellResource.id)
          : [],
      );
      const spellLevel = Number(entry.data?.level || 0);
      const sameRuleset = resourceRuleset(entry) === resourceRuleset(resource);
      return (
        spellLevel <= maximumSpellLevel(pendingSpellSource) &&
        (expandedIds.has(entry.id) ||
          (sameRuleset &&
            resourceSpellClasses(entry).some((className) =>
              classNames.has(className),
            )))
      );
    }
    return matchesCharacterRuleset;
  };

  if (conflict) return (
    <main className="storage-alert write-conflict" role="alert">
      <strong>其他页面已更新角色或书库，本页已暂停保存。</strong>
      <p>新数据没有被覆盖。可以先导出本页角色和书库。重新载入后将放弃本页未保存的修改。</p>
      <button onClick={exportCharacter}>导出当前角色</button>
      {!!packs.length && <button onClick={() => downloadJson("pcsheet-resource-library.json", {
        schema: LIBRARY_SCHEMA, packs,
      })}>导出本页书库</button>}
      <button onClick={() => window.location.reload()}>重新载入最新数据</button>
    </main>
  );

  return (
    <div className="app-shell" inert={historyBusy} aria-busy={historyBusy}>
      {saveError && <div role="alert" className="storage-alert">
        {saveError}
        <button onClick={() => { lastScheduled.current = null; setRetry((n) => n + 1); }}>重试保存</button>
        <button onClick={exportCharacter}>导出当前角色</button>
      </div>}
      <header className="app-toolbar">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="book" size={22} />
          </span>
          <div>
            <strong>D&D5E 半自动角色卡</strong>
            <small>{editionName} · v{appVersion}</small>
          </div>
        </div>
        <div className="toolbar-status">
          <span className={`status-dot ${editing ? "editing" : ""}`} />
          {saveError ? "修改未保存" : editing ? "编辑模式 · 自动保存" : "游玩模式 · 构筑数据已锁定"}
        </div>
        <div className="toolbar-actions">
          <ToolbarButton
            icon={editing ? "lock" : "edit"}
            primary={!editing}
            disabled={historyBusy}
            onClick={() => void toggleEditing()}
          >
            {historyBusy && editing ? "提交中" : editing ? "完成编辑" : "编辑"}
          </ToolbarButton>
          <ToolbarButton
            icon="history"
            disabled={historyBusy}
            onClick={() => void openHistory()}
          >
            历史版本
          </ToolbarButton>
          <ToolbarButton icon="download" disabled={historyBusy} onClick={exportCharacter}>
            导出
          </ToolbarButton>
          <ToolbarButton icon="print" disabled={historyBusy} onClick={() => window.print()}>
            打印
          </ToolbarButton>
          <ToolbarButton
            icon="upload"
            disabled={historyBusy}
            onClick={() => characterImportRef.current?.click()}
          >
            导入
          </ToolbarButton>
          <ToolbarButton
            icon="reset"
            danger
            disabled={historyBusy}
            onClick={() => void resetCharacter()}
          >
            恢复默认
          </ToolbarButton>
        </div>
      </header>

      <dialog ref={licenseDialog} className="license-dialog" aria-labelledby="license-title">
        <form method="dialog">
          <h2 id="license-title">PCSheet · 许可与署名</h2>
          <button type="submit" autoFocus>关闭</button>
        </form>
        <p>Copyright © 2026 PCSheet contributors。原创程序和文档可按 GNU GPL 第 3 版条款修改和再分发，不提供任何担保。</p>
        <p>自 0.9.0-beta.5 起仅适用第 3 版（GPL-3.0-only）。SRD 5.1 与 5.2.1 的选编数据及中文译文按 CC BY 4.0 提供，已重排和摘要。其他第三方内容适用各自条款。</p>
        <p>{editionName === "公开版"
          ? "对应源码见同版本分发包中的 PCSheet-Public 目录，或同一下载位置提供的源码包。"
          : "本地版含第三方内容，请勿打包分发。"} 下方为 LICENSE、NOTICE 和依赖许可全文。</p>
        <pre tabIndex={0}>{document.getElementById("license-notices")?.textContent}</pre>
      </dialog>
      <main className="book-stage">
        <div className="book-cover" />
        <div className="binder-rings" aria-hidden="true">
          {Array.from({ length: 9 }, (_, index) => (
            <i key={index} />
          ))}
        </div>
        <nav className="bookmarks" aria-label="角色卡页面">
          {pages.map((item, index) => (
            <button
              key={item.key}
              type="button"
              className={page === item.key ? "active" : ""}
              style={{ "--tab-index": index } as React.CSSProperties}
              onClick={() => setPage(item.key)}
              title={item.label}
            >
              <Icon name={item.icon} size={17} />
              <span>{item.short}</span>
            </button>
          ))}
        </nav>
        <article className={`paper-page page-${page}`}>
          {renderPage()}
          <footer className="page-footer">
            <span>{editionName} · v{appVersion}</span>
            <button type="button" className="license-link" onClick={() => licenseDialog.current?.showModal()}>
              GPLv3 许可
            </button>
            <span>
              {pages.findIndex((item) => item.key === page) + 1} /{" "}
              {pages.length}
            </span>
          </footer>
        </article>
      </main>

      <input
        ref={characterImportRef}
        hidden
        type="file"
        accept="application/json,.json"
        onChange={importCharacter}
      />
      <input
        ref={resourceImportRef}
        hidden
        type="file"
        multiple
        accept="application/json,.json"
        onChange={importResourcePack}
      />
      <input
        ref={portraitInputRef}
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={uploadPortrait}
      />
      {modalType && (
        <EntryLibraryModal
          type={modalType}
          packs={packs}
          contextLabel={entryModalContextLabel}
          optionFilter={entryOptionFilter}
          customData={
            pendingItemCategory
              ? { itemCategory: pendingItemCategory }
              : pendingFeatCategory
                ? { category: pendingFeatCategory }
                : pendingSpecialAbilityGrant
                  ? { grantId: pendingSpecialAbilityGrant.id }
                  : undefined
          }
          indexByLevel={modalType === "spell"}
          allowCustom={!pendingClassContext}
          onClose={closeEntryModal}
          onSubmit={addCustomEntry}
        />
      )}
      {counterModalId !== null && (
        <CounterModal
          key={counterModalId || "new-counter"}
          counter={character.counters.find((counter) => counter.id === counterModalId)}
          context={counterContext}
          onClose={() => setCounterModalId(null)}
          onSave={(counter) => {
            mutate((draft) => {
              const index = draft.counters.findIndex((item) => item.id === counter.id);
              if (index >= 0) draft.counters[index] = counter;
              else draft.counters.push(counter);
            });
            setCounterModalId(null);
            notify(`已保存「${counter.name}」`);
          }}
        />
      )}
      {showHpModal && (
        <HpCalculationModal
          character={character}
          equipmentBonus={equipmentStats.maxHp - calculateMaxHp(character)}
          onClose={() => setShowHpModal(false)}
          onSave={(hp, pools) => {
            mutate((draft) => {
              draft.combat.hp = hp;
              draft.combat.hitDicePools = pools;
              const nextMax = equipmentDerivedStats(draft, equipmentRuleContext).maxHp;
              draft.combat.hp.current = Math.min(
                draft.combat.hp.current,
                nextMax,
              );
            });
            setShowHpModal(false);
            notify("生命值计算已更新");
          }}
        />
      )}
      {showSpellSourceModal && (
        <SpellSourceModal
          onClose={() => setShowSpellSourceModal(false)}
          onSubmit={(source) => {
            mutate((draft) => {
              draft.spellSources.push(source);
            });
            setShowSpellSourceModal(false);
            notify(`已建立「${source.name}」`);
          }}
        />
      )}
      {showHistoryModal && (
        <HistoryModal
          revisions={revisions}
          heads={revisionHeads}
          currentCharacterId={character.id}
          loading={historyLoading}
          busy={historyBusy}
          onClose={() => setShowHistoryModal(false)}
          onRestore={restoreRevision}
          onDelete={removeRevision}
        />
      )}
      {renderAdjustmentModal()}
      {toast && (
        <div className="toast">
          <Icon name="check" size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
