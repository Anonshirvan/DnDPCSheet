/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { useState } from "react";
import { abilityMeta, createId, fixedScalingValue } from "../../data";
import { evaluateScalingValue } from "../../rules";
import type { AbilityKey, CounterRuleContext, ResourceCounter } from "../../types";

type CounterRecoveryPreset =
  | "manual"
  | "shortAll"
  | "longAll"
  | "dawnAll"
  | "shortOneLongAll";

const counterRecoveryPresetLabels: Record<CounterRecoveryPreset, string> = {
  manual: "仅手动调整",
  shortAll: "短休回满",
  longAll: "长休回满",
  dawnAll: "黎明回满",
  shortOneLongAll: "短休恢复 1，长休回满",
};

function recoveryPresetFor(counter: ResourceCounter | undefined): CounterRecoveryPreset {
  const recoveries = counter?.recoveries || [];
  if (
    recoveries.length === 2 &&
    recoveries.some(
      (recovery) =>
        recovery.trigger === "shortRest" &&
        recovery.amount !== "all" &&
        recovery.amount.kind === "fixed" &&
        Number(recovery.amount.value) === 1,
    ) &&
    recoveries.some(
      (recovery) => recovery.trigger === "longRest" && recovery.amount === "all",
    )
  )
    return "shortOneLongAll";
  if (recoveries.length === 1 && recoveries[0].amount === "all") {
    if (recoveries[0].trigger === "shortRest") return "shortAll";
    if (recoveries[0].trigger === "longRest") return "longAll";
    if (recoveries[0].trigger === "dawn") return "dawnAll";
  }
  return "manual";
}

function recoveriesForPreset(preset: CounterRecoveryPreset): ResourceCounter["recoveries"] {
  if (preset === "shortAll") return [{ trigger: "shortRest", amount: "all" }];
  if (preset === "longAll") return [{ trigger: "longRest", amount: "all" }];
  if (preset === "dawnAll") return [{ trigger: "dawn", amount: "all" }];
  if (preset === "shortOneLongAll")
    return [
      { trigger: "shortRest", amount: fixedScalingValue(1) },
      { trigger: "longRest", amount: "all" },
    ];
  return [];
}

export function CounterModal({
  counter,
  context,
  onClose,
  onSave,
}: {
  counter?: ResourceCounter;
  context: CounterRuleContext;
  onClose: () => void;
  onSave: (counter: ResourceCounter) => void;
}) {
  const [name, setName] = useState(counter?.name || "新资源");
  const [source, setSource] = useState(counter?.source || "自定义");
  const [current, setCurrent] = useState(counter?.current ?? 1);
  const [maximum, setMaximum] = useState(counter?.maximum || fixedScalingValue(1));
  const [preset, setPreset] = useState<CounterRecoveryPreset>(
    recoveryPresetFor(counter),
  );
  const draft: ResourceCounter = {
    id: counter?.id || "counter-preview",
    name,
    source,
    sourceRef: counter?.sourceRef,
    current,
    maximum,
    recoveries: recoveriesForPreset(preset),
  };
  let maximumPreview = 0;
  let formulaError = "";
  try {
    maximumPreview = evaluateScalingValue(maximum, context);
  } catch (error) {
    formulaError = error instanceof Error ? error.message : "上限公式无效";
  }
  const updateMaximum = (patch: Partial<ResourceCounter["maximum"]>) =>
    setMaximum((value) => ({ ...value, ...patch }));
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="modal counter-modal" role="dialog" aria-modal="true">
        <p className="modal-kicker">次数资源</p>
        <h3>{counter ? "编辑资源" : "新建资源"}</h3>
        <div className="counter-form-grid">
          <label>
            名称
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            来源
            <input value={source} onChange={(event) => setSource(event.target.value)} />
          </label>
          <label>
            当前值
            <input
              type="number"
              min="0"
              value={current}
              onChange={(event) => setCurrent(Number(event.target.value))}
            />
          </label>
          <label>
            上限来源
            <select
              value={maximum.kind}
              onChange={(event) =>
                updateMaximum({ kind: event.target.value as ResourceCounter["maximum"]["kind"] })
              }
            >
              <option value="fixed">固定值</option>
              <option value="proficiencyBonus">熟练加值</option>
              <option value="abilityModifier">属性调整值</option>
              <option value="characterLevel">角色总等级</option>
              <option value="classLevel">指定职业等级</option>
              <option value="formula">公式</option>
            </select>
          </label>
          {maximum.kind === "fixed" && (
            <label>
              固定上限
              <input
                type="number"
                min="0"
                value={maximum.value || 0}
                onChange={(event) => updateMaximum({ value: Number(event.target.value) })}
              />
            </label>
          )}
          {maximum.kind === "abilityModifier" && (
            <label>
              属性
              <select
                value={maximum.ability || "int"}
                onChange={(event) => updateMaximum({ ability: event.target.value as AbilityKey })}
              >
                {abilityMeta.map((ability) => (
                  <option value={ability.key} key={ability.key}>
                    {ability.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {maximum.kind === "classLevel" && (
            <label>
              职业键 classKey
              <input
                value={maximum.classKey || ""}
                onChange={(event) => updateMaximum({ classKey: event.target.value })}
              />
            </label>
          )}
          {maximum.kind === "formula" && (
            <label className="span-2">
              公式
              <input
                value={maximum.formula || ""}
                placeholder="例如 pb + wis"
                onChange={(event) => updateMaximum({ formula: event.target.value })}
              />
            </label>
          )}
          <label>
            乘数
            <input
              type="number"
              value={maximum.multiplier}
              onChange={(event) => updateMaximum({ multiplier: Number(event.target.value) })}
            />
          </label>
          <label>
            除数
            <input
              type="number"
              value={maximum.divisor}
              onChange={(event) => updateMaximum({ divisor: Number(event.target.value) || 1 })}
            />
          </label>
          <label>
            取整
            <select
              value={maximum.round}
              onChange={(event) =>
                updateMaximum({ round: event.target.value as ResourceCounter["maximum"]["round"] })
              }
            >
              <option value="down">向下取整</option>
              <option value="up">向上取整</option>
              <option value="nearest">四舍五入</option>
            </select>
          </label>
          <label>
            最低值
            <input
              type="number"
              min="0"
              value={maximum.minimum}
              onChange={(event) => updateMaximum({ minimum: Number(event.target.value) })}
            />
          </label>
          <label className="span-2">
            恢复方式
            <select
              value={preset}
              onChange={(event) => setPreset(event.target.value as CounterRecoveryPreset)}
            >
              {(Object.keys(counterRecoveryPresetLabels) as CounterRecoveryPreset[]).map(
                (key) => (
                  <option value={key} key={key}>
                    {counterRecoveryPresetLabels[key]}
                  </option>
                ),
              )}
            </select>
          </label>
        </div>
        {preset !== "manual" && (
          <p className="rest-note">完成长休时结算休息资源。游戏中到了黎明，另点「黎明恢复」，即使没有长休也能结算。</p>
        )}
        <div className="counter-preview">
          <span>计算上限</span>
          <strong>{formulaError ? "—" : maximumPreview}</strong>
          {formulaError && <small>{formulaError}</small>}
        </div>
        <div className="modal-actions">
          <button className="small-button ghost" type="button" onClick={onClose}>
            取消
          </button>
          <button
            className="small-button accent"
            type="button"
            disabled={!name.trim() || Boolean(formulaError)}
            onClick={() =>
              onSave({
                ...draft,
                id: counter?.id || createId("counter"),
                name: name.trim(),
                source: source.trim() || "自定义",
                current: Math.max(0, Math.min(maximumPreview, Number(current) || 0)),
              })
            }
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
