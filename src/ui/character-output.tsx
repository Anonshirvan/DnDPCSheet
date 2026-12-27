/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { useEffect, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { abilityMeta, signed, skillMeta } from "../data";
import { archiveBlob, jsonArchiveBlob, liDiceText } from "../export";
import { counterMaximum, pactSlotProgression, spellSelectionStats } from "../rules";
import type { CharacterExport, SheetEntry } from "../types";
import { recoveryTriggerLabels, rulesetLabels } from "./meta";
import type { SheetViewModel } from "./view-model";

type Row = [string, string];
type Section = { title: string; rows: Row[]; columns?: number };

const join = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join(" · ");
const training = (value: number) =>
  value === 2 ? "专精" : value === 1 ? "熟练" : value === 0.5 ? "半熟练" : "";

function characterReport(sheet: SheetViewModel, includeNotes: boolean, descriptions: boolean) {
  const { character: c, scores, classSummary, counterContext } = sheet;
  const { identity: id, combat, spellcasting: casting } = c;
  const sections: Section[] = [];
  function add(title: string, rows: Row[], columns = 1) {
    const filled = rows.filter(([, value]) => value.trim());
    if (filled.length) sections.push({ title, rows: filled, columns });
  }
  const classes = classSummary.map(({ selection, className, subclassName, missingSource }) =>
    join(missingSource && classSummary.length === 1 ? id.className : className, subclassName, selection.level + " 级")).join(" / ");
  const intro = [
    join(rulesetLabels[c.ruleset], sheet.totalLevel + " 级", id.experience + " XP", id.player && id.player !== "玩家" && "玩家 " + id.player, id.pronouns),
    join(sheet.raceDisplay, classes, id.background !== "背景" && id.background, id.alignment !== "阵营" && id.alignment),
  ];
  add("战斗", [
    ["生命", Math.min(sheet.maxHp, combat.hp.current) + "/" + sheet.maxHp + (combat.hp.temporary ? " 临时 +" + combat.hp.temporary : "")],
    ["护甲 AC", String(sheet.armorClass)], ["速度", sheet.equipmentStats.speed + " 尺"],
    ["先攻", signed(sheet.initiative)], ["熟练", signed(sheet.proficiency)],
    ["被动察觉", String(sheet.passivePerception)],
  ], 6);
  add("状态与生命骰", [
    ["生命骰", combat.hitDicePools.map(pool => pool.remaining + "/" + pool.count + "d" + pool.die).join("，")],
    ["死亡豁免", "成功 " + combat.deathSaves.successes + " / 失败 " + combat.deathSaves.failures],
    ["状态", join(combat.inspiration && "激励", ...combat.conditions) || "无"],
  ], 3);
  add("属性与豁免", abilityMeta.map(({ key, label }) => [
    label + " " + scores[key], join("检定 " + signed(sheet.checkValue(key)),
      "豁免 " + signed(sheet.saveValue(key)) + " " + training(sheet.effectiveSaveAdjustment(key).proficiency)),
  ]), 3);
  add("技能", skillMeta.map(({ key, label }) => [
    label, signed(sheet.skillValue(key)) + " " + training(sheet.effectiveSkillAdjustment(key).proficiency),
  ]), 3);
  add("攻击", [...sheet.weaponAttacks, ...c.attacks].map(a => [
    a.name, join("命中 " + signed(a.bonus), a.damage + a.damageType,
      "versatileDamage" in a && a.versatileDamage ? "双手 " + a.versatileDamage : "", a.notes),
  ]));
  add("次数资源", sheet.activeCounters.map(counter => {
    const max = counterMaximum(counter, counterContext);
    const triggers = counter.recoveries.map(r => recoveryTriggerLabels[r.trigger] +
      (r.amount === "all" ? "回满" : "+" + counterMaximum({ ...counter, maximum: r.amount }, counterContext)));
    return [counter.name, join(Math.min(max, Math.max(0, counter.current)) + "/" + max, ...triggers)];
  }));
  const grants = sheet.backgroundGrants;
  add("熟练与语言", [
    ["护甲", c.proficiencies.armor], ["武器", c.proficiencies.weapons],
    ["工具", join(c.proficiencies.tools, grants?.toolsText)],
    ["语言", join(c.proficiencies.languages, grants?.languagesText)],
  ]);
  const entries = (title: string, items: SheetEntry[]) => add(title, descriptions
    ? items.map(e => [e.name, e.description || e.source || "—"])
    : [["名称", items.map(e => e.name).join("、")]]);
  entries("种族与背景特性", [...sheet.raceGrantedFeatures, ...sheet.backgroundGrantedFeatures]);
  for (const { selection, className } of classSummary)
    entries(className + "特性", sheet.classGrantedFeatures(selection.id));
  entries("其他特性", c.features);
  entries("专长", [...sheet.backgroundFeatEntries, ...c.feats]);
  entries("特殊能力", c.specialAbilities);
  if (c.spellSources.length) {
    const slots = Object.entries(sheet.sharedSlotMax).filter(([, max]) => max > 0)
      .map(([level, max]) => level + "环 " + (casting.sharedSlots[level]?.current ?? 0) + "/" + max);
    add("施法资源", casting.useSpellPoints
      ? [["法术值", casting.spellPointsCurrent + "/" + sheet.spellPointsMax]]
      : [["剩余法术位", slots.join("　")]]);
  }
  for (const source of c.spellSources) {
    const context = classSummary.find(x => x.selection.id === source.sourceRef);
    const mod = sheet.abilityMod(source.ability);
    const stats = spellSelectionStats(source, context, mod);
    const total = (n: number, max?: number) => n + (max === undefined ? "" : "/" + max);
    const dc = 8 + sheet.proficiency + mod + sheet.equipmentStats.spellSaveDCs + sheet.safeBonus(source.dcAdjustment, sheet.formulaVariables);
    const attack = sheet.proficiency + mod + sheet.equipmentStats.spellAttacks + sheet.safeBonus(source.attackAdjustment, sheet.formulaVariables);
    const rows: Row[] = [
      ["施法", join("豁免 DC " + dc, "攻击 " + signed(attack),
        "戏法 " + total(stats.cantripCount, stats.cantripLimit),
        (stats.knownOnly ? "已知 " : "已准备 ") + total(stats.preparedCount, stats.preparedLimit))],
    ];
    if (source.kind === "pact") {
      const pact = pactSlotProgression(source.casterLevel);
      rows.push(["契约位", pact.level + "环 " + total(source.pactSlotsCurrent, pact.max)]);
    }
    if (source.inactiveSpells?.length) rows.push(["等级或来源不符，暂存", source.inactiveSpells.map(s => s.name).join("、")]);
    const groups = new Map<string, string[]>();
    for (const spell of [...source.spells].sort((a, b) => a.level - b.level)) {
      const label = !spell.level ? spell.countsAs === "known" ? "计入已知的戏法" : spell.alwaysPrepared && !spell.countsAs ? "赠送戏法" : "戏法" :
        spell.level + "环 " + (spell.arcanum ? "玄奥秘法" : spell.countsAs ? "计入已知" : spell.grantedKnown ? "额外已知" : spell.alwaysPrepared ? "始终准备" : stats.knownOnly ? "已知" : spell.prepared ? "已准备" : "未准备");
      const name = spell.name + (spell.ritual ? "（仪式）" : "") +
        (spell.freeUsesMax ? " 免费 " + total(spell.freeUsesCurrent, spell.freeUsesMax) : "");
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label)!.push(name);
    }
    for (const [label, names] of groups) rows.push([label, names.join("、")]);
    add(source.name, rows);
    if (descriptions) entries(source.name + " · 法术说明", source.spells);
  }
  add("财物与负重", [
    ["钱袋", Object.entries(c.currency).map(([unit, n]) => n + " " + unit.toUpperCase()).join("　")],
    ["结余", sheet.ledgerTotals.balance + " GP"], ["负重", sheet.weightSummary.carriedWeight + "/" + sheet.weightSummary.capacity + " 磅"],
  ]);
  add("物品", c.inventory.map(i => [i.name, join("×" + i.quantity, i.equipped && "装备", i.attuned && (sheet.equipmentStats.blockedAttunements.has(i.id) ? "同调暂停" : "同调"),
    descriptions && i.description)]), descriptions ? 1 : 3);
  for (const ally of c.companions) {
    add("伙伴 · " + ally.name, [
      ["概况", join(ally.kind, ally.size, "AC " + ally.armorClass, "生命 " + ally.hp.current + "/" + ally.hp.maximum, ally.speed)],
      ["属性", abilityMeta.map(({ label, key }) => label + " " + ally.abilities[key]).join("　")],
      ["豁免与技能", join(ally.saves, ally.skills, ally.senses)],
      ["攻击", ally.attacks.map(a => join(a.name, signed(a.bonus), a.damage + a.damageType)).join("；")],
      ["特性", ally.features], ["笔记", includeNotes ? ally.notes : ""],
    ]);
  }
  if (includeNotes) {
    const b = c.biography;
    add("身世与笔记", [["外貌", b.appearance], ["性格", b.personality], ["理念", b.ideals], ["羁绊", b.bonds],
      ["缺点", b.flaws], ["身世", b.backstory], ["盟友", b.allies], ["财宝", b.treasure], ["笔记", b.notes]]);
  }
  return { name: id.name || "未命名角色", intro, sections };
}

function asText(report: ReturnType<typeof characterReport>) {
  const lines = [report.name, ...report.intro];
  for (const { title, rows, columns } of report.sections) {
    lines.push("", "【" + title + "】");
    const width = Math.min(columns ?? 1, 3);
    for (let i = 0; i < rows.length; i += width)
      lines.push(rows.slice(i, i + width).map(([key, value]) => key + "　" + value.trim()).join("　｜　"));
  }
  return lines.join("\n").replace(/\r?\n/g, "\r\n");
}

export function CharacterOutput({ sheet, dialogRef, download }: {
  sheet: SheetViewModel;
  dialogRef: RefObject<HTMLDialogElement | null>;
  download: (name: string, blob: Blob) => void;
}) {
  const [notes, setNotes] = useState(false);
  const [details, setDetails] = useState(false);
  const [portrait, setPortrait] = useState(true);
  const [printing, setPrinting] = useState(false);
  const [working, setWorking] = useState(false);
  const { character, notify } = sheet;
  const name = character.identity.name || "未命名角色";
  useEffect(() => {
    const start = () => flushSync(() => setPrinting(true));
    const end = () => setPrinting(false);
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
    };
  }, []);
  const report = printing ? characterReport(sheet, notes, details) : null;
  const textFile = (text: string, suffix: string) => {
    download(name + suffix + ".txt", new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }));
    dialogRef.current?.close();
  };
  const archive = async (compress: boolean) => {
    setWorking(true);
    try {
      const payload: CharacterExport = {
        app: "PCSheet", exportedAt: new Date().toISOString(),
        character: portrait ? character : { ...character, identity: { ...character.identity, portrait: "" } },
      };
      const blob = compress ? await archiveBlob(payload) : jsonArchiveBlob(payload);
      const compressed = blob.type === "application/gzip";
      download(name + (compressed ? ".pcsheet" : ".pcsheet.json"), blob);
      dialogRef.current?.close();
      notify((compressed ? "已导出压缩存档" : compress ? "浏览器不支持压缩，已导出 JSON" : "已导出 JSON 存档") + " · " + Math.ceil(blob.size / 1024) + " KB");
    } catch (error) {
      notify(error instanceof Error ? error.message : "未能导出角色存档");
      dialogRef.current?.close();
    } finally {
      setWorking(false);
    }
  };
  return (
    <>
      <dialog ref={dialogRef} className="license-dialog output-dialog" aria-labelledby="output-heading">
        <form method="dialog">
          <h2 id="output-heading">导出角色</h2>
          <button type="submit">关闭</button>
        </form>
        <h3>阅读与打印</h3>
        <p>包含角色概况、战斗数值、特性、法术、物品和伙伴。TXT 仅供阅读，无法导回。</p>
        <div className="output-options">
          <label><input type="checkbox" checked={details} onChange={e => setDetails(e.target.checked)} />附带条目说明</label>
          <label><input type="checkbox" checked={notes} onChange={e => setNotes(e.target.checked)} />附带身世与笔记</label>
        </div>
        <div className="output-options">
          <button onClick={() => textFile(asText(characterReport(sheet, notes, details)), "")}>角色卡 TXT</button>
          <button onClick={() => { dialogRef.current?.close(); window.print(); }}>打印 / 存为 PDF</button>
          <button onClick={() => textFile(liDiceText(sheet.diceExportInput), "-梨骰")}>梨骰录卡 TXT</button>
        </div>
        <h3>保存与重新导入</h3>
        <p>两种存档均包含角色数据和笔记，未压缩时上限为 32 MiB。不含书库或历史版本。换设备时请先导入所需书库。</p>
        {character.identity.portrait && (
          <label><input type="checkbox" checked={portrait} onChange={e => setPortrait(e.target.checked)} />
            存档包含头像（约 {Math.ceil(character.identity.portrait.length * 0.75 / 1024)} KB）
          </label>
        )}
        <div className="output-options">
          <button disabled={working} onClick={() => archive(true)}>{working ? "正在压缩…" : "压缩存档 .pcsheet"}</button>
          <button disabled={working} onClick={() => archive(false)}>JSON 存档</button>
        </div>
      </dialog>
      {report && (
        <article className="print-sheet">
          <header>
            <h1>{report.name}</h1>
            {report.intro.map((line, index) => <p key={index}>{line}</p>)}
          </header>
          {report.sections.map(({ title, rows, columns }, index) => (
            <section key={index}>
              <h2>{title}</h2>
              <dl className={"print-cols-" + columns}>
                {rows.map(([key, value], i) => <div key={i}><dt>{key}</dt><dd>{value}</dd></div>)}
              </dl>
            </section>
          ))}
        </article>
      )}
    </>
  );
}
