/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import assert from "node:assert/strict";
import { createDefaultCharacter, normalizeCharacter, originSpeed } from "../src/data";
import {
  calculateMaxHp,
  coinWeight,
  combinedCasterLevel,
  countersGrantedByFeatures,
  derivedWeaponAttacks,
  equipmentDerivedStats,
  evaluateScalingValue,
  hitDiceRecoveredOnLongRest,
  inventoryWeightSummary,
  ledgerSummary,
  recoverCounters,
  recoverSpellFreeUses,
  sharedSlotMaximums,
  spellPointCost,
  spellPointMaximum,
} from "../src/rules";
import { arcanumLevels, pickArcanum, reconcilePactSlots, reconcileSharedSlotCurrents, reconcileSpellPointCurrent, spellEntryFromResource, reconcileGrantedSpells, switchCastingSource } from "../src/sheet";
import { preferResourcesByRuleset, resourceBackgroundGrants } from "../src/resources";
import type { CasterLevelMode, CounterRuleContext, InventoryEntry, ResourceCounter, ResourceEntry, ScalingValue, SpellSource, SpellSourceKind, WeaponEffectDefinition } from "../src/types";

const spellSource = (
  mode: CasterLevelMode,
  level: number,
  kind: SpellSourceKind = mode === "pact" ? "pact" : "spellcasting",
): SpellSource => ({
  id: `${mode}-${level}-${kind}`,
  name: mode,
  kind,
  ability: "int",
  casterLevelMode: mode,
  casterLevel: level,
  dcAdjustment: { bonus: 0, formula: "" },
  attackAdjustment: { bonus: 0, formula: "" },
  spells: [],
  pactSlotsCurrent: 0,
});

{
  const character = createDefaultCharacter();
  assert.equal(
    character.combat.hp.current,
    calculateMaxHp(character),
    "新角色的当前 HP 应与默认最大 HP 一致",
  );
  character.combat.hitDicePools[0].die = 8;
  assert.equal(calculateMaxHp(character), 8, "1 级第一枚生命骰应取满");

  character.combat.hitDicePools[0].count = 2;
  assert.equal(calculateMaxHp(character), 13, "后续 d8 平均值应为 5");
}

{
  const character = createDefaultCharacter();
  character.abilities.con = 1;
  character.combat.hitDicePools[0] = {
    ...character.combat.hitDicePools[0],
    die: 6,
    count: 3,
    rolls: [6, 4, 4],
  };
  assert.equal(calculateMaxHp(character), 3, "负体质时每一级仍应至少增加 1 HP");
  character.combat.hp.otherBonus = 5;
  assert.equal(calculateMaxHp(character), 8, "固定额外 HP 应在逐级最低值之后添加");
}

{
  const character = createDefaultCharacter();
  character.combat.hitDicePools = [
    { id: "primary", sourceName: "主职", die: 10, count: 1, remaining: 1, rolls: [10] },
    { id: "secondary", sourceName: "兼职", die: 6, count: 1, remaining: 1, rolls: [6] },
  ];
  assert.equal(calculateMaxHp(character), 14, "多职业只有角色第一枚生命骰取满");

  character.combat.hp.mode = "rolled";
  character.combat.hitDicePools[1].rolls = [99];
  assert.equal(calculateMaxHp(character), 16, "掷骰记录不得超过骰面");
  character.combat.hitDicePools[1].rolls = [-4];
  assert.equal(calculateMaxHp(character), 11, "掷骰记录不得小于 1");
}

assert.equal(combinedCasterLevel([spellSource("full", 5)]), 5);
assert.equal(
  combinedCasterLevel([spellSource("half-up", 1), spellSource("half-up", 1)]),
  1,
  "2024 半施法职业应先合并等级再向上取整",
);
assert.equal(
  combinedCasterLevel([spellSource("half-down", 1), spellSource("half-down", 1)]),
  1,
  "2014 半施法职业应先合并等级再向下取整",
);
assert.equal(
  combinedCasterLevel([spellSource("third-down", 2), spellSource("third-down", 1)]),
  1,
  "三分之一施法来源应先合并等级再向下取整",
);
assert.equal(
  combinedCasterLevel([
    spellSource("full", 3),
    spellSource("half-up", 3),
    spellSource("third-down", 3),
  ]),
  6,
);
assert.equal(combinedCasterLevel([spellSource("pact", 10)]), 0, "契约施法不加入合并 CL");
assert.equal(combinedCasterLevel([spellSource("full", 20), spellSource("full", 20)]), 20);
assert.equal(
  combinedCasterLevel([spellSource("full", 10, "classFeature")]),
  0,
  "只有施法特性来源加入合并 CL",
);

assert.equal(hitDiceRecoveredOnLongRest("5e2014", 0), 0);
assert.equal(hitDiceRecoveredOnLongRest("5e2014", 1), 1);
assert.equal(hitDiceRecoveredOnLongRest("5e2014", 5), 2);
assert.equal(hitDiceRecoveredOnLongRest("5e2024", 5), 5);

{
  const character = createDefaultCharacter();
  character.abilities.dex = 16;
  const fixed = (value: number): ScalingValue => ({
    kind: "fixed",
    value,
    multiplier: 1,
    divisor: 1,
    round: "down",
    minimum: Number.MIN_SAFE_INTEGER,
  });
  const itemBase = {
    description: "",
    source: "测试",
    resourceId: undefined,
    sectionRef: undefined,
    sortLevel: 0,
    category: "armor" as const,
    quantity: 1,
    weight: 0,
    equipped: true,
    attuned: false,
    armorEffect: undefined,
  };
  character.inventory = [
    {
      ...itemBase,
      id: "medium-armor",
      name: "半身板甲",
      effects: [],
      armorEffect: { id: "armor", baseArmorClass: 15, armorCategory: "medium", maxDex: 2, requiresAttunement: false, priority: 0 },
    },
    {
      ...itemBase,
      id: "shield-a",
      name: "盾牌 A",
      effects: [{ id: "shield", target: "armorClass", operation: "add", value: fixed(2), requiresAttunement: false, priority: 0, stackingKey: "shield-ac" }],
    },
    {
      ...itemBase,
      id: "shield-b",
      name: "盾牌 B",
      effects: [{ id: "shield", target: "armorClass", operation: "add", value: fixed(2), requiresAttunement: false, priority: 0, stackingKey: "shield-ac" }],
    },
    {
      ...itemBase,
      id: "boots",
      name: "调谐靴",
      category: "magic",
      effects: [
        { id: "speed", target: "speed", operation: "add", value: fixed(10), requiresAttunement: true, priority: 0 },
        { id: "attunement", target: "attunementLimit", operation: "add", value: fixed(1), requiresAttunement: true, priority: 0 },
        { id: "curse", target: "initiative", operation: "add", value: fixed(-2), requiresAttunement: true, priority: 0 },
      ],
    },
  ];
  const context: CounterRuleContext = {
    abilityModifiers: { str: 0, dex: 3, con: 0, int: 0, wis: 0, cha: 0 },
    proficiencyBonus: 2,
    characterLevel: 1,
    classLevels: {},
  };
  const beforeAttunement = equipmentDerivedStats(character, context);
  assert.equal(beforeAttunement.armorClass, 19, "中甲 15 + 最多 2 DEX + 单面盾牌 2");
  assert.equal(beforeAttunement.speed, 30);
  assert.equal(beforeAttunement.attunementLimit, 3);
  assert.match(beforeAttunement.effectStates.find((state) => state.itemId === "boots")?.reason || "", /调谐/);

  character.inventory[3].attuned = true;
  const afterAttunement = equipmentDerivedStats(character, context);
  assert.equal(afterAttunement.speed, 40);
  assert.equal(afterAttunement.attunementLimit, 4);
  assert.equal(afterAttunement.initiative, -2, "装备修饰应允许负数");

  const protection = {
    ...itemBase, id: "ring", name: "防护戒指", requiresAttunement: true,
    effects: (["armorClass", "savingThrows"] as const).map(target => ({
      id: target, target, operation: "add" as const, value: fixed(1),
      requiresAttunement: true, priority: 0, stackingKey: "ring-" + target,
    })),
  };
  character.inventory.push(protection);
  assert.equal(equipmentDerivedStats(character, context).savingThrows, 0);
  protection.attuned = true;
  character.inventory.push({ ...protection, id: "second-ring" });
  const protectedStats = equipmentDerivedStats(normalizeCharacter(character), context);
  assert.equal(protectedStats.savingThrows, 1, "同类装备的全豁免加值不叠加");
  assert.equal(protectedStats.armorClass, afterAttunement.armorClass + 1);

  assert.ok(protectedStats.blockedAttunements.has("second-ring"));
  const relics = ["法杖", "斗篷", "法袍", "幸运石"].map(name => ({
    ...protection, name, id: name,
    effects: protection.effects.map(effect => ({ ...effect, stackingKey: undefined })),
  }));
  const overloaded = { ...character, inventory: relics };
  const limited = equipmentDerivedStats(overloaded, context);
  assert.equal(limited.attunementCount, 3);
  assert.equal(limited.savingThrows, 3);
  assert.ok(limited.blockedAttunements.has("幸运石"));
  const master = { ...context, classLevels: { artificer: 20 } };
  assert.equal(equipmentDerivedStats({ ...overloaded, ruleset: "5e2014" }, master).savingThrows, 8);
  assert.equal(equipmentDerivedStats({ ...overloaded, ruleset: "5e2024" }, master).savingThrows, 4);

  const bracers = {
    ...protection, id: "bracers", name: "防御护腕",
    effects: [{ ...protection.effects[0], condition: "noArmorOrShield" as const, value: fixed(2) }],
  };
  const robe = {
    ...protection, id: "robe", name: "大法师法袍",
    effects: [{ ...protection.effects[0], stackingKey: undefined, condition: "noArmor" as const,
      operation: "minimum" as const, value: { ...fixed(0), kind: "formula" as const, formula: "15 + dex" }, priority: -10 }],
  };
  const shield = { ...character.inventory[1], resourceId: "shield", resourcePackId: "phb", attuned: true };
  const unarmored = normalizeCharacter({ ...character, inventory: [bracers, robe, shield] });
  assert.equal(equipmentDerivedStats(unarmored, context).attunementCount, 2, "普通盾牌不能占用调谐位");
  assert.equal(equipmentDerivedStats(unarmored, context).armorClass, 20, "盾牌使防御护腕失效，保留法袍");
  unarmored.inventory.pop();
  assert.equal(equipmentDerivedStats(unarmored, context).armorClass, 20, "无甲时法袍与护腕可共用");
  unarmored.inventory.push(character.inventory[0]);
  assert.equal(equipmentDerivedStats(unarmored, context).armorClass, 17, "穿甲后法袍与护腕的护甲效果均失效");

  character.inventory[0].quantity = 0;
  assert.equal(equipmentDerivedStats(character, context).armorBase, character.combat.armorClass, "数量为 0 的护甲不生效");
}

{
  const context: CounterRuleContext = {
    abilityModifiers: { str: 2, dex: 1, con: 3, int: 4, wis: -1, cha: 0 },
    proficiencyBonus: 4,
    characterLevel: 8,
    classLevels: { fighter: 5, wizard: 3 },
  };
  const scaling = (patch: Partial<ScalingValue>): ScalingValue => ({
    kind: "fixed",
    value: 1,
    multiplier: 1,
    divisor: 1,
    round: "down",
    minimum: 0,
    ...patch,
  });
  assert.equal(evaluateScalingValue(scaling({ kind: "fixed", value: 3 }), context), 3);
  assert.equal(evaluateScalingValue(scaling({ kind: "proficiencyBonus" }), context), 4);
  assert.equal(evaluateScalingValue(scaling({ kind: "abilityModifier", ability: "wis", minimum: 1 }), context), 1);
  assert.equal(evaluateScalingValue(scaling({ kind: "characterLevel", divisor: 2 }), context), 4);
  assert.equal(evaluateScalingValue(scaling({ kind: "classLevel", classKey: "fighter" }), context), 5);
  assert.equal(evaluateScalingValue(scaling({ kind: "formula", formula: "pb + int" }), context), 8);
  assert.equal(evaluateScalingValue(scaling({ kind: "fixed", value: 3, multiplier: 0.5, round: "up" }), context), 2);
  assert.equal(evaluateScalingValue(scaling({ kind: "fixed", value: 3, divisor: 0 }), context), 3);

  const counter: ResourceCounter = {
    id: "counter",
    name: "测试资源",
    source: "测试",
    current: 1,
    maximum: scaling({ kind: "fixed", value: 4 }),
    recoveries: [
      { trigger: "shortRest", amount: scaling({ kind: "fixed", value: 1 }) },
      { trigger: "longRest", amount: "all" },
    ],
  };
  assert.equal(recoverCounters([counter], ["shortRest"], context)[0].current, 2);
  assert.equal(recoverCounters([counter], ["shortRest", "longRest"], context)[0].current, 4);
  assert.equal(recoverCounters([{ ...counter, current: 99, recoveries: [] }], [], context)[0].current, 4);

  const source = spellSource("none", 0, "classFeature");
  source.spells = [
    {
      id: "free-spell",
      name: "免费法术",
      description: "",
      source: "测试",
      sortLevel: 1,
      level: 1,
      school: "防护",
      prepared: true,
      ritual: false,
      freeUsesCurrent: 0,
      freeUsesMax: 2,
      freeUsesRecovery: "shortRest",
    },
  ];
  assert.equal(recoverSpellFreeUses([source], ["longRest"])[0].spells[0].freeUsesCurrent, 0);
  assert.equal(recoverSpellFreeUses([source], ["shortRest"])[0].spells[0].freeUsesCurrent, 2);

  const granted = countersGrantedByFeatures(
    "class:test",
    "测试职业",
    [
      {
        id: "feature-2",
        name: "资源特性",
        level: 2,
        description: "",
        counterGrants: [
          {
            id: "uses",
            name: "特性次数",
            maximum: scaling({ kind: "proficiencyBonus" }),
            recoveries: [{ trigger: "longRest", amount: "all" }],
          },
        ],
      },
      {
        id: "feature-5",
        name: "未到等级",
        level: 5,
        description: "",
        counterGrants: [
          {
            id: "late",
            name: "高等级次数",
            maximum: scaling({ kind: "fixed", value: 1 }),
            recoveries: [],
          },
        ],
      },
    ],
    3,
    context,
  );
  assert.equal(granted.length, 1);
  assert.equal(granted[0].current, 4);
  assert.match(granted[0].sourceRef || "", /^auto-counter:/);
}

{
  const option2014: ResourceEntry = {
    id: "option-2014",
    type: "specialAbility",
    name: "旧版选项",
    data: { ruleset: "5e2014" },
  };
  const option2024: ResourceEntry = {
    id: "option-2024",
    type: "specialAbility",
    name: "新版选项",
    data: { ruleset: "5e2024" },
  };
  assert.deepEqual(
    preferResourcesByRuleset([option2014, option2024], "5e2024").map((entry) => entry.id),
    [option2024.id],
    "存在目标规则版本时应只使用目标版本资源",
  );
  assert.deepEqual(
    preferResourcesByRuleset([option2014], "5e2024").map((entry) => entry.id),
    [option2014.id],
    "目标规则版本没有选项时应保留兼容候选",
  );
}

{
  const character2014 = createDefaultCharacter("5e2014");
  assert.equal(character2014.ruleset, "5e2014");

  const normalized = normalizeCharacter(character2014);
  assert.equal(normalized.ruleset, "5e2014");

  const missingRuleset = structuredClone(character2014) as unknown as Record<string, unknown>;
  delete missingRuleset.ruleset;
  assert.equal(normalizeCharacter(missingRuleset).ruleset, "5e2024");

  const legacy = structuredClone(character2014) as unknown as Record<string, unknown>;
  legacy.schema = "pcsheet.character/v5";
  legacy.identity = { ...(legacy.identity as object), name: "旧格式角色" };
  assert.equal(normalizeCharacter(legacy).identity.name, "角色名", "旧 schema 不应被迁移");

  const normalizedV6 = normalizeCharacter(character2014);
  assert.deepEqual(normalizedV6.counters, []);
  assert.equal(
    normalizedV6.spellSources.every((source) =>
      source.spells.every((spell) => spell.freeUsesRecovery === "longRest"),
    ),
    true,
  );
}

{
  assert.equal(spellPointCost(1), 2);
  assert.equal(spellPointCost(3), 5);
  assert.equal(spellPointCost(6), 9);
  assert.equal(spellPointCost(9), 13);
  assert.equal(spellPointMaximum([]), 0, "没有施法来源时法术值上限为 0");
  assert.equal(spellPointMaximum([spellSource("full", 1)]), 4, "CL1 法术值应为 4");
  assert.equal(spellPointMaximum([spellSource("full", 5)]), 27, "CL5 法术值应为 27");
  assert.equal(spellPointMaximum([spellSource("full", 20)]), 133, "CL20 法术值应为 133");
  assert.equal(
    spellPointMaximum([spellSource("pact", 10)]),
    0,
    "契约施法不计入法术值",
  );
}

{
  const weapon = (patch: Partial<WeaponEffectDefinition>): WeaponEffectDefinition => ({
    damage: "1d6",
    damageType: "钝击",
    finesse: false,
    ranged: false,
    thrown: false,
    propertiesText: "",
    ...patch,
  });
  const itemBase = {
    description: "",
    source: "测试",
    resourceId: undefined,
    sectionRef: undefined,
    sortLevel: 0,
    category: "weapon" as const,
    quantity: 1,
    weight: 3,
    equipped: true,
    attuned: false,
    effects: [],
    armorEffect: undefined,
  };
  const character = createDefaultCharacter();
  character.inventory = [
    { ...itemBase, id: "longsword", name: "长剑", weaponEffect: weapon({ damage: "1d8", damageType: "挥砍", versatileDamage: "1d10" }) },
    { ...itemBase, id: "dagger", name: "匕首", weaponEffect: weapon({ damage: "1d4", damageType: "穿刺", finesse: true, thrown: true, range: "20/60", propertiesText: "灵巧，轻型" }) },
    { ...itemBase, id: "bow", name: "长弓", weaponEffect: weapon({ damage: "1d8", damageType: "穿刺", ranged: true, range: "150/600" }) },
    { ...itemBase, id: "sheathed", name: "未装备武器", equipped: false, weaponEffect: weapon({}) },
    { ...itemBase, id: "empty", name: "数量为零", quantity: 0, weaponEffect: weapon({}) },
    { ...itemBase, id: "plain", name: "非武器" },
  ];
  const context: CounterRuleContext = {
    abilityModifiers: { str: 3, dex: 4, con: 0, int: 0, wis: 0, cha: 0 },
    proficiencyBonus: 2,
    characterLevel: 5,
    classLevels: {},
  };
  const attacks = derivedWeaponAttacks(character, context);
  assert.deepEqual(attacks.map((attack) => attack.itemId), ["longsword", "dagger", "bow"], "只有已装备且数量大于 0 的武器派生攻击");
  const [longsword, dagger, bow] = attacks;
  assert.equal(longsword.ability, "str", "普通近战武器使用力量");
  assert.equal(longsword.bonus, 5);
  assert.equal(longsword.damage, "1d8+3");
  assert.equal(longsword.versatileDamage, "1d10+3", "多用武器给出双手伤害");
  assert.equal(dagger.ability, "dex", "灵巧武器取更高的属性调整值");
  assert.equal(dagger.bonus, 6);
  assert.equal(dagger.damage, "1d4+4");
  assert.match(dagger.notes, /射程 20\/60/);
  assert.equal(bow.ability, "dex", "弹药武器使用敏捷");

  for (const year of ["2014","2024"] as const) {
    const pc = createDefaultCharacter(year==="2014" ? "5e2014" : "5e2024");
    const classes = ["wizard"];
    pc.inventory = [
      { ...itemBase, id:"gs", name:"巨剑", resourceId:"item-greatsword", weaponEffect:weapon({weaponKey:"greatsword",damage:"2d6"}) },
      { ...itemBase, id:"dart", name:"飞镖", resourceId:"item-dart", weaponEffect:weapon({weaponKey:"dart",damage:"1d4",ranged:true,finesse:true}) },
    ];
    const ctx = {...context,abilityModifiers:{...context.abilityModifiers,dex:0}};
    const attack = () => derivedWeaponAttacks(normalizeCharacter(pc),ctx,classes);
    assert.equal(attack()[0].bonus,3);
    pc.inventory[0].resourceId="other-book-weapon";
    assert.equal(attack()[0].bonus,3);
    const external=structuredClone(pc);
    external.classes[0].classResourceId="custom";
    external.inventory[0].resourceId="external-weapon";
    assert.equal(derivedWeaponAttacks(external,ctx,["wizard"])[0].bonus,3);
    assert.equal(derivedWeaponAttacks(external,ctx,["fighter"])[0].bonus,5);
    const artificer = derivedWeaponAttacks(external, ctx, ["artificer"]);
    assert.equal(artificer[0].bonus, 3, "奇械师默认不熟练巨剑");
    assert.equal(artificer[1].bonus, 5, "奇械师熟练简易武器");
    assert.equal(attack()[1].bonus,5);
    assert.equal(attack()[1].damage,"1d4+3");
    pc.inventory[1].finesseAbility="dex";
    pc.inventory[0].weaponProficient=true;
    assert.equal(attack()[0].bonus,5);
    assert.equal(attack()[1].bonus,2);
    assert.equal(attack()[1].damage,"1d4");
    delete pc.inventory[0].weaponProficient;
    classes.push("fighter");
    assert.equal(attack()[0].bonus,5);
    pc.inventory[0].weaponProficient=false;
    assert.equal(attack()[0].bonus,3);
  }
  const staff = {
    ...itemBase, id: "staff", name: "威力法杖", requiresAttunement: true,
    weaponEffect: weapon({ weaponKey: "quarterstaff", versatileDamage: "1d8", magicBonus: 2 }),
  };
  character.inventory.push(staff);
  const staffAttack = () => derivedWeaponAttacks(normalizeCharacter(character), context, ["wizard"]).at(-1)!;
  assert.equal(staffAttack().bonus, 5, "未调谐时保留普通长棍的攻击");
  staff.attuned = true;
  assert.equal(staffAttack().bonus, 7);
  assert.equal(staffAttack().versatileDamage, "1d8+5");

  const weakContext: CounterRuleContext = {
    ...context,
    abilityModifiers: { ...context.abilityModifiers, str: -1, dex: -2 },
  };
  const weakAttacks = derivedWeaponAttacks(character, weakContext);
  assert.equal(weakAttacks[0].damage, "1d8-1", "负属性调整值应写入伤害");
  assert.equal(weakAttacks[1].ability, "str", "灵巧武器在力量更高时使用力量");
}

{
  const itemBase = {
    description: "",
    source: "测试",
    resourceId: undefined,
    sectionRef: undefined,
    sortLevel: 0,
    category: "adventuring" as const,
    quantity: 1,
    equipped: false,
    attuned: false,
    effects: [],
    armorEffect: undefined,
  };
  const character = createDefaultCharacter();
  character.abilities.str = 10;
  character.currency.gp = 100;
  assert.equal(coinWeight(character.currency), 2, "50 枚钱币重 1 磅");
  character.inventory = [
    { ...itemBase, id: "pack", name: "背包", weight: 5, container: { capacity: 30, excludeFromCarried: false } },
    { ...itemBase, id: "rations", name: "口粮", weight: 10, quantity: 2, containerId: "pack" },
    { ...itemBase, id: "boh", name: "次元袋", weight: 15, container: { capacity: 500, excludeFromCarried: true }, containerId: "pack" },
    { ...itemBase, id: "anvil", name: "铁砧", weight: 100, containerId: "boh" },
    { ...itemBase, id: "loose", name: "散装物品", weight: 8 },
    { ...itemBase, id: "dangling", name: "指向失效容器", weight: 4, containerId: "missing" },
  ];
  const summary = inventoryWeightSummary(character);
  assert.equal(summary.capacity, 150, "载重上限为力量值 × 15");
  assert.equal(summary.coinWeight, 2);
  assert.equal(
    summary.carriedWeight,
    5 + 20 + 15 + 8 + 4 + 2,
    "独立收纳容器的内容物不计入随身负重，容器自身与普通容器内容照常计入",
  );
  assert.equal(summary.overloaded, false);
  const pack = summary.containers.find((entry) => entry.itemId === "pack");
  const boh = summary.containers.find((entry) => entry.itemId === "boh");
  assert.equal(pack?.contentsWeight, 20, "容器不能嵌套：次元袋不计入背包内容");
  assert.equal(pack?.overCapacity, false);
  assert.equal(boh?.contentsWeight, 100);
  assert.equal(boh?.overCapacity, false);

  character.inventory[1].quantity = 4;
  const overCapacity = inventoryWeightSummary(character);
  assert.equal(overCapacity.containers.find((entry) => entry.itemId === "pack")?.overCapacity, true, "内容超出容量时给出超载状态");

  character.inventory.push({ ...itemBase, id: "heavy", name: "巨石", weight: 200 });
  assert.equal(inventoryWeightSummary(character).overloaded, true, "随身负重超过上限时判定超载");

  character.inventory[0].quantity = 0;
  const withoutPack = inventoryWeightSummary(character);
  assert.equal(withoutPack.containers.some((entry) => entry.itemId === "pack"), false, "数量为 0 的容器不再生效");
}

{
  const backgroundEntry: ResourceEntry = {
    id: "bg-soldier",
    type: "background",
    name: "士兵",
    data: {
      grants: {
        skills: ["athletics", "intimidation", "bogus"],
        skillsText: "运动和威吓",
        toolsText: "一种赌具",
        languagesText: "",
        featName: "凶蛮打手",
        abilityText: "力量、敏捷、体质",
        equipmentText: "矛、短弓",
        featureName: "",
        featureDescription: "",
      },
    },
  };
  const grants = resourceBackgroundGrants(backgroundEntry);
  assert.deepEqual(grants?.skills, ["athletics", "intimidation"], "无效技能键应被过滤");
  assert.equal(grants?.featName, "凶蛮打手");
  assert.equal(resourceBackgroundGrants({ id: "empty", type: "background", name: "空背景", data: {} }), undefined);
  assert.equal(
    resourceBackgroundGrants({ id: "feat", type: "feature", name: "非背景", data: { grants: { skills: ["athletics"] } } }),
    undefined,
    "非背景资源不返回背景授予",
  );
}

{
  const character = createDefaultCharacter();
  character.origin.backgroundResourceId = "bg-soldier";
  character.spellcasting.useSpellPoints = true;
  character.spellcasting.spellPointsCurrent = 12;
  const storedItem: InventoryEntry = {
    id: "sword",
    name: "长剑",
    description: "",
    source: "测试",
    sortLevel: 0,
    category: "weapon",
    quantity: 1,
    weight: 3,
    equipped: true,
    attuned: false,
    effects: [],
    weaponEffect: { damage: "1d8", damageType: "挥砍", finesse: false, ranged: false, thrown: false, versatileDamage: "1d10", propertiesText: "多用（1d10）" },
    containerId: "pack",
  };
  const storedPack: InventoryEntry = {
    id: "pack",
    name: "背包",
    description: "",
    source: "测试",
    sortLevel: 0,
    category: "adventuring",
    quantity: 1,
    weight: 5,
    equipped: false,
    attuned: false,
    effects: [],
    container: { capacity: 0, excludeFromCarried: false },
  };
  character.inventory = [storedItem, storedPack];
  const normalized = normalizeCharacter(character);
  assert.equal(normalized.origin.backgroundResourceId, "bg-soldier");
  assert.equal(normalized.spellcasting.useSpellPoints, true);
  assert.equal(normalized.spellcasting.spellPointsCurrent, 12);
  assert.equal(normalized.inventory[0].weaponEffect?.versatileDamage, "1d10");
  assert.equal(normalized.inventory[0].containerId, "pack");
  assert.deepEqual(
    normalized.inventory[1].container,
    { capacity: 0, excludeFromCarried: false },
    "容量为 0 的容器定义在标准化后保留",
  );

  const legacy = structuredClone(character) as unknown as Record<string, unknown>;
  legacy.schema = "pcsheet.character/v8";
  const fromLegacy = normalizeCharacter(legacy);
  assert.equal(fromLegacy.origin.backgroundResourceId, "", "v8 角色不迁移");
  assert.equal(fromLegacy.spellcasting.useSpellPoints, false);
}

{
  const ledger = {
    startingWealthGp: 50,
    transactions: [
      { id: "t1", direction: "income" as const, amountGp: 100, note: "报酬", createdAt: "" },
      { id: "t2", direction: "expense" as const, amountGp: 30, note: "口粮", createdAt: "" },
      { id: "t3", direction: "expense" as const, amountGp: 45, note: "旅费", createdAt: "" },
    ],
  };
  const summary = ledgerSummary(ledger);
  assert.equal(summary.totalIncome, 150, "总收入包含起始财富");
  assert.equal(summary.totalExpense, 75);
  assert.equal(summary.balance, 75);

  const afterDelete = ledgerSummary({
    ...ledger,
    transactions: ledger.transactions.filter((entry) => entry.id !== "t2"),
  });
  assert.equal(afterDelete.balance, 105, "删除流水后余额由剩余流水重算，无累计误差");

  const negative = ledgerSummary({
    startingWealthGp: 0,
    transactions: [{ id: "t", direction: "income", amountGp: -20, note: "", createdAt: "" }],
  });
  assert.equal(negative.balance, 0, "负数金额按 0 处理");
}

{
  const character = createDefaultCharacter();
  character.ledger = {
    startingWealthGp: 25,
    transactions: [
      { id: "t1", direction: "expense", amountGp: 5, note: "绳索", createdAt: "2026-07-26T00:00:00.000Z" },
    ],
  };
  character.companions = [
    {
      id: "familiar",
      name: "猫头鹰",
      kind: "魔宠",
      size: "超小型野兽",
      armorClass: 11,
      hp: { current: 1, maximum: 1, temporary: 0 },
      speed: "5尺，飞行60尺",
      abilities: { str: 3, dex: 13, con: 8, int: 2, wis: 12, cha: 7 },
      saves: "",
      skills: "察觉 +3，隐匿 +3",
      senses: "黑暗视觉 120 尺",
      attacks: [{ id: "talon", name: "利爪", bonus: 3, damage: "1", damageType: "挥砍", notes: "飞掠攻击" }],
      features: "飞掠",
      notes: "",
    },
  ];
  const normalized = normalizeCharacter(character);
  assert.equal(normalized.ledger.startingWealthGp, 25);
  assert.equal(normalized.ledger.transactions[0].direction, "expense");
  assert.equal(normalized.companions.length, 1);
  assert.equal(normalized.companions[0].name, "猫头鹰");
  assert.equal(normalized.companions[0].abilities.dex, 13);
  assert.equal(normalized.companions[0].attacks[0].name, "利爪");
  assert.equal(normalized.companions[0].hp.maximum, 1);

  const blankLedger = normalizeCharacter(createDefaultCharacter());
  assert.deepEqual(blankLedger.ledger, { startingWealthGp: 0, transactions: [] });
  assert.deepEqual(blankLedger.companions, []);
}

{
  const half = spellSource("half-down",5);
  assert.equal(combinedCasterLevel([half]),3);
  assert.equal(combinedCasterLevel([half,spellSource("pact",3)]),3);
  assert.equal(combinedCasterLevel([half,spellSource("full",1)]),3);
  assert.equal(combinedCasterLevel([half,spellSource("half-down",3)]),4);
  assert.equal(combinedCasterLevel([half,spellSource("none",1)]),3);
  assert.equal(spellPointMaximum([half]),14);
}

{
  const source = spellSource("pact", 13);
  assert.deepEqual(arcanumLevels(source), [6, 7]);
  const entry: ResourceEntry = { id: "arc", type: "spell", name: "秘法", data: { level: 7 } };
  const arc = spellEntryFromResource(entry, { arcanum: true, alwaysPrepared: true, freeUsesMax: 1 });
  const manual = spellEntryFromResource({ ...entry, id: "ordinary", data: { level: 3 } }, { prepared: true });
  source.spells.push(arc, manual);
  source.casterLevel = 3;
  reconcileGrantedSpells(source, "class", []);
  assert.equal(source.spells.length, 0);
  source.casterLevel = 13;
  reconcileGrantedSpells(source, "class", []);
  assert.deepEqual(source.spells, [arc, manual]);
  assert.equal(source.spells[0].freeUsesCurrent, 0);
  reconcileGrantedSpells(source, "class", [], false, []);
  assert.deepEqual(source.spells, [manual], "宗主变更后移除不再可选的秘法");
  reconcileGrantedSpells(source, "class", [], false, [entry]);
  pickArcanum(source, 7);
  pickArcanum(source, 7, entry);
  assert.equal(source.spells.find(s => s.arcanum)?.freeUsesCurrent, 0);
  pickArcanum(source, 7);
  const [rested] = recoverSpellFreeUses([source], ["longRest"]);
  pickArcanum(rested, 7, entry);
  assert.equal(rested.spells.find(s => s.arcanum)?.freeUsesCurrent, 1);
}

for (const prepared of [false,true]) {
  const pc=createDefaultCharacter();
  const sel=pc.classes[0];
  sel.classResourceId="cleric";
  const grant="subclass-spells-"+sel.id;
  const bless:ResourceEntry={id:"bless",name:"祝福术",type:"spell",data:{level:1}};
  const other={...bless,id:"other",name:"其他"};
  const manual=spellEntryFromResource(bless,{prepared,description:"手写备注",freeUsesCurrent:1,freeUsesMax:2});
  const source={...spellSource("full",3),id:"auto-class-"+sel.id,sourceRef:sel.id,spells:[manual]};
  pc.spellSources=[source];
  const grants = [{ ...bless, grantedUses: 1 }, other];
  reconcileGrantedSpells(source,grant,grants);
  assert.equal(reconcileGrantedSpells(source,grant,grants), false);
  assert.equal(manual.freeUsesMax, 2);
  assert.equal(source.spells.length,2);
  source.spells[1].freeUsesMax=4;
  source.spells[1].freeUsesCurrent=1;
  assert(source.spells.every(s=>s.alwaysPrepared && s.prepared));
  sel.classResourceId="wizard";
  assert.equal(switchCastingSource(pc,sel,"cleric",true),undefined);
  assert.equal(pc.spellSources.length,0);
  assert.equal(combinedCasterLevel(pc.spellSources),0);
  pc.spellSources.push({...spellSource("full",3),id:source.id,sourceRef:sel.id});
  sel.classResourceId="fighter";
  switchCastingSource(pc,sel,"wizard",false);
  const saved=normalizeCharacter(JSON.parse(JSON.stringify(pc)));
  assert.equal(saved.spellSources.length,0);
  assert.equal(saved.classes[0].storedCasting?.length,2);
  saved.classes[0].classResourceId="cleric";
  const restored=switchCastingSource(saved,saved.classes[0],"fighter",true)!;
  reconcileGrantedSpells(restored,grant,[]);
  assert.equal(restored.spells.length,1);
  assert.equal(restored.spells[0].id,manual.id);
  assert.equal(restored.spells[0].prepared,prepared);
  assert.equal(restored.spells[0].alwaysPrepared,false);
  assert.equal(restored.spells[0].description,"手写备注");
  assert.equal(restored.spells[0].freeUsesCurrent,1);
  assert.equal(saved.classes[0].storedCasting?.length,1);
  const reloaded=normalizeCharacter(saved).spellSources[0];
  reconcileGrantedSpells(reloaded,grant,[bless,other]);
  assert.equal(reloaded.spells[1].freeUsesCurrent,1);
  assert.equal(reloaded.spells[1].freeUsesMax,4);
  assert.equal(reloaded.inactiveGrants?.length,0);
}
{
  const pc=createDefaultCharacter();
  assert.equal(inventoryWeightSummary(pc, true).capacity,300);
  assert.equal(inventoryWeightSummary(pc).capacity,150);
  assert.equal(originSpeed(25),25);
  assert.equal(originSpeed(30,35),35);
  pc.combat.speedOverride=true;
  assert.equal(normalizeCharacter(pc).combat.speed,30);
}
{
  const pc=createDefaultCharacter();
  const cleric=spellSource("full",3);
  const previous=sharedSlotMaximums([cleric]);
  pc.spellcasting.sharedSlots["1"].current=3;
  pc.spellcasting.spellPointsCurrent=12;
  reconcileSharedSlotCurrents(pc,previous);
  reconcileSpellPointCurrent(pc,14);
  const loaded=normalizeCharacter(pc);
  assert.equal(loaded.spellcasting.sharedSlots["1"].current,0);
  loaded.spellSources=[cleric];
  reconcileSharedSlotCurrents(loaded,sharedSlotMaximums([]));
  reconcileSpellPointCurrent(loaded,0);
  assert.equal(loaded.spellcasting.sharedSlots["1"].current,3);
  assert.equal(loaded.spellcasting.spellPointsCurrent,12);
  assert.equal(loaded.spellcasting.sharedSlots["2"].current, 0);
  const pact = spellSource("pact", 10);
  pact.pactSlotsCurrent = 0;
  reconcilePactSlots(pact, 3);
  pact.casterLevel = 11;
  reconcilePactSlots(pact, 2);
  assert.equal(pact.pactSlotsCurrent, 0);
}
console.log("P0/P1/P2 规则测试通过");
