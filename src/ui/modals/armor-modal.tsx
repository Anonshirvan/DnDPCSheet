/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { useState } from "react";
import { modifier, signed } from "../../data";
import { evaluateFormula } from "../../formula";
import type { FormulaVariables } from "../../formula";
import { armorCategoryDefaults } from "../../rules";
import type { ArmorCategory, BonusAdjustment, CharacterData } from "../../types";

export function ArmorModal({
  character,
  variables,
  onClose,
  onSave,
}: {
  character: CharacterData;
  variables: FormulaVariables;
  onClose: () => void;
  onSave: (value: {
    category: ArmorCategory;
    base: number;
    maxDex: number;
    adjustment: BonusAdjustment;
  }) => void;
}) {
  const [category, setCategory] = useState(character.combat.armorCategory);
  const [base, setBase] = useState(character.combat.armorClass);
  const [maxDex, setMaxDex] = useState(character.combat.armorMaxDex);
  const [bonus, setBonus] = useState(
    character.combat.armorClassAdjustment.bonus,
  );
  const [formula, setFormula] = useState(
    character.combat.armorClassAdjustment.formula,
  );
  let formulaValue = 0;
  let error = "";
  try {
    formulaValue = evaluateFormula(formula, variables);
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "公式无效";
  }
  const dexterity = modifier(character.abilities.dex);
  const armorDexterity = maxDex === 0 ? 0 : Math.min(dexterity, maxDex);
  const total = base + armorDexterity + bonus + formulaValue;
  const categoryChanged = (next: ArmorCategory) => {
    setCategory(next);
    setMaxDex(armorCategoryDefaults[next].maxDex);
  };
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="modal adjustment-modal armor-modal"
        role="dialog"
        aria-modal="true"
      >
        <p className="modal-kicker">护甲计算</p>
        <h3>护甲等级</h3>
        <div className="adjustment-preview">
          <span>最终 AC</span>
          <strong>{total}</strong>
          <small>
            基础 {base} · 护甲 DEX {signed(armorDexterity)} · 固定{" "}
            {signed(bonus)} · 公式 {signed(formulaValue)}
          </small>
        </div>
        <div className="adjustment-grid armor-grid">
          <label>
            护甲类型
            <select
              value={category}
              onChange={(event) =>
                categoryChanged(event.target.value as ArmorCategory)
              }
            >
              {Object.entries(armorCategoryDefaults).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            基础 AC
            <input
              type="number"
              value={base}
              onChange={(event) => setBase(Number(event.target.value))}
            />
          </label>
          <label>
            最大 DEX 调整值
            <input
              type="number"
              min="0"
              value={maxDex}
              onChange={(event) =>
                setMaxDex(Math.max(0, Number(event.target.value)))
              }
            />
          </label>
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
            placeholder="例如：pb / 2"
            onChange={(event) => setFormula(event.target.value)}
          />
        </label>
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
              onSave({ category, base, maxDex, adjustment: { bonus, formula } })
            }
          >
            保存配置
          </button>
        </div>
      </div>
    </div>
  );
}
