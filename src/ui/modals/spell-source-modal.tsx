/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { useState } from "react";
import { abilityMeta, createId } from "../../data";
import { pactSlotProgression } from "../../rules";
import type { AbilityKey, CasterLevelMode, SpellSource, SpellSourceKind } from "../../types";

export function SpellSourceModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (source: SpellSource) => void;
}) {
  const [kind, setKind] = useState<SpellSourceKind>("race");
  const [name, setName] = useState("种族法术");
  const [ability, setAbility] = useState<AbilityKey>("int");
  const [casterLevelMode, setCasterLevelMode] =
    useState<CasterLevelMode>("none");
  const [casterLevel, setCasterLevel] = useState(1);
  const labels: Record<SpellSourceKind, string> = {
    race: "种族",
    feat: "专长",
    classFeature: "职业特性赠送",
    spellcasting: "施法特性",
    pact: "契约施法特性",
  };
  const changeKind = (next: SpellSourceKind) => {
    setKind(next);
    setName(`${labels[next]}法术`);
    setCasterLevelMode(
      next === "pact" ? "pact" : next === "spellcasting" ? "full" : "none",
    );
  };
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="modal spell-source-modal" role="dialog" aria-modal="true">
        <p className="modal-kicker">新建法术来源</p>
        <h3>法术列表与 DC</h3>
        <label>
          来源类别
          <select
            value={kind}
            onChange={(event) =>
              changeKind(event.target.value as SpellSourceKind)
            }
          >
            {Object.entries(labels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          列表名称
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="spell-source-form-grid">
          <label>
            施法属性
            <select
              value={ability}
              onChange={(event) => setAbility(event.target.value as AbilityKey)}
            >
              {abilityMeta.map((entry) => (
                <option value={entry.key} key={entry.key}>
                  {entry.label}
                </option>
              ))}
            </select>
          </label>
          {(kind === "spellcasting" || kind === "pact") && (
            <label>
              CL 计算
              <select
                value={casterLevelMode}
                disabled={kind === "pact"}
                onChange={(event) =>
                  setCasterLevelMode(event.target.value as CasterLevelMode)
                }
              >
                <option value="full">全施法者</option>
                <option value="half-up">1/2 · 向上取整</option>
                <option value="half-down">1/2 · 向下取整</option>
                <option value="third-down">1/3 · 向下取整</option>
                {kind === "pact" && <option value="pact">契约施法者</option>}
              </select>
            </label>
          )}
          {(kind === "spellcasting" || kind === "pact") && (
            <label>
              施法者等级
              <input
                type="number"
                min="1"
                max="20"
                value={casterLevel}
                onChange={(event) => setCasterLevel(Number(event.target.value))}
              />
            </label>
          )}
        </div>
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
                id: createId("spell-source"),
                name: name.trim(),
                kind,
                ability,
                casterLevelMode,
                casterLevel,
                dcAdjustment: { bonus: 0, formula: "" },
                attackAdjustment: { bonus: 0, formula: "" },
                spells: [],
                pactSlotsCurrent:
                  kind === "pact" ? pactSlotProgression(casterLevel).max : 0,
              })
            }
          >
            创建来源
          </button>
        </div>
      </div>
    </div>
  );
}
