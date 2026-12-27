/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { Icon } from "../icons";
import { Field, PageTitle, Panel, EmptyState, Dots } from "../primitives";
import { recoveryTriggerLabels } from "../meta";
import { abilityMeta, skillMeta, createId, signed } from "../../data";
import { counterMaximum, remainingHitDice, totalHitDice, hitDiceRecoveredOnLongRest, recoverCounters, recoverSpellFreeUses, pactSlotProgression, spellPointMaximum } from "../../rules";
import type { SheetViewModel } from "../view-model";

export function OverviewPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    character,
    editing,
    mutate,
    notify,
    setIdentity,
    portraitInputRef,
    setAdjustmentTarget,
    setCounterModalId,
    setShowHpModal,
    proficiency,
    armorClass,
    initiative,
    passivePerception,
    maxHp,
    equipmentStats,
    equipmentTargetActive,
    equippedArmorActive,
    counterContext,
    activeCounters,
    abilityMod,
    scores,
    checkValue,
    saveValue,
    effectiveSaveAdjustment,
    skillValue,
    effectiveSkillAdjustment,
    weaponAttacks,
    sharedSlotMax,
    hasDawnRecovery,
    automaticSpeed,
    followOriginSpeed,
    selectedBackground,
    backgroundGrantedSkills,
    raceGrantedSkills,
    raceDisplay,
    classDisplay,
    subclassDisplay,
  } = sheet;
  return (
    <>
      <PageTitle eyebrow="第一页 · 战斗总览" title="战斗总览">
        <span className="mode-stamp">{editing ? "羽笔已启用" : "游玩中"}</span>
      </PageTitle>
      {!sheet.packs.some((pack) => pack.enabled) && (
        <div className="library-prompt">
          <span>{sheet.packs.length ? "所有资源包均已停用。" : "尚未导入资源包。"}可手动填写，或导入 2014、2024 资源包。</span>
          <button className="small-button" type="button" onClick={() => sheet.setPage("resources")}>
            <Icon name="database" size={15} />打开书库
          </button>
        </div>
      )}
      <section className="hero-card">
        <button
          className="portrait"
          type="button"
          disabled={!editing}
          onClick={() => portraitInputRef.current?.click()}
          aria-label="更换角色头像"
        >
          {character.identity.portrait ? (
            <img src={character.identity.portrait} alt="角色头像" />
          ) : (
            <span className="portrait-monogram">
              {character.identity.name.slice(0, 1)}
            </span>
          )}
          {editing && (
            <span className="portrait-hint">
              <Icon name="upload" size={14} />
              更换肖像
            </span>
          )}
        </button>
        <div className="hero-identity">
          <Field
            value={character.identity.name}
            editing={editing}
            label="角色名"
            className="hero-name"
            onChange={(value) => setIdentity("name", value)}
          />
          <p>
            <span>
              {raceDisplay}
            </span>
            <i>·</i>
            <span>{classDisplay}</span>
            {subclassDisplay && (
              <>
                <i>·</i>
                <span>{subclassDisplay}</span>
              </>
            )}
          </p>
          <div className="hero-tags">
            <span>{character.identity.background}</span>
            <span>{character.identity.alignment}</span>
            <span>玩家：{character.identity.player}</span>
          </div>
        </div>
        <button
          className={`inspiration ${character.combat.inspiration ? "active" : ""}`}
          type="button"
          onClick={() =>
            mutate((draft) => {
              draft.combat.inspiration = !draft.combat.inspiration;
            })
          }
        >
          <span>✦</span>
          <strong>激励</strong>
          <small>{character.combat.inspiration ? "可用" : "未获得"}</small>
        </button>
      </section>
      <div className="quick-stats">
        <div>
          <Icon name="shield" />
          <span>护甲等级</span>
          <button
            className={`derived-value ${equippedArmorActive || equipmentTargetActive("armorClass") || character.combat.armorClassAdjustment.bonus || character.combat.armorClassAdjustment.formula ? "adjusted" : ""}`}
            type="button"
            title="查看护甲等级计算"
            onClick={() => setAdjustmentTarget({ kind: "armorClass" })}
          >
            {armorClass}
          </button>
        </div>
        <div>
          <Icon name="speed" />
          <span>先攻</span>
          <button
            className={`derived-value ${equipmentTargetActive("initiative") || character.combat.initiative.proficiency || character.combat.initiative.bonus || character.combat.initiative.formula ? "adjusted" : ""}`}
            type="button"
            disabled={!editing}
            onClick={() => setAdjustmentTarget({ kind: "initiative" })}
          >
            {signed(initiative)}
          </button>
        </div>
        <div className="speed-stat">
          <Icon name="speed" />
          <span>{editing ? "基础速度" : "速度"}</span>
          <Field
            type="number"
            min={0}
            value={editing ? character.combat.speed : equipmentStats.speed}
            editing={editing}
            label="速度"
            onChange={(value) =>
              mutate((draft) => {
                draft.combat.speed = Math.max(0, Number(value));
                draft.combat.speedOverride = true;
              })
            }
          />
          <small>
            {editing && equipmentStats.speed !== character.combat.speed
              ? `最终 ${equipmentStats.speed} 尺`
              : "尺"}
            {editing && character.combat.speedOverride ? (
              <button type="button" className="text-button" onClick={followOriginSpeed}
                title={automaticSpeed === undefined ? "来源恢复后自动跟随" : "恢复至 " + automaticSpeed + " 尺"}>
                恢复跟随
              </button>
            ) : editing && (automaticSpeed === undefined ? " · 来源不可用" : sheet.selectedRace ? " · 跟随种族" : " · 默认")}
          </small>
        </div>
        <div>
          <Icon name="dice" />
          <span>熟练加值</span>
          <button
            className={`derived-value ${equipmentTargetActive("proficiencyBonus") || character.combat.proficiencyBonusAdjustment.bonus || character.combat.proficiencyBonusAdjustment.formula ? "adjusted" : ""}`}
            type="button"
            disabled={!editing}
            onClick={() => setAdjustmentTarget({ kind: "proficiency" })}
          >
            {signed(proficiency)}
          </button>
        </div>
        <div>
          <Icon name="spark" />
          <span>被动察觉</span>
          <strong>{passivePerception}</strong>
        </div>
      </div>
      <div className="overview-grid">
        <Panel title="属性与豁免" icon="dice" className="abilities-panel">
          <div className="ability-grid">
            {abilityMeta.map((ability) => {
              const check = character.checks[ability.key];
              const save = effectiveSaveAdjustment(ability.key);
              const fromClass = save.proficiency && !character.saves[ability.key].proficiency;
              const base = character.abilities[ability.key];
              const score = scores[ability.key];
              return (
                <div className="ability-card" key={ability.key}>
                  <span>
                    {ability.label}
                    <small>{ability.abbr}</small>
                  </span>
                  <strong>{signed(abilityMod(ability.key))}</strong>
                  <Field
                    type="number"
                    min={1}
                    max={30}
                    value={editing ? base : score}
                    commitOnBlur={ability.key === "con"}
                    editing={editing}
                    label={ability.label + (editing && score !== base ? "基础值" : "属性值")}
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.abilities[ability.key] = Number(value);
                      })
                    }
                  />
                  {score !== base && (
                    <small className="ability-increase">
                      {editing ? "基础 " + base + " + 专长 " + (score - base) + " = " + score : "含专长 +" + (score - base)}
                    </small>
                  )}
                  <div className="ability-rolls">
                    <button
                      className={`save-chip ${check.proficiency ? "proficient" : ""} ${check.bonus || check.formula ? "adjusted" : ""}`}
                      type="button"
                      disabled={!editing}
                      onClick={() =>
                        setAdjustmentTarget({ kind: "check", key: ability.key })
                      }
                    >
                      检定 {signed(checkValue(ability.key))}
                    </button>
                    <button
                      className={`save-chip ${save.proficiency ? "proficient" : ""} ${save.bonus || save.formula ? "adjusted" : ""}`}
                      title={fromClass ? "职业或特性授予豁免熟练" : undefined}
                      type="button"
                      disabled={!editing}
                      onClick={() =>
                        setAdjustmentTarget({ kind: "save", key: ability.key })
                      }
                    >
                      豁免 {signed(saveValue(ability.key))}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
        <div className="combat-column">
          <Panel
            title="生命值"
            icon="heart"
            action={
              editing && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setShowHpModal(true)}
                >
                  <Icon name="dice" size={14} />
                  计算
                </button>
              )
            }
          >
            <div className="hp-display">
              <div>
                <Field
                  type="number"
                  value={Math.min(maxHp, character.combat.hp.current)}
                  min={0}
                  max={maxHp}
                  editing
                  label="当前生命值"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.combat.hp.current = Math.max(0, Math.min(maxHp, Number(value)));
                    })
                  }
                />
                <span>/ {maxHp}</span>
              </div>
            </div>
            <div className="hp-bar">
              <i
                style={{
                  width: `${Math.max(0, Math.min(100, (character.combat.hp.current / Math.max(1, maxHp)) * 100))}%`,
                }}
              />
            </div>
            <div className="hp-secondary">
              <label>
                临时生命
                <Field
                  type="number"
                  value={character.combat.hp.temporary}
                  editing
                  label="临时生命值"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.combat.hp.temporary = Number(value);
                    })
                  }
                />
              </label>
              <label>
                剩余生命骰
                <strong>
                  {remainingHitDice(character)} / {totalHitDice(character)}
                </strong>
              </label>
              <label>
                生命上限<strong>{maxHp}</strong>
              </label>
            </div>
            <div className="death-saves">
              <span>死亡豁免</span>
              <label>
                成功{" "}
                <Dots
                  value={character.combat.deathSaves.successes}
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.combat.deathSaves.successes = value;
                    })
                  }
                />
              </label>
              <label>
                失败{" "}
                <Dots
                  value={character.combat.deathSaves.failures}
                  danger
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.combat.deathSaves.failures = value;
                    })
                  }
                />
              </label>
            </div>
          </Panel>
          <Panel
            title="攻击与动作"
            icon="sword"
            action={
              editing && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() =>
                    mutate((draft) =>
                      draft.attacks.push({
                        id: createId("attack"),
                        name: "新攻击",
                        bonus: 0,
                        damage: "1d6",
                        damageType: "伤害",
                        notes: "",
                      }),
                    )
                  }
                >
                  <Icon name="plus" size={14} />
                  添加
                </button>
              )
            }
          >
            <div className="attack-list">
              <div className="attack-row attack-header">
                <span>攻击</span>
                <span>命中</span>
                <span>伤害</span>
                <span>类型</span>
                <span />
              </div>
              {weaponAttacks.map((attack) => (
                <div
                  className="attack-row derived-attack"
                  key={`weapon-${attack.itemId}`}
                  title={attack.notes || "装备武器"}
                >
                  <span className="derived-attack-name">
                    {attack.name}
                    <small>
                      {
                        abilityMeta.find((item) => item.key === attack.ability)
                          ?.abbr
                      }
                      {attack.notes ? ` · ${attack.notes}` : ""}
                    </small>
                  </span>
                  <strong className="attack-roll">{signed(attack.bonus)}</strong>
                  <span className="derived-attack-damage">
                    {attack.damage}
                    {attack.versatileDamage && (
                      <small>双手 {attack.versatileDamage}</small>
                    )}
                  </span>
                  <span className="derived-attack-type">{attack.damageType}</span>
                  <span className="derived-attack-badge">自动</span>
                </div>
              ))}
              {character.attacks.map((attack, index) => (
                <div
                  className="attack-row"
                  key={attack.id}
                  title={attack.notes}
                >
                  <Field
                    value={attack.name}
                    editing={editing}
                    label="攻击名称"
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.attacks[index].name = value;
                      })
                    }
                  />
                  <Field
                    type="number"
                    value={attack.bonus}
                    editing={editing}
                    label="命中加值"
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.attacks[index].bonus = Number(value);
                      })
                    }
                  />
                  <Field
                    value={attack.damage}
                    editing={editing}
                    label="伤害"
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.attacks[index].damage = value;
                      })
                    }
                  />
                  <Field
                    value={attack.damageType}
                    editing={editing}
                    label="伤害类型"
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.attacks[index].damageType = value;
                      })
                    }
                  />
                  {editing ? (
                    <button
                      className="icon-button danger"
                      type="button"
                      aria-label="删除攻击"
                      onClick={() =>
                        mutate((draft) => {
                          draft.attacks.splice(index, 1);
                        })
                      }
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  ) : (
                    <strong className="attack-roll">
                      {signed(attack.bonus)}
                    </strong>
                  )}
                </div>
              ))}
            </div>
          </Panel>
          <Panel
            title="次数资源"
            icon="spark"
            action={
              editing && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setCounterModalId("")}
                >
                  <Icon name="plus" size={14} />
                  添加
                </button>
              )
            }
          >
            <div className="counter-list">
              {activeCounters.map((counter) => {
                const maximum = counterMaximum(counter, counterContext);
                const current = Math.max(0, Math.min(maximum, counter.current));
                const recoveryText = counter.recoveries.length
                  ? counter.recoveries
                      .map(
                        (recovery) =>
                          `${recoveryTriggerLabels[recovery.trigger]}${recovery.amount === "all" ? "回满" : `+${counterMaximum({ ...counter, maximum: recovery.amount }, counterContext)}`}`,
                      )
                      .join(" · ")
                  : "仅手动";
                return (
                  <div className="counter-row" key={counter.id}>
                    <div>
                      <strong>{counter.name}</strong>
                      <small>{counter.source} · {recoveryText}</small>
                    </div>
                    <button
                      type="button"
                      aria-label={`消耗${counter.name}`}
                      disabled={current <= 0}
                      onClick={() =>
                        mutate((draft) => {
                          const target = draft.counters.find((item) => item.id === counter.id);
                          if (target) target.current = Math.max(0, current - 1);
                        })
                      }
                    >
                      −
                    </button>
                    <span><b>{current}</b> / {maximum}</span>
                    <button
                      type="button"
                      aria-label={`恢复${counter.name}`}
                      disabled={current >= maximum}
                      onClick={() =>
                        mutate((draft) => {
                          const target = draft.counters.find((item) => item.id === counter.id);
                          if (target) {
                            target.excessSpent = undefined;
                            target.current = Math.min(maximum, current + 1);
                          }
                        })
                      }
                    >
                      +
                    </button>
                    {editing && !counter.sourceRef?.startsWith("auto-counter:") && (
                      <>
                        <button
                          className="counter-edit"
                          type="button"
                          aria-label={`编辑${counter.name}`}
                          onClick={() => setCounterModalId(counter.id)}
                        >
                          <Icon name="edit" size={13} />
                        </button>
                        <button
                          className="counter-delete"
                          type="button"
                          aria-label={`删除${counter.name}`}
                          onClick={() =>
                            mutate((draft) => {
                              draft.counters = draft.counters.filter(
                                (item) => item.id !== counter.id,
                              );
                            })
                          }
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
              {!activeCounters.length && (
                <EmptyState>尚未记录次数资源。</EmptyState>
              )}
            </div>
          </Panel>
          <div className="rest-row">
            <button
              type="button"
              onClick={() => {
                const available = remainingHitDice(character);
                if (!available) {
                  notify("没有可用的生命骰");
                  return;
                }
                const poolChoice = character.combat.hitDicePools.findIndex(
                  (pool) => pool.remaining > 0,
                );
                if (poolChoice < 0) return;
                const pool = character.combat.hitDicePools[poolChoice];
                const roll = Math.ceil(Math.random() * pool.die);
                const healing = Math.max(0, roll + abilityMod("con"));
                mutate((draft) => {
                  draft.combat.hitDicePools[poolChoice].remaining -= 1;
                  draft.combat.hp.current = Math.min(
                    maxHp,
                    draft.combat.hp.current + healing,
                  );
                });
                notify(
                  `花费 1 枚 d${pool.die}（${roll}${signed(abilityMod("con"))}），恢复 ${healing} 点生命`,
                );
              }}
            >
              <Icon name="sun" />
              花费生命骰
            </button>
            <button
              type="button"
              onClick={() => {
                mutate((draft) => {
                  draft.counters = recoverCounters(
                    draft.counters,
                    ["shortRest"],
                    counterContext,
                    activeCounters,
                  );
                  for (const source of draft.spellSources)
                    if (source.kind === "pact") {
                      source.excessPactSpent = undefined;
                      source.pactSlotsCurrent = pactSlotProgression(source.casterLevel).max;
                    }
                  draft.spellSources = recoverSpellFreeUses(
                    draft.spellSources,
                    ["shortRest"],
                  );
                });
                notify("短休完成：短休资源与契约法术位已恢复");
              }}
            >
              <Icon name="sun" />
              完成短休
            </button>
            <button
              type="button"
              onClick={() => {
                mutate((draft) => {
                  draft.combat.hp.current = maxHp;
                  if (sheet.selectedRace?.data?.inspirationOnLongRest === true) draft.combat.inspiration = true;
                  draft.combat.hp.temporary = 0;
                  draft.combat.deathSaves = { successes: 0, failures: 0 };
                  let restore = hitDiceRecoveredOnLongRest(
                    draft.ruleset,
                    totalHitDice(draft),
                  );
                  for (const pool of draft.combat.hitDicePools) {
                    const missing = pool.count - pool.remaining;
                    const recovered = Math.min(missing, restore);
                    pool.remaining += recovered;
                    if (recovered) pool.excessSpent = undefined;
                    restore -= recovered;
                  }
                  Object.entries(sharedSlotMax).forEach(([level, maximum]) => {
                    draft.spellcasting.sharedSlots[level] = { current: maximum };
                  });
                  draft.spellcasting.excessPointsSpent = 0;
                  draft.spellcasting.spellPointsCurrent = spellPointMaximum(
                    draft.spellSources,
                  );
                  draft.counters = recoverCounters(
                    draft.counters,
                    ["shortRest", "longRest"],
                    counterContext,
                    activeCounters,
                  );
                  for (const source of draft.spellSources) {
                    if (source.kind === "pact") {
                      source.excessPactSpent = undefined;
                      source.pactSlotsCurrent = pactSlotProgression(source.casterLevel).max;
                    }
                  }
                  draft.spellSources = recoverSpellFreeUses(
                    draft.spellSources,
                    ["shortRest", "longRest"],
                  );
                });
                notify(hasDawnRecovery ? "长休完成。若已到黎明，请另点「黎明恢复」。" : "长休完成，生命、生命骰、法术位与休息资源已结算");
              }}
            >
              <Icon name="moon" />
              长休
            </button>
            {hasDawnRecovery && (
              <button
                type="button"
                onClick={() => {
                  mutate((draft) => {
                    draft.counters = recoverCounters(
                      draft.counters,
                      ["dawn"],
                      counterContext,
                      activeCounters,
                    );
                    draft.spellSources = recoverSpellFreeUses(
                      draft.spellSources,
                      ["dawn"],
                    );
                  });
                  notify("已结算黎明恢复，未触发休息");
                }}
              >
                <Icon name="sun" />
                黎明恢复
              </button>
            )}
          </div>
          {hasDawnRecovery && (
            <p className="rest-note">长休结算短休和长休资源。游戏中到了黎明，再点「黎明恢复」，仅结算标有黎明的次数和免费施法。</p>
          )}
        </div>
        <Panel title="技能" icon="spark" className="skills-panel">
          <div className="skill-legend">
            {editing && <span>点技能切换熟练，点数值调整</span>}
            <span>
              <i />
              熟练
            </span>
            <span>
              <i className="expert" />
              专精
            </span>
          </div>
          <div className="skills-list">
            {skillMeta.map((skill) => {
              const adjustment = character.skills[skill.key];
              const effective = effectiveSkillAdjustment(skill.key);
              const grantedByFeature = effective.proficiency > adjustment.proficiency;
              const grantedByRace = adjustment.proficiency < 1 && raceGrantedSkills.has(skill.key);
              const grantedByBackground =
                adjustment.proficiency < 1 &&
                backgroundGrantedSkills.has(skill.key);
              return (
                <div
                  key={skill.key}
                  className={`skill-row p-${String(effective.proficiency).replace(".", "-")} ${adjustment.bonus || adjustment.formula ? "adjusted" : ""}`}
                >
                  <button
                    className="skill-toggle"
                    disabled={!editing}
                    type="button"
                    aria-label={skill.label + "熟练程度，当前" + ({0:"未熟练", 0.5:"半熟练", 1:"熟练", 2:"专精"})[effective.proficiency]}
                    title={grantedByBackground ? "背景「" + selectedBackground?.name + "」授予熟练，可提升至专精" : grantedByRace ? "种族授予熟练，可提升至专精" : "切换熟练或专精"}
                    onClick={() => mutate(draft => {
                      delete draft.skills[skill.key].proficiencyOverride;
                      draft.skills[skill.key].proficiency =
                        effective.proficiency === 2 ? 0 : effective.proficiency === 1 ? 2 : 1;
                    })}
                  >
                    <i />
                    <span>
                      {skill.label}
                      {grantedByFeature && <b className="skill-grant">{grantedByBackground ? "背景" : grantedByRace ? "种族" : "特性"}</b>}
                      <small>{abilityMeta.find(item => item.key === skill.ability)?.abbr}</small>
                    </span>
                  </button>
                  <button
                    disabled={!editing}
                    type="button"
                    aria-label={"调整" + skill.label + "检定 " + signed(skillValue(skill.key))}
                    onClick={() => setAdjustmentTarget({ kind: "skill", key: skill.key })}
                  >
                    <strong>{signed(skillValue(skill.key))}</strong>
                  </button>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </>
  );
}
