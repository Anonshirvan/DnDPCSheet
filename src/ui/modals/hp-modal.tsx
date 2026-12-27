/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { useState } from "react";
import { createId, hitDieRolls, resizeHitDice, modifier, signed } from "../../data";
import { abilityTotals, calculateMaxHp } from "../../rules";
import type { CharacterData, HitDiePool } from "../../types";
import { Icon } from "../icons";

export function HpCalculationModal({
  character,
  equipmentBonus,
  featureBonuses,
  onClose,
  onSave,
}: {
  character: CharacterData;
  equipmentBonus: number;
  featureBonuses: { name: string; amount: number }[];
  onClose: () => void;
  onSave: (hp: CharacterData["combat"]["hp"], pools: HitDiePool[]) => void;
}) {
  const [hp, setHp] = useState(() => structuredClone(character.combat.hp));
  const [pools, setPools] = useState(() =>
    structuredClone(character.combat.hitDicePools),
  );
  const con = modifier(abilityTotals(character).scores.con);
  const updatePool = (poolIndex: number, patch: Partial<HitDiePool>) =>
    setPools((current) =>
      current.map((pool, index) => {
        if (index !== poolIndex) return pool;
        const next = { ...pool, ...patch, count: pool.count };
        if (patch.count !== undefined)
          resizeHitDice(next, Math.max(1, Math.min(10000, Math.floor(patch.count))));
        if (patch.remaining !== undefined) {
          next.excessSpent = undefined;
          next.remaining = Math.max(0, Math.min(next.count, Math.floor(patch.remaining)));
        }
        next.rolls = hitDieRolls(next.die, next.count, poolIndex === 0, next.rolls);
        return next;
      }),
    );
  const previewCharacter = structuredClone(character);
  previewCharacter.combat.hp = hp;
  previewCharacter.combat.hitDicePools = pools.map((pool, index) => ({
    ...pool, rolls: hitDieRolls(pool.die, pool.count, index === 0, pool.rolls),
  }));
  const preview = Math.max(1, calculateMaxHp(previewCharacter) + equipmentBonus + featureBonuses.reduce((sum, f) => sum + f.amount, 0));
  let globalIndex = 0;
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="modal hp-modal" role="dialog" aria-modal="true">
        <p className="modal-kicker">生命值计算</p>
        <h3>生命骰与生命上限</h3>
        <div className="hp-formula-summary">
          <strong>{preview}</strong>
          <span>最大生命值</span>
          <small>
            CON {signed(con)} ×{" "}
            {pools.reduce((sum, pool) => sum + pool.count, 0)} HD · 每 HD 额外{" "}
            {signed(hp.bonusPerDie)} · 其他 {signed(hp.otherBonus)}
            {featureBonuses.map(f => " · " + f.name + " " + signed(f.amount))}
            {equipmentBonus !== 0 && " · 装备 " + signed(equipmentBonus)}
          </small>
        </div>
        <div className="modal-tabs hp-mode-tabs">
          <button
            className={hp.mode === "average" ? "active" : ""}
            type="button"
            onClick={() => setHp({ ...hp, mode: "average" })}
          >
            取生命骰期望
          </button>
          <button
            className={hp.mode === "rolled" ? "active" : ""}
            type="button"
            onClick={() => setHp({ ...hp, mode: "rolled" })}
          >
            逐枚掷骰
          </button>
        </div>
        <div className="hp-bonus-grid">
          <label>
            每 HD 额外 HP
            <input
              type="number"
              value={hp.bonusPerDie}
              onChange={(event) =>
                setHp({ ...hp, bonusPerDie: Number(event.target.value) })
              }
            />
          </label>
          <label>
            其他固定 HP
            <input
              type="number"
              value={hp.otherBonus}
              onChange={(event) =>
                setHp({ ...hp, otherBonus: Number(event.target.value) })
              }
            />
          </label>
        </div>
        <div className="hd-pool-editor">
          <div className="hd-pool-head">
            <span>来源</span>
            <span>面数</span>
            <span>数量</span>
            <span>剩余</span>
            <span />
          </div>
          {pools.map((pool, index) => (
            <div className="hd-pool-row" key={pool.id}>
              <input
                value={pool.sourceName}
                disabled={Boolean(pool.sourceId)}
                onChange={(event) =>
                  updatePool(index, { sourceName: event.target.value })
                }
              />
              <select
                value={pool.die}
                onChange={(event) => updatePool(index, { die: Number(event.target.value) })}
              >
                {[4, 6, 8, 10, 12].map((die) => (
                  <option value={die} key={die}>
                    d{die}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                max="10000"
                value={pool.count}
                onChange={(event) =>
                  updatePool(index, { count: Number(event.target.value) })
                }
              />
              <input
                type="number"
                min="0"
                max={pool.count}
                value={pool.remaining}
                onChange={(event) =>
                  updatePool(index, { remaining: Number(event.target.value) })
                }
              />
              {!pool.sourceId && (
                <button
                  className="icon-button danger"
                  type="button"
                  aria-label="删除生命骰池"
                  onClick={() =>
                    setPools((current) =>
                      current.filter((_, poolIndex) => poolIndex !== index),
                    )
                  }
                >
                  <Icon name="trash" size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          className="text-button add-hd-pool"
          type="button"
          onClick={() =>
            setPools((current) => [
              ...current,
              {
                id: createId("hd-pool"),
                sourceName: "自定义来源",
                die: 8,
                count: 1,
                remaining: 1,
                rolls: [5],
              },
            ])
          }
        >
          <Icon name="plus" size={14} />
          添加生命骰池
        </button>
        <div className="hd-roll-table">
          <div className="hd-roll-head">
            <span>#</span>
            <span>来源</span>
            <span>生命骰</span>
            <span>{hp.mode === "average" ? "期望值" : "掷骰记录"}</span>
          </div>
          {pools.flatMap((pool, poolIndex) =>
            Array.from({ length: pool.count }, (_, rollIndex) => {
              const isFirst = globalIndex === 0;
              const rowNumber = ++globalIndex;
              const value = isFirst
                ? pool.die
                : hp.mode === "average"
                  ? Math.floor(pool.die / 2) + 1
                  : pool.rolls[rollIndex];
              return (
                <div className="hd-roll-row" key={`${pool.id}-${rollIndex}`}>
                  <span>{rowNumber}</span>
                  <span>{pool.sourceName}</span>
                  <span>d{pool.die}</span>
                  {hp.mode === "rolled" ? (
                    <input
                      type="number"
                      min="1"
                      max={pool.die}
                      disabled={isFirst}
                      value={value}
                      onChange={(event) =>
                        setPools((current) =>
                          current.map((item, index) =>
                            index === poolIndex
                              ? {
                                  ...item,
                                  rolls: item.rolls.map((roll, indexOfRoll) =>
                                    indexOfRoll === rollIndex
                                      ? Number(event.target.value)
                                      : roll,
                                  ),
                                }
                              : item,
                          ),
                        )
                      }
                    />
                  ) : (
                    <strong>{value}</strong>
                  )}{" "}
                  {isFirst && <small>首枚取满</small>}
                </div>
              );
            }),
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
            disabled={!pools.length}
            onClick={() => onSave(hp, previewCharacter.combat.hitDicePools)}
          >
            应用计算
          </button>
        </div>
      </div>
    </div>
  );
}
