/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { assertImportClasses } from "./character-grants";
import { readCharacter } from "./data";
import type { AbilityKey, CharacterData, CharacterExport, ResourceEntry, ProficiencyLevel, SkillKey } from "./types";

const maxArchiveBytes = 32 * 1024 * 1024;

function checkArchiveSize(bytes: number) {
  if (bytes > maxArchiveBytes) throw new Error("角色档案未压缩大小不能超过 32 MiB");
}

export function jsonArchiveBlob(payload: CharacterExport): Blob {
  const json = new Blob([JSON.stringify(payload)], { type: "application/json" });
  checkArchiveSize(json.size);
  return json;
}

export async function archiveBlob(payload: CharacterExport): Promise<Blob> {
  const json = jsonArchiveBlob(payload);
  if (typeof CompressionStream === "undefined") return json;
  const compressed = json.stream().pipeThrough(new CompressionStream("gzip"));
  return new Response(compressed, { headers: { "Content-Type": "application/gzip" } }).blob();
}

export async function readArchive(file: File, classes: ResourceEntry[] = []): Promise<CharacterData> {
  const header = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  const gzip = header[0] === 0x1f && header[1] === 0x8b;
  if (!gzip) checkArchiveSize(file.size);
  if (gzip && typeof DecompressionStream === "undefined")
    throw new Error("当前浏览器不支持解压，请升级浏览器或导入 JSON 档案");

  // Enforce the limit on actual output bytes before buffering any oversized archive.
  const bytes = gzip ? file.stream().pipeThrough(new DecompressionStream("gzip")) : file.stream();
  let size = 0;
  const limited = bytes.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      size += chunk.byteLength;
      checkArchiveSize(size);
      controller.enqueue(chunk);
    },
  }));
  let parsed: Partial<CharacterExport>;
  try {
    const data = await new Response(limited).arrayBuffer();
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(data));
  } catch (error) {
    if (size > maxArchiveBytes) throw error;
    throw new Error("角色档案已损坏或格式无效");
  }
  if (parsed?.app !== "PCSheet") throw new Error("角色档案格式无效");
  const pc = readCharacter(parsed.character);
  assertImportClasses(pc, classes);
  return pc;
}

// 导出格式复刻参考 XLSM 隐藏“录卡”表的拼接公式：
// 海豹骰 `.dst` 指令一行输出；梨骰 `.角色卡记录` 按行输出。
// 技能名沿用参考卡用词（特技/生存），与骰子平台的既有习惯一致。

export interface DiceExportInput {
  name: string;
  totalLevel: number;
  abilities: Record<AbilityKey, number>;
  saveProficient: Record<AbilityKey, boolean>;
  hpCurrent: number;
  hpMax: number;
  hpTemporary: number;
  proficiencyBonus: number;
  armorClass: number;
  spellDc: number;
  passivePerception: number;
  hitDiceCurrent: number;
  hitDiceMax: number;
  hitDiceLabel: string;
  skills: Array<{ key: SkillKey; total: number; proficiency: ProficiencyLevel }>;
}

const abilityOrder: Array<{ key: AbilityKey; label: string }> = [
  { key: "str", label: "力量" },
  { key: "dex", label: "敏捷" },
  { key: "con", label: "体质" },
  { key: "int", label: "智力" },
  { key: "wis", label: "感知" },
  { key: "cha", label: "魅力" },
];

export const diceSkillOrder: Array<{ key: SkillKey; label: string }> = [
  { key: "athletics", label: "运动" },
  { key: "acrobatics", label: "特技" },
  { key: "sleightOfHand", label: "巧手" },
  { key: "stealth", label: "隐匿" },
  { key: "investigation", label: "调查" },
  { key: "arcana", label: "奥秘" },
  { key: "history", label: "历史" },
  { key: "nature", label: "自然" },
  { key: "religion", label: "宗教" },
  { key: "perception", label: "察觉" },
  { key: "insight", label: "洞悉" },
  { key: "animalHandling", label: "驯兽" },
  { key: "medicine", label: "医药" },
  { key: "survival", label: "生存" },
  { key: "persuasion", label: "游说" },
  { key: "deception", label: "欺瞒" },
  { key: "intimidation", label: "威吓" },
  { key: "performance", label: "表演" },
];

const proficiencyMarker = (proficiency: ProficiencyLevel) =>
  proficiency === 2 ? "*2" : proficiency === 1 ? "*" : proficiency === 0.5 ? "*0.5" : "";

export function sealDiceCommand(input: DiceExportInput): string {
  const skillByKey = new Map(input.skills.map((skill) => [skill.key, skill]));
  const parts: string[] = [];
  for (const { key, label } of abilityOrder) {
    parts.push(`${label}${input.saveProficient[key] ? "*" : ""}=${input.abilities[key]}`);
  }
  parts.push(`hp=${input.hpCurrent}`);
  parts.push(`hpmax=${input.hpMax}`);
  parts.push(`熟练=${input.proficiencyBonus}`);
  parts.push(`AC=${input.armorClass}`);
  parts.push(`DC=${input.spellDc}`);
  parts.push(`PW=${input.passivePerception}`);
  for (const { key, label } of diceSkillOrder) {
    const skill = skillByKey.get(key);
    if (!skill) continue;
    parts.push(`${label}${proficiencyMarker(skill.proficiency)}=${skill.total}`);
  }
  return `.dst ${parts.join(" ")}`;
}

export function liDiceText(input: DiceExportInput): string {
  const skillByKey = new Map(input.skills.map((skill) => [skill.key, skill]));
  const proficientSkills = diceSkillOrder
    .map(({ key, label }) => {
      const skill = skillByKey.get(key);
      if (!skill) return "";
      if (skill.proficiency === 2) return `2*${label}/`;
      if (skill.proficiency === 1) return `${label}/`;
      return "";
    })
    .join("");
  return [
    ".角色卡记录",
    `$姓名$ ${input.name}`,
    `$等级$ ${input.totalLevel}`,
    `$生命值$ ${input.hpCurrent}/${input.hpMax} (${input.hpTemporary})`,
    `$生命骰$ ${input.hitDiceCurrent}/${input.hitDiceMax} ${input.hitDiceLabel}`,
    `$属性$ ${abilityOrder.map(({ key }) => input.abilities[key]).join("/")}`,
    `$熟练$ ${proficientSkills}${input.proficiencyBonus}`,
  ].join("\n");
}
