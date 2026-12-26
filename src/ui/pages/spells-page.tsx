/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. */
import { Icon } from "../icons";
import { Field, TextArea, PageTitle, Panel, EmptyState, AddEntryButton } from "../primitives";
import { casterLevelModeLabels, recoveryTriggerLabels } from "../meta";
import { abilityMeta, signed } from "../../data";
import { pactSlotProgression, preparedSpellLimit, sharedSlotMaximums, spellPointMaximum, spellPointCost } from "../../rules";
import type { AbilityKey, RecoveryTrigger, SpellSourceKind, SpellSource } from "../../types";
import type { SheetViewModel } from "../view-model";

export function SpellsPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    character,
    editing,
    mutate,
    notify,
    setModalType,
    setShowSpellSourceModal,
    setPendingSpellSourceId,
    proficiency,
    formulaVariables,
    abilityMod,
    safeBonus,
    sharedSlotMax,
    spellPointsMax,
    effectiveCasterLevel,
    classSummary,
  } = sheet;
    const kindLabels: Record<SpellSourceKind, string> = {
      race: "种族",
      feat: "专长",
      classFeature: "职业特性赠送",
      spellcasting: "施法特性",
      pact: "契约施法",
    };
    const classSpellSources = character.spellSources.filter(
      (source) =>
        source.sourceRef &&
        classSummary.some(({ selection }) => selection.id === source.sourceRef),
    );
    const otherSpellSources = character.spellSources.filter(
      (source) =>
        !classSpellSources.some((classSource) => classSource.id === source.id),
    );
    const renderSpellSource = (source: SpellSource) => {
      const sourceIndex = character.spellSources.findIndex(
        (entry) => entry.id === source.id,
      );
      const dc =
        8 +
        proficiency +
        abilityMod(source.ability) +
        safeBonus(source.dcAdjustment, formulaVariables);
      const attack =
        proficiency +
        abilityMod(source.ability) +
        safeBonus(source.attackAdjustment, formulaVariables);
      const pact =
        source.kind === "pact" ? pactSlotProgression(source.casterLevel) : null;
      const classContext = classSummary.find(
        ({ selection }) => selection.id === source.sourceRef,
      );
      const preparedLimit = classContext
        ? preparedSpellLimit(classContext.data, classContext.selection.level)
        : 0;
      const preparedCount = source.spells.filter(
        (spell) => spell.level > 0 && spell.prepared && !spell.alwaysPrepared,
      ).length;
      const alwaysPreparedCount = source.spells.filter(
        (spell) => spell.alwaysPrepared,
      ).length;
      const sorted = [...source.spells].sort(
        (a, b) => a.level - b.level || a.name.localeCompare(b.name, "zh-CN"),
      );
      const prepared = sorted.filter((spell) => spell.prepared);
      const indexed = [
        ...new Set(
          sorted.filter((spell) => !spell.prepared).map((spell) => spell.level),
        ),
      ].map((spellLevel) => ({
        label: spellLevel ? `${spellLevel} 环` : "戏法",
        spells: sorted.filter(
          (spell) => !spell.prepared && spell.level === spellLevel,
        ),
      }));
      const groups = [
        ...(prepared.length
          ? [{ label: "已准备与始终准备", spells: prepared }]
          : []),
        ...indexed,
      ];
      const togglePrepared = (spellIndex: number) => {
        const spell = character.spellSources[sourceIndex].spells[spellIndex];
        if (spell.alwaysPrepared) return;
        if (
          !spell.prepared &&
          spell.level > 0 &&
          preparedLimit &&
          preparedCount >= preparedLimit
        ) {
          notify(`已达到 ${preparedLimit} 道准备法术上限`);
          return;
        }
        mutate((draft) => {
          draft.spellSources[sourceIndex].spells[spellIndex].prepared =
            !draft.spellSources[sourceIndex].spells[spellIndex].prepared;
        });
      };
      return (
        <Panel
          key={source.id}
          title={source.name}
          icon={source.kind === "pact" ? "spark" : "scroll"}
          className="spell-source-panel"
          action={
            <div className="spell-source-actions">
              <span className={`source-kind kind-${source.kind}`}>
                {kindLabels[source.kind]}
              </span>
              {editing && (
                <AddEntryButton
                  label={`向${source.name}添加法术`}
                  onClick={() => {
                    setPendingSpellSourceId(source.id);
                    setModalType("spell");
                  }}
                />
              )}{" "}
              {editing && !source.sourceRef && (
                <button
                  className="icon-button danger"
                  type="button"
                  aria-label="删除法术来源"
                  onClick={() =>
                    mutate((draft) => {
                      draft.spellSources.splice(sourceIndex, 1);
                    })
                  }
                >
                  <Icon name="trash" size={15} />
                </button>
              )}
            </div>
          }
        >
          <div className="spell-source-meta">
            <label>
              施法属性
              <select
                disabled={!editing}
                value={source.ability}
                onChange={(event) =>
                  mutate((draft) => {
                    draft.spellSources[sourceIndex].ability = event.target
                      .value as AbilityKey;
                  })
                }
              >
                {abilityMeta.map((ability) => (
                  <option value={ability.key} key={ability.key}>
                    {ability.label}
                  </option>
                ))}
              </select>
            </label>
            <div>
              <span>法术豁免 DC</span>
              <strong>{dc}</strong>
              {editing && (
                <Field
                  type="number"
                  value={source.dcAdjustment.bonus}
                  editing
                  label="DC 额外加值"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.spellSources[sourceIndex].dcAdjustment.bonus =
                        Number(value);
                    })
                  }
                />
              )}
            </div>
            <div>
              <span>法术攻击</span>
              <strong>{signed(attack)}</strong>
              {editing && (
                <Field
                  type="number"
                  value={source.attackAdjustment.bonus}
                  editing
                  label="法术攻击额外加值"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.spellSources[sourceIndex].attackAdjustment.bonus =
                        Number(value);
                    })
                  }
                />
              )}
            </div>
            {(source.kind === "spellcasting" || source.kind === "pact") && (
              <div>
                <span>CL 计算</span>
                <strong>{casterLevelModeLabels[source.casterLevelMode]}</strong>
                <small>{source.casterLevel} 级来源</small>
              </div>
            )}
            {classContext && preparedLimit > 0 && (
              <div
                className={preparedCount > preparedLimit ? "limit-warning" : ""}
              >
                <span>已准备法术</span>
                <strong>
                  {preparedCount} / {preparedLimit}
                </strong>
                <small>
                  {alwaysPreparedCount
                    ? `另有 ${alwaysPreparedCount} 道始终准备`
                    : "不含戏法"}
                </small>
              </div>
            )}
            {classContext?.data?.spellbook && (
              <div>
                <span>法术书</span>
                <strong>
                  {source.spells.filter((spell) => spell.level > 0).length} 道
                </strong>
                <small>
                  研究基准 {4 + classContext.selection.level * 2} 道
                </small>
              </div>
            )}
            {pact && (
              <button
                className={`pact-slot-tracker ${source.pactSlotsCurrent ? "available" : ""}`}
                type="button"
                onClick={() =>
                  mutate((draft) => {
                    const target = draft.spellSources[sourceIndex];
                    target.pactSlotsCurrent =
                      target.pactSlotsCurrent > 0
                        ? target.pactSlotsCurrent - 1
                        : pact.max;
                  })
                }
              >
                <span>{pact.level} 环契约位</span>
                <strong>
                  {Math.min(source.pactSlotsCurrent, pact.max)} / {pact.max}
                </strong>
              </button>
            )}
          </div>
          <div className="spell-list source-spells">
            {groups.length ? (
              groups.map((group) => (
                <section className="spell-level-group" key={group.label}>
                  <h4>
                    {group.label}
                    <span>{group.spells.length}</span>
                  </h4>
                  <div className="spell-level-items">
                    {group.spells.map((spell) => {
                      const spellIndex = source.spells.findIndex(
                        (entry) => entry.id === spell.id,
                      );
                      return (
                        <article
                          className={`spell-entry ${spell.prepared ? "prepared" : ""}`}
                          key={spell.id}
                        >
                          <button
                            className="prepare-rune"
                            type="button"
                            disabled={spell.alwaysPrepared}
                            aria-label={
                              spell.alwaysPrepared
                                ? "始终准备"
                                : spell.prepared
                                  ? "取消准备法术"
                                  : "准备法术"
                            }
                            title={
                              spell.alwaysPrepared
                                ? "始终准备"
                                : spell.prepared
                                  ? "取消准备"
                                  : "准备"
                            }
                            onClick={() => togglePrepared(spellIndex)}
                          >
                            ✦
                          </button>
                          <div>
                            <Field
                              value={spell.name}
                              editing={editing}
                              label="法术名称"
                              className="spell-name"
                              onChange={(value) =>
                                mutate((draft) => {
                                  draft.spellSources[sourceIndex].spells[
                                    spellIndex
                                  ].name = value;
                                })
                              }
                            />
                            <p>
                              {spell.level ? `${spell.level} 环` : "戏法"} ·{" "}
                              {spell.school}
                              {spell.ritual ? " · 仪式" : ""} · {spell.source}
                              {spell.alwaysPrepared ? " · 始终准备" : ""}
                            </p>
                            <details className="spell-description">
                              <summary>简介</summary>
                              <TextArea
                                rows={2}
                                value={spell.description}
                                editing={editing}
                                label="法术描述"
                                onChange={(value) =>
                                  mutate((draft) => {
                                    draft.spellSources[sourceIndex].spells[
                                      spellIndex
                                    ].description = value;
                                  })
                                }
                              />
                            </details>
                          </div>
                          <div className="spell-uses">
                            <span>免费次数</span>
                            <Field
                              type="number"
                              min={0}
                              value={spell.freeUsesCurrent}
                              editing
                              label="剩余免费次数"
                              onChange={(value) =>
                                mutate((draft) => {
                                  draft.spellSources[sourceIndex].spells[
                                    spellIndex
                                  ].freeUsesCurrent = Number(value);
                                })
                              }
                            />
                            <i>/</i>
                            <Field
                              type="number"
                              min={0}
                              value={spell.freeUsesMax}
                              editing={editing}
                              label="免费次数上限"
                              onChange={(value) =>
                                mutate((draft) => {
                                  draft.spellSources[sourceIndex].spells[
                                    spellIndex
                                  ].freeUsesMax = Number(value);
                                })
                              }
                            />
                            {editing ? (
                              <select
                                aria-label="免费次数恢复时点"
                                value={spell.freeUsesRecovery}
                                onChange={(event) =>
                                  mutate((draft) => {
                                    draft.spellSources[sourceIndex].spells[
                                      spellIndex
                                    ].freeUsesRecovery = event.target
                                      .value as RecoveryTrigger;
                                  })
                                }
                              >
                                {(Object.keys(recoveryTriggerLabels) as RecoveryTrigger[]).map(
                                  (trigger) => (
                                    <option value={trigger} key={trigger}>
                                      {recoveryTriggerLabels[trigger]}恢复
                                    </option>
                                  ),
                                )}
                              </select>
                            ) : spell.freeUsesMax > 0 ? (
                              <small>{recoveryTriggerLabels[spell.freeUsesRecovery]}恢复</small>
                            ) : null}
                          </div>
                          {editing && !spell.alwaysPrepared && (
                            <button
                              className="icon-button danger"
                              type="button"
                              aria-label="删除法术"
                              onClick={() =>
                                mutate((draft) => {
                                  draft.spellSources[sourceIndex].spells.splice(
                                    spellIndex,
                                    1,
                                  );
                                })
                              }
                            >
                              <Icon name="trash" size={15} />
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))
            ) : (
              <EmptyState>此来源尚未记录法术。</EmptyState>
            )}
          </div>
        </Panel>
      );
    };
    return (
      <>
        <PageTitle eyebrow="第五页 · 施法" title="法术书">
          <div className="page-title-tools">
            <div className="spell-summary">
              <span>
                合并施法者等级 <strong>{effectiveCasterLevel}</strong>
              </span>
              <span>
                法术来源 <strong>{character.spellSources.length}</strong>
              </span>
            </div>
            {editing && (
              <AddEntryButton
                label="添加法术来源"
                onClick={() => setShowSpellSourceModal(true)}
              />
            )}
          </div>
        </PageTitle>
        <Panel
          title={character.spellcasting.useSpellPoints ? "法术值" : "合并法术位"}
          icon="spark"
          action={
            editing && (
              <div className="modal-tabs spell-mode-tabs">
                <button
                  className={character.spellcasting.useSpellPoints ? "" : "active"}
                  type="button"
                  onClick={() => {
                    if (!character.spellcasting.useSpellPoints) return;
                    mutate((draft) => {
                      draft.spellcasting.useSpellPoints = false;
                      Object.entries(sharedSlotMaximums(draft.spellSources)).forEach(
                        ([level, maximum]) => {
                          draft.spellcasting.sharedSlots[level] = { current: maximum };
                        },
                      );
                    });
                    notify("已切换为法术位模式，法术位已重置为全满");
                  }}
                >
                  法术位
                </button>
                <button
                  className={character.spellcasting.useSpellPoints ? "active" : ""}
                  type="button"
                  onClick={() => {
                    if (character.spellcasting.useSpellPoints) return;
                    mutate((draft) => {
                      draft.spellcasting.useSpellPoints = true;
                      draft.spellcasting.excessPointsSpent = 0;
                      draft.spellcasting.spellPointsCurrent = spellPointMaximum(
                        draft.spellSources,
                      );
                    });
                    notify("已切换为法术值模式，法术值已重置为全满");
                  }}
                >
                  法术值
                </button>
              </div>
            )
          }
        >
          {character.spellcasting.useSpellPoints ? (
            <>
              <div className="spell-point-pool">
                <button
                  type="button"
                  aria-label="减少法术值"
                  disabled={character.spellcasting.spellPointsCurrent <= 0}
                  onClick={() =>
                    mutate((draft) => {
                      draft.spellcasting.spellPointsCurrent = Math.max(
                        0,
                        draft.spellcasting.spellPointsCurrent - 1,
                      );
                    })
                  }
                >
                  −
                </button>
                <div>
                  <strong>
                    {Math.min(
                      character.spellcasting.spellPointsCurrent,
                      spellPointsMax,
                    )}
                  </strong>
                  <span>/ {spellPointsMax} 点法术值</span>
                </div>
                <button
                  type="button"
                  aria-label="增加法术值"
                  disabled={
                    character.spellcasting.spellPointsCurrent >= spellPointsMax
                  }
                  onClick={() =>
                    mutate((draft) => {
                      draft.spellcasting.spellPointsCurrent = Math.min(
                        spellPointsMax,
                        draft.spellcasting.spellPointsCurrent + 1,
                      );
                    })
                  }
                >
                  +
                </button>
              </div>
              <div className="slots spell-point-costs">
                <span className="slot cantrip">
                  <b>戏法</b>
                  <small>任意</small>
                </span>
                {Object.entries(sharedSlotMax).map(([level, maximum]) => {
                  const cost = spellPointCost(Number(level));
                  const affordable =
                    character.spellcasting.spellPointsCurrent >= cost;
                  return (
                    <button
                      key={level}
                      className={`slot ${maximum && affordable ? "available" : ""}`}
                      type="button"
                      disabled={!maximum || !affordable}
                      title={
                        maximum
                          ? `施放 ${level} 环法术，消耗 ${cost} 点法术值`
                          : "当前合并施法者等级无法施放该环阶"
                      }
                      onClick={() =>
                        mutate((draft) => {
                          draft.spellcasting.spellPointsCurrent = Math.max(
                            0,
                            draft.spellcasting.spellPointsCurrent - cost,
                          );
                        })
                      }
                    >
                      <b>{level} 环</b>
                      <small>{cost} 点</small>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="slots">
                <span className="slot cantrip">
                  <b>戏法</b>
                  <small>任意</small>
                </span>
                {Object.entries(sharedSlotMax).map(([level, maximum]) => {
                  const current = Math.min(
                    maximum,
                    character.spellcasting.sharedSlots[level]?.current || 0,
                  );
                  return (
                    <button
                      key={level}
                      className={`slot ${current ? "available" : ""}`}
                      type="button"
                      disabled={!maximum}
                      onClick={() =>
                        mutate((draft) => {
                          const target = draft.spellcasting.sharedSlots[level];
                          if (!target.current) target.excessSpent = 0;
                          target.current =
                            target.current > 0 ? target.current - 1 : maximum;
                        })
                      }
                    >
                      <b>{level} 环</b>
                      <small>
                        {current} / {maximum}
                      </small>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </Panel>
        {classSpellSources.length > 0 && (
          <section className="spell-source-group">
            <h3>
              职业法术与法术书<span>{classSpellSources.length} 个来源</span>
            </h3>
            <div className="spell-source-list">
              {classSpellSources.map(renderSpellSource)}
            </div>
          </section>
        )}
        {otherSpellSources.length > 0 && (
          <section className="spell-source-group">
            <h3>
              其它法术来源<span>种族、专长与职业特性赠送</span>
            </h3>
            <div className="spell-source-list">
              {otherSpellSources.map(renderSpellSource)}
            </div>
          </section>
        )}
        {!character.spellSources.length && (
          <EmptyState>尚无法术来源。</EmptyState>
        )}
      </>
    );
}
