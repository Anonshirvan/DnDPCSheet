/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import assert from "node:assert/strict";
import { liDiceText, sealDiceCommand } from "../src/export";
import type { DiceExportInput } from "../src/export";

const input: DiceExportInput = {
  name: "艾拉",
  totalLevel: 5,
  abilities: { str: 16, dex: 14, con: 13, int: 10, wis: 12, cha: 8 },
  saveProficient: { str: true, dex: false, con: true, int: false, wis: false, cha: false },
  hpCurrent: 34,
  hpMax: 44,
  hpTemporary: 5,
  proficiencyBonus: 3,
  armorClass: 17,
  spellDc: 13,
  passivePerception: 14,
  hitDiceCurrent: 3,
  hitDiceMax: 5,
  hitDiceLabel: "D10",
  skills: [
    { key: "athletics", total: 6, proficiency: 1 },
    { key: "acrobatics", total: 2, proficiency: 0 },
    { key: "sleightOfHand", total: 2, proficiency: 0 },
    { key: "stealth", total: 2, proficiency: 0 },
    { key: "investigation", total: 0, proficiency: 0 },
    { key: "arcana", total: 0, proficiency: 0 },
    { key: "history", total: 0, proficiency: 0 },
    { key: "nature", total: 0, proficiency: 0 },
    { key: "religion", total: 0, proficiency: 0 },
    { key: "perception", total: 7, proficiency: 2 },
    { key: "insight", total: 1, proficiency: 0 },
    { key: "animalHandling", total: 1, proficiency: 0 },
    { key: "medicine", total: 1, proficiency: 0 },
    { key: "survival", total: 2, proficiency: 0.5 },
    { key: "persuasion", total: -1, proficiency: 0 },
    { key: "deception", total: -1, proficiency: 0 },
    { key: "intimidation", total: -1, proficiency: 0 },
    { key: "performance", total: -1, proficiency: 0 },
  ],
};

// 快照与参考 XLSM“录卡”表的拼接结果逐段对应：
// 属性用原始属性值并以 * 标记豁免熟练；技能用最终调整值并以 *2 / *0.5 标记专精与半熟练。
assert.equal(
  sealDiceCommand(input),
  ".dst 力量*=16 敏捷=14 体质*=13 智力=10 感知=12 魅力=8"
    + " hp=34 hpmax=44 熟练=3 AC=17 DC=13 PW=14"
    + " 运动*=6 特技=2 巧手=2 隐匿=2 调查=0 奥秘=0 历史=0 自然=0 宗教=0"
    + " 察觉*2=7 洞悉=1 驯兽=1 医药=1 生存*0.5=2 游说=-1 欺瞒=-1 威吓=-1 表演=-1",
);

assert.equal(
  liDiceText(input),
  [
    ".角色卡记录",
    "$姓名$ 艾拉",
    "$等级$ 5",
    "$生命值$ 34/44 (5)",
    "$生命骰$ 3/5 D10",
    "$属性$ 16/14/13/10/12/8",
    "$熟练$ 运动/2*察觉/3",
  ].join("\n"),
);

// 半熟练技能不进入梨骰的熟练列表（参考卡仅标记熟练与专精）。
const noProficiency: DiceExportInput = {
  ...input,
  skills: input.skills.map((skill) => ({ ...skill, proficiency: skill.key === "survival" ? 0.5 : 0 })),
};
assert.match(liDiceText(noProficiency), /\$熟练\$ 3$/);

console.log("骰子平台导出测试通过");
