/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { useState, type ReactNode } from "react";
import { Icon } from "../icons";
import { Field, TextArea, PageTitle, Panel } from "../primitives";
import { casterLevelModeLabels, rulesetLabels } from "../meta";
import { abilityMeta, createId, signed, levelProficiency, originSpeed, validClassLevel } from "../../data";
import { isLegacyChoice, resourceOptionKey, selectionValue } from "../../resources";
import { setPurseCoin, syncPurse } from "../../rules";
import { sealDiceCommand, liDiceText } from "../../export";
import type { Ruleset } from "../../types";
import type { SheetViewModel } from "../view-model";

// A nonempty, untrimmed value cannot collide with either a valid book ID or manual entry.
const unavailable = " ";

function NameOptions({ label, missing, editing }: { label: string; missing: boolean; editing: boolean }) {
  return <>
    {missing && <option value={unavailable} disabled>{label}来源不可用</option>}
    {(!missing || editing) && <option value="">自填{label}</option>}
  </>;
}

function NameChoice({ label, children, hasOptions, editing, manual, value, onChange }: {
  label: string;
  children: ReactNode;
  hasOptions: boolean;
  editing: boolean;
  manual: boolean;
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="name-choice">
      <label hidden={manual && (!hasOptions || !editing)}>{label}{children}</label>
      {manual && (
        <label>
          自填{label}
          <Field value={value || ""} editing={editing} label={"自填" + label} onChange={onChange} />
        </label>
      )}
    </div>
  );
}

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

const xpThresholds = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
  85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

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
    selectedRace,
    selectedRaceData,
    automaticSpeed,
    followOriginSpeed,
    selectedBackground,
    backgroundGrants,
    classSummary,
    updateClassSelection,
    addClassSelection,
    removeClassSelection,
  } = sheet;
  const changeLedger = (update: (ledger: typeof character.ledger) => void) =>
    mutate(draft => {
      update(draft.ledger);
      syncPurse(draft);
    });
  const xp = character.identity.experience;
  const xpLevel = xpThresholds.filter(minimum => xp >= minimum).length;
  const missingRace = !!character.origin.raceResourceId && !selectedRace;
  const missingSubrace = !!character.origin.subraceId && !sheet.selectedSubrace;
  const missingBackground = !!character.origin.backgroundResourceId && !selectedBackground;
  const confirmDetach = (label: string) =>
    window.confirm(`${label}来源不可用。更改后，即使重新启用原书也不会自动恢复该选择。确认更改？`);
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
                onChange={(value) => setIdentity("experience", Math.max(0, Math.trunc(Number(value))))}
              />
              <small className="proficiency-grant-hint">
                {totalLevel >= 20 ? "已达 20 级" : xpLevel > totalLevel
                  ? "可升至 " + xpLevel + " 级，请在职业栏分配等级"
                  : "距 " + (totalLevel + 1) + " 级还差 " + (xpThresholds[totalLevel] - xp) + " XP"}
              </small>
            </label>
            <label>
              基础熟练加值
              <div className="field-with-config">
                <Field
                  type="number"
                  value={character.combat.proficiencyBonus}
                  commitOnBlur
                  editing={editing}
                  label="基础熟练加值"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.combat.proficiencyBonus = Number(value);
                      draft.combat.proficiencyBonusOverride = Number(value) !== levelProficiency(totalLevel) || undefined;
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
              {editing && (character.combat.proficiencyBonusOverride ||
                character.combat.proficiencyBonus !== levelProficiency(totalLevel)) && (
                <button type="button" className="text-button" onClick={() => mutate(draft => {
                  draft.combat.proficiencyBonus = levelProficiency(totalLevel);
                  delete draft.combat.proficiencyBonusOverride;
                })}>恢复标准 +{levelProficiency(totalLevel)}</button>
              )}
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
            <NameChoice label="种族" editing={editing} hasOptions={!!raceOptions.length}
              manual={!character.origin.raceResourceId} value={character.identity.ancestry}
              onChange={value => setIdentity("ancestry", value)}>
              <select
                disabled={!editing}
                value={missingRace ? unavailable : resourceOptionKey(selectedRace)}
                onChange={(event) => {
                  if ((missingRace || missingSubrace) && !confirmDetach("种族或亚种")) return;
                  const nextRace = raceOptions.find(entry => resourceOptionKey(entry) === event.target.value);
                  mutate((draft) => {
                    draft.origin.raceResourceId = nextRace?.id || "";
                    draft.origin.racePackId = nextRace?.packId;
                    draft.origin.subraceId = "";
                    if (nextRace) {
                      delete draft.origin.customSubraceName;
                      draft.identity.ancestry = nextRace.name;
                    } else if ((missingRace || missingSubrace) && draft.combat.speed !== originSpeed()) {
                      draft.combat.speedOverride = true;
                    }
                  });
                }}
              >
                <NameOptions label="种族" missing={missingRace} editing={editing} />
                {raceOptions.map((entry) => (
                  <option value={resourceOptionKey(entry)} key={resourceOptionKey(entry)}>
                    {entry.name}{isLegacyChoice(entry, character.ruleset) && "（2014 兼容）"} · {entry.packName || entry.source}
                  </option>
                ))}
              </select>
            </NameChoice>
            <NameChoice label="亚种 / 血系" editing={editing} hasOptions={!!selectedRaceData?.subraces.length}
              manual={!character.origin.subraceId} value={character.origin.customSubraceName}
              onChange={value => mutate(draft => { draft.origin.customSubraceName = value || undefined; })}>
              <select
                disabled={!editing || (!missingSubrace && !selectedRaceData?.subraces.length)}
                value={missingSubrace ? unavailable : character.origin.subraceId}
                onChange={(event) => {
                  if (missingSubrace && !confirmDetach("亚种")) return;
                  const id = event.target.value;
                  mutate(draft => {
                    draft.origin.subraceId = id;
                    if (!id && missingSubrace && !missingRace &&
                      draft.combat.speed !== originSpeed(selectedRace?.data?.speed)) {
                      draft.combat.speedOverride = true;
                    }
                  });
                }}
              >
                <NameOptions label="亚种或血系" missing={missingSubrace} editing={editing} />
                {selectedRaceData?.subraces.map((entry) => (
                  <option value={entry.id} key={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </NameChoice>
            <NameChoice label="背景" editing={editing} hasOptions={!!backgroundOptions.length}
              manual={!character.origin.backgroundResourceId} value={character.identity.background}
              onChange={value => setIdentity("background", value)}>
              <select
                disabled={!editing}
                value={missingBackground ? unavailable : resourceOptionKey(selectedBackground)}
                onChange={(event) => {
                  if (missingBackground && !confirmDetach("背景")) return;
                  const selected = backgroundOptions.find(
                    (entry) => resourceOptionKey(entry) === event.target.value,
                  );
                  mutate((draft) => {
                    delete draft.origin.backgroundFeat;
                    draft.origin.backgroundResourceId = selected?.id || "";
                    draft.origin.backgroundPackId = selected?.packId;
                    if (selected) draft.identity.background = selected.name;
                  });
                }}
              >
                <NameOptions label="背景" missing={missingBackground} editing={editing} />
                {backgroundOptions.map((entry) => (
                  <option value={resourceOptionKey(entry)} key={resourceOptionKey(entry)}>
                    {entry.name}{isLegacyChoice(entry, character.ruleset) && "（2014 兼容）"} · {entry.packName || entry.source}
                  </option>
                ))}
              </select>
            </NameChoice>
          </div>
          <div className="origin-speed">
            <span>
              基础速度 {character.combat.speed} 尺 · {character.combat.speedOverride ? "手动" :
                automaticSpeed === undefined ? "保留上次速度" : selectedRace ? "跟随种族 / 亚种" : "默认"}
              {equipmentStats.speed !== character.combat.speed && " · 装备生效后 " + equipmentStats.speed + " 尺"}
              {automaticSpeed === undefined && " · 种族或亚种来源不可用，重新启用后可跟随"}
            </span>
            {editing && character.combat.speedOverride && (
              <button type="button" className="text-button" onClick={followOriginSpeed}>
                恢复跟随{automaticSpeed !== undefined && "（" + automaticSpeed + " 尺）"}
              </button>
            )}
          </div>
          {isLegacyChoice(selectedRace, character.ruleset) && (
            <p className="library-note">使用 2014 种族时，属性值调整按背景处理，忽略旧种族的属性加值。</p>
          )}
          {isLegacyChoice(selectedBackground, character.ruleset) && (
            <p className="library-note">使用 2014 背景时，请手动调整属性值。若背景未授予专长，可在「特性」页选择起源专长。</p>
          )}
          {backgroundGrants && (
            <div className="background-grants">
              <h4>{selectedBackground?.name} · 背景授予</h4>
              <dl>
                {backgroundGrants.skillsText && (
                  <div>
                    <dt>技能熟练</dt>
                    <dd>
                      {backgroundGrants.skillsText}
                      {backgroundGrants.skills.length > 0 && <i>固定熟练已并入技能面板</i>}
                      {backgroundGrants.skillsText.includes("选") && <i>自选项请在总览点选</i>}
                    </dd>
                  </div>
                )}
                {backgroundGrants.abilityText && (
                  <div>
                    <dt>属性值</dt>
                    <dd>{backgroundGrants.abilityText}</dd>
                  </div>
                )}
                {!!backgroundGrants.featChoices?.length && (
                  <div>
                    <dt>背景专长</dt>
                    <dd><select aria-label="背景专长" disabled={!editing} value={backgroundGrants.featName}
                      onChange={event => mutate(draft => { draft.origin.backgroundFeat = event.target.value || undefined; })}>
                      <option value="">请选择</option>
                      {backgroundGrants.featChoices.map(option => <option key={option}>{option}</option>)}
                    </select></dd>
                  </div>
                )}
                {backgroundGrants.featName && !backgroundGrants.featChoices?.length && (
                  <div>
                    <dt>背景专长</dt>
                    <dd>
                      {backgroundGrants.featName}
                      <i>已列入特性页</i>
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
              ({ selection, resource, subclass, data, availableSubclasses, subclassLevel, spellcasting, missingSource }, index) => (
                <div
                  className={`class-selector-row ${selection.level < subclassLevel ? "without-subclass" : ""}`}
                  key={selection.id}
                >
                  <span className="class-index">{index + 1}</span>
                  <NameChoice label="职业" editing={editing} hasOptions={!!classOptions.length}
                    manual={!selection.classResourceId} value={selection.customClassName}
                    onChange={value => mutate(draft => {
                      draft.classes[index].customClassName = value || undefined;
                      draft.identity.className = classSummary.map((item, i) =>
                        i === index ? value || "职业" : item.className).join(" / ");
                      const pool = draft.combat.hitDicePools.find(item => item.sourceId === selection.id);
                      if (pool) pool.sourceName = value || "职业";
                    })}>
                    <select
                      disabled={!editing}
                      value={selection.classResourceId && !data ? unavailable : selectionValue(resource, classOptions)}
                      onChange={(event) =>
                        updateClassSelection(selection.id, {
                          classResourceId: event.target.selectedOptions[0]?.dataset.id || "",
                          classPackId: event.target.selectedOptions[0]?.dataset.pack,
                        })
                      }
                    >
                      <NameOptions label="职业" missing={!!selection.classResourceId && !data} editing={editing} />
                      {classOptions.map((entry) => (
                        <option
                          disabled={classSummary.some(row => row.selection.id !== selection.id &&
                            row.data?.classKey === entry.data?.classKey)}
                          value={selectionValue(entry, classOptions)}
                          data-id={entry.id} data-pack={entry.packId}
                          key={resourceOptionKey(entry)}
                        >
                          {entry.name} · {entry.packName || entry.source}
                        </option>
                      ))}
                    </select>
                  </NameChoice>
                  <ClassLevel
                    disabled={!editing || missingSource}
                    level={selection.level}
                    commit={level => updateClassSelection(selection.id, { level })}
                  />
                  {selection.level >= subclassLevel && (
                    <NameChoice label={data?.subclassLabel || "子职"} editing={editing}
                      hasOptions={!!availableSubclasses.length}
                      manual={!selection.subclassId && !missingSource} value={selection.customSubclassName}
                      onChange={value => mutate(draft => { draft.classes[index].customSubclassName = value || undefined; })}>
                      <select
                        disabled={!editing || !data || (!missingSource && !availableSubclasses.length)}
                        value={missingSource ? unavailable : selectionValue(subclass, availableSubclasses)}
                        onChange={(event) =>
                          updateClassSelection(selection.id, {
                            subclassId: event.target.selectedOptions[0]?.dataset.id || "",
                            subclassPackId: event.target.selectedOptions[0]?.dataset.pack,
                          })
                        }
                      >
                        <NameOptions label={data?.subclassLabel || "子职"} missing={missingSource} editing={editing} />
                        {availableSubclasses.map((entry) => (
                          <option value={selectionValue(entry, availableSubclasses)} key={resourceOptionKey(entry)}
                            data-id={entry.id} data-pack={entry.packId}>
                            {entry.name}{entry.adapted ? "（2014 兼容）" : ""}{entry.packName && " · " + entry.packName}
                          </option>
                        ))}
                      </select>
                    </NameChoice>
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
                  {subclass?.expandedSpells.some(s => s.terrain) && (
                    <label className="class-branch">
                      {subclass.terrainLabel || "地形"}
                      <select disabled={!editing} value={selection.terrain || ""}
                        onChange={event => updateClassSelection(selection.id, { terrain: event.target.value })}>
                        <option value="">请选择</option>
                        {[...new Set(subclass.expandedSpells.map(s => s.terrain).filter(Boolean))]
                          .map(option => <option key={option}>{option}</option>)}
                      </select>
                    </label>
                  )}
                  {!!selection.storedCasting?.length && (
                    <small className="missing-source">
                      已保留 {selection.storedCasting.map(({ source }) =>
                        source.name + "（" + source.spells.length + " 道）").join("、")}，重新选择对应职业并解锁施法后恢复。
                    </small>
                  )}
                  {missingSource && (
                    <p className="missing-source" role="status">
                      职业或子职来源不可用，已保留原等级和法术。要调整等级，请在资源页启用对应书，或在编辑模式下更换来源、改为自填。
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
              disabled={totalLevel >= 20}
              onClick={addClassSelection}
            >
              <Icon name="plus" size={14} />
              添加兼职
            </button>
          )}
          <div className="class-total">
            {!!classSummary[0]?.data?.savingThrows?.length && (
              <div>
                首职授予豁免熟练 · {classSummary[0].data.savingThrows
                  .map(key => abilityMeta.find(item => item.key === key)?.label).join("、")}
                {editing && "（可在总览点击豁免调整）"}
              </div>
            )}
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
                  onChange={value => mutate(draft => setPurseCoin(draft, coin, Number(value)))}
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
                  step={0.01}
                  value={character.ledger.startingWealthGp}
                  editing={editing}
                  label="起始财富"
                  onChange={(value) =>
                    changeLedger(ledger => {
                      ledger.startingWealthGp = Math.max(0, Math.round(Number(value) * 100)) / 100;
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
            <div className="purse-hint">
              {character.ledger.transactions.length
                ? "直接修改钱币会计入钱袋调整，保留原流水。"
                : "直接修改钱币会更新起始财富。"}
              {ledgerTotals.balance < 0 && "结余为负，钱袋按零计算。"}
              {character.ledger.purseAdjustmentGp !== undefined && (
                <span>
                  钱袋调整 {character.ledger.purseAdjustmentGp > 0 && "+"}{character.ledger.purseAdjustmentGp} GP
                  <button className="text-button" type="button"
                    onClick={() => changeLedger(ledger => { delete ledger.purseAdjustmentGp; })}>
                    撤销调整
                  </button>
                </span>
              )}
            </div>
            {character.ledger.transactions.length > 0 && (
              <div className="ledger-table">
                {character.ledger.transactions.map((transaction, index) => (
                  <div className="ledger-row" key={transaction.id}>
                    <select
                      aria-label="收支方向"
                      value={transaction.direction}
                      onChange={(event) =>
                        changeLedger(ledger => {
                          ledger.transactions[index].direction =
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
                      step={0.01}
                      value={transaction.amountGp}
                      editing
                      label="金额（GP）"
                      onChange={(value) =>
                        changeLedger(ledger => {
                          ledger.transactions[index].amountGp = Math.max(0, Math.round(Number(value) * 100)) / 100;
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
                        changeLedger(ledger => {
                          ledger.transactions.splice(index, 1);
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
                {equipmentStats.attunementCount} / {equipmentStats.attunementLimit}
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
