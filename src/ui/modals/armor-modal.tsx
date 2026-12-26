/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.8. */
import { useState } from "react";
import { signed } from "../../data";
import type { FormulaVariables } from "../../formula";
import { armorCategoryDefaults, armorClassResult, equipmentDerivedStats } from "../../rules";
import type { ArmorMethod, BonusAdjustment, CharacterData, CounterRuleContext } from "../../types";

export function ArmorModal({
  character,
  context,
  variables,
  editing,
  onClose,
  onSave,
}: {
  character: CharacterData;
  context: CounterRuleContext;
  variables: FormulaVariables;
  editing: boolean;
  onClose: () => void;
  onSave: (value: {
    category: ArmorMethod;
    base: number;
    maxDex: number;
    adjustment: BonusAdjustment;
  }) => void;
}) {
  const { combat } = character;
  const [category, setCategory] = useState(combat.armorCategory);
  const [base, setBase] = useState(combat.armorClass);
  const [maxDex, setMaxDex] = useState(combat.armorMaxDex);
  const [bonus, setBonus] = useState(combat.armorClassAdjustment.bonus);
  const [formula, setFormula] = useState(combat.armorClassAdjustment.formula);
  const adjustment = { bonus, formula };
  const stats = equipmentDerivedStats({
    ...character,
    combat: { ...combat, armorClass: base, armorMaxDex: maxDex, armorCategory: category },
  }, context);
  const { total, formulaValue, error } = armorClassResult(stats, adjustment, variables);
  const equipped = stats.armorSource !== undefined;
  const active = armorCategoryDefaults[stats.armorCategory];
  const fixed = equipped || "base" in armorCategoryDefaults[category];
  const terms = [
    "基础 " + stats.armorBase,
    "敏捷 " + signed(stats.armorDexterity),
    stats.armorCategory === "monk" && "感知 " + signed(stats.armorAbilityBonus),
    stats.armorCategory === "barbarian" && "体质 " + signed(stats.armorAbilityBonus),
    ...stats.armorModifiers.map(({ name, delta }) => name + " " + signed(delta)),
    bonus !== 0 && "固定 " + signed(bonus),
    formula.trim() && !error && "公式 " + signed(formulaValue),
  ].filter(Boolean);
  const categoryChanged = (next: ArmorMethod) => {
    const defaults = armorCategoryDefaults[next];
    setCategory(next);
    setMaxDex(defaults.maxDex);
    if ("base" in defaults) setBase(defaults.base);
    else if (next === "unarmored" || category === "mageArmor") setBase(10);
  };
  return (
    <div className="modal-backdrop" role="presentation"
      onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <div className="modal adjustment-modal armor-modal" role="dialog" aria-modal="true"
        aria-labelledby="armor-heading">
        <p className="modal-kicker">护甲计算</p>
        <h3 id="armor-heading">护甲等级</h3>
        <div className="adjustment-preview" aria-live="polite">
          <span>最终 AC · {equipped ? (stats.armorSource || "已装备护甲") + " · " : ""}{active.label}</span>
          <strong>{total}</strong>
          <small>{terms.join(" · ")}</small>
        </div>
        {equipped ? (
          <p className="armor-hint">基础 AC 与敏捷上限由装备决定。卸甲后使用「{armorCategoryDefaults[category].label}」。</p>
        ) : category === "monk" ? (
          <p className="armor-hint">{stats.shieldActive
            ? "已装备盾牌，武僧无甲防御暂停。卸盾后自动恢复感知加值。"
            : "10 + 敏捷调整值 + 感知调整值。穿甲或持盾时暂停。"}</p>
        ) : category === "barbarian" ? (
          <p className="armor-hint">10 + 敏捷调整值 + 体质调整值。可以持盾，穿甲时暂停。</p>
        ) : category === "mageArmor" ? (
          <p className="armor-hint">13 + 敏捷调整值。穿甲时法术结束。到期后请手动切换计算方式。</p>
        ) : null}
        <div className="adjustment-grid armor-grid">
          <label>
            计算方式
            <select value={equipped ? stats.armorCategory : category} disabled={!editing || equipped}
              onChange={event => categoryChanged(event.target.value as ArmorMethod)}>
              {Object.entries(armorCategoryDefaults).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
          </label>
          <label>
            基础 AC
            <input type="number" disabled={!editing || fixed} value={stats.armorBase}
              onChange={event => setBase(Number(event.target.value))} />
          </label>
          <label>
            最大敏捷调整值
            <input type="number" min="0" disabled={!editing || fixed} value={stats.armorMaxDex}
              onChange={event => setMaxDex(Math.max(0, Number(event.target.value)))} />
          </label>
          <label>
            固定额外加值
            <input type="number" disabled={!editing} value={bonus}
              onChange={event => setBonus(Number(event.target.value))} />
          </label>
        </div>
        <label className="formula-field">
          额外加值公式
          <input value={formula} disabled={!editing} placeholder={editing ? "例如 pb / 2" : "无"}
            onChange={event => setFormula(event.target.value)} />
        </label>
        {error && <p className="formula-error">{error}</p>}
        <div className="modal-actions">
          <button className="small-button ghost" type="button" onClick={onClose}>
            {editing ? "取消" : "关闭"}
          </button>
          {editing && (
            <button className="small-button accent" type="button" disabled={Boolean(error)}
              onClick={() => onSave({ category, base, maxDex, adjustment })}>
              保存配置
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
