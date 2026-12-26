/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { Icon } from "../icons";
import { Field, TextArea, PageTitle, Panel, EmptyState, AddEntryButton } from "../primitives";
import { abilityMeta, createId, signed, modifier } from "../../data";
import type { SheetViewModel } from "../view-model";

export function CompanionsPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    character,
    editing,
    mutate,
  } = sheet;
  return (
    <>
      <PageTitle eyebrow="第六页 · 同行者" title="魔宠与伙伴">
        {editing && (
          <AddEntryButton
            label="添加伙伴"
            onClick={() =>
              mutate((draft) => {
                draft.companions.push({
                  id: createId("companion"),
                  name: "新伙伴",
                  kind: "魔宠",
                  size: "",
                  armorClass: 10,
                  hp: { current: 1, maximum: 1, temporary: 0 },
                  speed: "30尺",
                  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
                  saves: "",
                  skills: "",
                  senses: "",
                  attacks: [],
                  features: "",
                  notes: "",
                });
              })
            }
          />
        )}
      </PageTitle>
      {character.companions.length === 0 && (
        <EmptyState>尚未记录伙伴。</EmptyState>
      )}
      <div className="companion-list">
        {character.companions.map((companion, index) => (
          <Panel
            key={companion.id}
            title={companion.name || "伙伴"}
            icon="heart"
            className="companion-card"
            action={
              editing && (
                <button
                  className="icon-button danger"
                  type="button"
                  aria-label={`删除${companion.name}`}
                  onClick={() =>
                    mutate((draft) => {
                      draft.companions.splice(index, 1);
                    })
                  }
                >
                  <Icon name="trash" size={15} />
                </button>
              )
            }
          >
            <div className="companion-identity">
              <label>
                名称
                <Field
                  value={companion.name}
                  editing={editing}
                  label="伙伴名称"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].name = value;
                    })
                  }
                />
              </label>
              <label>
                类型
                <Field
                  value={companion.kind}
                  editing={editing}
                  label="伙伴类型"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].kind = value;
                    })
                  }
                />
              </label>
              <label>
                体型与种类
                <Field
                  value={companion.size}
                  editing={editing}
                  label="体型与种类"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].size = value;
                    })
                  }
                />
              </label>
              <label>
                速度
                <Field
                  value={companion.speed}
                  editing={editing}
                  label="伙伴速度"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].speed = value;
                    })
                  }
                />
              </label>
            </div>
            <div className="companion-vitals">
              <label>
                AC
                <Field
                  type="number"
                  value={companion.armorClass}
                  editing={editing}
                  label="伙伴 AC"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].armorClass = Number(value);
                    })
                  }
                />
              </label>
              <label>
                当前 HP
                <Field
                  type="number"
                  value={companion.hp.current}
                  editing
                  label="伙伴当前生命"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].hp.current = Number(value);
                    })
                  }
                />
              </label>
              <label>
                最大 HP
                <Field
                  type="number"
                  min={1}
                  value={companion.hp.maximum}
                  editing={editing}
                  label="伙伴最大生命"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].hp.maximum = Math.max(1, Number(value));
                    })
                  }
                />
              </label>
              <label>
                临时 HP
                <Field
                  type="number"
                  min={0}
                  value={companion.hp.temporary}
                  editing
                  label="伙伴临时生命"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].hp.temporary = Math.max(0, Number(value));
                    })
                  }
                />
              </label>
            </div>
            <div className="companion-abilities">
              {abilityMeta.map((ability) => (
                <label key={ability.key}>
                  <span>
                    {ability.abbr}
                    <b>{signed(modifier(companion.abilities[ability.key]))}</b>
                  </span>
                  <Field
                    type="number"
                    min={1}
                    max={30}
                    value={companion.abilities[ability.key]}
                    editing={editing}
                    label={`伙伴${ability.label}`}
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.companions[index].abilities[ability.key] = Number(value);
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <div className="companion-texts">
              {(
                [
                  ["saves", "豁免"],
                  ["skills", "技能"],
                  ["senses", "感官"],
                ] as const
              ).map(([field, label]) => (
                <label key={field}>
                  {label}
                  <Field
                    value={companion[field]}
                    editing={editing}
                    label={`伙伴${label}`}
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.companions[index][field] = value;
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <div className="companion-attacks">
              <div className="companion-attacks-head">
                <span>动作与攻击</span>
                {editing && (
                  <button
                    className="text-button"
                    type="button"
                    onClick={() =>
                      mutate((draft) => {
                        draft.companions[index].attacks.push({
                          id: createId("companion-attack"),
                          name: "新攻击",
                          bonus: 0,
                          damage: "1d4",
                          damageType: "伤害",
                          notes: "",
                        });
                      })
                    }
                  >
                    <Icon name="plus" size={13} />
                    添加
                  </button>
                )}
              </div>
              {companion.attacks.map((attack, attackIndex) => (
                <div className="attack-row" key={attack.id} title={attack.notes}>
                  <Field
                    value={attack.name}
                    editing={editing}
                    label="攻击名称"
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.companions[index].attacks[attackIndex].name = value;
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
                        draft.companions[index].attacks[attackIndex].bonus = Number(value);
                      })
                    }
                  />
                  <Field
                    value={attack.damage}
                    editing={editing}
                    label="伤害"
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.companions[index].attacks[attackIndex].damage = value;
                      })
                    }
                  />
                  <Field
                    value={attack.damageType}
                    editing={editing}
                    label="伤害类型"
                    onChange={(value) =>
                      mutate((draft) => {
                        draft.companions[index].attacks[attackIndex].damageType = value;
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
                          draft.companions[index].attacks.splice(attackIndex, 1);
                        })
                      }
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  ) : (
                    <strong className="attack-roll">{signed(attack.bonus)}</strong>
                  )}
                </div>
              ))}
              {!companion.attacks.length && (
                <p className="companion-empty-attacks">尚未记录攻击。</p>
              )}
            </div>
            <div className="companion-notes">
              <label>
                特性
                <TextArea
                  rows={3}
                  value={companion.features}
                  editing={editing}
                  label="伙伴特性"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].features = value;
                    })
                  }
                />
              </label>
              <label>
                备注
                <TextArea
                  rows={3}
                  value={companion.notes}
                  editing={editing}
                  label="伙伴备注"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.companions[index].notes = value;
                    })
                  }
                />
              </label>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
