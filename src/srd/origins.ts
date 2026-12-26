/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. See LICENSE and NOTICE.
SRD data and Chinese adaptations are CC BY 4.0. See NOTICE for attribution. */
import type { Add } from "./index";

const species14 = `Dwarf|矮人|3|25|黑暗视觉、矮人韧性、战斗训练、工具熟练、石中精通|Hill Dwarf 丘陵矮人
Elf|精灵|4|30|黑暗视觉、敏锐感官、精类血统、出神|High Elf 高等精灵
Halfling|半身人|4|25|幸运、勇敢、灵巧移动|Lightfoot 轻足半身人
Human|人类|5|30|六项属性各提高1
Dragonborn|龙裔|5|30|龙族先祖、吐息、伤害抗性
Gnome|侏儒|6|25|黑暗视觉、侏儒狡黠|Rock Gnome 岩侏儒
Half-Elf|半精灵|6|30|黑暗视觉、精类血统、技能多才
Half-Orc|半兽人|7|30|黑暗视觉、威吓、不屈坚韧、凶蛮攻击
Tiefling|提夫林|7|30|黑暗视觉、火焰抗性、炼狱遗产`;
const species24 = `Dragonborn|龙裔|84|30|龙族先祖、吐息、伤害抗性、黑暗视觉、龙翼飞行
Dwarf|矮人|84|30|黑暗视觉、矮人韧性、矮人坚毅、石中精通
Elf|精灵|84|30|黑暗视觉、精灵血系、精类血统、敏锐感官、出神|Drow 卓尔,High Elf 高等精灵,Wood Elf 木精灵
Gnome|侏儒|85|30|黑暗视觉、侏儒狡黠、侏儒血系|Forest Gnome 森林侏儒,Rock Gnome 岩侏儒
Goliath|歌利亚|85|35|巨人先祖、大型形态、强健体魄|Cloud Giant 云巨人,Fire Giant 火巨人,Frost Giant 霜巨人,Hill Giant 丘巨人,Stone Giant 石巨人,Storm Giant 风暴巨人
Halfling|半身人|86|30|勇敢、灵巧移动、幸运、天生善藏
Human|人类|86|30|足智多谋、技能娴熟、多才多艺
Orc|兽人|86|30|肾上腺素爆发、黑暗视觉、不屈坚韧
Tiefling|提夫林|86|30|黑暗视觉、邪魔遗产、异界气息|Abyssal 深渊,Chthonic 冥界,Infernal 炼狱`;

const backgrounds = `Acolyte|侍僧|insight,religion|洞悉、宗教|智力、感知、魅力|抄写工具|魔法学徒|牧师|抄写工具、祷文书、圣徽、羊皮纸10张、长袍、8金币
Criminal|罪犯|sleightOfHand,stealth|巧手、隐匿|敏捷、体质、智力|盗贼工具|警觉||匕首2把、盗贼工具、撬棍、腰包2个、旅行装、16金币
Sage|学者|arcana,history|奥秘、历史|体质、智力、感知|抄写工具|魔法学徒|法师|长棍、抄写工具、历史书、羊皮纸8张、长袍、8金币
Soldier|士兵|athletics,intimidation|运动、威吓|力量、敏捷、体质|一套游戏工具|凶蛮打手||矛、短弓、箭矢20支、游戏工具、医疗包、箭袋、旅行装、14金币`;
const feats = `Alert|警觉|起源|先攻熟练，可与自愿盟友交换先攻
Magic Initiate|魔法学徒|起源|选择牧师、德鲁伊或法师法表，学习两个戏法和一个一环法术
Savage Attacker|凶蛮打手|起源|每回合一次，武器命中时可掷两组武器伤害骰并选一组
Skilled|多才多艺|起源|选择三项技能或工具熟练
Ability Score Improvement|属性值提升|通用|一项属性加2，或两项各加1，上限20
Grappler|擒抱者|通用|可在徒手打击时擒抱，强化对擒抱目标的攻击与移动
Archery|箭术|战斗风格|使用远程武器时攻击检定加2
Defense|防御|战斗风格|穿着护甲时 AC 加1
Great Weapon Fighting|巨武器战斗|战斗风格|双手持用两用或双手近战武器时，伤害骰的1和2可视为3
Two-Weapon Fighting|双武器战斗|战斗风格|轻型武器的额外攻击可计入属性调整值
Boon of Combat Prowess|战斗技艺恩惠|传奇恩惠|可将一次攻击检定的未命中改为命中，用后到自己下回合开始才恢复
Boon of Dimensional Travel|次元旅行恩惠|传奇恩惠|攻击或魔法动作后可传送
Boon of Fate|命运恩惠|传奇恩惠|干预一次 d20 检定
Boon of Irresistible Offense|无阻攻势恩惠|传奇恩惠|你造成的钝击、穿刺和挥砍伤害总是忽略抗性
Boon of Spell Recall|法术回想恩惠|传奇恩惠|使用一至四环法术位时有机会保留该法术位
Boon of the Night Spirit|夜灵恩惠|传奇恩惠|微光或黑暗中可隐形并获得多种伤害抗性
Boon of Truesight|真实视觉恩惠|传奇恩惠|获得60尺真实视觉`;

export function origins(add:Add,modern:boolean) {
  for (const row of (modern?species24:species14).split("\n")) {
    const [en,zh,p,speed,traits,branches]=row.split("|");
    const key = "srd-"+(modern?"24":"14")+"-"+en.toLowerCase();
    const subraces = (branches?.split(",")||[]).map(s=>{
      const name=s.split(" ").at(-1)!;
      return {id:key+"-"+s.slice(0,s.lastIndexOf(" ")).toLowerCase().replaceAll(" ","-"),name,features:[]};
    });
    const features = traits.split("、").map((name,i)=>({
      id:key+"-"+i,name,level:modern && ["大型形态","龙翼飞行"].includes(name)?5:1,
      description:zh+" · "+en,source:"SRD "+(modern?"5.2.1":"5.1")+" · p. "+p,
    }));
    add("race",en,zh,+p,"基础速度 "+speed+" 尺 · "+traits,{speed:+speed,features,subraces});
  }
  if (!modern) {
    add("background","Acolyte","侍僧",61,"洞悉、宗教 · 信仰庇护",{grants:{
      skills:["insight","religion"],skillsText:"洞悉、宗教",languagesText:"自选两门语言",
      featureName:"信仰庇护",featureDescription:"可向信奉同一信仰的社群寻求庇护与基本照料。",
      equipmentText:"圣徽、祷文书或转经轮、熏香5支、祭服、普通服装、装有15金币的腰包",
    }});
    add("feat","Grappler","擒抱者",75,"力量至少13。对擒抱中的目标攻击有优势，可以尝试压制对方。",{category:"通用专长",prerequisiteLevel:1});
    return;
  }
  for(const row of backgrounds.split("\n")){
    const [en,zh,skills,skillsText,abilityText,toolsText,featName,option,items] = row.split("|");
    const equipmentText=items+"，或选择50金币";
    add("background",en,zh,83,skillsText+" · "+featName+(option?"（"+option+"）":""),{grants:{
      skills:skills.split(","),skillsText,abilityText,toolsText,featName,equipmentText,
      ...(option?{featureName:"魔法学徒法表",featureDescription:option} : {}),
    }});
  }
  for(const [i,row] of feats.split("\n").entries()){
    const [en,zh,category,text]=row.split("|");
    const prerequisiteLevel=category==="传奇恩惠"?19:category==="通用"?4:1;
    add("feat",en,zh,i<7?87:88,text,{category:category+"专长",prerequisiteLevel});
  }
}
