/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. See LICENSE and NOTICE.
SRD data and Chinese adaptations are CC BY 4.0. See NOTICE for attribution. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeSrd, attribution } from "../src/srd/index";
import { normalizeResourcePack, mergePacks, resourceArmorEffect, resourceWeaponEffect, resourceEquipmentEffects } from "../src/resources";
import { sharedSlotMaximums, maximumSpellLevel, pactSlotProgression, classResourceData, effectiveSubclassesForClass, spellcastingFeatureForClass } from "../src/rules";
import { featCategoryMeta } from "../src/ui/meta";

assert(readFileSync("NOTICE","utf8").includes(attribution));
// SRD 5.1 pp.11,15,19,30,35,42,46,52 and 5.2.1 pp.31,36,41,53,58,65,71,77.
// One digit per spell level, trailing zeroes omitted. These expected rows do not use the engine.
const fullSlots = "2 3 42 43 432 433 4331 4332 43331 43332 433321 433321 4333211 4333211 43332111 43332111 433321111 433331111 433332111 433332211".split(" ");
const half14 = "0 2 3 3 42 42 43 43 432 432 433 433 4331 4331 4332 4332 43331 43331 43332 43332".split(" ");
const half24 = "2 2 3 3 42 42 43 43 432 432 433 433 4331 4331 4332 4332 43331 43331 43332 43332".split(" ");
const pactSlots = "1 2 02 02 002 002 0002 0002 00002 00002 00003 00003 00003 00003 00003 00003 00004 00004 00004 00004".split(" ");
const packs = [true,false].map(m=>normalizeResourcePack(makeSrd(m)));
for (const [i,pack] of packs.entries()) {
  const modern=i===0;
  const rules=modern?"5e2024":"5e2014";
  const all=pack.entries;
  assert(pack.description?.includes(attribution));
  assert.equal(all.length,modern?1079:990);
  const lookup=(type:string,en:string)=>{
    const entry=all.find(e=>e.type===type && e.data?.englishName===en);
    assert(entry,en);
    return entry;
  };
  const spells=all.filter(e=>e.type==="spell");
  const spellIds=new Set(spells.map(e=>e.id));
  const classes=all.filter(e=>e.type==="class");
  const subclasses=all.filter(e=>e.type==="subclass");
  assert.equal(classes.length,12);
  assert.equal(subclasses.length,12);
  assert.equal(spells.length,modern?339:319);
  assert.equal(all.filter(e=>e.type==="background").length,modern?4:1);
  assert.equal(all.filter(e=>e.type==="race").length,9);
  assert.equal(all.filter(e=>e.type==="feat").length,modern?17:1);
  for(const e of all) {
    assert(e.id.startsWith(pack.id+"-"));
    assert.equal(e.data?.ruleset,rules);
    assert.match(e.name,/[\u3400-\u9fff]/);
    assert.match(e.source || "",/^SRD 5\.(1|2\.1) · p\. \d+$/);
    assert(e.description?.startsWith(String(e.data?.englishName)));
    assert(!e.description?.includes("undefined"));
    if(e.type==="feat")assert(featCategoryMeta.includes(String(e.data?.category)));
    if(e.type==="spell") {
      assert(e.description.split("\n")[2]?.match(/[\u3400-\u9fff]/),e.name);
      assert(e.tags?.includes(String(e.data?.englishName)));
      assert(Number(e.data?.level)>=0 && Number(e.data?.level)<=9);
      const list=e.data?.classes;
      assert(Array.isArray(list) && list.length && list.every(n=>classes.some(c=>c.name===n)),e.name);
    }
  }
  for(const entry of classes){
    const subs=effectiveSubclassesForClass(entry,subclasses);
    assert.equal(subs.length,1);
    assert(subs[0].features.length);
    for(const x of subs[0].expandedSpells) assert(spellIds.has(x.spellId),x.spellId);
    for(const f of [...classResourceData(entry)!.features,...subs[0].features])
      assert(all.some(e=>e.id===f.id && e.type==="feature"));
  }
  for (const name of ["Bard","Cleric","Druid","Paladin","Ranger","Sorcerer","Warlock","Wizard"]) {
    const data = classResourceData(lookup("class",name));
    const table = name==="Warlock" ? pactSlots :
      ["Ranger","Paladin"].includes(name) ? (modern ? half24 : half14) : fullSlots;
    for (let level=1;level<=20;level++) {
      const mode = spellcastingFeatureForClass(data,undefined,level)?.mode ?? "none";
      const source = {kind:mode==="pact" ? "pact" : "spellcasting",casterLevelMode:mode,casterLevel:level};
      const pact = pactSlotProgression(level);
      const slots = sharedSlotMaximums([source]);
      const actual = Array.from({length:9},(_,i)=>mode==="pact" ? (i+1===pact.level ? pact.max : 0) : slots[i+1]);
      const expected = table[level-1];
      assert.equal(actual.join(""),expected.padEnd(9,"0"),rules+" "+name+" "+level);
      assert.equal(maximumSpellLevel(source),expected==="0"?0:expected.length);
    }
  }
  assert.equal(lookup("item","Warhammer").data?.weight,modern?5:2);
  for (const name of ["Frost Brand","Luck Blade"]) {
    const item=lookup("item",name);
    assert.equal(item.data?.requiresAttunement,true);
    assert.match(item.description,/需同调/);
  }
  for (const family of ["Ammunition","Armor","Shield","Wand of the War Mage","Weapon"]) {
    const item=lookup("item",family+", +1, +2, or +3");
    assert.equal(item.data?.rarity,"varies");
    assert.deepEqual(item.data?.rarityByBonus,family==="Armor"
      ? {1:"rare",2:"very rare",3:"legendary"} : {1:"uncommon",2:"rare",3:"very rare"});
    assert.match(item.description,family==="Armor"?/\+1 珍稀 .*\+2 极珍稀 .*\+3 传说/:/\+1 非普通 .*\+2 珍稀 .*\+3 极珍稀/);
  }
  if (modern) {
    const tools=all.filter(e=>e.type==="item" && [93,94].includes(e.data?.page));
    assert.deepEqual(tools.map(e=>e.data?.weight),
      [8,9,5,6,6,5,8,5,2,5,8,5,3,8,10,5,5,3,5,undefined,3,undefined,2,2,1]);
    assert.match(lookup("feat","Boon of Combat Prowess").description,/自己下回合开始才恢复/);
    assert.match(lookup("feat","Boon of Irresistible Offense").description,/钝击、穿刺和挥砍伤害总是忽略抗性/);
    assert.match(lookup("spell","Tiny Hut").description,/固定的10尺扩散区域/);
  } else assert.match(lookup("spell","Tiny Hut").description,/半球/);
  const ranger=classResourceData(lookup("class","Ranger"));
  assert.equal(spellcastingFeatureForClass(ranger,undefined,1)?.mode,modern?"half-up":undefined);
  assert.equal(lookup("spell","Fireball").data?.level,3);
  assert.equal(lookup("spell","Fireball").name,"火球术");
  assert.equal(lookup("spell","Detect Magic").data?.ritual,true);
  assert.equal(resourceArmorEffect(lookup("item",modern?"Plate Armor":"Plate"))?.baseArmorClass,18);
  assert.equal(resourceWeaponEffect(lookup("item","Lance"))?.damage,modern?"1d10":"1d12");
  assert.equal(resourceEquipmentEffects(lookup("item","Shield"))[0].target,"armorClass");
}
const merged=mergePacks(packs,[{...packs[0],entries:[],enabled:false}],packs.map(p=>p.id));
assert.equal(merged[0].enabled,false);
assert.deepEqual(merged[0].entries,packs[0].entries);
assert.equal(merged[1].enabled,true);
console.log("SRD 双版本、来源、职业、法表、装备、专长和内置包保护测试通过");
