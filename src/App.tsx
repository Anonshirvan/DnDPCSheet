/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.9. */
import { LIBRARY_SCHEMA } from "./schema";
import { conflictEvent } from "./database";
import { version as appVersion } from "../package.json";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import "./App.css";
import {
  abilityMeta,
  createDefaultCharacter,
  createId,
  hitDieRolls,
  levelProficiency,
  modifier,
  originSpeed,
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
  sameCharacterContent,
  replaceCharacter,
} from "./history";
import {
  classSpellGrants,
  findResource,
  isLegacyChoice,
  mergePacks,
  readResourceFiles,
  resourceOptionKey,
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
import { createWriteQueue, saveCharacter, saveLibrary } from "./storage";
import type { SheetState } from "./storage";
import { jsonArchiveBlob, liDiceText, readArchive, sealDiceCommand } from "./export";
import type { DiceExportInput } from "./export";
import {
  abilityTotals,
  armorClassResult,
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
  spellSelectionStats,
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
  matchesSpell,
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
import { CharacterOutput } from "./ui/character-output";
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
  ResourcePack,
  ResourceType,
  RollAdjustment,
  SheetEntry,
  SpecialAbilityGrantDefinition,
  SkillKey,
  SpellSource,
} from "./types";

class ImportCancelled extends Error {}

function App({ initial }: { initial: SheetState }) {
  const [page, setPage] = useState<PageKey>("overview");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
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
  const outputDialog = useRef<HTMLDialogElement>(null);
  const editStart = useRef<CharacterData | null>(null);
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
      if (next === committedPacks.current) return;
      await saveLibrary(next);
      committedPacks.current = next;
      showPacks(next);
    }), [enqueue]);

  const importBooks = useCallback(async (inputs: unknown[]) => {
    let imports: ResourcePack[] = [];
    await commitPacks(current => {
      // Compare inside the write queue so a second import sees the first one's result.
      imports = readResourceFiles(inputs, current);
      const merged = mergePacks(current, imports);
      const changes = current.flatMap((prior, index) => {
        const next = merged[index];
        if (prior === next) return [];
        const state = prior.enabled === next.enabled ? "" : next.enabled ? " · 将启用" : " · 将停用";
        return [prior.name + "（" + prior.id + "） " + prior.version + " → " + next.version +
          "，" + prior.entries.length + " → " + next.entries.length + " 条" + state];
      });
      if (changes.length) {
        const preview = changes.slice(0, 8).join("\n") +
          (changes.length > 8 ? "\n另有 " + (changes.length - 8) + " 本" : "");
        if (!window.confirm("本次导入会整本替换 " + changes.length + " 本同 ID 的书，可能覆盖较新版本或本地修改。\n" +
          preview + "\n确认导入整批文件？取消将保留当前书库。"))
          throw new ImportCancelled("已取消导入，书库未更改。");
      }
      return changes.length || merged.length !== current.length ? merged : current;
    });
    return imports;
  }, [commitPacks]);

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
    editStart.current = null;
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
      editStart.current = character;
      setEditing(true);
      notify("编辑模式已开启");
      return;
    }

    setHistoryBusy(true);
    try {
      if (editStart.current && sameCharacterContent(editStart.current, character) && !saveError) {
        editStart.current = null;
        setEditing(false);
        notify("角色内容没有变化，未新增版本");
        return;
      }
      const revision = await enqueue(() => saveCharacterRevision(character, "edit-commit"));
      editStart.current = null;
      showCommitted({ ...character });
      setEditing(false);
      notify(revision ? "编辑已完成，已保存历史版本" : "角色内容与当前版本一致，未新增版本");
    } catch {
      notify("历史版本未提交，已保留编辑状态。请检查存储空间。");
    } finally {
      setHistoryBusy(false);
    }
  };

  const restoreRevision = async (revision: CharacterRevision) => {
    if (
      !sameCharacterContent(character, revision.character) && !window.confirm(
        `恢复「${revision.characterName}」在 ${formatRevisionTime(revision.createdAt)} 的版本？`,
      )
    )
      return;

    setHistoryBusy(true);
    try {
      const next = await enqueue(() => replaceCharacter(character, {
        reason: "before-restore", characterId: revision.characterId, revisionId: revision.id,
      }));
      setShowHistoryModal(false);
      if (next === character) {
        notify("当前内容与所选版本一致，未新增版本");
        return;
      }
      showCommitted(next);
      setEditing(false);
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
        const imports = await importBooks([typeof input === "string" ? JSON.parse(input) : input]);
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
  }, [packs, importBooks]);

  const mutate = (recipe: (draft: CharacterData) => void) => {
    setCharacter((current) => {
      const next = structuredClone(current);
      recipe(next);
      if (next.combat.hp.current === current.combat.hp.current) reconcileHp(next);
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
  const downloadFile = (filename: string, blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const downloadJson = (filename: string, data: unknown) =>
    downloadFile(filename, new Blob([JSON.stringify(data)], { type: "application/json;charset=utf-8" }));
  const exportCharacter = () => {
    const payload: CharacterExport = {
      app: "PCSheet",
      exportedAt: new Date().toISOString(),
      character,
    };
    try {
      downloadFile(`${character.identity.name || "未命名角色"}.pcsheet.json`, jsonArchiveBlob(payload));
      notify("角色档案已导出");
    } catch (error) {
      // The conflict screen replaces the app shell, including its toast.
      window.alert("未导出角色。请勿关闭本页。\n" + (error instanceof Error ? error.message : "请检查浏览器下载设置。"));
    }
  };
  const resetCharacter = async (ruleset = character.ruleset) => {
    const switching = ruleset !== character.ruleset;
    const blank = createDefaultCharacter(ruleset);
    if (!switching && sameCharacterContent(character, blank, true)) {
      notify("已是默认角色，未新增版本");
      return;
    }
    if (!window.confirm(switching
      ? "切换规则会重建空白角色，当前角色将备份到历史版本。继续吗？"
      : "恢复空白角色卡？当前角色将备份到历史版本。")) return;
    setHistoryBusy(true);
    try {
      const next = await enqueue(() => replaceCharacter(character, {
        reason: "before-reset", next: blank,
      }));
      showCommitted(next);
      if (!switching) setEditing(false);
      else if (editing) editStart.current = next;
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
      const next = await readArchive(file);
      if (sameCharacterContent(character, next)) {
        notify("档案与当前角色一致，未替换或新增版本");
        return;
      }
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
      const imports = await importBooks(inputs);
      notify(`已导入 ${imports.length} 个资源包，共 ${imports.reduce((sum, pack) => sum + pack.entries.length, 0)} 条`);
    } catch (error) {
      if (error instanceof ImportCancelled) notify(error.message);
      else notify(`导入失败，书库未更改。${error instanceof Error ? error.message : "请检查文件和可用空间"}`);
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
  const addEntry = (draft: CharacterData, entry: ResourceEntry) => {
    const base = sheetEntryFromResource(
      entry,
      pendingFeatureSectionRef || undefined,
    );
    if (entry.type === "feature") draft.features.push(base);
    if (entry.type === "feat") {
      const improvement = entry.data?.abilityScoreImprovement === true || entry.name.trim() === "属性值提升";
      draft.feats.push({
        ...base,
        category: pendingFeatCategory || resourceFeatCategory(entry),
        prerequisiteLevel: resourceSortLevel(entry) || (improvement ? 4 : 0),
        ...(improvement && { abilityIncreases: ["", ""] }),
      });
    }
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
  };
  const closeEntryModal = () => {
    setModalType(null);
    setPendingSpellSourceId(null);
    setPendingFeatureSectionRef(null);
    setPendingItemCategory(null);
    setPendingFeatCategory(null);
    setPendingSpecialAbilityGrant(null);
  };
  const { scores, cappedFeats } = useMemo(() => abilityTotals(character), [character]);
  const abilityMod = (key: AbilityKey) => modifier(scores[key]);
  const totalLevel =
    character.classes.reduce((sum, selection) => sum + selection.level, 0) || 1;
  const classOptions = useMemo(
    () => resourcesByTypeForRuleset(packs, "class", character.ruleset),
    [packs, character.ruleset],
  );
  const equipmentContextFor = (
    sheet: CharacterData,
    abilities = abilityTotals(sheet).scores,
    level = sheet.classes.reduce((sum, item) => sum + item.level, 0) || 1,
  ): CounterRuleContext => ({
    abilityModifiers: Object.fromEntries(
      abilityMeta.map(({ key }) => [key, modifier(abilities[key])]),
    ) as CounterRuleContext["abilityModifiers"],
    proficiencyBonus: Number.isFinite(sheet.combat.proficiencyBonus)
      ? sheet.combat.proficiencyBonus : levelProficiency(level),
    characterLevel: level,
    classLevels: sheet.classes.reduce<Record<string, number>>((levels, selection) => {
      const resource = findResource(classOptions, selection.classResourceId, selection.classPackId);
      const classKey = classResourceData(resource)?.classKey;
      if (classKey) levels[classKey] = (levels[classKey] || 0) + selection.level;
      return levels;
    }, {}),
  });
  const equipmentRuleContext = equipmentContextFor(character, scores, totalLevel);
  const equipmentStats = equipmentDerivedStats(character, equipmentRuleContext);
  const equipmentEffectStateByKey = new Map(
    equipmentStats.effectStates.map((state) => [state.key, state]),
  );
  const equipmentTargetActive = (target: string) =>
    character.inventory.some((item) => item.effects.some((effect) =>
      effect.target === target && equipmentEffectStateByKey.get(`${item.id}:${effect.id}`)?.active));
  const equippedArmorActive = equipmentStats.armorSource !== undefined;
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
  const backgroundOptions = useMemo(
    () => resourcesByTypeForRuleset(packs, "background", character.ruleset),
    [packs, character.ruleset],
  );
  const selectedBackground = backgroundOptions.find(
    (entry) => entry.id === character.origin.backgroundResourceId &&
      (!character.origin.backgroundPackId || entry.packId === character.origin.backgroundPackId),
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
  const armorClass = armorClassResult(equipmentStats, character.combat.armorClassAdjustment, formulaVariables).total;
  const initiative = safeRoll(
    abilityMod("dex") + equipmentStats.initiative,
    character.combat.initiative,
  );
  const passivePerception = 10 + skillValue("perception");
  const maxHp = equipmentStats.maxHp;
  const subclassOptions = useMemo(() => resourcesByType(packs, "subclass"), [packs]);
  const raceOptions = useMemo(
    () => resourcesByTypeForRuleset(packs, "race", character.ruleset),
    [packs, character.ruleset],
  );
  const spellOptions = useMemo(() => resourcesByType(packs, "spell"), [packs]);
  const selectedRace = raceOptions.find(
    (entry) => entry.id === character.origin.raceResourceId &&
      (!character.origin.racePackId || entry.packId === character.origin.racePackId),
  );
  const selectedRaceData = raceResourceData(selectedRace);
  const selectedSubrace = selectedRaceData?.subraces.find(
    (entry) => entry.id === character.origin.subraceId,
  );
  // Keep the cached base speed while a selected source is unavailable.
  const automaticSpeed = (character.origin.raceResourceId && !selectedRace) ||
    (character.origin.subraceId && !selectedSubrace)
    ? undefined
    : originSpeed(selectedRace?.data?.speed, selectedSubrace?.speed);
  useEffect(() => {
    if (automaticSpeed === undefined || character.combat.speedOverride ||
        character.combat.speed === automaticSpeed) return;
    setCharacter(current => ({
      ...current,
      combat: { ...current.combat, speed: automaticSpeed },
      updatedAt: new Date().toISOString(),
    }));
  }, [automaticSpeed, character.combat.speed, character.combat.speedOverride]);
  const followOriginSpeed = () => mutate(draft => {
    draft.combat.speedOverride = false;
    if (automaticSpeed !== undefined) draft.combat.speed = automaticSpeed;
  });
  const classSummary = useMemo(
    () =>
      character.classes.map((selection) => {
        const resource = findResource(classOptions, selection.classResourceId, selection.classPackId);
        const data = classResourceData(resource);
        const subclassLevel = subclassLevelForClass(data);
        const availableSubclasses = effectiveSubclassesForClass(
          resource,
          subclassOptions,
        );
        const subclass =
          selection.level >= subclassLevel
            ? findResource(availableSubclasses, selection.subclassId, selection.subclassPackId)
            : undefined;
        const spellcasting = spellcastingFeatureForClass(
          data,
          subclass,
          selection.level,
        );
        return {
          selection,
          className: resource?.name || (!selection.classResourceId && selection.customClassName) || "职业",
          subclassName: subclass?.name || (!selection.subclassId && selection.level >= subclassLevel
            ? selection.customSubclassName : undefined),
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
  const startingSaves = classSummary[0]?.data?.savingThrows ?? [];
  const effectiveSaveAdjustment = (key: AbilityKey): RollAdjustment => {
    const stored = character.saves[key];
    if (!stored.proficiencyOverride && !stored.proficiency && startingSaves.includes(key))
      return { ...stored, proficiency: 1 };
    return stored;
  };
  const saveValue = (ability: AbilityKey) =>
    safeRoll(abilityMod(ability), effectiveSaveAdjustment(ability));
  // Re-enable grants as soon as a dependency comes back. A missing book is not
  // a level change: keep unresolved spells and their remaining uses intact.
  useEffect(() => {
    const updates = new Map<string, SpellSource>();
    for (const { selection, resource, data, subclass, missingSource } of classSummary) {
      if (missingSource || !resource) continue;
      const source = character.spellSources.find(s => s.id === "auto-class-" + selection.id);
      if (!source) continue;
      const grants = classSpellGrants(selection.level, resource, data, subclass, spellOptions);
      if (!grants.entries.length && !source.spells.some(spell => spell.grantedBy)) continue;
      const copy = structuredClone(source);
      if (reconcileGrantedSpells(copy, "subclass-spells-" + selection.id, grants.entries, !grants.complete))
        updates.set(source.id, copy);
    }
    if (updates.size) setCharacter(current => current.spellSources !== character.spellSources ? current : {
      ...current, spellSources: current.spellSources.map(source => updates.get(source.id) ?? source),
    });
  }, [character.spellSources, classSummary, spellOptions]);

  const counterContext: CounterRuleContext = useMemo(
    () => ({
      abilityModifiers: Object.fromEntries(
        abilityMeta.map(({ key }) => [key, modifier(scores[key])]),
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
    [scores, classSummary, proficiency, totalLevel],
  );
  const originWeapons = [
    ...(selectedRaceData?.weaponProficiencies ?? []),
    ...(selectedSubrace?.weaponProficiencies ?? []),
  ];
  const weaponAttacks = derivedWeaponAttacks(character, counterContext, classSummary.map(c => c.data?.classKey), originWeapons);
  const weightSummary = inventoryWeightSummary(character, selectedRaceData?.powerfulBuild === true);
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
    abilities: scores,
    saveProficient: Object.fromEntries(
      abilityMeta.map(({ key }) => [key, effectiveSaveAdjustment(key).proficiency > 0]),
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
  const { counters, activeCounters } = useMemo(() => {
    const existing = new Map(character.counters.map(counter => [counter.id, counter]));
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
        counters.push(...character.counters.filter(counter =>
          counter.sourceRef?.startsWith(prefix) || counter.sourceRef?.startsWith(legacyPrefix)));
        return;
      }
      for (const counter of countersGrantedByFeatures(scope, source, features, availableLevel, counterContext)) {
        const saved = existing.get(counter.id) ?? existing.get(legacyPrefix + counter.id.slice(prefix.length));
        if (saved) counter.current = saved.current;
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
        selectedRaceData?.features,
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
    return { counters, activeCounters };
  }, [character.counters, character.origin, classSummary, counterContext, selectedRace, selectedRaceData, selectedSubrace, totalLevel]);
  useEffect(() => {
    if (JSON.stringify(counters) === JSON.stringify(character.counters)) return;
    setCharacter((current) => {
      if (current.counters !== character.counters) return current;
      return { ...current, counters, updatedAt: new Date().toISOString() };
    });
  }, [counters, character.counters]);
  const hasDawnRecovery =
    activeCounters.some((counter) =>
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
  const raceName = (selectedRace?.name || character.identity.ancestry || "种族") +
    (isLegacyChoice(selectedRace, character.ruleset) ? "（2014 兼容）" : "");
  const subraceName = selectedSubrace?.name || (!character.origin.subraceId && character.origin.customSubraceName);
  const raceDisplay = subraceName ? `${raceName} · ${subraceName}` : raceName;
  const classDisplay = classSummary
    .map(({ selection, className }) => `${className} ${selection.level}`)
    .join(" / ");
  const subclassDisplay = classSummary
    .map(({ subclass, subclassName }) => subclass?.adapted ? subclass.name + "（2014 兼容）" : subclassName)
    .filter(Boolean)
    .join(" / ");
  const raceGrantedFeatures: SheetEntry[] = [
    ...(selectedRaceData?.features || [])
      .filter(feature => feature.level <= totalLevel &&
        !(isLegacyChoice(selectedRace, character.ruleset) && feature.abilityScoreIncrease))
      .map((feature) => ({
        id: feature.id,
        name: feature.name,
        description: feature.description,
        source: raceName,
        resourceId: feature.id,
        sortLevel: feature.level,
      })),
    ...(selectedSubrace?.features || [])
      .filter(feature => feature.level <= totalLevel &&
        !(isLegacyChoice(selectedRace, character.ruleset) && feature.abilityScoreIncrease))
      .map((feature) => ({
        id: feature.id,
        name: feature.name,
        description: feature.description,
        source: raceDisplay,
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
  const backgroundFeatEntries = useMemo<SheetEntry[]>(() => {
    if (!backgroundGrants?.featName || !selectedBackground) return [];
    const featResource = resourcesByTypeForRuleset(
      packs,
      "feat",
      resourceRuleset(selectedBackground) ?? character.ruleset,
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
  }, [backgroundGrants?.featName, selectedBackground, packs, character.ruleset]);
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
          id: `${selection.id}-subclass-${feature.id}`,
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

  const reconcileHp = (draft: CharacterData) => {
    const nextMax = equipmentDerivedStats(draft, equipmentContextFor(draft)).maxHp;
    if (nextMax === maxHp) return;
    const hp = draft.combat.hp;
    // Full characters stay full. A wounded character does not heal when the cap changes.
    hp.current = hp.current === maxHp ? nextMax : Math.max(0, Math.min(hp.current, nextMax));
  };
  const mutateClasses = (recipe: (draft: CharacterData) => void) =>
    mutate((draft) => {
      const previousTotal = draft.classes.reduce((sum, item) => sum + item.level, 0) || 1;
      const manual = draft.combat.proficiencyBonusOverride ||
        draft.combat.proficiencyBonus !== levelProficiency(previousTotal);
      recipe(draft);
      draft.identity.level = draft.classes.reduce((sum, item) => sum + item.level, 0) || 1;
      draft.identity.className = draft.classes
        .map(
          (item) =>
            findResource(classOptions, item.classResourceId, item.classPackId)?.name ||
            (!item.classResourceId && item.customClassName) || "职业",
        )
        .join(" / ");
      if (manual) draft.combat.proficiencyBonusOverride = true;
      else draft.combat.proficiencyBonus = levelProficiency(draft.identity.level);
    });

  const updateClassSelection = (
    selectionId: string,
    patch: Partial<
      Pick<ClassSelection, "classResourceId" | "classPackId" | "level" | "subclassId" | "subclassPackId">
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
    if (previous.missingSource && patch.classResourceId === undefined) {
      if (!previous.data || patch.subclassId === undefined) return;
      if (!window.confirm("原子职来源不可用。更换后将解除原子职关联并重新计算授予的特性、次数和法术。确认更换？")) return;
    }
    const replacing = patch.classResourceId !== undefined &&
      (patch.classResourceId !== previous.selection.classResourceId || patch.classPackId !== previous.selection.classPackId);
    const oldCasting = character.spellSources.find(s => s.id === "auto-class-" + selectionId);
    if (replacing && (oldCasting || previous.missingSource)) {
      const names = oldCasting?.spells.map(s => s.name) ?? [];
      const impact = names.length ? names.length + " 道法术（" +
        names.slice(0, 6).join("、") + (names.length > 6 ? "等" : "") + "）" : "原有施法记录";
      const castingNote = oldCasting ? "原职业的" + impact + "将暂存，换回并解锁施法后恢复。" : "";
      if (!window.confirm(castingNote + "更换职业将解除原职业及子职关联，重新计算特性、次数和法术。确认更换？")) return;
    }
    mutateClasses((draft) => {
      const selection = draft.classes.find((item) => item.id === selectionId);
      if (!selection) return;
      const previousSharedMaximums = sharedSlotMaximums(draft.spellSources);
      const previousSpellPointMax = spellPointMaximum(draft.spellSources);
      const previousClass = selection.classResourceId;
      const previousPack = selection.classPackId ?? previous.resource?.packId;
      selection.classPackId = previousPack;
      selection.subclassPackId ??= previous.subclass?.packId;
      if (patch.classResourceId !== undefined) {
        if (!patch.classResourceId && previous.missingSource) {
          const pool = draft.combat.hitDicePools.find(item => item.sourceId === selection.id);
          const name = pool?.sourceName || (draft.classes.length === 1 && draft.identity.className);
          if (name && name !== "职业") selection.customClassName = name;
        }
        selection.classResourceId = patch.classResourceId;
        selection.classPackId = patch.classPackId;
        selection.subclassId = "";
        delete selection.subclassPackId;
        if (replacing) delete selection.customSubclassName;
      }
      if (patch.level !== undefined)
        selection.level = patch.level;
      if (patch.subclassId !== undefined) {
        selection.subclassId = patch.subclassId;
        selection.subclassPackId = patch.subclassPackId;
      }

      const resource = findResource(classOptions, selection.classResourceId, selection.classPackId);
      const data = classResourceData(resource);
      const subclassLevel = subclassLevelForClass(data);
      if (selection.level < subclassLevel) {
        selection.subclassId = "";
        delete selection.subclassPackId;
      }
      const className = resource?.name || (!selection.classResourceId && selection.customClassName) || "职业";
      let pool = draft.combat.hitDicePools.find(
        (entry) => entry.sourceId === selection.id,
      );
      if (!pool) {
        pool = {
          id: createId("hd-pool"),
          sourceId: selection.id,
          sourceName: className,
          die: data?.hitDie || 8,
          count: selection.level,
          remaining: selection.level,
          rolls: [],
        };
        draft.combat.hitDicePools.push(pool);
      }
      const oldCount = pool.count;
      pool.sourceName = className;
      pool.die = data?.hitDie || pool.die || 8;
      pool.count = selection.level;
      pool.remaining = Math.min(
        selection.level,
        pool.remaining + Math.max(0, selection.level - oldCount),
      );
      pool.rolls = hitDieRolls(pool.die, pool.count, draft.combat.hitDicePools[0] === pool, pool.rolls);

      const availableSubclasses = effectiveSubclassesForClass(resource, subclassOptions);
      const subclass = findResource(availableSubclasses, selection.subclassId, selection.subclassPackId);
      const spellcasting = spellcastingFeatureForClass(
        data,
        subclass,
        selection.level,
      );
      const sourceId = `auto-class-${selection.id}`;
      for (const saved of selection.storedCasting ?? []) {
        saved.classPackId ??= findResource(classOptions, saved.classResourceId)?.packId;
      }
      const existing = switchCastingSource(draft, selection, previousClass, !!spellcasting, previousPack);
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
        if (!replacing && source.ability === previous.spellcasting?.ability)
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
        const grants = classSpellGrants(selection.level, resource, data, subclass, spellOptions);
        reconcileGrantedSpells(source, "subclass-spells-" + selection.id, grants.entries);
        if (!existing) draft.spellSources.push(source);
      }
      const sourceChanged = replacing || !!oldCasting !== !!spellcasting;
      reconcileSharedSlotCurrents(draft, previousSharedMaximums, sourceChanged);
      reconcileSpellPointCurrent(draft, previousSpellPointMax, sourceChanged);
    });
  };

  const addClassSelection = () => {
    const selectionId = createId("class-selection");
    mutateClasses((draft) => {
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
    });
  };

  const removeClassSelection = (selectionId: string) => {
    const stored = character.classes.find(c => c.id === selectionId)?.storedCasting ?? [];
    const sources = character.spellSources.filter(s => s.sourceRef === selectionId);
    if ((stored.length || sources.length) && !window.confirm(
      "移除该职业会同时删除其施法来源和 " + stored.length + " 份保留的施法记录。确认移除？",
    )) return;
    mutateClasses((draft) => {
      if (draft.classes.length <= 1) return;
      const previousSharedMaximums = sharedSlotMaximums(draft.spellSources);
      const previousSpellPointMax = spellPointMaximum(draft.spellSources);
      draft.classes = draft.classes.filter((item) => item.id !== selectionId);
      for (const feature of draft.features) {
        if (feature.sectionRef === selectionId) feature.sectionRef = "other";
      }
      draft.combat.hitDicePools = draft.combat.hitDicePools.filter(
        (pool) => pool.sourceId !== selectionId,
      );
      const first = draft.combat.hitDicePools[0];
      if (first) first.rolls[0] = first.die;
      draft.spellSources = draft.spellSources.filter(
        (source) => source.sourceRef !== selectionId,
      );
      reconcileSharedSlotCurrents(draft, previousSharedMaximums);
      reconcileSpellPointCurrent(draft, previousSpellPointMax);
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
    scores,
    cappedFeats,
    proficiency,
    armorClass,
    initiative,
    passivePerception,
    maxHp,
    equipmentStats,
    equipmentEffectStateByKey,
    equipmentTargetActive,
    equippedArmorActive,
    activeCounters,
    counterContext,
    formulaVariables,
    abilityMod,
    checkValue,
    saveValue,
    effectiveSaveAdjustment,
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
    originWeapons,
    selectedRaceData,
    selectedSubrace,
    automaticSpeed,
    followOriginSpeed,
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
          context={equipmentRuleContext}
          editing={editing}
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
        if (target.kind === "proficiency") {
          if (draft.combat.proficiencyBonus !== nextBase)
            draft.combat.proficiencyBonusOverride = nextBase !== levelProficiency(totalLevel) || undefined;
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
        automaticProficiency={target.kind === "save" ? Number(startingSaves.includes(target.key)) : undefined}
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
  const spellStats = pendingSpellSource
    ? spellSelectionStats(pendingSpellSource, pendingClassContext, abilityMod(pendingSpellSource.ability))
    : undefined;
  const addEntries = (entries: ResourceEntry[], prepare: boolean) => {
    if (!entries.length) return;
    if (modalType === "spell" && pendingSpellSource && spellStats) {
      const ids = new Set<string>();
      let remaining = (spellStats.preparedLimit ?? Infinity) - spellStats.preparedCount;
      const additions = entries.flatMap(entry => {
        const key = resourceOptionKey(entry);
        if (ids.has(key) || pendingSpellSource.spells.some(spell => matchesSpell(spell, entry))) return [];
        ids.add(key);
        const spell = spellEntryFromResource(entry);
        if (spell.level > 0 && (spellStats.knownOnly || (prepare && remaining > 0))) {
          spell.prepared = true;
          remaining--;
        }
        return [spell];
      });
      mutate(draft => {
        const source = draft.spellSources.find(item => item.id === pendingSpellSource.id);
        source?.spells.push(...additions);
      });
      const leveled = additions.filter(spell => spell.level > 0);
      const prepared = leveled.filter(spell => spell.prepared).length;
      const summary = ["已加入 " + additions.length + " 道法术"];
      if (leveled.length && !spellStats.knownOnly) {
        if (prepared) summary.push("已准备 " + prepared + " 道");
        if (prepared < leveled.length) summary.push("仅收录 " + (leveled.length - prepared) + " 道");
      }
      if (additions.length < entries.length) summary.push("已跳过重复项");
      notify(summary.join(" · "));
    } else {
      mutate(draft => entries.forEach(entry => addEntry(draft, entry)));
      notify(entries.length === 1 ? "已加入「" + entries[0].name + "」" : "已加入 " + entries.length + " 项");
    }
    closeEntryModal();
  };
  const spellClassNames = new Set<string>();
  const expandedIds = new Set<string>();
  if (pendingClassContext) {
    const { selection, resource, data, subclass, spellcasting } = pendingClassContext;
    if (spellcasting?.spellListClassNames?.length)
      spellcasting.spellListClassNames.forEach(name => spellClassNames.add(name));
    else if (resource) spellClassNames.add(resource.name);
    for (const expansion of data?.spellListExpansion || [])
      if (expansion.level <= selection.level)
        expansion.classNames.forEach(name => spellClassNames.add(name));
    if (subclass) {
      const active = subclass.expandedSpells.filter(definition => definition.level <= selection.level);
      for (const spell of resolveExpandedSpellResources(active, subclass, resource, spellOptions)) {
        if (subclass.adapted && !spell.definition.alwaysPrepared)
          expandedIds.add(resourceOptionKey(spell.referenced));
        expandedIds.add(resourceOptionKey(spell.resource));
      }
    }
  }
  const entryModalContextLabel =
    modalType === "feature"
      ? pendingFeatureSectionRef === "race"
        ? raceDisplay
        : pendingFeatureSectionRef === "other"
          ? "其它"
          : classSummary.find(
              ({ selection }) => selection.id === pendingFeatureSectionRef,
            )?.className || "职业"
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
  const preferredKeys = new Set(
    modalType === "specialAbility" && pendingSpecialAbilityGrant
      ? preferResourcesByRuleset(
          resourcesByType(packs, "specialAbility").filter(candidate =>
            resourceSpecialAbilityGrantId(candidate) === pendingSpecialAbilityGrant.id),
          character.ruleset,
        ).map(candidate => resourceOptionKey(candidate))
      : [],
  );
  const entryOptionFilter = (entry: ResourceEntry) => {
    const legacy = isLegacyChoice(entry, character.ruleset);
    const matchesCharacterRuleset = resourceRuleset(entry) === character.ruleset || legacy;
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
      return (
        preferredKeys.has(resourceOptionKey(entry)) &&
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
        pendingSpellSource.spells.some(spell => matchesSpell(spell, entry))
      )
        return false;
      if (!pendingClassContext) return matchesCharacterRuleset;
      const spellLevel = Number(entry.data?.level || 0);
      return (
        spellLevel <= maximumSpellLevel(pendingSpellSource) &&
        (expandedIds.has(resourceOptionKey(entry)) ||
          (matchesCharacterRuleset &&
            resourceSpellClasses(entry).some((className) =>
              spellClassNames.has(className) ||
              (legacy && className === "邪术师" && spellClassNames.has("魔契师")),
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
      <button onClick={() => downloadFile("PCSheet-未保存草稿.txt",
        new Blob([JSON.stringify(character, null, 2)], { type: "text/plain;charset=utf-8" }),
      )}>另存原始草稿 TXT（不可回导）</button>
      {!!packs.length && <button onClick={() => downloadJson("pcsheet-resource-library.json", {
        schema: LIBRARY_SCHEMA, packs,
      })}>导出本页书库</button>}
      <button onClick={() => window.location.reload()}>重新载入最新数据</button>
    </main>
  );

  return (
    <div className="app-shell" inert={historyBusy} aria-busy={historyBusy}
      onFocusCapture={({ target }) => {
        if (target instanceof HTMLInputElement && !target.readOnly &&
            (target.type === "text" || target.type === "number" || target.type === "search")) target.select();
      }}
      onChangeCapture={({ target }) => {
        if (target instanceof HTMLInputElement && target.type === "number" && /^-?0+\d/.test(target.value))
          target.value = target.value.replace(/^(-?)0+(?=\d)/, "$1");
      }}
    >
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
            <small>公开版 · v{appVersion}</small>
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
          <ToolbarButton icon="download" disabled={historyBusy} onClick={() => outputDialog.current?.showModal()}>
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

      <CharacterOutput sheet={sheet} dialogRef={outputDialog} download={downloadFile} />
      <dialog ref={licenseDialog} className="license-dialog" aria-labelledby="license-title">
        <form method="dialog">
          <h2 id="license-title">PCSheet · 许可与署名</h2>
          <button type="submit" autoFocus>关闭</button>
        </form>
        <p>Copyright © 2026 PCSheet contributors。原创程序和文档可按 GNU GPL 第 3 版条款修改和再分发，不提供任何担保。</p>
        <p>内置与导入书目的内容适用各自的许可条款。对应源码见同版本源码包。下方为 LICENSE、NOTICE 和依赖许可全文。</p>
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
            <span>公开版 · v{appVersion}</span>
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
        accept=".pcsheet,.json,.gz,application/json,application/gzip"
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
          ruleset={character.ruleset}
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
          spellStats={spellStats}
          onSubmit={addEntries}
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
