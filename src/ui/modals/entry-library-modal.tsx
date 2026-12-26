/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { useMemo, useState } from "react";
import { createId } from "../../data";
import type { SpellSelectionStats } from "../../rules";
import { isLegacyChoice, resourceOptionKey, resourceRuleset, resourcesByType } from "../../resources";
import type { ResourceEntry, ResourcePack, ResourceType, Ruleset } from "../../types";
import { Icon } from "../icons";
import { EmptyState } from "../primitives";

export function EntryLibraryModal({
  type,
  ruleset,
  packs,
  contextLabel,
  optionFilter,
  customData,
  indexByLevel = false,
  allowCustom = true,
  spellStats,
  onClose,
  onSubmit,
}: {
  type: ResourceType;
  ruleset: Ruleset;
  packs: ResourcePack[];
  contextLabel?: string;
  optionFilter?: (entry: ResourceEntry) => boolean;
  customData?: Record<string, unknown>;
  indexByLevel?: boolean;
  allowCustom?: boolean;
  spellStats?: SpellSelectionStats;
  onClose: () => void;
  onSubmit: (entries: ResourceEntry[], prepare: boolean) => void;
}) {
  const labels: Record<ResourceType, string> = {
    feature: "特性",
    feat: "专长",
    specialAbility: "特殊能力",
    item: "物品",
    spell: "法术",
    class: "职业",
    subclass: "子职",
    race: "种族",
    background: "背景",
  };
  const options = useMemo(
    () =>
      resourcesByType(packs, type).filter(
        (entry) => optionFilter?.(entry) ?? true,
      ),
    [packs, type, optionFilter],
  );
  const [mode, setMode] = useState<"library" | "custom">("library");
  const [search, setSearch] = useState("");
  const [edition, setEdition] = useState<Ruleset | "all">("all");
  const [levelIndex, setLevelIndex] = useState<number | "all">("all");
  const [selection, setSelection] = useState(() => new Map<string, ResourceEntry>());
  const [prepare, setPrepare] = useState(true);
  const [name, setName] = useState("");
  const [source, setSource] = useState("自定义");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState(0);
  const showEditions = options.some(entry => isLegacyChoice(entry, ruleset)) &&
    options.some(entry => resourceRuleset(entry) === ruleset);
  const visible = !showEditions || edition === "all" ? options : options.filter(entry => resourceRuleset(entry) === edition);
  const availableLevels = [
    ...new Set(visible.map((entry) => Number(entry.data?.level || 0))),
  ].sort((a, b) => a - b);
  const filtered = visible
    .filter(
      (entry) =>
        (levelIndex === "all" ||
          Number(entry.data?.level || 0) === levelIndex) &&
        `${entry.name} ${entry.packName || ""} ${entry.source || ""} ${entry.tags?.join(" ") || ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => Number(isLegacyChoice(a, ruleset)) - Number(isLegacyChoice(b, ruleset)));
  const selected = [...selection.values()];
  const toggle = (entry: ResourceEntry) => {
    const key = resourceOptionKey(entry);
    setSelection(current => {
      const next = new Map(current);
      if (!next.delete(key)) next.set(key, entry);
      return next;
    });
  };
  const sourceLabel = (entry: ResourceEntry) =>
    (isLegacyChoice(entry, ruleset) ? "2014 兼容 · " : "") + (entry.packName || entry.source || "");
  const levels = mode === "custom" ? [level] : selected.map(entry => Number(entry.data?.level ?? 0));
  const cantrips = levels.filter(value => value === 0).length;
  const leveled = levels.length - cantrips;
  const showPrepare = type === "spell" && !!spellStats && !spellStats.knownOnly && leveled > 0;
  const freeCantrips = spellStats?.cantripLimit === undefined ? undefined
    : Math.max(0, spellStats.cantripLimit - spellStats.cantripCount);
  const freeSpells = spellStats?.preparedLimit === undefined ? undefined
    : Math.max(0, spellStats.preparedLimit - spellStats.preparedCount);
  const prepareOption = type === "spell" && spellStats && (
    <div className="library-prepare">
      <small>
        戏法 {spellStats.cantripCount} / {spellStats.cantripLimit ?? "未设上限"}
        {spellStats.bonusCantrips > 0 && "（额外 " + spellStats.bonusCantrips + "）"}
        {" · "}{spellStats.knownOnly ? "已知" : "已准备"} {spellStats.preparedCount} / {spellStats.preparedLimit ?? "未设上限"}
        {spellStats.alwaysPreparedCount > 0 && "（始终准备 " + spellStats.alwaysPreparedCount + "）"}
      </small>
      {cantrips > 0 && (
        <small>
          戏法自动学会。
          {freeCantrips !== undefined && cantrips > freeCantrips &&
            <strong>本次有 {cantrips - freeCantrips} 个戏法超出额度，仍可记录。</strong>}
        </small>
      )}
      {spellStats.knownOnly && leveled > 0 && (
        <small>
          已知法术无需准备。
          {freeSpells !== undefined && leveled > freeSpells &&
            <strong>本次有 {leveled - freeSpells} 个法术超出已知额度，仍可记录。</strong>}
        </small>
      )}
      {showPrepare && (
        <>
          <label>
            <input type="checkbox" checked={prepare} onChange={event => setPrepare(event.target.checked)} />
            同时准备环阶法术
          </label>
          {prepare && freeSpells !== undefined && (
            <small>
              剩余 {freeSpells} 个准备名额，按选择顺序分配。
              {leveled > freeSpells && <strong>最后 {leveled - freeSpells} 个环阶法术仅收录。</strong>}
            </small>
          )}
        </>
      )}
    </div>
  );
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="modal entry-library-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-library-title"
      >
        <p className="modal-kicker">添加内容</p>
        <h3 id="entry-library-title">
          加入{contextLabel ? `${contextLabel} · ` : ""}
          {labels[type]}
        </h3>
        <div className={`modal-tabs ${allowCustom ? "" : "single"}`}>
          <button
            className={mode === "library" ? "active" : ""}
            type="button"
            onClick={() => setMode("library")}
          >
            资源书库
          </button>
          {allowCustom && (
            <button
              className={mode === "custom" ? "active" : ""}
              type="button"
              onClick={() => setMode("custom")}
            >
              自定义
            </button>
          )}
        </div>
        {mode === "library" ? (
          <>
            {showEditions && (
              <div className="library-index" role="group" aria-label="按资源版本筛选">
                {(["all", "5e2024", "5e2014"] as const).map(value => (
                  <button key={value} type="button" aria-pressed={edition === value}
                    className={edition === value ? "active" : ""}
                    onClick={() => {
                      setEdition(value);
                      setLevelIndex("all");
                    }}>
                    {value === "all" ? "全部版本" : value === "5e2024" ? "2024" : "2014 兼容"}
                  </button>
                ))}
              </div>
            )}
            {indexByLevel && (
              <div className="library-index" aria-label="按环阶筛选">
                <button
                  className={levelIndex === "all" ? "active" : ""}
                  aria-pressed={levelIndex === "all"}
                  type="button"
                  onClick={() => setLevelIndex("all")}
                >
                  全部
                </button>
                {availableLevels.map((spellLevel) => (
                  <button
                    className={levelIndex === spellLevel ? "active" : ""}
                    aria-pressed={levelIndex === spellLevel}
                    type="button"
                    key={spellLevel}
                    onClick={() => setLevelIndex(spellLevel)}
                  >
                    {spellLevel ? `${spellLevel} 环` : "戏法"}
                  </button>
                ))}
              </div>
            )}
            <div className="library-search">
              <Icon name="database" size={16} />
              <input
                autoFocus
                value={search}
                placeholder={`搜索已启用的${labels[type]}…`}
                onChange={(event) => setSearch(event.target.value)}
              />
              <span>{filtered.length} 条 · 可多选</span>
            </div>
            <div className="library-results">
              {filtered.length ? (
                filtered.map((entry) => {
                  const key = resourceOptionKey(entry);
                  const checked = selection.has(key);
                  return (
                    <button
                      type="button"
                      className={checked ? "selected" : ""}
                      key={key}
                      aria-pressed={checked}
                      onClick={() => toggle(entry)}
                    >
                      <span>
                        <strong>{entry.name}</strong>
                        <small>{sourceLabel(entry)}</small>
                      </span>
                      <p>{entry.description || "没有描述"}</p>
                      <Icon name={checked ? "check" : "plus"} size={16} />
                    </button>
                  );
                })
              ) : (
                <EmptyState>
                  {options.length
                    ? "没有匹配的条目。"
                    : "暂无可选条目。请在「资源」页导入并启用与角色规则版本匹配的资源包。"}
                </EmptyState>
              )}
            </div>
            {selected.length > 0 && (
              <div className="library-selection">
                <strong aria-live="polite">已选 {selected.length} 项</strong>
                <div className="library-chips">
                  {selected.map(entry => (
                    <button key={resourceOptionKey(entry)} type="button" onClick={() => toggle(entry)}
                      aria-label={"取消选择 " + entry.name + " " + sourceLabel(entry)}
                      title={sourceLabel(entry)}>
                      {entry.name} {isLegacyChoice(entry, ruleset) && "· 2014 "}×
                    </button>
                  ))}
                </div>
                <button className="text-button" type="button" onClick={() => setSelection(new Map())}>
                  清空
                </button>
              </div>
            )}
            {prepareOption}
            <div className="modal-actions">
              <button
                className="small-button ghost"
                type="button"
                onClick={onClose}
              >
                取消
              </button>
              <button
                className="small-button accent"
                type="button"
                disabled={!selected.length}
                onClick={() => onSubmit(selected, showPrepare && prepare)}
              >
                加入角色卡{selected.length > 1 && "（" + selected.length + "）"}
              </button>
            </div>
          </>
        ) : (
          <>
            <label>
              名称
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label>
              来源
              <input
                value={source}
                onChange={(event) => setSource(event.target.value)}
              />
            </label>
            {type === "spell" && (
              <label>
                环阶
                <input
                  type="number"
                  min="0"
                  max="9"
                  value={level}
                  onChange={(event) => setLevel(Math.min(9, Math.max(0, Math.trunc(Number(event.target.value)))))}
                />
              </label>
            )}
            {(type === "feat" || type === "specialAbility") && (
              <label>
                先决等级
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={level}
                  onChange={(event) => setLevel(Number(event.target.value))}
                />
              </label>
            )}
            <label>
              说明
              <textarea
                rows={6}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            {prepareOption}
            <div className="modal-actions">
              <button
                className="small-button ghost"
                type="button"
                onClick={onClose}
              >
                取消
              </button>
              <button
                className="small-button accent"
                type="button"
                disabled={!name.trim()}
                onClick={() =>
                  onSubmit([{
                    id: createId(type),
                    type,
                    name: name.trim(),
                    source,
                    description,
                    data: {
                      ...(type === "spell" ? { level } : {}),
                      ...(type === "feat" || type === "specialAbility"
                        ? { prerequisiteLevel: level }
                        : {}),
                      ...customData,
                    },
                  }], showPrepare && prepare)
                }
              >
                添加到角色卡
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
