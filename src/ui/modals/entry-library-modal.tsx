/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { useMemo, useState } from "react";
import { createId } from "../../data";
import { compareResourcesByLevelThenName, resourcesByType } from "../../resources";
import type { ResourceEntry, ResourcePack, ResourceType } from "../../types";
import { Icon } from "../icons";
import { EmptyState } from "../primitives";

export function EntryLibraryModal({
  type,
  packs,
  contextLabel,
  optionFilter,
  customData,
  indexByLevel = false,
  allowCustom = true,
  onClose,
  onSubmit,
}: {
  type: ResourceType;
  packs: ResourcePack[];
  contextLabel?: string;
  optionFilter?: (entry: ResourceEntry) => boolean;
  customData?: Record<string, unknown>;
  indexByLevel?: boolean;
  allowCustom?: boolean;
  onClose: () => void;
  onSubmit: (entry: ResourceEntry) => void;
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
  const [levelIndex, setLevelIndex] = useState<number | "all">("all");
  const [selectedId, setSelectedId] = useState("");
  const [name, setName] = useState("");
  const [source, setSource] = useState("自定义");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState(0);
  const availableLevels = [
    ...new Set(options.map((entry) => Number(entry.data?.level || 0))),
  ].sort((a, b) => a - b);
  const filtered = options
    .filter(
      (entry) =>
        (levelIndex === "all" ||
          Number(entry.data?.level || 0) === levelIndex) &&
        `${entry.name} ${entry.source || ""} ${entry.tags?.join(" ") || ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort(compareResourcesByLevelThenName);
  const selected = options.find((entry) => entry.id === selectedId);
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
            {indexByLevel && (
              <div className="library-index" aria-label="按环阶筛选">
                <button
                  className={levelIndex === "all" ? "active" : ""}
                  type="button"
                  onClick={() => setLevelIndex("all")}
                >
                  全部
                </button>
                {availableLevels.map((spellLevel) => (
                  <button
                    className={levelIndex === spellLevel ? "active" : ""}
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
              <span>{filtered.length} 条</span>
            </div>
            <div className="library-results">
              {filtered.length ? (
                filtered.map((entry) => (
                  <button
                    type="button"
                    className={selectedId === entry.id ? "selected" : ""}
                    key={`${entry.packName}-${entry.id}`}
                    onClick={() => setSelectedId(entry.id)}
                  >
                    <span>
                      <strong>{entry.name}</strong>
                      <small>{entry.source || entry.packName}</small>
                    </span>
                    <p>{entry.description || "没有描述"}</p>
                    <Icon name="chevron" size={14} />
                  </button>
                ))
              ) : (
                <EmptyState>
                  {options.length
                    ? "没有匹配的条目。"
                    : "暂无可选条目。请在「资源」页导入并启用与角色规则版本匹配的资源包。"}
                </EmptyState>
              )}
            </div>
            {selected && (
              <div className="library-selection">
                <span>已选择</span>
                <strong>{selected.name}</strong>
                <small>{selected.source}</small>
              </div>
            )}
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
                disabled={!selected}
                onClick={() => selected && onSubmit(selected)}
              >
                加入角色卡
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
                  onChange={(event) => setLevel(Number(event.target.value))}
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
                  onSubmit({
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
                  })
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
