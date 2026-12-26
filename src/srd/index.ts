/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. See LICENSE and NOTICE.
SRD data and Chinese adaptations are CC BY 4.0. See NOTICE for attribution. */
import { RESOURCE_SCHEMA } from "../schema";
import type { ResourceEntry, Ruleset } from "../types";
import { features14, spells14, gear14, abilities14, magic14 } from "./srd14";
import { features24, spells24, gear24, abilities24, magic24 } from "./srd24";
import { equipment } from "./equipment";
import { origins } from "./origins";

export const attribution = "This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.\n\nThis work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.\n\nPCSheet · 2026-12-26 · Selected character data was extracted, reorganized, translated into Chinese and condensed for this application. The adapted SRD data is offered under CC BY 4.0. The application code is licensed separately under GPL-3.0-only.";
const rows = (table: string) => table.split("\n").map(row => row.split("|"));
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const schoolNames: Record<string,string> = {
  abjuration:"防护", conjuration:"咒法", divination:"预言", enchantment:"惑控",
  evocation:"塑能", illusion:"幻术", necromancy:"死灵", transmutation:"变化",
};
const glossary: Record<string,string> = {
  "bonus action":"附赠动作", reaction:"反应", action:"动作",
  "until dispelled or triggered":"直至解除或触发", "until dispelled":"直至解除", instantaneous:"瞬间",
  self:"自身", touch:"触及", sight:"视野内", unlimited:"无限", special:"特殊", concentration:"专注",
  "up to":"至多", feet:"尺", foot:"尺", mile:"英里", radius:"半径", hemisphere:"半球", sphere:"球体",
  line:"线形", cone:"锥形", cube:"立方体", minute:"分钟", hour:"小时", round:"轮", day:"天",
};
function translate(value: string) {
  if (value==="1 action or 8 hours") return "动作或8小时";
  if (value.includes("(Overgrowth)")) return "动作（繁茂）或8小时（丰产）";
  let s = value.toLowerCase().replace(/ or ritual$/, "").replace(/^1 (?=(?:bonus )?action|reaction)/,"")
    .replace("one minute","1 minute").replace(/(minute|hour|day|round|mile)s/g,"$1");
  for (const [en,zh] of Object.entries(glossary)) s = s.replace(en,zh);
  return s.replace(/[- .]/g,"").replace(",","，").replace("(","（").replace(")","）");
}

const classRows = `Barbarian|野蛮人|12|8|28|3|Path of the Berserker|狂战士道途|9|30
Bard|吟游诗人|8|11|31|3|College of Lore|逸闻学院|13|35|cha
Cleric|牧师|8|15|36|1|Life Domain|生命领域|17|40|wis
Druid|德鲁伊|8|19|41|2|Circle of the Land|大地结社|21|46|wis
Fighter|战士|10|24|47|3|Champion|勇士|25|49
Monk|武僧|8|26|49|3|Way of the Open Hand/Warrior of the Open Hand|散打宗|28|52
Paladin|圣武士|10|30|53|3|Oath of Devotion|奉献之誓|32|56|cha
Ranger|游侠|10|35|57|3|Hunter|猎人|37|61|wis
Rogue|游荡者|8|39|61|3|Thief|盗贼|40|64
Sorcerer|术士|6|42|64|1|Draconic Bloodline/Draconic Sorcery|龙族血脉/龙族术法|44|69|cha
Warlock|邪术师/魔契师|8|46|70|1|The Fiend/Fiend Patron|邪魔宗主|50|76|cha
Wizard|法师|6|52|77|2|School of Evocation/Evoker|塑能学派/塑能师|54|82|int`;
const prepared = {
  full: [0,4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22],
  half: [0,2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15],
  pact: [0,2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],
  wizard: [0,4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25],
};
const expanded: Record<string, string[]> = {
  cleric: ["1 Bless,Cure Wounds;3 Lesser Restoration,Spiritual Weapon;5 Beacon of Hope,Revivify;7 Death Ward,Guardian of Faith;9 Mass Cure Wounds,Raise Dead",
    "3 Aid,Bless,Cure Wounds,Lesser Restoration;5 Mass Healing Word,Revivify;7 Aura of Life,Death Ward;9 Greater Restoration,Mass Cure Wounds"],
  paladin: ["3 Protection from Evil and Good,Sanctuary;5 Lesser Restoration,Zone of Truth;9 Beacon of Hope,Dispel Magic;13 Freedom of Movement,Guardian of Faith;17 Commune,Flame Strike",
    "3 Protection from Evil and Good,Shield of Faith;5 Aid,Zone of Truth;9 Beacon of Hope,Dispel Magic;13 Freedom of Movement,Guardian of Faith;17 Commune,Flame Strike"],
  sorcerer: ["","3 Alter Self,Chromatic Orb,Command,Dragon's Breath;5 Fear,Fly;7 Arcane Eye,Charm Monster;9 Legend Lore,Summon Dragon"],
  warlock: ["1 Burning Hands,Command;3 Blindness/Deafness,Scorching Ray;5 Fireball,Stinking Cloud;7 Fire Shield,Wall of Fire;9 Flame Strike,Hallow",
    "3 Burning Hands,Command,Scorching Ray,Suggestion;5 Fireball,Stinking Cloud;7 Fire Shield,Wall of Fire;9 Geas,Insect Plague"],
};
export type Add = (type: ResourceEntry["type"], english: string, name: string, page: number,
  summary: string, data: Record<string,unknown>, key?: string) => string;

export function makeSrd(modern: boolean) {
  const ruleset: Ruleset = modern ? "5e2024" : "5e2014";
  const version = modern ? "5.2.1" : "5.1";
  const id = modern ? "pcsheet-srd-2024" : "pcsheet-srd-2014";
  const entries: ResourceEntry[] = [];
  const src = (page: number) => "SRD " + version + " · p. " + page;
  const uid = (type:string,en:string) => id + "-" + type + "-" + slug(en);
  const add: Add = (type, english, name, page, summary, data, key) => {
    const eid = key || uid(type,english);
    entries.push({ type, id:eid, name, source:src(page), tags:[english, "SRD",ruleset.slice(2)],
      description:english + (summary ? "\n" + summary : ""), data:{ ruleset, englishName:english, page, ...data } });
    return eid;
  };
  const variant = (t:string) => t.split("/")[Number(modern)] || t.split("/")[0];
  const names = new Map(rows(classRows).map(([en,zh])=>[en,variant(zh)]));
  for (const [en,zh,p,l,s,casters,time,range,components,duration,r,hint] of rows(modern ? spells24 : spells14)) {
    const classes = casters.split(",").map(k=>names.get(k)!);
    const school = schoolNames[s];
    const summary = [(+l ? l+"环" : "戏法")+school, r==="1" ? "仪式" : "",translate(time),translate(range),
      components,translate(duration)].filter(Boolean).join(" · ");
    add("spell",en,zh,+p,summary+"\n"+hint+"\n"+classes.join("、"), { level:+l, school, classes, ritual:r==="1",
      castingTime:time, range, components, duration });
  }
  const table = rows(modern ? features24 : features14);
  for (const [index,[en,zh,die,p,q,min,sub,subZh,a,b,ability]] of rows(classRows).entries()) {
    const classKey = en.toLowerCase();
    const name = variant(zh);
    const half = en==="Paladin" || en==="Ranger";
    const pact = en==="Warlock";
    const mode = pact ? "pact" : half ? modern ? "half-up" : "half-down" : "full";
    const limits = half ? prepared.half : pact ? prepared.pact : en==="Wizard" ? prepared.wizard :
      en==="Sorcerer" ? [0,2,4,...prepared.full.slice(3)] : prepared.full;
    const features = (child:boolean) => {
      const parentId = uid(child?"subclass":"class",child?variant(sub):en);
      return table.filter(([i,c])=>+i===index && +c===Number(child)).map(([, ,page,l,title,label])=>{
        const level = +l;
        const casting = title==="Spellcasting" || title==="Pact Magic";
        const grant = title==="Metamagic" ? "meta" : title==="Eldritch Invocations" ? "invoke" : "";
        const details = {
          ...(casting ? {spellcasting:{ability,mode,spellListClassNames:[name]}} : {}),
          ...(grant ? {specialAbilityGrants:[{id:id+"-"+grant,label}]} : {}),
        };
        const fid = parentId+"-"+level+"-"+slug(title);
        add("feature",title,label,+page,(child?variant(subZh):name)+" · "+level+"级", { parentId, level,...details },fid);
        return { id:fid,name:label,level,source:src(+page),description:title,...details };
      });
    };
    const subclassLevel = modern ? 3 : +min;
    add("class",en,name,+(modern?q:p),"生命骰 d"+die+" · "+subclassLevel+"级选择子职",{
      classKey, hitDie:+die, subclassLevel, subclassLabel:"子职", features:features(false),
      ...(modern && ability ? {preparedSpells:limits} : {}), spellbook:en==="Wizard",
    });
    const list = expanded[classKey]?.[Number(modern)];
    const expandedSpells = list ? list.split(";").flatMap(line=>{
      const n = line.indexOf(" ");
      return line.slice(n+1).split(",").map(spell=>({level:+line.slice(0,n),spellId:uid("spell",spell),alwaysPrepared:modern||!pact}));
    }) : [];
    add("subclass",variant(sub),variant(subZh),+(modern?b:a),name+" · "+subclassLevel+"级",{
      classKey, features:features(true),expandedSpells,
    });
  }
  for(const [group,page,level,en,zh] of rows(modern?abilities24:abilities14)){
    add("specialAbility",en,zh,+page,group==="meta"?"超魔法":"魔能祈唤",{grantId:id+"-"+group,prerequisiteLevel:+level});
  }
  for(const [en,zh,w,cost] of rows(modern?gear24:gear14)){
    const capacity = ({Backpack:30,Chest:modern?0:300,Sack:30,Pouch:6,Basket:40} as Record<string,number>)[en];
    add("item",en,zh,modern?95:69,(cost==="VARIES"?"价格不定":cost)+(w?" · "+w+" 磅":""),{
      itemCategory:"adventuring",weight:+w,quantity:1,...(capacity ? {container:{capacity}} : {}),
    });
  }
  const kinds: Record<string,string> = {wondrous:"奇物", armor:"护甲", weapon:"武器", potion:"药水",
    ring:"戒指",staff:"法杖",wand:"魔杖",rod:"权杖",scroll:"卷轴"};
  const rarity: Record<string,string> = {common:"普通",uncommon:"非普通",rare:"珍稀","very rare":"极珍稀",
    legendary:"传说",artifact:"神器",varies:"稀有度不定"};
  for(const [en,zh,p,kind,rank,attune] of rows(modern?magic24:magic14)){
    // Keep the series ID stable for saved items. Shields use the weapon progression.
    const ranks = en.endsWith(", +1, +2, or +3")
      ? [rank, rank === "rare" ? "very rare" : "rare", rank === "rare" ? "legendary" : "very rare"]
      : undefined;
    const label = ranks?.map((r,i) => "+" + (i+1) + " " + rarity[r]).join(" / ") ?? rarity[rank];
    const summary = [kinds[kind],label,attune==="1" && "需同调"].filter(Boolean).join(" · ");
    add("item",en,zh,+p,summary,{
      itemCategory:"magic",quantity:1,rarity:ranks ? "varies" : rank,
      ...(ranks ? { rarityByBonus:Object.fromEntries(ranks.map((r,i)=>[i+1,r])) } : {}),
      requiresAttunement:attune==="1",
    },uid("magic",en));
  }
  equipment(add,modern);
  origins(add,modern);
  return {schema:RESOURCE_SCHEMA,id,version,enabled:true,name:"SRD "+version+" · "+ruleset.slice(2)+" 中英角色资源",
    description:"SRD 角色条目翻译与摘要 · CC BY 4.0\n"+attribution,entries};
}
