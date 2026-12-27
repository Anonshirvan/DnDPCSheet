/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { resourceOptionKey } from "../resources";
import { arcanumLevels, pickArcanum } from "../sheet";
import type { SourceOptions } from "../spell-sources";
import type { ResourceEntry, SpellSource } from "../types";

function optionLabel(entry: ResourceEntry) {
  if (entry.type !== "spell") return entry.name;
  const level = entry.data?.level;
  return (level ? level + "环 " : "戏法 ") + entry.name + (entry.packName ? " · " + entry.packName : "");
}

export function SpellSelections({ source, options, editing, change }: {
  source: SpellSource;
  options: SourceOptions;
  editing: boolean;
  change: (fn: (target: SpellSource) => void) => void;
}) {
  const arcana = options.arcana ? arcanumLevels(source) : [];
  const picks = source.spellPicks ?? {};
  return <>
    {!options.complete && <p className="missing-source">部分法术未找到，请在资源页检查依赖书目。</p>}
    {!!options.choices.length && <fieldset className="arcana">
      <legend>特性法术选择</legend>
      {options.choices.map(({ id, label, options: entries, defaultKey }) => {
        const value = picks[id] || defaultKey || "";
        const selected = entries.find(e => resourceOptionKey(e) === value);
        return <label key={id}>{label}
          {editing ? <select value={value} onChange={event => {
            const key = event.target.value;
            change(target => {
              const next = target.spellPicks ??= {};
              if (key) next[id] = key;
              else delete next[id];
            });
          }}>
            <option value="">{defaultKey ? "恢复默认" : "请选择"}</option>
            {value && !selected && <option value={value} disabled>选项不可用</option>}
            {entries.map(e => <option key={resourceOptionKey(e)} value={resourceOptionKey(e)}
              disabled={e.type === "spell" && value !== resourceOptionKey(e) &&
                options.choices.some(other => other.id !== id && (picks[other.id] || other.defaultKey) === resourceOptionKey(e))}>
              {optionLabel(e)}
            </option>)}
          </select> : <strong>{selected?.name ?? (value ? "选项不可用" : "未选择")}</strong>}
        </label>;
      })}
    </fieldset>}
    {!!arcana.length && <fieldset className="arcana">
      <legend>玄奥秘法 · 每环一道，各自每长休一次</legend>
      {arcana.map(level => {
        const current = source.spells.find(s => s.arcanum && s.level === level);
        const entries = options.arcana!.filter(e => e.data?.level === level);
        const key = current && resourceOptionKey({ id: current.resourceId || "", packId: current.resourcePackId });
        return <label key={level}>{level} 环
          {editing ? <select value={key || ""} onChange={event => {
            const entry = entries.find(e => resourceOptionKey(e) === event.target.value);
            change(target => pickArcanum(target, level, entry));
          }}>
            <option value="">未选择</option>
            {entries.map(e => <option key={resourceOptionKey(e)} value={resourceOptionKey(e)}>
              {e.name} · {e.packName}
            </option>)}
          </select> : <strong>{current?.name ?? "未选择"}</strong>}
        </label>;
      })}
    </fieldset>}
  </>;
}
