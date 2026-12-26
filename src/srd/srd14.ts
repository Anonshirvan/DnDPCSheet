/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
Modified 2026-12-26 for PCSheet 0.9.0-beta.6. See LICENSE and NOTICE.
SRD data and Chinese adaptations are CC BY 4.0. See NOTICE for attribution. */
// English | 中文 | lb | price
export const gear14 = `
Abacus|算盘|2|2 GP
Acid (vial)|强酸|1|25 GP
Alchemist's fire (flask)|炼金火|1|50 GP
Arrows (20)|箭矢（20支）|1|1 GP
Blowgun needles (50)|吹针（50枚）|1|1 GP
Crossbow bolts (20)|弩矢（20支）|1.5|1 GP
Sling bullets (20)|投石弹（20枚）|1.5|4 CP
Antitoxin (vial)|抗毒剂|0|50 GP
Crystal|水晶|1|10 GP
Orb|法球|3|20 GP
Rod|权杖|2|10 GP
Staff|法杖|4|5 GP
Wand|魔杖|1|10 GP
Backpack|背包|5|2 GP
Ball bearings (bag of 1,000)|滚珠（1000颗）|2|1 GP
Barrel|木桶|70|2 GP
Basket|篮子|2|4 SP
Bedroll|铺盖|7|1 GP
Bell|铃铛|0|1 GP
Blanket|毛毯|3|5 SP
Block and tackle|滑轮组|5|1 GP
Book|书籍|5|25 GP
Bottle, glass|玻璃瓶|2|2 GP
Bucket|水桶|2|5 CP
Caltrops (bag of 20)|铁蒺藜（20枚）|2|1 GP
Candle|蜡烛|0|1 CP
Case, crossbow bolt|弩矢盒|1|1 GP
Case, map or scroll|地图或卷轴匣|1|1 GP
Chain (10 feet)|铁链（10尺）|10|5 GP
Chalk (1 piece)|粉笔|0|1 CP
Chest|木箱|25|5 GP
Climber's kit|攀爬套件|12|25 GP
Clothes, common|普通服装|3|5 SP
Clothes, costume|戏服|4|5 GP
Clothes, fine|华服|6|15 GP
Clothes, traveler's|旅行装|4|2 GP
Component pouch|材料包|2|25 GP
Crowbar|撬棍|5|2 GP
Sprig of mistletoe|槲寄生枝|0|1 GP
Totem|图腾|0|1 GP
Wooden staff|木杖|4|5 GP
Yew wand|紫杉魔杖|1|10 GP
Fishing tackle|钓具|4|1 GP
Flask or tankard|水壶或酒杯|1|2 CP
Grappling hook|抓钩|4|2 GP
Hammer|锤子|3|1 GP
Hammer, sledge|大锤|10|2 GP
Healer's kit|医疗包|3|5 GP
Amulet|护符|1|5 GP
Emblem|徽记|0|5 GP
Reliquary|圣物匣|2|5 GP
Holy water (flask)|圣水|1|25 GP
Hourglass|沙漏|1|25 GP
Hunting trap|捕兽夹|25|5 GP
Ink (1 ounce bottle)|墨水|0|10 GP
Ink pen|墨水笔|0|2 CP
Jug or pitcher|陶壶|4|2 CP
Ladder (10-foot)|梯子|25|1 SP
Lamp|油灯|1|5 SP
Lantern, bullseye|聚光提灯|2|10 GP
Lantern, hooded|遮光提灯|2|5 GP
Lock|锁|1|10 GP
Magnifying glass|放大镜|0|100 GP
Manacles|镣铐|6|2 GP
Mess kit|餐具|1|2 SP
Mirror, steel|钢镜|0.5|5 GP
Oil (flask)|灯油|1|1 SP
Paper (one sheet)|纸张|0|2 SP
Parchment (one sheet)|羊皮纸|0|1 SP
Perfume (vial)|香水|0|5 GP
Pick, miner's|矿镐|10|2 GP
Piton|岩钉|0.25|5 CP
Poison, basic (vial)|基础毒药|0|100 GP
Pole (10-foot)|长杆|7|5 CP
Pot, iron|铁锅|10|2 GP
Potion of healing|治疗药水|0.5|50 GP
Pouch|腰包|1|5 SP
Quiver|箭袋|1|1 GP
Ram, portable|携带式破门锤|35|4 GP
Rations (1 day)|口粮（一天）|2|5 SP
Robes|长袍|4|1 GP
Rope, hempen (50 feet)|麻绳（50尺）|10|1 GP
Rope, silk (50 feet)|丝绳（50尺）|5|10 GP
Sack|麻袋|0.5|1 CP
Scale, merchant's|商用秤|3|5 GP
Sealing wax|封蜡|0|5 SP
Shovel|铲子|5|2 GP
Signal whistle|哨子|0|5 CP
Signet ring|印戒|0|5 GP
Soap|肥皂|0|2 CP
Spellbook|法术书|3|50 GP
Spikes, iron (10)|铁钉（10枚）|5|1 GP
Spyglass|望远镜|1|1,000 GP
Tent, two-person|双人帐篷|20|2 GP
Tinderbox|火绒盒|1|5 SP
Torch|火把|1|1 CP
Vial|小瓶|0|1 GP
Waterskin|水袋|5|2 SP
Whetstone|磨刀石|1|1 CP
`.trim();
// English | 中文 | page | level | school | classes | casting time | range | components | duration | ritual | 中文用途
export const spells14 = `
Acid Arrow|酸箭术|114|2|evocation|Wizard|1 action|90 feet|V,S,M|Instantaneous|0|酸箭命中后持续腐蚀
Acid Splash|酸液飞溅|114|0|conjuration|Sorcerer,Wizard|1 action|60 feet|V,S|Instantaneous|0|泼洒酸液
Aid|援助术|114|2|abjuration|Cleric,Paladin|1 action|30 feet|V,S,M|8 hours|0|增加当前与最大生命值
Alarm|警报术|114|1|abjuration|Ranger,Wizard|1 minute|30 feet|V,S,M|8 hours|1|在区域内布置警戒
Alter Self|变身术|114|2|transmutation|Sorcerer,Wizard|1 action|Self|V,S|Concentration, up to 1 hour|0|改变外形或获得适应能力
Animal Friendship|动物友谊|115|1|enchantment|Bard,Druid,Ranger|1 action|30 feet|V,S,M|24 hours|0|安抚野兽
Animal Messenger|动物信使|115|2|enchantment|Bard,Druid,Ranger|1 action|30 feet|V,S,M|24 hours|1|请小动物传递消息
Animal Shapes|动物形态|115|8|transmutation|Druid|1 action|30 feet|V,S|Concentration, up to 24 hours|0|将自愿目标变成野兽
Animate Dead|操纵死尸|115|3|necromancy|Cleric,Wizard|1 minute|10 feet|V,S,M|Instantaneous|0|驱使骷髅或僵尸
Animate Objects|活化物件|116|5|transmutation|Bard,Sorcerer,Wizard|1 action|120 feet|V,S|Concentration, up to 1 minute|0|使物件活动并受命战斗
Antilife Shell|反生命力护罩|116|5|abjuration|Druid|1 action|Self (10-foot radius)|V,S|Concentration, up to 1 hour|0|阻挡活物靠近
Antimagic Field|反魔法场|117|8|abjuration|Cleric,Wizard|1 action|Self (10-foot-radius sphere)|V,S,M|Concentration, up to 1 hour|0|抑制区域内的魔法
Antipathy/Sympathy|嫌恶术／同情术|117|8|enchantment|Druid,Wizard|1 hour|60 feet|V,S,M|10 days|0|使特定生物趋近或回避
Arcane Eye|秘法眼|118|4|divination|Wizard|1 action|30 feet|V,S,M|Concentration, up to 1 hour|0|遥控隐形眼睛观察
Arcane Hand|奥术之手|118|5|evocation|Wizard|1 action|120 feet|V,S,M|Concentration, up to 1 minute|0|以巨大魔法手掌攻击或操控
Arcane Lock|秘法锁|118|2|abjuration|Wizard|1 action|Touch|V,S,M|Until dispelled|0|封锁门窗容器
Arcane Sword|奥术之剑|119|7|evocation|Bard,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 minute|0|召出力场剑
Arcanist's Magic Aura|奥术师的魔法灵光|119|2|illusion|Wizard|1 action|Touch|V,S,M|24 hours|0|隐瞒魔法灵光或生物类型
Astral Projection|星界投射|119|9|necromancy|Cleric,Warlock,Wizard|1 hour|10 feet|V,S,M|Special|0|让灵体前往星界
Augury|卜筮术|120|2|divination|Cleric|1 minute|Self|V,S,M|Instantaneous|1|占测近期行动吉凶
Awaken|启蒙术|120|5|transmutation|Bard,Druid|8 hours|Touch|V,S,M|Instantaneous|0|赋予动植物智慧
Bane|灾祸术|120|1|enchantment|Bard,Cleric|1 action|30 feet|V,S,M|Concentration, up to 1 minute|0|削弱攻击与豁免
Banishment|放逐术|120|4|abjuration|Cleric,Paladin,Sorcerer,Warlock,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 minute|0|将目标暂逐异界
Barkskin|树肤术|121|2|transmutation|Druid,Ranger|1 action|Touch|V,S,M|Concentration, up to 1 hour|0|强化皮肤防护
Beacon of Hope|希望信标|121|3|abjuration|Cleric|1 action|30 feet|V,S|Concentration, up to 1 minute|0|强化治疗和部分豁免
Bestow Curse|降咒|121|3|necromancy|Bard,Cleric,Wizard|1 action|Touch|V,S|Concentration, up to 1 minute|0|触碰并施加诅咒
Black Tentacles|黑触手|121|4|conjuration|Wizard|1 action|90 feet|V,S,M|Concentration, up to 1 minute|0|以触手束缚并伤害敌人
Blade Barrier|剑刃屏障|122|6|evocation|Cleric|1 action|90 feet|V,S|Concentration, up to 10 minutes|0|竖起旋转刃墙
Bless|祝福术|122|1|enchantment|Cleric,Paladin|1 action|30 feet|V,S,M|Concentration, up to 1 minute|0|强化攻击与豁免
Blight|枯萎术|122|4|necromancy|Druid,Sorcerer,Warlock,Wizard|1 action|30 feet|V,S|Instantaneous|0|汲取生命力
Blindness/Deafness|目盲术／耳聋术|122|2|necromancy|Bard,Cleric,Sorcerer,Wizard|1 action|30 feet|V|1 minute|0|暂时剥夺视觉或听觉
Blink|闪现术|122|3|transmutation|Sorcerer,Wizard|1 action|Self|V,S|1 minute|0|间歇进入以太位面
Blur|朦胧术|123|2|illusion|Sorcerer,Wizard|1 action|Self|V|Concentration, up to 1 minute|0|模糊轮廓干扰攻击
Branding Smite|烙印斩|123|2|evocation|Paladin|1 bonus action|Self|V|Concentration, up to 1 minute|0|命中附加光耀并显形
Burning Hands|燃烧之手|123|1|evocation|Sorcerer,Wizard|1 action|Self (15-foot cone)|V,S|Instantaneous|0|扇形喷火
Call Lightning|召雷术|123|3|conjuration|Druid|1 action|120 feet|V,S|Concentration, up to 10 minutes|0|引落雷电
Calm Emotions|安定心神|123|2|enchantment|Bard,Cleric|1 action|60 feet|V,S|Concentration, up to 1 minute|0|平息强烈情绪
Chain Lightning|连环闪电|124|6|evocation|Sorcerer,Wizard|1 action|150 feet|V,S,M|Instantaneous|0|闪电从一个目标跃向其他目标
Charm Person|魅惑人类|124|1|enchantment|Bard,Druid,Sorcerer,Warlock,Wizard|1 action|30 feet|V,S|1 hour|0|魅惑类人生物
Chill Touch|冻寒之触|124|0|necromancy|Sorcerer,Warlock,Wizard|1 action|120 feet|V,S|1 round|0|远程暗蚀并阻止恢复生命
Circle of Death|死亡法阵|124|6|necromancy|Sorcerer,Warlock,Wizard|1 action|150 feet|V,S,M|Instantaneous|0|大范围释放暗蚀能量
Clairvoyance|锐耳术／鹰眼术|124|3|divination|Bard,Cleric,Sorcerer,Wizard|10 minutes|1 mile|V,S,M|Concentration, up to 10 minutes|0|在远处设置感官探点
Clone|克隆术|125|8|necromancy|Wizard|1 hour|Touch|V,S,M|Instantaneous|0|培育备用肉身
Cloudkill|死云术|125|5|conjuration|Sorcerer,Wizard|1 action|120 feet|V,S|Concentration, up to 10 minutes|0|制造移动毒雾
Color Spray|七彩喷射|125|1|illusion|Sorcerer,Wizard|1 action|Self (15-foot cone)|V,S,M|1 round|0|闪光致盲
Command|命令术|125|1|enchantment|Cleric,Paladin|1 action|60 feet|V|1 round|0|下达简短命令
Commune|通神术|126|5|divination|Cleric|1 minute|Self|V,S,M|1 minute|1|向神明提问
Commune with Nature|自然感应|126|5|divination|Druid,Ranger|1 minute|Self|V,S|Instantaneous|1|感知周边自然环境
Comprehend Languages|通晓语言|126|1|divination|Bard,Sorcerer,Warlock,Wizard|1 action|Self|V,S,M|1 hour|1|理解陌生语言
Compulsion|强迫术|126|4|enchantment|Bard|1 action|30 feet|V,S|Concentration, up to 1 minute|0|强迫生物朝指定方向移动
Cone of Cold|寒冰锥|127|5|evocation|Sorcerer,Wizard|1 action|Self (60-foot cone)|V,S,M|Instantaneous|0|锥形寒气
Confusion|困惑术|127|4|enchantment|Bard,Druid,Sorcerer,Wizard|1 action|90 feet|V,S,M|Concentration, up to 1 minute|0|使目标行动混乱
Conjure Animals|召唤动物|127|3|conjuration|Druid,Ranger|1 action|60 feet|V,S|Concentration, up to 1 hour|0|召唤野兽形态的精魂助战
Conjure Celestial|召唤天界生物|127|7|conjuration|Cleric|1 minute|90 feet|V,S|Concentration, up to 1 hour|0|召来天界力量
Conjure Elemental|召唤元素生物|128|5|conjuration|Druid,Wizard|1 minute|90 feet|V,S,M|Concentration, up to 1 hour|0|引导元素力量
Conjure Fey|召唤精类生物|128|6|conjuration|Druid,Warlock|1 minute|90 feet|V,S|Concentration, up to 1 hour|0|召来精类力量
Conjure Minor Elementals|召唤次级元素生物|128|4|conjuration|Druid,Wizard|1 minute|90 feet|V,S|Concentration, up to 1 hour|0|唤来次级元素
Conjure Woodland Beings|召唤林地生物|129|4|conjuration|Druid,Ranger|1 action|60 feet|V,S,M|Concentration, up to 1 hour|0|借林地精魂作战
Contact Other Plane|异界探知|129|5|divination|Warlock,Wizard|1 minute|Self|V|1 minute|1|向异界存在提问
Contagion|传染术|129|5|necromancy|Cleric,Druid|1 action|Touch|V,S|7 days|0|触碰并传播疾病
Contingency|触发术|130|6|evocation|Wizard|10 minutes|Self|V,S,M|10 days|0|预设条件触发另一法术
Continual Flame|不灭明焰|130|2|evocation|Cleric,Wizard|1 action|Touch|V,S,M|Until dispelled|0|产生持久的无热火焰
Control Water|操控水体|130|4|transmutation|Cleric,Druid,Wizard|1 action|300 feet|V,S,M|Concentration, up to 10 minutes|0|操纵大范围水体
Control Weather|操控天气|131|8|transmutation|Cleric,Druid,Wizard|10 minutes|Self (5-mile radius)|V,S,M|Concentration, up to 8 hours|0|改变当地天气
Counterspell|法术反制|131|3|abjuration|Sorcerer,Warlock,Wizard|1 reaction|60 feet|S|Instantaneous|0|干扰正在施放的法术
Create Food and Water|造粮术|131|3|conjuration|Cleric,Paladin|1 action|30 feet|V,S|Instantaneous|0|创造食物和饮水
Create or Destroy Water|造水术／枯水术|132|1|transmutation|Cleric,Druid|1 action|30 feet|V,S,M|Instantaneous|0|创造或移除水
Create Undead|创造不死生物|132|6|necromancy|Cleric,Warlock,Wizard|1 minute|10 feet|V,S,M|Instantaneous|0|唤起强大的不死生物
Creation|造物术|132|5|illusion|Sorcerer,Wizard|1 minute|30 feet|V,S,M|Special|0|以魔法塑造临时物件
Cure Wounds|疗伤术|132|1|evocation|Bard,Cleric,Druid,Paladin,Ranger|1 action|Touch|V,S|Instantaneous|0|触碰恢复1d8＋施法属性调整值生命
Dancing Lights|舞光术|133|0|evocation|Bard,Sorcerer,Wizard|1 action|120 feet|V,S,M|Concentration, up to 1 minute|0|操控数团微光
Darkness|黑暗术|133|2|evocation|Sorcerer,Warlock,Wizard|1 action|60 feet|V,M|Concentration, up to 10 minutes|0|制造魔法黑暗
Darkvision|黑暗视觉|133|2|transmutation|Druid,Ranger,Sorcerer,Wizard|1 action|Touch|V,S,M|8 hours|0|赋予黑暗视觉
Daylight|昼明术|133|3|evocation|Cleric,Druid,Paladin,Ranger,Sorcerer|1 action|60 feet|V,S|1 hour|0|产生大范围强光
Death Ward|防死结界|133|4|abjuration|Cleric,Paladin|1 action|Touch|V,S|8 hours|0|抵挡一次致命打击
Delayed Blast Fireball|延迟爆裂火球|133|7|evocation|Sorcerer,Wizard|1 action|150 feet|V,S,M|Concentration, up to 1 minute|0|延迟引爆并积蓄威力
Demiplane|半位面|134|8|conjuration|Warlock,Wizard|1 action|60 feet|S|1 hour|0|开启通往半位面的门
Detect Evil and Good|侦测善恶|134|1|divination|Cleric,Paladin|1 action|Self|V,S|Concentration, up to 10 minutes|0|感知特定超自然生物
Detect Magic|侦测魔法|134|1|divination|Bard,Cleric,Druid,Paladin,Ranger,Sorcerer,Wizard|1 action|Self|V,S|Concentration, up to 10 minutes|1|侦测周围魔法
Detect Poison and Disease|侦测毒性与疾病|134|1|divination|Cleric,Druid,Paladin,Ranger|1 action|Self|V,S,M|Concentration, up to 10 minutes|1|感知毒素与疾病
Detect Thoughts|侦测思想|135|2|divination|Bard,Sorcerer,Wizard|1 action|Self|V,S,M|Concentration, up to 1 minute|0|读取心念
Dimension Door|任意门|135|4|conjuration|Bard,Sorcerer,Warlock,Wizard|1 action|500 feet|V|Instantaneous|0|短距传送并可携带同伴
Disguise Self|易容术|135|1|illusion|Bard,Sorcerer,Wizard|1 action|Self|V,S|1 hour|0|以幻象改变外貌
Disintegrate|解离术|135|6|transmutation|Sorcerer,Wizard|1 action|60 feet|V,S,M|Instantaneous|0|射线造成强力破坏
Dispel Evil and Good|反制善恶|136|5|abjuration|Cleric,Paladin|1 action|Self|V,S,M|Concentration, up to 1 minute|0|防护并驱除异界影响
Dispel Magic|解除魔法|136|3|abjuration|Bard,Cleric,Druid,Paladin,Sorcerer,Warlock,Wizard|1 action|120 feet|V,S|Instantaneous|0|终止法术效果
Divination|预言术|136|4|divination|Cleric|1 action|Self|V,S,M|Instantaneous|1|获得关于未来行动的指引
Divine Favor|神恩术|136|1|evocation|Paladin|1 bonus action|Self|V,S|Concentration, up to 1 minute|0|武器攻击附加光耀
Divine Word|圣言术|137|7|evocation|Cleric|1 bonus action|30 feet|V|Instantaneous|0|以神言打击虚弱敌人
Dominate Beast|支配野兽|137|4|enchantment|Druid,Sorcerer|1 action|60 feet|V,S|Concentration, up to 1 minute|0|控制野兽
Dominate Monster|支配怪物|137|8|enchantment|Bard,Sorcerer,Warlock,Wizard|1 action|60 feet|V,S|Concentration, up to 1 hour|0|控制生物
Dominate Person|支配人类|138|5|enchantment|Bard,Sorcerer,Wizard|1 action|60 feet|V,S|Concentration, up to 1 minute|0|控制类人生物
Dream|托梦术|138|5|illusion|Bard,Warlock,Wizard|1 minute|Special|V,S,M|8 hours|0|进入梦境传讯或侵扰
Druidcraft|德鲁伊伎俩|138|0|transmutation|Druid|1 action|30 feet|V,S|Instantaneous|0|施展细微自然效果
Earthquake|地震术|139|8|evocation|Cleric,Druid,Sorcerer|1 action|500 feet|V,S,M|Concentration, up to 1 minute|0|撼动大地与建筑
Eldritch Blast|魔能爆|139|0|evocation|Warlock|1 action|120 feet|V,S|Instantaneous|0|发射力场射线
Enhance Ability|强化属性|139|2|transmutation|Bard,Cleric,Druid,Sorcerer|1 action|Touch|V,S,M|Concentration, up to 1 hour.|0|强化一种属性的检定
Enlarge/Reduce|变巨术／缩小术|140|2|transmutation|Sorcerer,Wizard|1 action|30 feet|V,S,M|Concentration, up to 1 minute|0|改变目标体型
Entangle|纠缠术|140|1|conjuration|Druid|1 action|90 feet|V,S|Concentration, up to 1 minute|0|使植物纠缠区域内生物
Enthrall|注目术|140|2|enchantment|Bard,Warlock|1 action|60 feet|V,S|1 minute|0|吸引注意力
Etherealness|以太化|140|7|transmutation|Bard,Cleric,Sorcerer,Warlock,Wizard|1 action|Self|V,S|Up to 8 hours|0|进入以太位面
Expeditious Retreat|脚底抹油|141|1|transmutation|Sorcerer,Warlock,Wizard|1 bonus action|Self|V,S|Concentration, up to 10 minutes|0|以附赠动作疾走
Eyebite|凝视术|141|6|necromancy|Bard,Sorcerer,Warlock,Wizard|1 action|Self|V,S|Concentration, up to 1 minute|0|以目光施加负面效果
Fabricate|鬼斧神工|141|4|transmutation|Wizard|10 minutes|120 feet|V,S|Instantaneous|0|将原料制成物品
Faerie Fire|妖火|141|1|evocation|Bard,Druid|1 action|60 feet|V|Concentration, up to 1 minute|0|勾勒轮廓使目标易受攻击
Faithful Hound|忠诚猎犬|142|4|conjuration|Wizard|1 action|30 feet|V,S,M|8 hours|0|召出隐形守卫
False Life|虚假生命|142|1|necromancy|Sorcerer,Wizard|1 action|Self|V,S,M|1 hour|0|获得临时生命
Fear|恐惧术|142|3|illusion|Bard,Sorcerer,Warlock,Wizard|1 action|Self (30-foot cone)|V,S,M|Concentration, up to 1 minute|0|使目标恐慌逃散
Feather Fall|羽落术|142|1|transmutation|Bard,Sorcerer,Wizard|1 reaction|60 feet|V,M|1 minute|0|减缓下落
Feeblemind|弱智术|142|8|enchantment|Bard,Druid,Warlock,Wizard|1 action|150 feet|V,S,M|Instantaneous|0|重创智力与魅力
Find Familiar|寻获魔宠|143|1|conjuration|Wizard|1 hour|10 feet|V,S,M|Instantaneous|1|获得魔宠伙伴
Find Steed|寻获坐骑|143|2|conjuration|Paladin|10 minutes|30 feet|V,S|Instantaneous|0|召来魔法坐骑
Find the Path|寻路术|143|6|divination|Bard,Cleric,Druid|1 minute|Self|V,S,M|Concentration, up to 1 day|0|指引通往熟悉地点的路线
Find Traps|寻找陷阱|144|2|divination|Cleric,Druid,Ranger|1 action|120 feet|V,S|Instantaneous|0|感知附近陷阱
Finger of Death|死亡一指|144|7|necromancy|Sorcerer,Warlock,Wizard|1 action|60 feet|V,S|Instantaneous|0|以暗蚀重创目标
Fireball|火球术|144|3|evocation|Sorcerer,Wizard|1 action|150 feet|V,S,M|Instantaneous|0|释放半径20尺的烈焰爆炸，基础8d6火焰
Fire Bolt|火焰箭|144|0|evocation|Sorcerer,Wizard|1 action|120 feet|V,S|Instantaneous|0|发射火焰
Fire Shield|火焰护盾|144|4|evocation|Wizard|1 action|Self|V,S,M|10 minutes|0|异温护盾反击近敌
Fire Storm|火焰风暴|145|7|evocation|Cleric,Druid,Sorcerer|1 action|150 feet|V,S|Instantaneous|0|在多处区域降下火焰
Flame Blade|火焰刀|145|2|evocation|Druid|1 bonus action|Self|V,S,M|Concentration, up to 10 minutes|0|以火焰形成近战刀刃
Flame Strike|焰击术|145|5|evocation|Cleric|1 action|60 feet|V,S,M|Instantaneous|0|降下火焰与光耀
Flaming Sphere|炽焰法球|145|2|conjuration|Druid,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 minute|0|操纵移动火球
Flesh to Stone|石化术|145|6|transmutation|Warlock,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 minute|0|逐步将目标石化
Floating Disk|浮空碟|146|1|conjuration|Wizard|1 action|30 feet|V,S,M|1 hour|1|召出载物浮盘
Fly|飞行术|146|3|transmutation|Sorcerer,Warlock,Wizard|1 action|Touch|V,S,M|Concentration, up to 10 minutes|0|赋予飞行速度
Fog Cloud|云雾术|146|1|conjuration|Druid,Ranger,Sorcerer,Wizard|1 action|120 feet|V,S|Concentration, up to 1 hour|0|制造浓雾
Forbiddance|禁制术|146|6|abjuration|Cleric|10 minutes|Touch|V,S,M|1 day|1|阻止区域内的传送
Forcecage|力场监牢|147|7|evocation|Bard,Warlock,Wizard|1 action|100 feet|V,S,M|1 hour|0|以力场困住目标
Foresight|预知术|147|9|divination|Bard,Druid,Warlock,Wizard|1 minute|Touch|V,S,M|8 hours|0|预见危险
Freedom of Movement|行动自如|147|4|abjuration|Bard,Cleric,Druid,Ranger|1 action|Touch|V,S,M|1 hour|0|使移动免受多种限制
Freezing Sphere|冰封法球|147|6|evocation|Wizard|1 action|300 feet|V,S,M|Instantaneous|0|释放大范围寒气
Gaseous Form|气化形体|148|3|transmutation|Sorcerer,Warlock,Wizard|1 action|Touch|V,S,M|Concentration, up to 1 hour|0|化为雾气移动
Gate|异界之门|148|9|conjuration|Cleric,Sorcerer,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 minute|0|打开位面传送门
Geas|指使术|148|5|enchantment|Bard,Cleric,Druid,Paladin,Wizard|1 minute|60 feet|V|30 days|0|以魔法约束行为
Gentle Repose|温和遗体|148|2|necromancy|Cleric,Wizard|1 action|Touch|V,S,M|10 days|1|延缓尸体腐坏
Giant Insect|巨虫术|149|4|transmutation|Druid|1 action|30 feet|V,S|Concentration, up to 10 minutes|0|使昆虫巨型化
Glibness|巧言术|149|8|transmutation|Bard,Warlock|1 action|Self|V|1 hour|0|强化魅力表现
Globe of Invulnerability|法术无效结界|149|6|abjuration|Sorcerer,Wizard|1 action|Self (10-foot radius)|V,S,M|Concentration, up to 1 minute|0|阻挡低环法术
Glyph of Warding|守卫刻文|149|3|abjuration|Bard,Cleric,Wizard|1 hour|Touch|V,S,M|Until dispelled or triggered|0|设置触发式魔法刻文
Goodberry|神莓术|150|1|transmutation|Druid,Ranger|1 action|Touch|V,S,M|Instantaneous|0|制作可食用的治疗浆果
Grease|油腻术|150|1|conjuration|Wizard|1 action|60 feet|V,S,M|1 minute|0|制造湿滑地面
Greater Invisibility|高等隐形术|150|4|illusion|Bard,Sorcerer,Wizard|1 action|Touch|V,S|Concentration, up to 1 minute|0|攻击或施法后仍可隐形
Greater Restoration|高等复原术|150|5|abjuration|Bard,Cleric,Druid|1 action|Touch|V,S,M|Instantaneous|0|解除强力负面效果
Guardian of Faith|信仰守卫|150|4|conjuration|Cleric|1 action|30 feet|V|8 hours|0|召来定点守卫
Guards and Wards|机关结界|151|6|abjuration|Bard,Wizard|10 minutes|Touch|V,S,M|24 hours|0|为建筑设置魔法防护
Guidance|神导术|151|0|divination|Cleric,Druid|1 action|Touch|V,S|Concentration, up to 1 minute|0|强化属性检定
Guiding Bolt|曳光弹|151|1|evocation|Cleric|1 action|120 feet|V,S|1 round|0|光耀攻击并引导下一击
Gust of Wind|造风术|152|2|evocation|Druid,Sorcerer,Wizard|1 action|Self (60-foot line)|V,S,M|Concentration, up to 1 minute|0|线形强风推离目标
Hallow|圣居术|152|5|evocation|Cleric|24 hours|Touch|V,S,M|Until dispelled|0|祝圣或亵渎区域
Hallucinatory Terrain|幻景地形|152|4|illusion|Bard,Druid,Warlock,Wizard|10 minutes|300 feet|V,S,M|24 hours|0|伪造自然地形
Harm|重伤术|153|6|necromancy|Cleric|1 action|60 feet|V,S|Instantaneous|0|以暗蚀削减生命
Haste|加速术|153|3|transmutation|Sorcerer,Wizard|1 action|30 feet|V,S,M|Concentration, up to 1 minute|0|提高速度与防护并增加受限动作
Heal|医疗术|153|6|evocation|Cleric,Druid|1 action|60 feet|V,S|Instantaneous|0|强效单体治疗
Healing Word|治愈真言|153|1|evocation|Bard,Cleric,Druid|1 bonus action|60 feet|V|Instantaneous|0|远距恢复1d4＋施法属性调整值生命
Heat Metal|灼热金属|153|2|transmutation|Bard,Druid|1 action|60 feet|V,S,M|Concentration, up to 1 minute|0|加热金属物件
Hellish Rebuke|炼狱叱喝|154|1|evocation|Warlock|1 reaction|60 feet|V,S|Instantaneous|0|受伤后以火焰反击
Heroes' Feast|英雄宴|154|6|conjuration|Cleric,Druid|10 minutes|30 feet|V,S,M|Instantaneous|0|宴饮后强化生存能力
Heroism|英雄气概|154|1|enchantment|Bard,Paladin|1 action|Touch|V,S|Concentration, up to 1 minute|0|抵御恐慌并获得临时生命
Hideous Laughter|狂笑术|154|1|enchantment|Bard,Wizard|1 action|30 feet|V,S,M|Concentration, up to 1 minute|0|使目标狂笑倒地
Hold Monster|定身怪物|154|5|enchantment|Bard,Sorcerer,Warlock,Wizard|1 action|90 feet|V,S,M|Concentration, up to 1 minute|0|麻痹生物
Hold Person|定身人类|154|2|enchantment|Bard,Cleric,Druid,Sorcerer,Warlock,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 minute|0|麻痹类人生物
Holy Aura|神圣灵光|155|8|abjuration|Cleric|1 action|Self|V,S,M|Concentration, up to 1 minute|0|以圣光守护盟友
Hunter's Mark|猎人印记|155|1|divination|Ranger|1 bonus action|90 feet|V|Concentration, up to 1 hour|0|标记猎物以追踪和增伤
Hypnotic Pattern|催眠图纹|155|3|illusion|Bard,Sorcerer,Warlock,Wizard|1 action|120 feet|S,M|Concentration, up to 1 minute|0|以幻纹迷惑群体
Ice Storm|冰雹暴|155|4|evocation|Druid,Sorcerer,Wizard|1 action|300 feet|V,S,M|Instantaneous|0|冰雹造成伤害并妨碍移动
Identify|鉴定术|155|1|divination|Bard,Wizard|1 minute|Touch|V,S,M|Instantaneous|1|辨识物件魔法
Illusory Script|迷幻手稿|156|1|illusion|Bard,Warlock,Wizard|1 minute|Touch|S,M|10 days|1|隐藏文字真意
Imprisonment|禁锢术|156|9|abjuration|Warlock,Wizard|1 minute|30 feet|V,S,M|Until dispelled|0|长期封禁目标
Incendiary Cloud|焚云术|157|8|conjuration|Sorcerer,Wizard|1 action|150 feet|V,S|Concentration, up to 1 minute|0|制造翻滚火云
Inflict Wounds|致伤术|157|1|necromancy|Cleric|1 action|Touch|V,S|Instantaneous|0|触碰造成暗蚀
Insect Plague|虫群疫灾|157|5|conjuration|Cleric,Druid,Sorcerer|1 action|300 feet|V,S,M|Concentration, up to 10 minutes|0|召来噬咬虫群
Instant Summons|即时召回|157|6|conjuration|Wizard|1 minute|Touch|V,S,M|Until dispelled|1|标记并召回物件
Invisibility|隐形术|157|2|illusion|Bard,Sorcerer,Warlock,Wizard|1 action|Touch|V,S,M|Concentration, up to 1 hour|0|使目标隐形
Irresistible Dance|不可抗拒之舞|158|6|enchantment|Bard,Wizard|1 action|30 feet|V|Concentration, up to 1 minute|0|迫使目标起舞
Jump|跳跃术|158|1|transmutation|Druid,Ranger,Sorcerer,Wizard|1 action|Touch|V,S,M|1 minute|0|增强跳跃能力
Knock|敲击术|158|2|transmutation|Bard,Sorcerer,Wizard|1 action|60 feet|V|Instantaneous|0|开启封闭物件
Legend Lore|通晓传奇|158|5|divination|Bard,Cleric,Wizard|10 minutes|Self|V,S,M|Instantaneous|0|获取传奇事物的知识
Lesser Restoration|次级复原术|158|2|abjuration|Bard,Cleric,Druid,Paladin,Ranger|1 action|Touch|V,S|Instantaneous|0|解除部分异常状态
Levitate|浮空术|158|2|transmutation|Sorcerer,Wizard|1 action|60 feet|V,S,M|Concentration, up to 10 minutes|0|垂直升降目标
Light|光亮术|159|0|evocation|Bard,Cleric,Sorcerer,Wizard|1 action|Touch|V,M|1 hour|0|令物件发光
Lightning Bolt|闪电束|159|3|evocation|Sorcerer,Wizard|1 action|Self (100-foot line)|V,S,M|Instantaneous|0|直线释放闪电
Locate Animals or Plants|定位动植物|159|2|divination|Bard,Druid,Ranger|1 action|Self|V,S,M|Instantaneous|1|寻找特定动植物
Locate Creature|定位生物|159|4|divination|Bard,Cleric,Druid,Paladin,Ranger,Wizard|1 action|Self|V,S,M|Concentration, up to 1 hour|0|寻找熟悉生物
Locate Object|定位物件|159|2|divination|Bard,Cleric,Druid,Paladin,Ranger,Wizard|1 action|Self|V,S,M|Concentration, up to 10 minutes|0|寻找特定物件
Longstrider|大步奔行|160|1|transmutation|Bard,Druid,Ranger,Wizard|1 action|Touch|V,S,M|1 hour|0|提高步行速度
Mage Armor|法师护甲|160|1|abjuration|Sorcerer,Wizard|1 action|Touch|V,S,M|8 hours|0|未穿甲时基础AC变为13加敏捷调整值
Mage Hand|法师之手|160|0|conjuration|Bard,Sorcerer,Warlock,Wizard|1 action|30 feet|V,S|1 minute|0|遥控魔法手掌操作物件
Magic Circle|防护法阵|160|3|abjuration|Cleric,Paladin,Warlock,Wizard|1 minute|10 feet|V,S,M|1 hour|0|隔绝特定类型生物
Magic Jar|魔魂壶|160|6|necromancy|Wizard|1 minute|Self|V,S,M|Until dispelled|0|将灵魂寄于容器
Magic Missile|魔法飞弹|161|1|evocation|Sorcerer,Wizard|1 action|120 feet|V,S|Instantaneous|0|三枚必中的力场飞弹，每枚1d4+1
Magic Mouth|魔嘴术|161|2|illusion|Bard,Wizard|1 minute|30 feet|V,S,M|Until dispelled|1|让物件在触发时传话
Magic Weapon|魔化武器|161|2|transmutation|Paladin,Wizard|1 bonus action|Touch|V,S|Concentration, up to 1 hour|0|强化武器
Magnificent Mansion|豪宅术|162|7|conjuration|Bard,Wizard|1 minute|300 feet|V,S,M|24 hours|0|制造异次元住所
Major Image|高等幻影|162|3|illusion|Bard,Sorcerer,Warlock,Wizard|1 action|120 feet|V,S,M|Concentration, up to 10 minutes|0|制造多感官幻象
Mass Cure Wounds|群体疗伤术|162|5|evocation|Bard,Cleric,Druid|1 action|60 feet|V,S|Instantaneous|0|区域内多人治疗
Mass Heal|群体医疗术|163|9|evocation|Cleric|1 action|60 feet|V,S|Instantaneous|0|分配大量治疗
Mass Healing Word|群体治愈真言|163|3|evocation|Cleric|1 bonus action|60 feet|V|Instantaneous|0|远距快速群疗
Mass Suggestion|群体暗示术|163|6|enchantment|Bard,Sorcerer,Warlock,Wizard|1 action|60 feet|V,M|24 hours|0|同时影响多名目标
Maze|迷宫术|163|8|conjuration|Wizard|1 action|60 feet|V,S|Concentration, up to 10 minutes|0|将目标困入异次元迷宫
Meld into Stone|融身入石|163|3|transmutation|Cleric,Druid|1 action|Touch|V,S|8 hours|1|藏身石中
Mending|修复术|164|0|transmutation|Bard,Cleric,Druid,Sorcerer,Wizard|1 minute|Touch|V,S,M|Instantaneous|0|修补细小破损
Message|传讯术|164|0|transmutation|Bard,Sorcerer,Wizard|1 action|120 feet|V,S,M|1 round|0|定向传递短语
Meteor Swarm|流星爆|164|9|evocation|Sorcerer,Wizard|1 action|1 mile|V,S|Instantaneous|0|在多处降下陨星
Mind Blank|心灵屏障|164|8|abjuration|Bard,Wizard|1 action|Touch|V,S|24 hours|0|保护心智与隐私
Minor Illusion|次级幻影|164|0|illusion|Bard,Sorcerer,Warlock,Wizard|1 action|30 feet|S,M|1 minute|0|营造小型声音或影像幻觉
Mirage Arcane|海市蜃楼|165|7|illusion|Bard,Druid,Wizard|10 minutes|Sight|V,S|10 days|0|改变大片地貌的感官表现
Mirror Image|镜影术|165|2|illusion|Sorcerer,Warlock,Wizard|1 action|Self|V,S|1 minute|0|产生迷惑敌人的分身
Mislead|假象术|165|5|illusion|Bard,Wizard|1 action|Self|S|Concentration, up to 1 hour|0|隐身并留下虚假替身
Misty Step|迷踪步|165|2|conjuration|Sorcerer,Warlock,Wizard|1 bonus action|Self|V|Instantaneous|0|传送至30尺内可见空位
Modify Memory|修改记忆|166|5|enchantment|Bard,Wizard|1 action|30 feet|V,S|Concentration, up to 1 minute|0|重塑一段记忆
Moonbeam|月华之光|166|2|evocation|Druid|1 action|120 feet|V,S,M|Concentration, up to 1 minute|0|移动的光柱造成光耀
Move Earth|移土术|166|6|transmutation|Druid,Sorcerer,Wizard|1 action|120 feet|V,S,M|Concentration, up to 2 hours|0|大规模重塑地形
Nondetection|回避侦测|167|3|abjuration|Bard,Ranger,Wizard|1 action|Touch|V,S,M|8 hours|0|避开预言侦测
Pass without Trace|行踪无迹|167|2|abjuration|Druid,Ranger|1 action|Self|V,S,M|Concentration, up to 1 hour|0|提高队伍隐匿能力
Passwall|穿墙术|167|5|transmutation|Wizard|1 action|30 feet|V,S,M|1 hour|0|开出临时通道
Phantasmal Killer|魅影杀手|167|4|illusion|Wizard|1 action|120 feet|V,S|Concentration, up to 1 minute|0|具象化恐惧
Phantom Steed|魅影驹|167|3|illusion|Wizard|1 minute|30 feet|V,S|1 hour|1|召来幻影坐骑
Planar Ally|异界盟友|168|6|conjuration|Cleric|10 minutes|60 feet|V,S|Instantaneous|0|请求异界生物协助
Planar Binding|异界誓缚|168|5|abjuration|Bard,Cleric,Druid,Wizard|1 hour|60 feet|V,S,M|24 hours|0|约束异界生物效力
Plane Shift|异界传送|168|7|conjuration|Cleric,Druid,Sorcerer,Warlock,Wizard|1 action|Touch|V,S,M|Instantaneous|0|跨位面旅行
Plant Growth|植物滋长|169|3|transmutation|Bard,Druid,Ranger|1 action or 8 hours|150 feet|V,S|Instantaneous|0|催生植物或提升收成
Poison Spray|毒气喷溅|169|0|conjuration|Druid,Sorcerer,Warlock,Wizard|1 action|10 feet|V,S|Instantaneous|0|喷射毒气
Polymorph|变形术|169|4|transmutation|Bard,Druid,Sorcerer,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 hour|0|变为野兽
Power Word Kill|律令死亡|170|9|enchantment|Bard,Sorcerer,Warlock,Wizard|1 action|60 feet|V|Instantaneous|0|用律令击杀虚弱目标
Power Word Stun|律令震慑|170|8|enchantment|Bard,Sorcerer,Warlock,Wizard|1 action|60 feet|V|Instantaneous|0|用律令震慑目标
Prayer of Healing|治疗祷言|170|2|evocation|Cleric|10 minutes|30 feet|V|Instantaneous|0|短时祷告后治疗多人
Prestidigitation|魔法伎俩|170|0|transmutation|Bard,Sorcerer,Warlock,Wizard|1 action|10 feet|V,S|Up to 1 hour|0|制造细微魔法效果
Prismatic Spray|虹光喷射|170|7|evocation|Sorcerer,Wizard|1 action|Self (60-foot cone)|V,S|Instantaneous|0|放出多种色彩射线
Prismatic Wall|虹光法墙|171|9|abjuration|Wizard|1 action|60 feet|V,S|10 minutes|0|建立多层彩色屏障
Private Sanctum|私人密室|171|4|abjuration|Wizard|10 minutes|120 feet|V,S,M|24 hours|0|隔绝窥探和传送
Produce Flame|燃火术|172|0|conjuration|Druid|1 action|Self|V,S|10 minutes|0|在手中生火并可掷出
Programmed Illusion|预置幻影|172|6|illusion|Bard,Wizard|1 action|120 feet|V,S,M|Until dispelled|0|预制条件触发的幻象
Project Image|投影术|172|7|illusion|Bard,Wizard|1 action|500 miles|V,S,M|Concentration, up to 1 day|0|在远处投射分身
Protection from Energy|防护能量|173|3|abjuration|Cleric,Druid,Ranger,Sorcerer,Wizard|1 action|Touch|V,S|Concentration, up to 1 hour|0|赋予特定能量抗性
Protection from Evil and Good|防护善恶|173|1|abjuration|Cleric,Paladin,Warlock,Wizard|1 action|Touch|V,S,M|Concentration up to 10 minutes|0|抵御特定异界生物
Protection from Poison|防护毒素|173|2|abjuration|Cleric,Druid,Paladin,Ranger|1 action|Touch|V,S|1 hour|0|保护目标免受毒害
Purify Food and Drink|净化食粮|173|1|transmutation|Cleric,Druid,Paladin|1 action|10 feet|V,S|Instantaneous|1|净化饮食
Raise Dead|起死回生|173|5|necromancy|Bard,Cleric,Paladin|1 hour|Touch|V,S,M|Instantaneous|0|使死者重返生命
Ray of Enfeeblement|衰弱射线|174|2|necromancy|Warlock,Wizard|1 action|60 feet|V,S|Concentration, up to 1 minute|0|削弱目标力量
Ray of Frost|冷冻射线|174|0|evocation|Sorcerer,Wizard|1 action|60 feet|V,S|Instantaneous|0|射线造成寒冷并减速
Regenerate|再生术|174|7|transmutation|Bard,Cleric,Druid|1 minute|Touch|V,S,M|1 hour|0|持续治疗并再生肢体
Reincarnate|转生术|174|5|transmutation|Druid|1 hour|Touch|V,S,M|Instantaneous|0|以新躯体重生
Remove Curse|移除诅咒|174|3|abjuration|Cleric,Paladin,Warlock,Wizard|1 action|Touch|V,S|Instantaneous|0|解除诅咒
Resilient Sphere|弹力法球|175|4|evocation|Wizard|1 action|30 feet|V,S,M|Concentration, up to 1 minute|0|以球形力场隔绝目标
Resistance|抵抗术|175|0|abjuration|Cleric,Druid|1 action|Touch|V,S,M|Concentration, up to 1 minute|0|强化一次豁免检定
Resurrection|复生术|175|7|necromancy|Bard,Cleric|1 hour|Touch|V,S,M|Instantaneous|0|使死亡已久者复生
Reverse Gravity|反重力|175|7|transmutation|Druid,Sorcerer,Wizard|1 action|100 feet|V,S,M|Concentration, up to 1 minute|0|反转区域内重力
Revivify|回生术|175|3|necromancy|Cleric,Paladin|1 action|Touch|V,S,M|Instantaneous|0|救回一分钟内的死者
Rope Trick|绳技术|176|2|transmutation|Wizard|1 action|Touch|V,S,M|1 hour|0|创造绳索通往的藏身处
Sacred Flame|圣火术|176|0|evocation|Cleric|1 action|60 feet|V,S|Instantaneous|0|圣焰灼烧目标
Sanctuary|庇护术|176|1|abjuration|Cleric|1 bonus action|30 feet|V,S,M|1 minute|0|妨碍攻击受护者
Scorching Ray|灼热射线|176|2|evocation|Sorcerer,Wizard|1 action|120 feet|V,S|Instantaneous|0|发射多道火焰射线
Scrying|探知术|176|5|divination|Bard,Cleric,Druid,Warlock,Wizard|10 minutes|Self|V,S,M|Concentration, up to 10 minutes|0|远程窥探
Secret Chest|秘藏箱|177|4|conjuration|Wizard|1 action|Touch|V,S,M|Instantaneous|0|将箱子藏入异界
See Invisibility|识破隐形|177|2|divination|Bard,Sorcerer,Wizard|1 action|Self|V,S,M|1 hour|0|看见隐形目标
Seeming|伪装术|177|5|illusion|Bard,Sorcerer,Wizard|1 action|30 feet|V,S|8 hours|0|改变多人外貌
Sending|短讯术|177|3|evocation|Bard,Cleric,Wizard|1 action|Unlimited|V,S,M|1 round|0|远距离发送简讯
Sequester|隐匿术|178|7|transmutation|Wizard|1 action|Touch|V,S,M|Until dispelled|0|隐藏并隔绝侦测
Shapechange|形体变化|178|9|transmutation|Druid,Wizard|1 action|Self|V,S,M|Concentration, up to 1 hour|0|变为强大生物
Shatter|粉碎音波|178|2|evocation|Bard,Sorcerer,Warlock,Wizard|1 action|60 feet|V,S,M|Instantaneous|0|音波冲击区域
Shield|护盾术|179|1|abjuration|Sorcerer,Wizard|1 reaction|Self|V,S|1 round|0|反应提升AC并抵挡魔法飞弹
Shield of Faith|虔诚护盾|179|1|abjuration|Cleric,Paladin|1 bonus action|60 feet|V,S,M|Concentration, up to 10 minutes|0|提升目标AC
Shillelagh|橡棍术|179|0|transmutation|Druid|1 bonus action|Touch|V,S,M|1 minute|0|强化木棒或长棍
Shocking Grasp|电爪|179|0|evocation|Sorcerer,Wizard|1 action|Touch|V,S|Instantaneous|0|近战电击干扰反应
Silence|沉默术|179|2|illusion|Bard,Cleric,Ranger|1 action|120 feet|V,S|Concentration, up to 10 minutes|1|建立无声区域
Silent Image|无声幻影|179|1|illusion|Bard,Sorcerer,Wizard|1 action|60 feet|V,S,M|Concentration, up to 10 minutes|0|制造无声视觉幻象
Simulacrum|拟像术|180|7|illusion|Wizard|12 hours|Touch|V,S,M|Until dispelled|0|制造生物的魔法复制体
Sleep|睡眠术|180|1|enchantment|Bard,Sorcerer,Wizard|1 action|90 feet|V,S,M|1 minute|0|令生物入睡
Sleet Storm|冰雨暴|180|3|conjuration|Druid,Sorcerer,Wizard|1 action|150 feet|V,S,M|Concentration, up to 1 minute|0|冰雨遮蔽并阻碍行动
Slow|缓慢术|180|3|transmutation|Sorcerer,Wizard|1 action|120 feet|V,S,M|Concentration, up to 1 minute|0|限制移动和动作
Spare the Dying|维生术|181|0|necromancy|Cleric|1 action|Touch|V,S|Instantaneous|0|稳定濒死目标
Speak with Animals|动物交谈|181|1|divination|Bard,Druid,Ranger|1 action|Self|V,S|10 minutes|1|与野兽交流
Speak with Dead|死者交谈|181|3|necromancy|Bard,Cleric|1 action|10 feet|V,S,M|10 minutes|0|询问尸体
Speak with Plants|植物交谈|181|3|transmutation|Bard,Druid,Ranger|1 action|Self (30-foot radius)|V,S|10 minutes|0|与植物交流
Spider Climb|蛛行术|182|2|transmutation|Sorcerer,Warlock,Wizard|1 action|Touch|V,S,M|Concentration, up to 1 hour|0|沿墙壁和天花板移动
Spike Growth|荆棘丛生|182|2|transmutation|Druid,Ranger|1 action|150 feet|V,S,M|Concentration, up to 10 minutes|0|地面布满伤人尖刺
Spirit Guardians|灵体卫士|182|3|conjuration|Cleric|1 action|Self (15-foot radius)|V,S,M|Concentration, up to 10 minutes|0|灵体环绕并伤害敌人
Spiritual Weapon|灵体武器|182|2|evocation|Cleric|1 bonus action|60 feet|V,S|1 minute|0|唤出可移动的魔法武器
Stinking Cloud|臭云术|182|3|conjuration|Bard,Sorcerer,Wizard|1 action|90 feet|V,S,M|Concentration, up to 1 minute|0|制造令人作呕的毒云
Stone Shape|塑石术|183|4|transmutation|Cleric,Druid,Wizard|1 action|Touch|V,S,M|Instantaneous|0|重塑石材
Stoneskin|石肤术|183|4|abjuration|Druid,Ranger,Sorcerer,Wizard|1 action|Touch|V,S,M|Concentration, up to 1 hour|0|强化物理防护
Storm of Vengeance|复仇风暴|183|9|conjuration|Druid|1 action|Sight|V,S|Concentration, up to 1 minute|0|大范围多轮风暴
Suggestion|暗示术|183|2|enchantment|Bard,Sorcerer,Warlock,Wizard|1 action|30 feet|V,M|Concentration, up to 8 hours|0|影响目标行动
Sunbeam|阳炎射线|184|6|evocation|Druid,Sorcerer,Wizard|1 action|Self (60-foot line)|V,S,M|Concentration, up to 1 minute|0|发射强光射线
Sunburst|阳炎爆|184|8|evocation|Druid,Sorcerer,Wizard|1 action|150 feet|V,S,M|Instantaneous|0|大范围爆发强光
Symbol|符文术|184|7|abjuration|Bard,Cleric,Wizard|1 minute|Touch|V,S,M|Until dispelled or triggered|0|设下强力触发符文
Telekinesis|心灵遥控|185|5|transmutation|Sorcerer,Wizard|1 action|60 feet|V,S|Concentration, up to 10 minutes|0|以念力移动生物或物件
Telepathic Bond|心灵联结|185|5|divination|Wizard|1 action|30 feet|V,S,M|1 hour|1|建立多人心灵通信
Teleport|传送术|185|7|conjuration|Bard,Sorcerer,Wizard|1 action|10 feet|V|Instantaneous|0|跨越长距离传送
Teleportation Circle|传送法阵|186|5|conjuration|Bard,Sorcerer,Wizard|1 minute|10 feet|V,M|1 round|0|连接已知传送法阵
Thaumaturgy|奇术|187|0|transmutation|Cleric|1 action|30 feet|V|Up to 1 minute|0|展现细微神迹
Thunderwave|雷鸣波|187|1|evocation|Bard,Druid,Sorcerer,Wizard|1 action|Self (15-foot cube)|V,S|Instantaneous|0|以雷鸣震退近敌
Time Stop|时间停止|187|9|transmutation|Sorcerer,Wizard|1 action|Self|V|Instantaneous|0|暂停他人的时间
Tiny Hut|微型小屋|187|3|evocation|Bard,Wizard|1 minute|Self (10-foot-radius hemisphere)|V,S,M|8 hours|1|创造临时半球庇护所
Tongues|巧舌术|187|3|divination|Bard,Cleric,Sorcerer,Warlock,Wizard|1 action|Touch|V,M|1 hour|0|跨越语言障碍
Transport via Plants|植物传送|188|6|conjuration|Druid|1 action|10 feet|V,S|1 round|0|借大型植物远行
Tree Stride|树间穿行|188|5|conjuration|Druid,Ranger|1 action|Self|V,S|Concentration, up to 1 minute|0|在树木间移动
True Polymorph|完全变形术|188|9|transmutation|Bard,Warlock,Wizard|1 action|30 feet|V,S,M|Concentration, up to 1 hour|0|长效改变形态
True Resurrection|真正复生术|189|9|necromancy|Cleric,Druid|1 hour|Touch|V,S,M|Instantaneous|0|使死者复生并重塑身体
True Seeing|真实视觉|189|6|divination|Bard,Cleric,Sorcerer,Warlock,Wizard|1 action|Touch|V,S,M|1 hour|0|赋予真实视觉
True Strike|克敌机先|189|0|divination|Bard,Sorcerer,Warlock,Wizard|1 action|30 feet|S|Concentration, up to 1 round|0|洞悉目标弱点，为下回合首次攻击取得优势
Unseen Servant|隐形仆役|189|1|conjuration|Bard,Warlock,Wizard|1 action|60 feet|V,S,M|1 hour|1|召出无形仆役
Vampiric Touch|吸血鬼之触|189|3|necromancy|Warlock,Wizard|1 action|Self|V,S|Concentration, up to 1 minute|0|造成暗蚀并吸取生命
Vicious Mockery|恶言相加|189|0|enchantment|Bard|1 action|60 feet|V|Instantaneous|0|以嘲讽干扰攻击
Wall of Fire|火墙术|190|4|evocation|Druid,Sorcerer,Wizard|1 action|120 feet|V,S,M|Concentration, up to 1 minute|0|竖起伤人的火墙
Wall of Force|力墙术|190|5|evocation|Wizard|1 action|120 feet|V,S,M|Concentration, up to 10 minutes|0|形成力场屏障
Wall of Ice|冰墙术|190|6|evocation|Wizard|1 action|120 feet|V,S,M|Concentration, up to 10 minutes|0|塑造冰墙
Wall of Stone|石墙术|190|5|evocation|Druid,Sorcerer,Wizard|1 action|120 feet|V,S,M|Concentration, up to 10 minutes|0|塑造石墙
Wall of Thorns|棘墙术|191|6|conjuration|Druid|1 action|120 feet|V,S,M|Concentration, up to 10 minutes|0|筑起尖刺屏障
Warding Bond|守护之链|191|2|abjuration|Cleric|1 action|Touch|V,S,M|1 hour|0|分担伤害并加强防护
Water Breathing|水下呼吸|191|3|transmutation|Druid,Ranger,Sorcerer,Wizard|1 action|30 feet|V,S,M|24 hours|1|赋予水下呼吸
Water Walk|水上行走|191|3|transmutation|Cleric,Druid,Ranger,Sorcerer|1 action|30 feet|V,S,M|1 hour|1|让目标在液面行走
Web|蛛网术|192|2|conjuration|Sorcerer,Wizard|1 action|60 feet|V,S,M|Concentration, up to 1 hour|0|制造黏性蛛网
Weird|怪影杀手|192|9|illusion|Wizard|1 action|120 feet|V,S|Concentration, up to one minute|0|恐惧幻象袭击群体
Wind Walk|御风而行|192|6|transmutation|Druid|1 minute|30 feet|V,S,M|8 hours|0|化作云雾快速旅行
Wind Wall|风墙术|192|3|evocation|Druid,Ranger|1 action|120 feet|V,S,M|Concentration, up to 1 minute|0|竖起强风屏障
Wish|祈愿术|193|9|conjuration|Sorcerer,Wizard|1 action|Self|V|Instantaneous|0|复制其他法术或许愿
Word of Recall|回返真言|193|6|conjuration|Cleric|1 action|5 feet|V|Instantaneous|0|传送回预设圣所
Zone of Truth|诚实之域|193|2|enchantment|Bard,Cleric,Paladin|1 action|60 feet|V,S|10 minutes|0|限制刻意说谎
`.trim();
// Class index | subclass flag | page | level | English | 中文
export const features14 = `
0|0|8|1|Rage|狂暴
0|0|8|1|Unarmored Defense|无甲防御
0|0|9|2|Reckless Attack|鲁莽攻击
0|0|9|2|Danger Sense|危险感知
0|0|9|3|Primal Path|原初道途
0|0|9|4|Ability Score Improvement|属性值提升
0|0|9|5|Extra Attack|额外攻击
0|0|9|5|Fast Movement|快速移动
0|0|9|7|Feral Instinct|野性直觉
0|0|9|9|Brutal Critical|凶蛮重击
0|0|9|11|Relentless Rage|不屈狂暴
0|0|9|15|Persistent Rage|持久狂暴
0|0|9|18|Indomitable Might|不屈之力
0|0|9|20|Primal Champion|原初勇士
0|1|9|3|Frenzy|狂热
0|1|10|6|Mindless Rage|无心狂暴
0|1|10|10|Intimidating Presence|威吓气势
0|1|10|14|Retaliation|反击
1|0|11|1|Spellcasting|施法
1|0|12|1|Bardic Inspiration|诗人激励
1|0|12|2|Jack of All Trades|万事通
1|0|12|2|Song of Rest|休憩之歌
1|0|12|3|Bard College|吟游学院
1|0|13|3|Expertise|专精
1|0|13|4|Ability Score Improvement|属性值提升
1|0|13|5|Font of Inspiration|激励之源
1|0|13|6|Countercharm|反魅惑
1|0|13|10|Magical Secrets|魔法奥秘
1|0|13|20|Superior Inspiration|卓越激励
1|1|13|3|Bonus Proficiencies|附赠熟练项
1|1|13|3|Cutting Words|尖刻言辞
1|1|13|6|Additional Magical Secrets|额外魔法奥秘
1|1|14|14|Peerless Skill|绝世技艺
2|0|15|1|Spellcasting|施法
2|0|16|1|Divine Domain|神圣领域
2|0|16|2|Channel Divinity|引导神力
2|0|17|4|Ability Score Improvement|属性值提升
2|0|17|5|Destroy Undead|摧毁亡灵
2|0|17|10|Divine Intervention|神圣干预
2|1|17|1|Life Domain Spells|生命领域法术
2|1|17|1|Bonus Proficiency|额外熟练项
2|1|17|1|Disciple of Life|生命门徒
2|1|17|2|Channel Divinity: Preserve Life|引导神力·维持生命
2|1|17|6|Blessed Healer|受祝福的医者
2|1|17|8|Divine Strike|神圣打击
2|1|17|17|Supreme Healing|至高治疗
3|0|19|1|Druidic|德鲁伊语
3|0|19|1|Spellcasting|施法
3|0|20|2|Wild Shape|荒野形态
3|0|21|2|Druid Circle|德鲁伊结社
3|0|21|4|Ability Score Improvement|属性值提升
3|0|21|18|Timeless Body|不老身躯
3|0|21|18|Beast Spells|兽形施法
3|0|21|20|Archdruid|大德鲁伊
3|1|21|2|Bonus Cantrip|额外戏法
3|1|21|2|Natural Recovery|自然恢复
3|1|21|3|Circle Spells|结社法术
3|1|22|6|Land's Stride|大地行者
3|1|22|10|Nature's Ward|自然守护
3|1|22|14|Nature's Sanctuary|自然庇护
4|0|24|1|Fighting Style|战斗风格
4|0|24|1|Second Wind|回气
4|0|25|2|Action Surge|动作如潮
4|0|25|3|Martial Archetype|武术范型
4|0|25|4|Ability Score Improvement|属性值提升
4|0|25|5|Extra Attack|额外攻击
4|0|25|9|Indomitable|不屈
4|1|25|3|Improved Critical|强化重击
4|1|25|7|Remarkable Athlete|卓越运动员
4|1|25|10|Additional Fighting Style|额外战斗风格
4|1|25|15|Superior Critical|卓越重击
4|1|25|18|Survivor|幸存者
5|0|26|1|Unarmored Defense|无甲防御
5|0|26|1|Martial Arts|武艺
5|0|27|2|Ki|气
5|0|27|2|Unarmored Movement|无甲移动
5|0|27|3|Monastic Tradition|宗派传统
5|0|27|3|Deflect Missiles|拨挡飞弹
5|0|27|4|Ability Score Improvement|属性值提升
5|0|27|4|Slow Fall|缓落
5|0|27|5|Extra Attack|额外攻击
5|0|28|5|Stunning Strike|震慑打击
5|0|28|6|Ki-Empowered Strikes|气劲打击
5|0|28|7|Evasion|反射闪避
5|0|28|7|Stillness of Mind|心如止水
5|0|28|10|Purity of Body|纯净之体
5|0|28|13|Tongue of the Sun and Moon|日月之语
5|0|28|14|Diamond Soul|金刚魂
5|0|28|15|Timeless Body|不老身躯
5|0|28|18|Empty Body|空灵体
5|0|28|20|Perfect Self|完美自我
5|1|28|3|Open Hand Technique|散打技艺
5|1|28|6|Wholeness of Body|身体完整
5|1|29|11|Tranquility|宁静
5|1|29|17|Quivering Palm|震颤掌
6|0|30|1|Divine Sense|神圣感知
6|0|31|1|Lay on Hands|圣疗
6|0|31|2|Fighting Style|战斗风格
6|0|31|2|Spellcasting|施法
6|0|31|2|Divine Smite|至圣斩
6|0|32|3|Divine Health|神圣健康
6|0|32|3|Sacred Oath|神圣誓言
6|0|32|4|Ability Score Improvement|属性值提升
6|0|32|5|Extra Attack|额外攻击
6|0|32|6|Aura of Protection|守护灵光
6|0|32|10|Aura of Courage|勇气灵光
6|0|32|11|Improved Divine Smite|强化至圣斩
6|0|32|14|Cleansing Touch|净化之触
6|1|33|3|Oath of Devotion Spells|奉献誓言法术
6|1|33|3|Channel Divinity|引导神力
6|1|33|7|Aura of Devotion|奉献灵光
6|1|33|15|Purity of Spirit|精神纯净
6|1|33|20|Holy Nimbus|神圣光轮
7|0|35|1|Favored Enemy|宿敌
7|0|36|1|Natural Explorer|自然探索者
7|0|36|2|Fighting Style|战斗风格
7|0|36|2|Spellcasting|施法
7|0|37|3|Ranger Archetype|游侠范型
7|0|37|3|Primeval Awareness|原初感知
7|0|37|4|Ability Score Improvement|属性值提升
7|0|37|5|Extra Attack|额外攻击
7|0|37|8|Land's Stride|大地行者
7|0|37|10|Hide in Plain Sight|就地隐蔽
7|0|37|14|Vanish|隐踪
7|0|37|18|Feral Senses|野性感官
7|0|37|20|Foe Slayer|猎杀宿敌
7|1|37|3|Hunter's Prey|猎物
7|1|38|7|Defensive Tactics|防御战术
7|1|38|11|Multiattack|多重攻击
7|1|38|15|Superior Hunter's Defense|高等猎人防御
8|0|39|1|Expertise|专精
8|0|39|1|Sneak Attack|偷袭
8|0|39|1|Thieves' Cant|盗贼黑话
8|0|40|2|Cunning Action|灵巧动作
8|0|40|3|Roguish Archetype|游荡范型
8|0|40|4|Ability Score Improvement|属性值提升
8|0|40|5|Uncanny Dodge|直觉闪避
8|0|40|7|Evasion|反射闪避
8|0|40|11|Reliable Talent|可靠才能
8|0|40|14|Blindsense|盲感
8|0|40|15|Slippery Mind|圆滑心智
8|0|40|18|Elusive|难以捉摸
8|0|40|20|Stroke of Luck|幸运一击
8|1|40|3|Fast Hands|快手
8|1|41|3|Second-Story Work|攀爬巧手
8|1|41|9|Supreme Sneak|至高潜行
8|1|41|13|Use Magic Device|使用魔法装置
8|1|41|17|Thief's Reflexes|盗贼反射
9|0|43|1|Spellcasting|施法
9|0|43|1|Sorcerous Origin|术法起源
9|0|43|2|Font of Magic|魔力之源
9|0|44|3|Metamagic|超魔法
9|0|44|4|Ability Score Improvement|属性值提升
9|0|44|20|Sorcerous Restoration|术力复原
9|1|44|1|Dragon Ancestor|龙族先祖
9|1|45|1|Draconic Resilience|龙族韧性
9|1|45|6|Elemental Affinity|元素亲和
9|1|45|14|Dragon Wings|龙翼
9|1|45|18|Draconic Presence|龙威
10|0|46|1|Otherworldly Patron|异界宗主
10|0|46|1|Pact Magic|契约魔法
10|0|47|2|Eldritch Invocations|魔能祈唤
10|0|47|3|Pact Boon|契约恩赐
10|0|48|4|Ability Score Improvement|属性值提升
10|0|48|11|Mystic Arcanum|玄奥秘法
10|0|48|20|Eldritch Master|魔能宗师
10|1|50|1|Fiend Expanded Spells|邪魔扩展法术
10|1|50|1|Dark One's Blessing|黑暗赐福
10|1|50|6|Dark One's Own Luck|暗主之运
10|1|51|10|Fiendish Resilience|邪魔韧性
10|1|51|14|Hurl Through Hell|穿越地狱
11|0|52|1|Spellcasting|施法
11|0|53|1|Arcane Recovery|奥术回想
11|0|53|2|Arcane Tradition|奥术传承
11|0|53|4|Ability Score Improvement|属性值提升
11|0|53|18|Spell Mastery|法术精通
11|0|54|20|Signature Spells|招牌法术
11|1|54|2|Evocation Savant|塑能学者
11|1|54|2|Sculpt Spells|法术塑形
11|1|54|6|Potent Cantrip|强力戏法
11|1|54|10|Empowered Evocation|强效塑能
11|1|54|14|Overchannel|超载
`.trim();
// Group | page | minimum level | English | 中文
export const abilities14 = `
meta|44|1|Careful Spell|谨慎法术
meta|44|1|Distant Spell|远距法术
meta|44|1|Empowered Spell|强效法术
meta|44|1|Extended Spell|延时法术
meta|44|1|Heightened Spell|升阶法术
meta|44|1|Quickened Spell|瞬发法术
meta|44|1|Subtle Spell|隐微法术
meta|44|1|Twinned Spell|孪生法术
invoke|48|1|Agonizing Blast|苦痛魔爆
invoke|48|1|Armor of Shadows|暗影护甲
invoke|48|9|Ascendant Step|升腾步
invoke|48|1|Beast Speech|野兽之语
invoke|48|1|Beguiling Influence|惑人影响
invoke|48|7|Bewitching Whispers|魅惑低语
invoke|48|1|Book of Ancient Secrets|远古奥秘之书
invoke|49|15|Chains of Carceri|监牢锁链
invoke|49|1|Devil's Sight|魔鬼视界
invoke|49|7|Dreadful Word|恐怖真言
invoke|49|1|Eldritch Sight|魔能视界
invoke|49|1|Eldritch Spear|魔能长矛
invoke|49|1|Eyes of the Rune Keeper|符文守护者之眼
invoke|49|1|Fiendish Vigor|邪魔活力
invoke|49|1|Gaze of Two Minds|双心凝视
invoke|49|12|Lifedrinker|饮命者
invoke|49|1|Mask of Many Faces|千面假面
invoke|49|15|Master of Myriad Forms|万形宗师
invoke|49|9|Minions of Chaos|混沌仆役
invoke|49|5|Mire the Mind|心智泥沼
invoke|49|1|Misty Visions|迷雾幻象
invoke|49|5|One with Shadows|融身暗影
invoke|49|9|Otherworldly Leap|异界飞跃
invoke|49|1|Repelling Blast|斥力魔爆
invoke|50|7|Sculptor of Flesh|血肉雕塑师
invoke|50|5|Sign of Ill Omen|不祥征兆
invoke|50|1|Thief of Five Fates|五运窃贼
invoke|50|5|Thirsting Blade|饥渴之刃
invoke|50|15|Visions of Distant Realms|遥境视界
invoke|50|1|Voice of the Chain Master|链主之声
invoke|50|9|Whispers of the Grave|墓穴低语
invoke|50|15|Witch Sight|女巫视界
`.trim();
// English | 中文 | page | type | rarity | attunement
export const magic14 = `
Adamantine Armor|精金护甲|207|armor|uncommon|0
Ammunition, +1, +2, or +3|加值弹药|207|weapon|uncommon|0
Amulet of Health|健康护符|207|wondrous|rare|1
Amulet of Proof against Detection and Location|防探测与定位护符|207|wondrous|uncommon|1
Amulet of the Planes|位面护符|207|wondrous|very rare|1
Animated Shield|活化盾|208|armor|very rare|1
Apparatus of the Crab|蟹形机甲|208|wondrous|legendary|0
Armor, +1, +2, or +3|加值护甲|208|armor|rare|0
Armor of Invulnerability|无敌护甲|208|armor|legendary|1
Armor of Resistance|抗性护甲|208|armor|rare|1
Armor of Vulnerability|易伤护甲|209|armor|rare|1
Arrow-Catching Shield|捕箭盾|209|armor|rare|1
Arrow of Slaying|屠戮箭|209|weapon|very rare|0
Bag of Beans|魔豆袋|209|wondrous|rare|0
Bag of Devouring|吞噬袋|210|wondrous|very rare|0
Bag of Holding|次元袋|210|wondrous|uncommon|0
Bag of Tricks|戏法袋|210|wondrous|uncommon|0
Bead of Force|力场珠|211|wondrous|rare|0
Belt of Dwarvenkind|矮人腰带|211|wondrous|rare|1
Belt of Giant Strength|巨人力量腰带|211|wondrous|varies|1
Berserker Axe|狂战斧|211|weapon|rare|1
Boots of Elvenkind|精灵靴|212|wondrous|uncommon|0
Boots of Levitation|浮空靴|212|wondrous|rare|1
Boots of Speed|迅捷靴|212|wondrous|rare|1
Boots of Striding and Springing|健步跳跃靴|212|wondrous|uncommon|1
Boots of the Winterlands|冬境靴|212|wondrous|uncommon|1
Bowl of Commanding Water Elementals|水元素号令碗|212|wondrous|rare|0
Bracers of Archery|箭术护腕|212|wondrous|uncommon|1
Bracers of Defense|防御护腕|212|wondrous|rare|1
Brazier of Commanding Fire Elementals|火元素号令盆|212|wondrous|rare|0
Brooch of Shielding|护盾胸针|212|wondrous|uncommon|1
Broom of Flying|飞天扫帚|213|wondrous|uncommon|0
Candle of Invocation|祈唤蜡烛|213|wondrous|very rare|1
Cape of the Mountebank|江湖客披肩|213|wondrous|rare|0
Carpet of Flying|飞毯|213|wondrous|very rare|0
Censer of Controlling Air Elementals|气元素控制香炉|213|wondrous|rare|0
Chime of Opening|开锁音叉|213|wondrous|rare|0
Circlet of Blasting|爆破头环|214|wondrous|uncommon|0
Cloak of Arachnida|蜘蛛斗篷|214|wondrous|very rare|1
Cloak of Displacement|移位斗篷|214|wondrous|rare|1
Cloak of Elvenkind|精灵斗篷|214|wondrous|uncommon|1
Cloak of Protection|防护斗篷|214|wondrous|uncommon|1
Cloak of the Bat|蝙蝠斗篷|214|wondrous|rare|1
Cloak of the Manta Ray|蝠鲼斗篷|214|wondrous|uncommon|0
Crystal Ball|水晶球|214|wondrous|very rare|1
Cube of Force|力场立方|215|wondrous|rare|1
Cubic Gate|立方门|215|wondrous|legendary|0
Dagger of Venom|毒液匕首|215|weapon|rare|0
Dancing Sword|舞空剑|215|weapon|very rare|1
Decanter of Endless Water|无尽水壶|216|wondrous|uncommon|0
Deck of Illusions|幻象牌|216|wondrous|uncommon|0
Deck of Many Things|万象无常牌|216|wondrous|legendary|0
Defender|防御者|218|weapon|legendary|1
Demon Armor|恶魔甲|218|armor|very rare|1
Dimensional Shackles|次元镣铐|219|wondrous|rare|0
Dragon Scale Mail|龙鳞甲|219|armor|very rare|1
Dragon Slayer|屠龙者|219|weapon|rare|0
Dust of Disappearance|隐形粉|219|wondrous|uncommon|0
Dust of Dryness|干燥粉|219|wondrous|uncommon|0
Dust of Sneezing and Choking|喷嚏窒息粉|219|wondrous|uncommon|0
Dwarven Plate|矮人板甲|220|armor|very rare|0
Dwarven Thrower|矮人投锤|220|weapon|very rare|1
Efficient Quiver|便利箭袋|220|wondrous|uncommon|0
Efreeti Bottle|火巨灵瓶|220|wondrous|very rare|0
Elemental Gem|元素宝石|220|wondrous|uncommon|0
Elven Chain|精灵链甲|220|armor|rare|0
Eversmoking Bottle|无尽烟瓶|220|wondrous|uncommon|0
Eyes of Charming|魅惑眼镜|220|wondrous|uncommon|1
Eyes of Minute Seeing|微视眼镜|221|wondrous|uncommon|0
Eyes of the Eagle|鹰眼镜|221|wondrous|uncommon|1
Feather Token|羽毛符|221|wondrous|rare|0
Figurine of Wondrous Power|奇力雕像|221|wondrous|varies|0
Flame Tongue|火舌|223|weapon|rare|1
Folding Boat|折叠船|223|wondrous|rare|0
Frost Brand|霜印|223|weapon|very rare|1
Gauntlets of Ogre Power|食人魔力量护手|223|wondrous|uncommon|1
Gem of Brightness|光耀宝石|223|wondrous|uncommon|0
Gem of Seeing|视界宝石|223|wondrous|rare|1
Giant Slayer|巨人杀手|224|weapon|rare|0
Glamoured Studded Leather|幻饰镶钉皮甲|224|armor|rare|0
Gloves of Missile Snaring|捕弹手套|224|wondrous|uncommon|1
Gloves of Swimming and Climbing|游泳攀爬手套|224|wondrous|uncommon|1
Goggles of Night|夜视镜|224|wondrous|uncommon|0
Hammer of Thunderbolts|雷霆之锤|224|weapon|legendary|0
Handy Haversack|便利背囊|224|wondrous|rare|0
Hat of Disguise|伪装帽|225|wondrous|uncommon|1
Headband of Intellect|智力头带|225|wondrous|uncommon|1
Helm of Brilliance|光辉头盔|225|wondrous|very rare|1
Helm of Comprehending Languages|通晓语言头盔|225|wondrous|uncommon|0
Helm of Telepathy|心灵感应头盔|225|wondrous|uncommon|1
Helm of Teleportation|传送头盔|225|wondrous|rare|1
Holy Avenger|神圣复仇者|225|weapon|legendary|1
Horn of Blasting|爆鸣号角|226|wondrous|rare|0
Horn of Valhalla|英灵殿号角|226|wondrous|rare|0
Horseshoes of a Zephyr|西风马蹄铁|226|wondrous|very rare|0
Horseshoes of Speed|速度马蹄铁|226|wondrous|rare|0
Immovable Rod|不动权杖|226|rod|uncommon|0
Instant Fortress|瞬时要塞|226|wondrous|rare|0
Ioun Stone|艾恩石|227|wondrous|varies|1
Iron Bands of Binding|束缚铁箍|228|wondrous|rare|0
Iron Flask|铁瓶|228|wondrous|legendary|0
Javelin of Lightning|闪电标枪|228|weapon|uncommon|0
Lantern of Revealing|显形提灯|228|wondrous|uncommon|0
Luck Blade|幸运之刃|229|weapon|legendary|1
Mace of Disruption|瓦解锤|229|weapon|rare|1
Mace of Smiting|猛击锤|229|weapon|rare|0
Mace of Terror|恐惧锤|229|weapon|rare|1
Mantle of Spell Resistance|法术抗力披肩|229|wondrous|rare|1
Manual of Bodily Health|体魄手册|229|wondrous|very rare|0
Manual of Gainful Exercise|锻炼手册|229|wondrous|very rare|0
Manual of Golems|魔像手册|229|wondrous|very rare|0
Manual of Quickness of Action|敏捷手册|230|wondrous|very rare|0
Marvelous Pigments|神奇颜料|230|wondrous|very rare|0
Medallion of Thoughts|思想徽章|230|wondrous|uncommon|1
Mirror of Life Trapping|囚生镜|230|wondrous|very rare|0
Mithral Armor|秘银护甲|231|armor|uncommon|0
Necklace of Adaptation|适应项链|231|wondrous|uncommon|1
Necklace of Fireballs|火球项链|231|wondrous|rare|0
Necklace of Prayer Beads|祈祷珠项链|231|wondrous|rare|1
Nine Lives Stealer|九命窃贼|231|weapon|very rare|1
Oathbow|誓约弓|231|weapon|very rare|1
Oil of Etherealness|以太油|231|potion|rare|0
Oil of Sharpness|锋锐油|232|potion|very rare|0
Oil of Slipperiness|滑溜油|232|potion|uncommon|0
Pearl of Power|力量珍珠|232|wondrous|uncommon|1
Periapt of Health|健康护符坠|232|wondrous|uncommon|0
Periapt of Proof against Poison|防毒护符坠|232|wondrous|rare|0
Periapt of Wound Closure|愈合护符坠|232|wondrous|uncommon|1
Philter of Love|爱情灵药|232|potion|uncommon|0
Pipes of Haunting|惊魂笛|232|wondrous|uncommon|0
Pipes of the Sewers|鼠群笛|232|wondrous|uncommon|1
Plate Armor of Etherealness|以太板甲|233|armor|legendary|1
Portable Hole|便携洞|233|wondrous|rare|0
Potion of Animal Friendship|动物友谊药水|233|potion|uncommon|0
Potion of Clairvoyance|鹰眼药水|233|potion|rare|0
Potion of Climbing|攀爬药水|233|potion|common|0
Potion of Diminution|缩小药水|233|potion|rare|0
Potion of Flying|飞行药水|234|potion|very rare|0
Potion of Gaseous Form|气化药水|234|potion|rare|0
Potion of Giant Strength|巨人力量药水|234|potion|varies|0
Potion of Growth|变巨药水|234|potion|uncommon|0
Potion of Healing|治疗药水（魔法物品）|234|potion|varies|0
Potion of Heroism|英雄药水|234|potion|rare|0
Potion of Invisibility|隐形药水|234|potion|very rare|0
Potion of Mind Reading|读心药水|234|potion|rare|0
Potion of Poison|毒药水|234|potion|uncommon|0
Potion of Resistance|抗性药水|235|potion|uncommon|0
Potion of Speed|速度药水|235|potion|very rare|0
Potion of Water Breathing|水下呼吸药水|235|potion|uncommon|0
Restorative Ointment|复元药膏|235|wondrous|uncommon|0
Ring of Animal Influence|动物影响戒指|235|ring|rare|0
Ring of Djinni Summoning|风巨灵召唤戒指|235|ring|legendary|1
Ring of Elemental Command|元素号令戒指|235|ring|legendary|1
Ring of Evasion|闪避戒指|236|ring|rare|1
Ring of Feather Falling|羽落戒指|236|ring|rare|1
Ring of Free Action|自由行动戒指|236|ring|rare|1
Ring of Invisibility|隐形戒指|236|ring|legendary|1
Ring of Jumping|跳跃戒指|236|ring|uncommon|1
Ring of Mind Shielding|心灵防护戒指|236|ring|uncommon|1
Ring of Protection|防护戒指|237|ring|rare|1
Ring of Regeneration|再生戒指|237|ring|very rare|1
Ring of Resistance|抗性戒指|237|ring|rare|1
Ring of Shooting Stars|流星戒指|237|ring|very rare|1
Ring of Spell Storing|储法戒指|237|ring|rare|1
Ring of Spell Turning|法术反转戒指|237|ring|legendary|1
Ring of Swimming|游泳戒指|238|ring|uncommon|0
Ring of Telekinesis|心灵遥控戒指|238|ring|very rare|1
Ring of the Ram|公羊戒指|238|ring|rare|1
Ring of Three Wishes|三愿戒指|238|ring|legendary|0
Ring of Warmth|保暖戒指|238|ring|uncommon|1
Ring of Water Walking|水上行走戒指|238|ring|uncommon|0
Ring of X-ray Vision|透视戒指|238|ring|rare|1
Robe of Eyes|百眼法袍|238|wondrous|rare|1
Robe of Scintillating Colors|绚彩法袍|238|wondrous|very rare|1
Robe of Stars|群星法袍|239|wondrous|very rare|1
Robe of the Archmagi|大法师之袍|239|wondrous|legendary|1
Robe of Useful Items|百宝袍|239|wondrous|uncommon|0
Rod of Absorption|吸收权杖|239|rod|very rare|1
Rod of Alertness|警戒权杖|240|rod|very rare|1
Rod of Lordly Might|威权之杖|240|rod|legendary|1
Rod of Rulership|统治权杖|240|rod|rare|1
Rod of Security|避难权杖|241|rod|very rare|0
Rope of Climbing|攀爬绳|241|wondrous|uncommon|0
Rope of Entanglement|纠缠绳|241|wondrous|rare|0
Scarab of Protection|防护圣甲虫|241|wondrous|legendary|1
Scimitar of Speed|速度弯刀|241|weapon|very rare|1
Shield, +1, +2, or +3|加值盾|242|armor|uncommon|0
Shield of Missile Attraction|引弹盾|242|armor|rare|1
Slippers of Spider Climbing|蛛行便鞋|242|wondrous|uncommon|1
Sovereign Glue|万能胶|242|wondrous|legendary|0
Spell Scroll|法术卷轴|242|scroll|varies|0
Spellguard Shield|护法盾|242|armor|very rare|1
Sphere of Annihilation|毁灭法球|242|wondrous|legendary|0
Staff of Charming|魅惑法杖|243|staff|rare|1
Staff of Fire|火焰法杖|243|staff|very rare|1
Staff of Frost|冰霜法杖|243|staff|very rare|1
Staff of Healing|治疗法杖|243|staff|rare|1
Staff of Power|力量法杖|243|staff|very rare|1
Staff of Striking|打击法杖|244|staff|very rare|1
Staff of Swarming Insects|虫群法杖|244|staff|rare|1
Staff of the Magi|贤者法杖|244|staff|legendary|1
Staff of the Python|巨蟒法杖|245|staff|uncommon|1
Staff of the Woodlands|林地法杖|245|staff|rare|1
Staff of Thunder and Lightning|雷电法杖|245|staff|very rare|1
Staff of Withering|凋零法杖|246|staff|rare|1
Stone of Controlling Earth Elementals|土元素控制石|246|wondrous|rare|0
Stone of Good Luck (Luckstone)|好运石|246|wondrous|uncommon|1
Sun Blade|阳炎剑|246|weapon|rare|1
Sword of Life Stealing|窃命剑|246|weapon|rare|1
Sword of Sharpness|锋锐剑|246|weapon|very rare|1
Sword of Wounding|创伤剑|246|weapon|rare|1
Talisman of Pure Good|至善护符|247|wondrous|legendary|1
Talisman of the Sphere|法球护符|247|wondrous|legendary|1
Talisman of Ultimate Evil|极恶护符|247|wondrous|legendary|1
Tome of Clear Thought|清明之书|247|wondrous|very rare|0
Tome of Leadership and Influence|领袖之书|247|wondrous|very rare|0
Tome of Understanding|领悟之书|247|wondrous|very rare|0
Trident of Fish Command|驭鱼三叉戟|247|weapon|uncommon|1
Universal Solvent|万能溶剂|248|wondrous|legendary|0
Vicious Weapon|凶残武器|248|weapon|rare|0
Vorpal Sword|斩首剑|248|weapon|legendary|1
Wand of Binding|束缚魔杖|248|wand|rare|1
Wand of Enemy Detection|侦敌魔杖|248|wand|rare|1
Wand of Fear|恐惧魔杖|248|wand|rare|1
Wand of Fireballs|火球魔杖|248|wand|rare|1
Wand of Lightning Bolts|闪电魔杖|249|wand|rare|1
Wand of Magic Detection|侦测魔法魔杖|249|wand|uncommon|0
Wand of Magic Missiles|魔法飞弹魔杖|249|wand|uncommon|0
Wand of Paralysis|麻痹魔杖|249|wand|rare|1
Wand of Polymorph|变形魔杖|249|wand|very rare|1
Wand of Secrets|探秘魔杖|249|wand|uncommon|0
Wand of the War Mage, +1, +2, or +3|战法师魔杖|249|wand|uncommon|1
Wand of Web|蛛网魔杖|249|wand|uncommon|1
Wand of Wonder|奇迹魔杖|249|wand|rare|1
Weapon, +1, +2, or +3|加值武器|250|weapon|uncommon|0
Well of Many Worlds|万界之井|250|wondrous|legendary|0
Wind Fan|风扇|250|wondrous|uncommon|0
Winged Boots|飞翼靴|251|wondrous|uncommon|1
Wings of Flying|飞行之翼|251|wondrous|rare|1
Orb of Dragonkind|龙族宝珠|252|wondrous|artifact|1
`.trim();
