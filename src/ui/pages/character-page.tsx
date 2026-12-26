/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. */
import { useState } from "react";
import { Icon } from "../icons";
import { Field, TextArea, PageTitle, Panel } from "../primitives";
import { casterLevelModeLabels, rulesetLabels } from "../meta";
import { originSpeed, skillMeta, createId, signed, levelProficiency, validClassLevel } from "../../data";
import { sealDiceCommand, liDiceText } from "../../export";
import type { Ruleset } from "../../types";
import type { SheetViewModel } from "../view-model";

function ClassLevel({ level, disabled, commit }: {
  level: number;
  disabled: boolean;
  commit: (next: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  return (
    <label>
      等级
      <input
        disabled={disabled}
        type="number"
        min="1"
        max="20"
        step="1"
        value={draft ?? level}
        aria-invalid={invalid}
        onChange={event => {
          setInvalid(false);
          setDraft(event.target.value);
        }}
        onKeyDown={event => {
          if (event.key === "Escape") {
            event.currentTarget.value = String(level);
            setDraft(null);
          }
          if (event.key === "Enter" || event.key === "Escape") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
        onBlur={event => {
          const next = event.currentTarget.valueAsNumber;
          setDraft(null);
          setInvalid(!validClassLevel(next));
          if (validClassLevel(next) && next !== level) commit(next);
        }}
      />
      {invalid && <span role="alert">请输入 1 至 20 的整数</span>}
    </label>
  );
}

export function CharacterPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    character,
    editing,
    resetCharacter,
    mutate,
    setIdentity,
    setAdjustmentTarget,
    totalLevel,
    passivePerception,
    maxHp,
    equipmentStats,
    weightSummary,
    ledgerTotals,
    diceExportInput,
    copyDiceExport,
    classOptions,
    raceOptions,
    backgroundOptions,
    selectedRaceData,
    selectedBackground,
    backgroundGrants,
    classSummary,
    updateClassSelection,
    addClassSelection,
    removeClassSelection,
  } = sheet;
  return (
    <>
      <PageTitle eyebrow="第二页 · 人物信息" title="角色档案" />
      <div className="character-layout">
        <Panel title="身份与来历" icon="user" className="identity-panel">
          <div className="form-grid">
            <label>
              规则版本
              <select
                disabled={!editing}
                value={character.ruleset}
                onChange={(event) => {
                  const nextRuleset = event.target.value as Ruleset;
                  if (nextRuleset !== character.ruleset) void resetCharacter(nextRuleset);
                }}
              >
                {(Object.keys(rulesetLabels) as Ruleset[]).map((ruleset) => (
                  <option value={ruleset} key={ruleset}>
                    {rulesetLabels[ruleset]}
                  </option>
                ))}
              </select>
            </label>
            <label className="span-2">
              角色姓名
              <Field
                value={character.identity.name}
                editing={editing}
                label="角色姓名"
                onChange={(value) => setIdentity("name", value)}
              />
            </label>
            <label>
              玩家
              <Field
                value={character.identity.player}
                editing={editing}
                label="玩家"
                onChange={(value) => setIdentity("player", value)}
              />
            </label>
            <label>
              代称
              <Field
                value={character.identity.pronouns}
                editing={editing}
                label="代称"
                onChange={(value) => setIdentity("pronouns", value)}
              />
            </label>
            <label>
              背景
              <Field
                value={character.identity.background}
                editing={editing}
                label="背景"
                onChange={(value) => setIdentity("background", value)}
              />
            </label>
            <label>
              阵营
              <Field
                value={character.identity.alignment}
                editing={editing}
                label="阵营"
                onChange={(value) => setIdentity("alignment", value)}
              />
            </label>
            <label>
              经验值
              <Field
                type="number"
                min={0}
                value={character.identity.experience}
                editing={editing}
                label="经验值"
                onChange={(value) => setIdentity("experience", Number(value))}
              />
            </label>
            <label>
              基础熟练加值
              <div className="field-with-config">
                <Field
                  type="number"
                  value={character.combat.proficiencyBonus}
                  editing={editing}
                  label="基础熟练加值"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.combat.proficiencyBonus = Number(value);
                    })
                  }
                />
                {editing && (
                  <button
                    type="button"
                    aria-label="配置熟练加值"
                    onClick={() => setAdjustmentTarget({ kind: "proficiency" })}
                  >
                    <Icon name="spark" size={14} />
                  </button>
                )}
              </div>
            </label>
          </div>
        </Panel>
        <Panel title="熟练项与语言" icon="scroll">
          <div className="proficiency-list">
            <label>
              护甲
              <TextArea
                rows={2}
                value={character.proficiencies.armor}
                editing={editing}
                label="护甲熟练"
                onChange={(value) =>
                  mutate((draft) => {
                    draft.proficiencies.armor = value;
                  })
                }
              />
            </label>
            <label>
              武器
              <TextArea
                rows={2}
                value={character.proficiencies.weapons}
                editing={editing}
                label="武器熟练"
                onChange={(value) =>
                  mutate((draft) => {
                    draft.proficiencies.weapons = value;
                  })
                }
              />
            </label>
            <label>
              工具
              <TextArea
                rows={2}
                value={character.proficiencies.tools}
                editing={editing}
                label="工具熟练"
                onChange={(value) =>
                  mutate((draft) => {
                    draft.proficiencies.tools = value;
                  })
                }
              />
              {backgroundGrants?.toolsText && (
                <small className="proficiency-grant-hint">
                  背景授予：{backgroundGrants.toolsText}
                </small>
              )}
            </label>
            <label>
              语言
              <TextArea
                rows={2}
                value={character.proficiencies.languages}
                editing={editing}
                label="语言"
                onChange={(value) =>
                  mutate((draft) => {
                    draft.proficiencies.languages = value;
                  })
                }
              />
              {backgroundGrants?.languagesText && (
                <small className="proficiency-grant-hint">
                  背景授予：{backgroundGrants.languagesText}
                </small>
              )}
            </label>
          </div>
        </Panel>
        <Panel title="种族与职业" icon="book" className="span-full">
          <div className="origin-selectors">
            <label>
              种族
              <select
                disabled={!editing}
                value={character.origin.raceResourceId}
                onChange={(event) =>
                  mutate((draft) => {
                    const nextRace = raceOptions.find(entry => entry.id === event.target.value);
                    const priorSpeed = originSpeed(draft, selectedRaceData?.speed);
                    draft.origin.raceResourceId = event.target.value;
                    draft.origin.subraceId = "";
                    draft.identity.ancestry = nextRace?.name || "种族";
                    if (!draft.combat.speedOverride && draft.combat.speed === priorSpeed)
                      draft.combat.speed = originSpeed(draft, nextRace?.data?.speed);
                  })
                }
              >
                <option value="">选择种族…</option>
                {raceOptions.map((entry) => (
                  <option value={entry.id} key={entry.id}>
                    {entry.name} · {entry.packId?.startsWith("pcsheet-srd-") && String(entry.data?.englishName) + " · "}{entry.source}
                  </option>
                ))}
              </select>
            </label>
            <label>
              亚种 / 血系
              <select
                disabled={!editing || !selectedRaceData?.subraces.length}
                value={character.origin.subraceId}
                onChange={(event) =>
                  mutate((draft) => {
                    const priorSpeed = originSpeed(draft, selectedRaceData?.speed);
                    draft.origin.subraceId = event.target.value;
                    if (!draft.combat.speedOverride && draft.combat.speed === priorSpeed)
                      draft.combat.speed = originSpeed(draft, selectedRaceData?.speed);
                  })
                }
              >
                <option value="">
                  {selectedRaceData?.subraces.length
                    ? "选择亚种或血系…"
                    : "当前种族没有亚种选项"}
                </option>
                {selectedRaceData?.subraces.map((entry) => (
                  <option value={entry.id} key={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              背景
              <select
                disabled={!editing}
                value={character.origin.backgroundResourceId}
                onChange={(event) =>
                  mutate((draft) => {
                    draft.origin.backgroundResourceId = event.target.value;
                    const selected = backgroundOptions.find(
                      (entry) => entry.id === event.target.value,
                    );
                    if (selected) draft.identity.background = selected.name;
                  })
                }
              >
                <option value="">选择背景…</option>
                {backgroundOptions.map((entry) => (
                  <option value={entry.id} key={`${entry.packId}-${entry.id}`}>
                    {entry.name} · {entry.packId?.startsWith("pcsheet-srd-") && String(entry.data?.englishName) + " · "}{entry.source}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {backgroundGrants && (
            <div className="background-grants">
              <h4>{selectedBackground?.name} · 背景授予</h4>
              <dl>
                {backgroundGrants.skillsText && (
                  <div>
                    <dt>技能熟练</dt>
                    <dd>
                      {backgroundGrants.skills.length
                        ? backgroundGrants.skills
                            .map(
                              (key) =>
                                skillMeta.find((item) => item.key === key)
                                  ?.label || key,
                            )
                            .join("、")
                        : backgroundGrants.skillsText}
                      <i>已并入技能面板</i>
                    </dd>
                  </div>
                )}
                {backgroundGrants.abilityText && (
                  <div>
                    <dt>属性值</dt>
                    <dd>{backgroundGrants.abilityText}</dd>
                  </div>
                )}
                {backgroundGrants.featName && (
                  <div>
                    <dt>起源专长</dt>
                    <dd>
                      {backgroundGrants.featName}
                      <i>已列入特性页起源专长</i>
                    </dd>
                  </div>
                )}
                {backgroundGrants.featureName && (
                  <div>
                    <dt>背景特性</dt>
                    <dd>
                      {backgroundGrants.featureName}
                      <i>已列入特性页背景栏目</i>
                    </dd>
                  </div>
                )}
                {backgroundGrants.toolsText && (
                  <div>
                    <dt>工具熟练</dt>
                    <dd>{backgroundGrants.toolsText}</dd>
                  </div>
                )}
                {backgroundGrants.languagesText && (
                  <div>
                    <dt>语言</dt>
                    <dd>{backgroundGrants.languagesText}</dd>
                  </div>
                )}
                {backgroundGrants.equipmentText && (
                  <div>
                    <dt>起始装备</dt>
                    <dd>{backgroundGrants.equipmentText}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
          <div className="class-selector-list">
            {classSummary.map(
              ({ selection, data, availableSubclasses, subclassLevel, spellcasting, missingSource }, index) => (
                <div
                  className={`class-selector-row ${selection.level < subclassLevel ? "without-subclass" : ""}`}
                  key={selection.id}
                >
                  <span className="class-index">{index + 1}</span>
                  <label>
                    职业
                    <select
                      disabled={!editing}
                      value={data ? selection.classResourceId : ""}
                      onChange={(event) =>
                        updateClassSelection(selection.id, {
                          classResourceId: event.target.value,
                        })
                      }
                    >
                      <option value="">
                        {selection.classResourceId && !data ? "职业来源不可用" : "选择职业…"}
                      </option>
                      {classOptions.map((entry) => (
                        <option
                          value={entry.id}
                          key={`${entry.packId}-${entry.id}`}
                        >
                          {entry.name} ·{" "}
                          {entry.packId?.startsWith("pcsheet-srd-") ? String(entry.data?.englishName) + " · " + entry.source?.split(" · ")[0] : entry.tags?.find((tag) =>
                            /^(2014|2024)$/.test(tag),
                          ) || entry.packName}
                        </option>
                      ))}
                    </select>
                  </label>
                  <ClassLevel
                    disabled={!editing || missingSource}
                    level={selection.level}
                    commit={level => updateClassSelection(selection.id, { level })}
                  />
                  {selection.level >= subclassLevel && (
                    <label>
                      {data?.subclassLabel || "子职"}
                      <select
                        disabled={!editing || missingSource || !availableSubclasses.length}
                        value={selection.subclassId}
                        onChange={(event) =>
                          updateClassSelection(selection.id, {
                            subclassId: event.target.value,
                          })
                        }
                      >
                        <option value="">
                          {availableSubclasses.length
                            ? `选择${data?.subclassLabel || "子职"}…`
                            : "当前职业没有子职资源"}
                        </option>
                        {availableSubclasses.map((entry) => (
                          <option value={entry.id} key={entry.id}>
                            {entry.name}{entry.adapted ? "（2014 兼容）" : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <span className="class-mechanics">
                    {missingSource ? "来源不可用" : <>
                      d{data?.hitDie || 8}
                      <small>{casterLevelModeLabels[spellcasting?.mode || "none"]}</small>
                    </>}
                  </span>
                  {editing && character.classes.length > 1 && (
                    <button
                      className="icon-button danger"
                      type="button"
                      aria-label="移除职业"
                      onClick={() => removeClassSelection(selection.id)}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  )}
                  {!!selection.storedCasting?.length && (
                    <small className="missing-source">
                      已保留 {selection.storedCasting.map(({ source }) =>
                        source.name + "（" + source.spells.length + " 道）").join("、")}，重新选择对应职业并解锁施法后恢复。
                    </small>
                  )}
                  {missingSource && (
                    <p className="missing-source" role="status">
                      职业或子职来源不可用，已保留原等级和法术。请在资源页启用或重新导入对应包后调整等级。
                    </p>
                  )}
                </div>
              ),
            )}
          </div>
          {editing && (
            <button
              className="text-button add-class-button"
              type="button"
              onClick={addClassSelection}
            >
              <Icon name="plus" size={14} />
              添加兼职
            </button>
          )}
          <div className="class-total">
            总等级 <strong>{totalLevel}</strong> · 标准熟练加值{" "}
            {signed(levelProficiency(totalLevel))}
          </div>
        </Panel>
        <Panel title="财富" icon="coins" className="span-full">
          <div className="currency-row">
            {(["cp", "sp", "ep", "gp", "pp"] as const).map((coin) => (
              <label key={coin}>
                <span className={`coin ${coin}`}>{coin.toUpperCase()}</span>
                <Field
                  type="number"
                  min={0}
                  value={character.currency[coin]}
                  editing
                  label={`${coin} 钱币`}
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.currency[coin] = Number(value);
                    })
                  }
                />
              </label>
            ))}
          </div>
          <div className="ledger">
            <div className="ledger-head">
              <label className="ledger-starting">
                起始财富（GP）
                <Field
                  type="number"
                  min={0}
                  value={character.ledger.startingWealthGp}
                  editing={editing}
                  label="起始财富"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.ledger.startingWealthGp = Math.max(0, Number(value));
                    })
                  }
                />
              </label>
              <div className="ledger-summary">
                <span>
                  总收入 <strong>{ledgerTotals.totalIncome}</strong>
                </span>
                <span>
                  总支出 <strong>{ledgerTotals.totalExpense}</strong>
                </span>
                <span className={ledgerTotals.balance < 0 ? "negative" : ""}>
                  结余 <strong>{ledgerTotals.balance}</strong> GP
                </span>
              </div>
              <button
                className="text-button"
                type="button"
                onClick={() =>
                  mutate((draft) => {
                    draft.ledger.transactions.push({
                      id: createId("transaction"),
                      direction: "income",
                      amountGp: 0,
                      note: "",
                      createdAt: new Date().toISOString(),
                    });
                  })
                }
              >
                <Icon name="plus" size={13} />
                记一笔
              </button>
            </div>
            {character.ledger.transactions.length > 0 && (
              <div className="ledger-table">
                {character.ledger.transactions.map((transaction, index) => (
                  <div className="ledger-row" key={transaction.id}>
                    <select
                      aria-label="收支方向"
                      value={transaction.direction}
                      onChange={(event) =>
                        mutate((draft) => {
                          draft.ledger.transactions[index].direction =
                            event.target.value === "expense" ? "expense" : "income";
                        })
                      }
                    >
                      <option value="income">收入</option>
                      <option value="expense">支出</option>
                    </select>
                    <Field
                      type="number"
                      min={0}
                      value={transaction.amountGp}
                      editing
                      label="金额（GP）"
                      onChange={(value) =>
                        mutate((draft) => {
                          draft.ledger.transactions[index].amountGp = Math.max(
                            0,
                            Number(value),
                          );
                        })
                      }
                    />
                    <Field
                      value={transaction.note}
                      editing
                      label="说明"
                      className="ledger-note"
                      onChange={(value) =>
                        mutate((draft) => {
                          draft.ledger.transactions[index].note = value;
                        })
                      }
                    />
                    <button
                      className="icon-button danger"
                      type="button"
                      aria-label="删除流水"
                      onClick={() =>
                        mutate((draft) => {
                          draft.ledger.transactions.splice(index, 1);
                        })
                      }
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Panel>
        <Panel title="旅行数据" icon="speed" className="span-full">
          <div className="record-strip">
            <div>
              <span>生命骰</span>
              <strong>
                {character.combat.hitDicePools
                  .map((pool) => `${pool.remaining}/${pool.count}d${pool.die}`)
                  .join(" · ")}
              </strong>
            </div>
            <div>
              <span>最大生命</span>
              <strong>{maxHp}</strong>
            </div>
            <div className={weightSummary.overloaded ? "overloaded" : ""}>
              <span>随身负重</span>
              <strong>
                {weightSummary.carriedWeight.toFixed(1)} /{" "}
                {weightSummary.capacity} 磅
              </strong>
              {weightSummary.overloaded && <small>超载</small>}
            </div>
            <div>
              <span>已调谐</span>
              <strong>
                {character.inventory.filter((item) => item.attuned && item.quantity > 0).length} / {equipmentStats.attunementLimit}
              </strong>
            </div>
            <div>
              <span>被动察觉</span>
              <strong>{passivePerception}</strong>
            </div>
          </div>
        </Panel>
        <Panel title="骰子平台导出" icon="dice" className="span-full">
          <div className="export-actions">
            <button
              className="small-button"
              type="button"
              onClick={() => copyDiceExport("seal")}
            >
              <Icon name="dice" size={15} />
              复制海豹骰指令
            </button>
            <button
              className="small-button"
              type="button"
              onClick={() => copyDiceExport("li")}
            >
              <Icon name="dice" size={15} />
              复制梨骰录卡
            </button>
          </div>
          <details className="export-preview">
            <summary>查看导出内容</summary>
            <label>
              海豹骰
              <textarea readOnly rows={3} value={sealDiceCommand(diceExportInput)} />
            </label>
            <label>
              梨骰
              <textarea readOnly rows={8} value={liDiceText(diceExportInput)} />
            </label>
          </details>
        </Panel>
      </div>
    </>
  );
}
