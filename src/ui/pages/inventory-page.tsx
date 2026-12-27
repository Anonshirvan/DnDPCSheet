/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { attunementIssue, canAttune } from "../../attunement";
import { Icon } from "../icons";
import { Field, TextArea, PageTitle, Panel, EmptyState, AddEntryButton } from "../primitives";
import { itemCategoryMeta, derivedStatLabels, modifierOperationLabels } from "../meta";
import { signed } from "../../data";
import { armorCategoryDefaults, automaticWeaponProficiency, equipmentMagicBonus, wearsArmor } from "../../rules";
import type { InventoryEntry, ItemCategory } from "../../types";
import type { SheetViewModel } from "../view-model";

function proficiencyLabel(proficient?: boolean) {
  return proficient === undefined ? "待确认，计入" : proficient ? "熟练" : "不熟练";
}

export function InventoryPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    character,
    editing,
    mutate,
    setModalType,
    setPendingItemCategory,
    equipmentEffectStateByKey,
    weightSummary,
  } = sheet;
  const updateEquipment = (index: number, change: Partial<Pick<InventoryEntry, "quantity" | "equipped" | "attuned">>) => {
    if (change.attuned) {
      const { blockedAttunements, attunementLimit } = sheet.equipmentStats;
      const active = character.inventory.filter(i => i.attuned && !blockedAttunements.has(i.id));
      const issue = attunementIssue(character.inventory[index], active, attunementLimit);
      if (issue) return sheet.notify(issue);
    }
    if (change.quantity !== undefined && change.quantity <= 0) change.attuned = false;
    const endsSpell = character.combat.armorCategory === "mageArmor" &&
      wearsArmor({ ...character.inventory[index], ...change });
    mutate(draft => {
      Object.assign(draft.inventory[index], change);
      if (endsSpell) {
        draft.combat.armorCategory = "unarmored";
        draft.combat.armorClass = 10;
        draft.combat.armorMaxDex = armorCategoryDefaults.unarmored.maxDex;
      }
    });
    if (endsSpell) sheet.notify("已穿上护甲，法师护甲结束");
  };
    const classKeys = sheet.classSummary.map(c => c.data?.classKey);
    const { attunementCount, attunementLimit } = sheet.equipmentStats;
    const containerSummaryById = new Map(
      weightSummary.containers.map((entry) => [entry.itemId, entry]),
    );
    const containerChoices = character.inventory.filter(
      (item) => item.container && item.quantity > 0,
    );
    const renderInventoryCategory = (category: ItemCategory) => {
      const indexedItems = character.inventory
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.category === category);
      return (
        <div className="inventory-table">
          <div className="inventory-row inventory-head">
            <span>物品</span>
            <span>数量</span>
            <span>重量</span>
            <span>装备</span>
            <span>调谐</span>
            <span />
          </div>
          {indexedItems.map(({ item, index }) => (
            <div className="inventory-row" key={item.id}>
              <div className="inventory-name">
                <Field
                  value={item.name}
                  editing
                  label="物品名称"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.inventory[index].name = value;
                    })
                  }
                />
                <div className="inventory-meta">
                  <small>{item.source}</small>
                  <select
                    aria-label="物品分类"
                    disabled={!editing}
                    value={item.category}
                    onChange={(event) =>
                      mutate((draft) => {
                        draft.inventory[index].category = event.target
                          .value as ItemCategory;
                      })
                    }
                  >
                    {itemCategoryMeta.map((option) => (
                      <option value={option.key} key={option.key}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <TextArea
                  rows={2}
                  value={item.description}
                  editing
                  label="物品描述"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.inventory[index].description = value;
                    })
                  }
                />
                {sheet.equipmentStats.blockedAttunements.has(item.id) && (
                  <small role="alert">调谐暂停 · {sheet.equipmentStats.blockedAttunements.get(item.id)}</small>
                )}
                {item.category === "magic" && (
                  <small>
                    {item.requiresAttunement && !sheet.equipmentStats.blockedAttunements.has(item.id) && (item.attuned ? "已调谐 · " : "需调谐 · ")}
                    {item.armorEffect || item.weaponEffect || item.effects.length > 0
                      ? "仅下列效果自动计算，其余请按说明手动应用。"
                      : "请按说明手动应用魔法效果。"}
                  </small>
                )}
                {(item.armorEffect || item.weaponEffect || item.effects.length > 0) && (
                  <div className="equipment-effects">
                    {item.armorEffect && (() => {
                      const state = equipmentEffectStateByKey.get(`${item.id}:${item.armorEffect.id}`);
                      return (
                        <span className={state?.active ? "active" : "inactive"} title={state?.reason}>
                          基础 AC {item.armorEffect.baseArmorClass} · {armorCategoryDefaults[item.armorEffect.armorCategory].label} · DEX 上限 {item.armorEffect.maxDex}
                          {item.armorEffect.magicBonus ? " · 魔法 AC " + signed(sheet.equipmentStats.blockedAttunements.has(item.id) ? 0 : equipmentMagicBonus(item, item.armorEffect.magicBonus)) : ""}
                          {item.armorEffect.requiresAttunement ? " · 需调谐" : ""}
                        </span>
                      );
                    })()}
                    {item.weaponEffect && (() => {
                      const active = item.quantity > 0 && item.equipped;
                      const reason = item.quantity <= 0 ? "数量为 0" : !item.equipped ? "装备后自动生成攻击" : "已生成攻击条目";
                      return (
                        <span className={active ? "active" : "inactive"} title={reason}>
                          伤害 {item.weaponEffect.damage} {item.weaponEffect.damageType}
                          {item.weaponEffect.magicBonus ? " · 攻击与伤害 " + signed(sheet.equipmentStats.blockedAttunements.has(item.id) ? 0 : equipmentMagicBonus(item, item.weaponEffect.magicBonus)) : ""}
                          {item.weaponEffect.versatileDamage ? ` · 双手 ${item.weaponEffect.versatileDamage}` : ""}
                          {item.weaponEffect.propertiesText ? ` · ${item.weaponEffect.propertiesText}` : ""}
                        </span>
                      );
                    })()}
                    {item.effects.map((effect) => {
                      const state = equipmentEffectStateByKey.get(`${item.id}:${effect.id}`);
                      const amount = state?.amount ?? 0;
                      return (
                        <span className={state?.active ? "active" : "inactive"} title={state?.reason} key={effect.id}>
                          {derivedStatLabels[effect.target]} {modifierOperationLabels[effect.operation]} {effect.operation === "add" ? signed(amount) : amount}
                          {effect.requiresAttunement ? " · 需调谐" : ""}
                        </span>
                      );
                    })}
                  </div>
                )}
                {item.weaponEffect && (
                  <div className="inventory-meta item-storage">
                    <label>武器熟练{" "}
                      <select aria-label={item.name + "武器熟练"} disabled={!editing}
                        value={String(item.weaponProficient ?? "auto")}
                        onChange={event => {
                          const value = event.target.value;
                          mutate(draft => {
                            draft.inventory[index].weaponProficient = value === "auto" ? undefined : value === "true";
                          });
                        }}>
                        <option value="auto">自动（{proficiencyLabel(automaticWeaponProficiency(character, item, classKeys, sheet.originWeapons))}）</option>
                        <option value="true">熟练</option>
                        <option value="false">不熟练</option>
                      </select>
                    </label>
                    {item.weaponEffect.finesse && (
                      <label>灵巧属性{" "}
                        <select aria-label={item.name + "灵巧属性"} disabled={!editing}
                          value={item.finesseAbility ?? "auto"}
                          onChange={event => {
                            const value = event.target.value;
                            mutate(draft => {
                              draft.inventory[index].finesseAbility =
                                value === "str" || value === "dex" ? value : undefined;
                            });
                          }}>
                          <option value="auto">自动取高</option>
                          <option value="str">力量</option>
                          <option value="dex">敏捷</option>
                        </select>
                      </label>
                    )}
                  </div>
                )}
                <div className="item-storage">
                  {item.container ? (
                    (() => {
                      const summary = containerSummaryById.get(item.id);
                      return (
                        <>
                          <span
                            className={`container-chip ${summary?.overCapacity ? "over" : ""}`}
                            title={summary?.overCapacity ? "容器内容已超出容量" : undefined}
                          >
                            容器 · 内容 {(summary?.contentsWeight ?? 0).toFixed(1)} /{" "}
                            {item.container.capacity > 0 ? `${item.container.capacity} 磅` : "未设重量上限"}
                            {item.container.excludeFromCarried ? " · 独立收纳" : ""}
                          </span>
                          {editing && (
                            <>
                              <label className="container-capacity">
                                容量
                                <input
                                  type="number"
                                  min={0}
                                  value={item.container.capacity}
                                  onChange={(event) =>
                                    mutate((draft) => {
                                      draft.inventory[index].container = {
                                        capacity: Math.max(0, Number(event.target.value)),
                                        excludeFromCarried:
                                          draft.inventory[index].container?.excludeFromCarried || false,
                                      };
                                    })
                                  }
                                />
                              </label>
                              <label className="container-exclude" title="独立收纳">
                                <input
                                  type="checkbox"
                                  checked={item.container.excludeFromCarried}
                                  onChange={(event) =>
                                    mutate((draft) => {
                                      draft.inventory[index].container = {
                                        capacity: draft.inventory[index].container?.capacity || 0,
                                        excludeFromCarried: event.target.checked,
                                      };
                                    })
                                  }
                                />
                                独立收纳
                              </label>
                              <button
                                className="text-button"
                                type="button"
                                onClick={() =>
                                  mutate((draft) => {
                                    draft.inventory[index].container = undefined;
                                    for (const other of draft.inventory)
                                      if (other.containerId === item.id) other.containerId = undefined;
                                  })
                                }
                              >
                                取消容器
                              </button>
                            </>
                          )}
                        </>
                      );
                    })()
                  ) : (
                    <>
                      {editing && containerChoices.length > 0 && (
                        <label className="container-select">
                          存放
                          <select
                            value={item.containerId || ""}
                            onChange={(event) =>
                              mutate((draft) => {
                                draft.inventory[index].containerId =
                                  event.target.value || undefined;
                              })
                            }
                          >
                            <option value="">随身携带</option>
                            {containerChoices
                              .filter((choice) => choice.id !== item.id)
                              .map((choice) => (
                                <option value={choice.id} key={choice.id}>
                                  {choice.name}
                                </option>
                              ))}
                          </select>
                        </label>
                      )}
                      {!editing && item.containerId && (() => {
                        const holder = containerSummaryById.get(item.containerId);
                        return holder ? (
                          <span className={`container-chip ${holder.excludeFromCarried ? "excluded" : ""}`}>
                            存于 {holder.name}
                            {holder.excludeFromCarried ? " · 不计入随身负重" : ""}
                          </span>
                        ) : null;
                      })()}
                      {editing && (
                        <button
                          className="text-button"
                          type="button"
                          onClick={() =>
                            mutate((draft) => {
                              draft.inventory[index].container = {
                                capacity: 0,
                                excludeFromCarried: false,
                              };
                              draft.inventory[index].containerId = undefined;
                            })
                          }
                        >
                          设为容器
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
              <label className="inventory-number inventory-quantity">
                <span>数量</span>
                <Field
                  type="number"
                  min={0}
                  value={item.quantity}
                  editing
                  label="数量"
                  onChange={value => updateEquipment(index, { quantity: Number(value) })}
                />
              </label>
              <label className="inventory-number inventory-weight">
                <span>重量</span>
                <Field
                  type="number"
                  min={0}
                  step={0.00001}
                  value={item.weight}
                  editing
                  label="单件重量"
                  onChange={(value) =>
                    mutate((draft) => {
                      draft.inventory[index].weight = Number(value);
                    })
                  }
                />
              </label>
              <button
                className={`check-button ${item.equipped ? "active" : ""}`}
                type="button"
                aria-label={item.equipped ? "卸下物品" : "装备物品"}
                title={item.equipped ? "卸下物品" : "装备物品"}
                onClick={() => updateEquipment(index, { equipped: !item.equipped })}
              >
                <Icon name="check" size={14} />
              </button>
              <button
                className={`check-button ${item.attuned ? "active attuned" : ""}`}
                type="button"
                aria-label={item.attuned ? "解除调谐" : "调谐物品"}
                disabled={!item.attuned && !canAttune(item)}
                title={item.attuned ? "解除调谐" : canAttune(item) ? "调谐物品" : "此物品不需要调谐"}
                onClick={() => updateEquipment(index, { attuned: !item.attuned })}
              >
                <Icon name="spark" size={14} />
              </button>
              <button
                className="icon-button danger"
                type="button"
                aria-label="删除物品"
                onClick={() =>
                  mutate((draft) => {
                    draft.inventory.splice(index, 1);
                  })
                }
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          ))}
          {!indexedItems.length && <EmptyState>此分类尚无物品。</EmptyState>}
        </div>
      );
    };
    return (
      <>
        <PageTitle eyebrow="第四页 · 装备记录" title="物品与行囊">
          <div className="page-title-tools">
            <div
              className={`weight-stamp ${weightSummary.overloaded ? "overloaded" : ""}`}
            >
              <span>随身负重</span>
              <strong>
                {weightSummary.carriedWeight.toFixed(1)} / {weightSummary.capacity} 磅
              </strong>
              <span>钱币 {weightSummary.coinWeight.toFixed(1)} 磅</span>
              {weightSummary.overloaded && <b className="overload-flag">超载</b>}
            </div>
          </div>
        </PageTitle>
        <div className="inventory-category-list">
          {itemCategoryMeta.map((category) => (
            <Panel
              key={category.key}
              title={`${category.label} · ${character.inventory.filter((item) => item.category === category.key).length}${category.key === "magic" ? ` · 调谐 ${attunementCount}/${attunementLimit}` : ""}`}
              icon={
                category.key === "weapon"
                  ? "sword"
                  : category.key === "armor"
                    ? "shield"
                    : category.key === "magic"
                      ? "spark"
                      : "bag"
              }
              action={
                editing && (
                  <AddEntryButton
                    label={`添加${category.label}`}
                    onClick={() => {
                      setPendingItemCategory(category.key);
                      setModalType("item");
                    }}
                  />
                )
              }
            >
              {renderInventoryCategory(category.key)}
            </Panel>
          ))}
        </div>
      </>
    );
}
