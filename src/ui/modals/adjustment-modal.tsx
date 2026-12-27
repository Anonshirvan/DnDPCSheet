/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { useState } from "react";
import { signed } from "../../data";
import { evaluateFormula } from "../../formula";
import type { FormulaVariables } from "../../formula";
import type { BonusAdjustment, ProficiencyLevel, RollAdjustment } from "../../types";

export function AdjustmentModal({
  title,
  baseLabel,
  baseValue,
  baseEditable = false,
  adjustment,
  allowProficiency,
  automaticProficiency,
  allowPbVariable = true,
  variables,
  onClose,
  onSave,
}: {
  title: string;
  baseLabel: string;
  baseValue: number;
  baseEditable?: boolean;
  adjustment: BonusAdjustment | RollAdjustment;
  allowProficiency: boolean;
  automaticProficiency?: number;
  allowPbVariable?: boolean;
  variables: FormulaVariables;
  onClose: () => void;
  onSave: (
    adjustment: BonusAdjustment | RollAdjustment,
    baseValue: number,
  ) => void;
}) {
  const [base, setBase] = useState(baseValue);
  const [bonus, setBonus] = useState(Number(adjustment.bonus || 0));
  const [formula, setFormula] = useState(adjustment.formula || "");
  const [proficiency, setProficiency] = useState<ProficiencyLevel | "auto">(() => {
    if (!("proficiency" in adjustment)) return 0;
    if (automaticProficiency !== undefined && !adjustment.proficiencyOverride && !adjustment.proficiency)
      return "auto";
    return adjustment.proficiency;
  });
  let formulaValue = 0;
  let error = "";
  try {
    if (!allowPbVariable && /\bpb\b/i.test(formula))
      throw new Error("熟练加值不能引用自身变量 pb");
    formulaValue = evaluateFormula(formula, variables);
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "公式无效";
  }
  const effectiveProficiency = proficiency === "auto" ? automaticProficiency ?? 0 : proficiency;
  const proficiencyValue = allowProficiency
    ? Math.floor(variables.pb * effectiveProficiency)
    : 0;
  const total = base + proficiencyValue + bonus + formulaValue;
  const variableLabels: Array<[keyof FormulaVariables, string]> = [
    ["str", "力量"],
    ["dex", "敏捷"],
    ["con", "体质"],
    ["int", "智力"],
    ["wis", "感知"],
    ["cha", "魅力"],
    ["pb", "熟练"],
    ["level", "等级"],
  ];
  const appendVariable = (name: keyof FormulaVariables) =>
    setFormula((current) => `${current}${current.trim() ? " + " : ""}${name}`);
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="modal adjustment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adjustment-title"
      >
        <p className="modal-kicker">数值配置</p>
        <h3 id="adjustment-title">{title}</h3>
        <div className="adjustment-preview">
          <span>最终数值</span>
          <strong>{signed(total)}</strong>
          <small>
            {baseLabel} {signed(base)}
            {allowProficiency && ` · 熟练 ${signed(proficiencyValue)}`} · 固定{" "}
            {signed(bonus)} · 公式 {signed(formulaValue)}
          </small>
        </div>
        <div className="adjustment-grid">
          <label>
            {baseLabel}
            <input
              type="number"
              value={base}
              disabled={!baseEditable}
              onChange={(event) => setBase(Number(event.target.value))}
            />
          </label>
          {allowProficiency && (
            <label>
              熟练等级
              <select
                value={proficiency}
                onChange={(event) =>
                  setProficiency(event.target.value === "auto" ? "auto" : Number(event.target.value) as ProficiencyLevel)
                }
              >
                {automaticProficiency !== undefined && (
                  <option value="auto">自动（{automaticProficiency === 2 ? "专精" : automaticProficiency ? "授予熟练" : "未授予"}）</option>
                )}
                <option value={0}>无</option>
                <option value={0.5}>半熟练（½ PB）</option>
                <option value={1}>熟练（PB）</option>
                <option value={2}>专精（2 × PB）</option>
              </select>
            </label>
          )}
          <label>
            固定额外加值
            <input
              type="number"
              value={bonus}
              onChange={(event) => setBonus(Number(event.target.value))}
            />
          </label>
        </div>
        <label className="formula-field">
          额外加值公式
          <input
            value={formula}
            placeholder="例如：dex + pb / 2"
            onChange={(event) => setFormula(event.target.value)}
          />
        </label>
        <div className="formula-variables">
          {variableLabels
            .filter(([key]) => allowPbVariable || key !== "pb")
            .map(([key, label]) => (
              <button
                type="button"
                key={key}
                onClick={() => appendVariable(key)}
              >
                <code>{key}</code>
                <span>
                  {label} {signed(variables[key])}
                </span>
              </button>
            ))}
        </div>
        {error && <p className="formula-error">{error}</p>}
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
            disabled={Boolean(error)}
            onClick={() =>
              onSave(
                allowProficiency
                  ? {
                      proficiency: proficiency === "auto" ? 0 : proficiency,
                      ...(automaticProficiency !== undefined && proficiency !== "auto" && { proficiencyOverride: true }),
                      bonus, formula,
                    }
                  : { bonus, formula },
                base,
              )
            }
          >
            保存配置
          </button>
        </div>
      </div>
    </div>
  );
}
