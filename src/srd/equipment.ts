/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. See LICENSE and NOTICE.
SRD data and Chinese adaptations are CC BY 4.0. See NOTICE for attribution. */
import type { Add } from "./index";

// Name, translation, damage, weight, properties, range, versatile die, mastery.
const weapons = `Club|木棒|1d4钝击|2|轻型|||减速
Dagger|匕首|1d4穿刺|1|灵巧 轻型 投掷|20/60||迅击
Greatclub|巨棒|1d8钝击|10|双手|||推离
Handaxe|手斧|1d6挥砍|2|轻型 投掷|20/60||扰敌
Javelin|标枪|1d6穿刺|2|投掷|30/120||减速
Light Hammer|轻锤|1d4钝击|2|轻型 投掷|20/60||迅击
Mace|硬头锤|1d6钝击|4||||削弱
Quarterstaff|长棍|1d6钝击|4|两用||1d8|击倒
Sickle|镰刀|1d4挥砍|2|轻型|||迅击
Spear|矛|1d6穿刺|3|投掷 两用|20/60|1d8|削弱
Dart|飞镖|1d4穿刺|0.25|远程 灵巧 投掷|20/60||扰敌
Light Crossbow|轻弩|1d8穿刺|5|远程 弹药 装填 双手|80/320||减速
Shortbow|短弓|1d6穿刺|2|远程 弹药 双手|80/320||扰敌
Sling|投石索|1d4钝击|0|远程 弹药|30/120||减速
Battleaxe|战斧|1d8挥砍|4|两用||1d10|击倒
Flail|链枷|1d8钝击|2||||削弱
Glaive|长柄刀|1d10挥砍|6|重型 触及 双手|||擦伤
Greataxe|巨斧|1d12挥砍|7|重型 双手|||劈砍
Greatsword|巨剑|2d6挥砍|6|重型 双手|||擦伤
Halberd|戟|1d10挥砍|6|重型 触及 双手|||劈砍
Lance|骑枪|1d10穿刺|6|重型 触及 双手（骑乘除外）|||击倒
Longsword|长剑|1d8挥砍|3|两用||1d10|削弱
Maul|巨锤|2d6钝击|10|重型 双手|||击倒
Morningstar|晨星锤|1d8穿刺|4||||削弱
Pike|长矛|1d10穿刺|18|重型 触及 双手|||推离
Rapier|刺剑|1d8穿刺|2|灵巧|||扰敌
Scimitar|弯刀|1d6挥砍|3|灵巧 轻型|||迅击
Shortsword|短剑|1d6穿刺|2|灵巧 轻型|||扰敌
Trident|三叉戟|1d8穿刺|4|投掷 两用|20/60|1d10|击倒
Warhammer|战锤|1d8钝击|2|两用||1d10|推离
War Pick|战镐|1d8穿刺|2|两用||1d10|削弱
Whip|鞭|1d4挥砍|3|灵巧 触及|||减速
Blowgun|吹箭筒|1穿刺|1|远程 弹药 装填|25/100||扰敌
Hand Crossbow|手弩|1d6穿刺|3|远程 弹药 轻型 装填|30/120||扰敌
Heavy Crossbow|重弩|1d10穿刺|18|远程 弹药 重型 装填 双手|100/400||推离
Longbow|长弓|1d8穿刺|2|远程 弹药 重型 双手|150/600||减速
Musket|火枪|1d12穿刺|10|远程 弹药 装填 双手|40/120||减速
Pistol|手枪|1d10穿刺|3|远程 弹药 装填|30/90||扰敌`;

// External entries with the same localized SRD weapon name can share proficiency rules.
export const weaponKeys = new Map(weapons.split("\n").map(row => {
  const [english, name] = row.split("|");
  return [name, english.toLowerCase().replaceAll(" ", "-")];
}));

const armor = `Padded Armor|衬甲|11|8|light
Leather Armor|皮甲|11|10|light
Studded Leather Armor|镶钉皮甲|12|13|light
Hide Armor|兽皮甲|12|12|medium
Chain Shirt|链甲衫|13|20|medium
Scale Mail|鳞甲|14|45|medium
Breastplate|胸甲|14|20|medium
Half Plate Armor|半身板甲|15|40|medium
Ring Mail|环甲|14|40|heavy
Chain Mail|链甲|16|55|heavy
Splint Armor|板条甲|17|60|heavy
Plate Armor|板甲|18|65|heavy`;

export function equipment(add:Add,modern:boolean) {
  const tools = `Alchemist's Supplies|炼金工具|8
Brewer's Supplies|酿酒工具|9
Calligrapher's Supplies|抄写工具|5
Carpenter's Tools|木匠工具|6
Cartographer's Tools|制图工具|6
Cobbler's Tools|鞋匠工具|5
Cook's Utensils|厨具|8
Glassblower's Tools|玻璃工工具|5
Jeweler's Tools|珠宝匠工具|2
Leatherworker's Tools|制皮工具|5
Mason's Tools|石匠工具|8
Painter's Supplies|画具|5
Potter's Tools|陶工工具|3
Smith's Tools|铁匠工具|8
Tinker's Tools|修补工具|10
Weaver's Tools|织工工具|5
Woodcarver's Tools|木雕工具|5
Disguise Kit|易容工具|3
Forgery Kit|伪造工具|5
Gaming Set|游戏工具|0
Herbalism Kit|草药工具|3
Musical Instrument|乐器|0
Navigator's Tools|领航工具|2
Poisoner's Kit|制毒工具|2
Thieves' Tools|盗贼工具|1`;
  for (const [i,row] of tools.split("\n").entries()){
    const [en,zh,weight]=row.split("|");
    add("item",en,zh,modern?(i<14?93:94):70,"工具",{itemCategory:"adventuring",quantity:1,...(!modern || +weight ? {weight:+weight} : {})});
  }
  for (const row of weapons.split("\n")) {
    const [en,zh,roll,w,attrs,range,two,mastery] = row.split("|");
    if (!modern && ["Musket","Pistol"].includes(en)) continue;
    const vintage = !modern && en==="Lance";
    const damage = vintage ? "1d12" : !modern && en==="Trident" ? "1d6" : roll.slice(0,-2);
    const damageType = roll.slice(-2);
    const traits = vintage ? "触及 特殊" : !modern && en==="War Pick" ? "" : attrs;
    const versatileDamage = !modern && en==="War Pick" ? "" : !modern && en==="Trident" ? "1d8" : two;
    const propertiesText = [traits,range && range+"尺",versatileDamage,modern && "精通·"+mastery].filter(Boolean).join(" · ");
    add("item",en,zh,modern?91:66,damage+damageType+" "+propertiesText,{
      itemCategory:"weapon",weight:modern && en==="Warhammer" ? 5 : +w,quantity:1,
      weapon:{damage,damageType,propertiesText,range,versatileDamage,
        thrown:traits.includes("投掷"),ranged:traits.includes("远程"),finesse:traits.includes("灵巧")},
    });
  }
  if (!modern) add("item","Net","捕网",66,"远程 · 特殊 · 投掷 5/15尺",{itemCategory:"weapon",weight:3,quantity:1});
  for(const row of armor.split("\n")) {
    const [en,zh,ac,w,kind]=row.split("|");
    const mod = kind==="light" ? " + 敏捷调整值" : kind==="medium" ? " + 敏捷调整值（最多 +2）" : "";
    add("item",modern?en:en.replace(" Armor",""),zh,modern?92:zh==="衬甲"?63:64,"AC "+ac+mod,{
      itemCategory:"armor",weight:+w,quantity:1,armorEffect:{id:"armor",armorCategory:kind,baseArmorClass:+ac},
    });
  }
  add("item","Shield","盾牌",modern?92:64,"AC +2",{itemCategory:"armor",weight:6,quantity:1,
    effects:[{id:"shield-ac",target:"armorClass",operation:"add",value:2,stackingKey:"shield-ac"}]});
}
