/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. See LICENSE and NOTICE.
SRD data and Chinese adaptations are CC BY 4.0. See NOTICE for attribution. */
// English | 中文 | lb | price
export const gear24 = `
Acid|强酸|1|25 GP
Alchemist's Fire|炼金火|1|50 GP
Ammunition|弹药||VARIES
Antitoxin|抗毒剂|0|50 GP
Arcane Focus|奥术法器||VARIES
Backpack|背包|5|2 GP
Ball Bearings|滚珠|2|1 GP
Barrel|木桶|70|2 GP
Basket|篮子|2|4 SP
Bedroll|铺盖|7|1 GP
Bell|铃铛|0|1 GP
Blanket|毛毯|3|5 SP
Block and Tackle|滑轮组|5|1 GP
Book|书籍|5|25 GP
Bottle, Glass|玻璃瓶|2|2 GP
Bucket|水桶|2|5 CP
Burglar's Pack|窃贼套组|42|16 GP
Caltrops|铁蒺藜|2|1 GP
Candle|蜡烛|0|1 CP
Case, Crossbow Bolt|弩矢盒|1|1 GP
Case, Map or Scroll|地图或卷轴匣|1|1 GP
Chain|铁链|10|5 GP
Chest|木箱|25|5 GP
Climber's Kit|攀爬套件|12|25 GP
Clothes, Fine|华服|6|15 GP
Clothes, Traveler's|旅行装|4|2 GP
Component Pouch|材料包|2|25 GP
Costume|戏服|4|5 GP
Crowbar|撬棍|5|2 GP
Diplomat's Pack|外交套组|39|39 GP
Druidic Focus|德鲁伊法器||VARIES
Dungeoneer's Pack|地城套组|55|12 GP
Entertainer's Pack|艺人套组|58.5|40 GP
Explorer's Pack|探险套组|55|10 GP
Flask|水壶|1|2 CP
Grappling Hook|抓钩|4|2 GP
Healer's Kit|医疗包|3|5 GP
Holy Symbol|圣徽||VARIES
Holy Water|圣水|1|25 GP
Hunting Trap|捕兽夹|25|5 GP
Ink|墨水|0|10 GP
Ink Pen|墨水笔|0|2 CP
Jug|陶壶|4|2 CP
Ladder|梯子|25|1 SP
Lamp|油灯|1|5 SP
Lantern, Bullseye|聚光提灯|2|10 GP
Lantern, Hooded|遮光提灯|2|5 GP
Lock|锁|1|10 GP
Magnifying Glass|放大镜|0|100 GP
Manacles|镣铐|6|2 GP
Map|地图|0|1 GP
Mirror|镜子|0.5|5 GP
Net|捕网|3|1 GP
Oil|灯油|1|1 SP
Paper|纸张|0|2 SP
Parchment|羊皮纸|0|1 SP
Perfume|香水|0|5 GP
Poison, Basic|基础毒药|0|100 GP
Pole|长杆|7|5 CP
Pot, Iron|铁锅|10|2 GP
Potion of Healing|治疗药水|0.5|50 GP
Pouch|腰包|1|5 SP
Priest's Pack|祭司套组|29|33 GP
Quiver|箭袋|1|1 GP
Ram, Portable|携带式破门锤|35|4 GP
Rations|口粮|2|5 SP
Robe|长袍|4|1 GP
Rope|绳索|5|1 GP
Sack|麻袋|0.5|1 CP
Scholar's Pack|学者套组|22|40 GP
Shovel|铲子|5|2 GP
Signal Whistle|哨子|0|5 CP
Spell Scroll (Cantrip)|法术卷轴（戏法）|0|30 GP
Spell Scroll (Level 1)|法术卷轴（一环）|0|50 GP
Spikes, Iron|铁钉|5|1 GP
Spyglass|望远镜|1|1,000 GP
String|细绳|0|1 SP
Tent|帐篷|20|2 GP
Tinderbox|火绒盒|1|5 SP
Torch|火把|1|1 CP
Vial|小瓶|0|1 GP
Waterskin|水袋|5|2 SP
`.trim();
// English | 中文 | page | level | school | classes | casting time | range | components | duration | ritual | 中文用途
export const spells24 = `
Acid Arrow|酸箭术|107|2|evocation|Wizard|Action|90 feet|V,S,M|Instantaneous|0|酸箭命中后持续腐蚀
Acid Splash|酸液飞溅|107|0|evocation|Sorcerer,Wizard|Action|60 feet|V,S|Instantaneous|0|泼洒酸液
Aid|援助术|107|2|abjuration|Bard,Cleric,Druid,Paladin,Ranger|Action|30 feet|V,S,M|8 hours|0|增加当前与最大生命值
Alarm|警报术|107|1|abjuration|Ranger,Wizard|1 minute or Ritual|30 feet|V,S,M|8 hours|1|在区域内布置警戒
Alter Self|变身术|107|2|transmutation|Sorcerer,Wizard|Action|Self|V,S|Concentration, up to 1 hour|0|改变外形或获得适应能力
Animal Friendship|动物友谊|107|1|enchantment|Bard,Druid,Ranger|Action|30 feet|V,S,M|24 hours|0|安抚野兽
Animal Messenger|动物信使|108|2|enchantment|Bard,Druid,Ranger|Action or Ritual|30 feet|V,S,M|24 hours|1|请小动物传递消息
Animal Shapes|动物形态|108|8|transmutation|Druid|Action|30 feet|V,S|24 hours|0|将自愿目标变成野兽
Animate Dead|操纵死尸|108|3|necromancy|Cleric,Wizard|1 minute|10 feet|V,S,M|Instantaneous|0|驱使骷髅或僵尸
Animate Objects|活化物件|108|5|transmutation|Bard,Sorcerer,Wizard|Action|120 feet|V,S|Concentration, up to 1 minute|0|使物件活动并受命战斗
Antimagic Field|反魔法场|109|8|abjuration|Cleric,Wizard|Action|Self|V,S,M|Concentration, up to 1 hour|0|抑制区域内的魔法
Antipathy/Sympathy|嫌恶术／同情术|109|8|enchantment|Bard,Druid,Wizard|1 hour|60 feet|V,S,M|10 days|0|使特定生物趋近或回避
Antilife Shell|反生命力护罩|109|5|abjuration|Druid|Action|Self|V,S|Concentration, up to 1 hour|0|阻挡活物靠近
Arcane Eye|秘法眼|110|4|divination|Wizard|Action|30 feet|V,S,M|Concentration, up to 1 hour|0|遥控隐形眼睛观察
Arcane Hand|奥术之手|110|5|evocation|Sorcerer,Wizard|Action|120 feet|V,S,M|Concentration, up to 1 minute|0|以巨大魔法手掌攻击或操控
Arcane Lock|秘法锁|110|2|abjuration|Wizard|Action|Touch|V,S,M|Until dispelled|0|封锁门窗容器
Arcane Sword|奥术之剑|110|7|evocation|Bard,Wizard|Action|90 feet|V,S,M|Concentration, up to 1 minute|0|召出力场剑
Arcanist's Magic Aura|奥术师的魔法灵光|110|2|illusion|Wizard|Action|Touch|V,S,M|24 hours|0|隐瞒魔法灵光或生物类型
Astral Projection|星界投射|111|9|necromancy|Cleric,Warlock,Wizard|1 hour|10 feet|V,S,M|Until dispelled|0|让灵体前往星界
Augury|卜筮术|111|2|divination|Cleric,Druid,Wizard|1 minute or Ritual|Self|V,S,M|Instantaneous|1|占测近期行动吉凶
Aura of Life|生命灵光|111|4|abjuration|Cleric,Paladin|Action|Self|V|Concentration, up to 10 minutes|0|抵御暗蚀并援救濒死盟友
Awaken|启蒙术|111|5|transmutation|Bard,Druid|8 hours|Touch|V,S,M|Instantaneous|0|赋予动植物智慧
Bane|灾祸术|112|1|enchantment|Bard,Cleric,Warlock|Action|30 feet|V,S,M|Concentration, up to 1 minute|0|削弱攻击与豁免
Banishment|放逐术|112|4|abjuration|Cleric,Paladin,Sorcerer,Warlock,Wizard|Action|30 feet|V,S,M|Concentration, up to 1 minute|0|将目标暂逐异界
Barkskin|树肤术|112|2|transmutation|Druid,Ranger|Bonus Action|Touch|V,S,M|1 hour|0|强化皮肤防护
Beacon of Hope|希望信标|112|3|abjuration|Cleric|Action|30 feet|V,S|Concentration, up to 1 minute|0|强化治疗和部分豁免
Befuddlement|惑乱心智|112|8|enchantment|Bard,Druid,Warlock,Wizard|Action|150 feet|V,S,M|Instantaneous|0|干扰施法与思维
Bestow Curse|降咒|112|3|necromancy|Bard,Cleric,Wizard|Action|Touch|V,S|Concentration, up to 1 minute|0|触碰并施加诅咒
Black Tentacles|黑触手|113|4|conjuration|Wizard|Action|90 feet|V,S,M|Concentration, up to 1 minute|0|以触手束缚并伤害敌人
Blade Barrier|剑刃屏障|113|6|evocation|Cleric|Action|90 feet|V,S|Concentration, up to 10 minutes|0|竖起旋转刃墙
Bless|祝福术|113|1|enchantment|Cleric,Paladin|Action|30 feet|V,S,M|Concentration, up to 1 minute|0|强化攻击与豁免
Blight|枯萎术|113|4|necromancy|Druid,Sorcerer,Warlock,Wizard|Action|30 feet|V,S|Instantaneous|0|汲取生命力
Blindness/Deafness|目盲术／耳聋术|113|2|transmutation|Bard,Cleric,Sorcerer,Wizard|Action|120 feet|V|1 minute|0|暂时剥夺视觉或听觉
Blink|闪现术|113|3|transmutation|Sorcerer,Wizard|Action|Self|V,S|1 minute|0|间歇进入以太位面
Blur|朦胧术|114|2|illusion|Sorcerer,Wizard|Action|Self|V|Concentration, up to 1 minute|0|模糊轮廓干扰攻击
Burning Hands|燃烧之手|114|1|evocation|Sorcerer,Wizard|Action|Self|V,S|Instantaneous|0|扇形喷火
Call Lightning|召雷术|114|3|conjuration|Druid|Action|120 feet|V,S|Concentration, up to 10 minutes|0|引落雷电
Calm Emotions|安定心神|114|2|enchantment|Bard,Cleric|Action|60 feet|V,S|Concentration, up to 1 minute|0|平息强烈情绪
Chain Lightning|连环闪电|114|6|evocation|Sorcerer,Wizard|Action|150 feet|V,S,M|Instantaneous|0|闪电从一个目标跃向其他目标
Charm Monster|魅惑怪物|114|4|enchantment|Bard,Druid,Sorcerer,Warlock,Wizard|Action|30 feet|V,S|1 hour|0|魅惑生物
Charm Person|魅惑人类|115|1|enchantment|Bard,Druid,Sorcerer,Warlock,Wizard|Action|30 feet|V,S|1 hour|0|魅惑类人生物
Chill Touch|冻寒之触|115|0|necromancy|Sorcerer,Warlock,Wizard|Action|Touch|V,S|Instantaneous|0|近战暗蚀并阻止恢复生命
Chromatic Orb|繁彩球|115|1|evocation|Sorcerer,Wizard|Action|90 feet|V,S,M|Instantaneous|0|发射可选伤害类型的法球
Circle of Death|死亡法阵|115|6|necromancy|Sorcerer,Warlock,Wizard|Action|150 feet|V,S,M|Instantaneous|0|大范围释放暗蚀能量
Clairvoyance|锐耳术／鹰眼术|115|3|divination|Bard,Cleric,Sorcerer,Wizard|10 minutes|1 mile|V,S,M|Concentration, up to 10 minutes|0|在远处设置感官探点
Clone|克隆术|115|8|necromancy|Wizard|1 hour|Touch|V,S,M|Instantaneous|0|培育备用肉身
Cloudkill|死云术|116|5|conjuration|Sorcerer,Wizard|Action|120 feet|V,S|Concentration, up to 10 minutes|0|制造移动毒雾
Color Spray|七彩喷射|116|1|illusion|Bard,Sorcerer,Wizard|Action|Self|V,S,M|Instantaneous|0|闪光致盲
Command|命令术|116|1|enchantment|Bard,Cleric,Paladin|Action|60 feet|V|Instantaneous|0|下达简短命令
Commune|通神术|116|5|divination|Cleric|1 minute or Ritual|Self|V,S,M|1 minute|1|向神明提问
Commune with Nature|自然感应|116|5|divination|Druid,Ranger|1 minute or Ritual|Self|V,S|Instantaneous|1|感知周边自然环境
Comprehend Languages|通晓语言|117|1|divination|Bard,Sorcerer,Warlock,Wizard|Action or Ritual|Self|V,S,M|1 hour|1|理解陌生语言
Compulsion|强迫术|117|4|enchantment|Bard|Action|30 feet|V,S|Concentration, up to 1 minute|0|强迫生物朝指定方向移动
Cone of Cold|寒冰锥|117|5|evocation|Druid,Sorcerer,Wizard|Action|Self|V,S,M|Instantaneous|0|锥形寒气
Confusion|困惑术|117|4|enchantment|Bard,Druid,Sorcerer,Wizard|Action|90 feet|V,S,M|Concentration, up to 1 minute|0|使目标行动混乱
Conjure Animals|召唤动物|117|3|conjuration|Druid,Ranger|Action|60 feet|V,S|Concentration, up to 10 minutes|0|召唤兽群形态的灵体区域
Conjure Celestial|召唤天界生物|118|7|conjuration|Cleric|Action|90 feet|V,S|Concentration, up to 10 minutes|0|召来天界力量
Conjure Elemental|召唤元素生物|118|5|conjuration|Druid,Wizard|Action|60 feet|V,S|Concentration, up to 10 minutes|0|召唤元素灵体限制敌人
Conjure Fey|召唤精类生物|118|6|conjuration|Druid|Action|60 feet|V,S|Concentration, up to 10 minutes|0|召来精类力量
Conjure Minor Elementals|召唤次级元素生物|118|4|conjuration|Druid,Wizard|Action|Self|V,S|Concentration, up to 10 minutes|0|唤来次级元素
Conjure Woodland Beings|召唤林地生物|118|4|conjuration|Druid,Ranger|Action|Self|V,S|Concentration, up to 10 minutes|0|借林地精魂作战
Contact Other Plane|异界探知|119|5|divination|Warlock,Wizard|1 minute or Ritual|Self|V|1 minute|1|向异界存在提问
Contagion|传染术|119|5|necromancy|Cleric,Druid|Action|Touch|V,S|7 days|0|触碰并传播疾病
Contingency|触发术|119|6|abjuration|Wizard|10 minutes|Self|V,S,M|10 days|0|预设条件触发另一法术
Continual Flame|不灭明焰|119|2|evocation|Cleric,Druid,Wizard|Action|Touch|V,S,M|Until dispelled|0|产生持久的无热火焰
Control Water|操控水体|119|4|transmutation|Cleric,Druid,Wizard|Action|300 feet|V,S,M|Concentration, up to 10 minutes|0|操纵大范围水体
Control Weather|操控天气|120|8|transmutation|Cleric,Druid,Wizard|10 minutes|Self|V,S,M|Concentration, up to 8 hours|0|改变当地天气
Counterspell|法术反制|120|3|abjuration|Sorcerer,Warlock,Wizard|Reaction|60 feet|S|Instantaneous|0|干扰正在施放的法术
Create Food and Water|造粮术|120|3|conjuration|Cleric,Paladin|Action|30 feet|V,S|Instantaneous|0|创造食物和饮水
Create or Destroy Water|造水术／枯水术|121|1|transmutation|Cleric,Druid|Action|30 feet|V,S,M|Instantaneous|0|创造或移除水
Create Undead|创造不死生物|121|6|necromancy|Cleric,Warlock,Wizard|1 minute|10 feet|V,S,M|Instantaneous|0|唤起强大的不死生物
Creation|造物术|121|5|illusion|Sorcerer,Wizard|1 minute|30 feet|V,S,M|Special|0|以魔法塑造临时物件
Cure Wounds|疗伤术|121|1|abjuration|Bard,Cleric,Druid,Paladin,Ranger|Action|Touch|V,S|Instantaneous|0|触碰恢复2d8＋施法属性调整值生命
Dancing Lights|舞光术|121|0|illusion|Bard,Sorcerer,Wizard|Action|120 feet|V,S,M|Concentration, up to 1 minute|0|操控数团微光
Darkness|黑暗术|122|2|evocation|Sorcerer,Warlock,Wizard|Action|60 feet|V,M|Concentration, up to 10 minutes|0|制造魔法黑暗
Darkvision|黑暗视觉|122|2|transmutation|Druid,Ranger,Sorcerer,Wizard|Action|Touch|V,S,M|8 hours|0|赋予黑暗视觉
Daylight|昼明术|122|3|evocation|Cleric,Druid,Paladin,Ranger,Sorcerer|Action|60 feet|V,S|1 hour|0|产生大范围强光
Death Ward|防死结界|122|4|abjuration|Cleric,Paladin|Action|Touch|V,S|8 hours|0|抵挡一次致命打击
Delayed Blast Fireball|延迟爆裂火球|122|7|evocation|Sorcerer,Wizard|Action|150 feet|V,S,M|Concentration, up to 1 minute|0|延迟引爆并积蓄威力
Demiplane|半位面|122|8|conjuration|Sorcerer,Warlock,Wizard|Action|60 feet|S|1 hour|0|开启通往半位面的门
Detect Evil and Good|侦测善恶|123|1|divination|Cleric,Paladin|Action|Self|V,S|Concentration, up to 10 minutes|0|感知特定超自然生物
Detect Magic|侦测魔法|123|1|divination|Bard,Cleric,Druid,Paladin,Ranger,Sorcerer,Warlock,Wizard|Action or Ritual|Self|V,S|Concentration, up to 10 minutes|1|侦测周围魔法
Detect Poison and Disease|侦测毒性与疾病|123|1|divination|Cleric,Druid,Paladin,Ranger|Action or Ritual|Self|V,S,M|Concentration, up to 10 minutes|1|感知毒素与疾病
Detect Thoughts|侦测思想|123|2|divination|Bard,Sorcerer,Wizard|Action|Self|V,S,M|Concentration, up to 1 minute|0|读取心念
Dimension Door|任意门|123|4|conjuration|Bard,Sorcerer,Warlock,Wizard|Action|500 feet|V|Instantaneous|0|短距传送并可携带同伴
Disguise Self|易容术|124|1|illusion|Bard,Sorcerer,Wizard|Action|Self|V,S|1 hour|0|以幻象改变外貌
Disintegrate|解离术|124|6|transmutation|Sorcerer,Wizard|Action|60 feet|V,S,M|Instantaneous|0|射线造成强力破坏
Dispel Evil and Good|反制善恶|124|5|abjuration|Cleric,Paladin|Action|Self|V,S,M|Concentration, up to 1 minute|0|防护并驱除异界影响
Dispel Magic|解除魔法|124|3|abjuration|Bard,Cleric,Druid,Paladin,Ranger,Sorcerer,Warlock,Wizard|Action|120 feet|V,S|Instantaneous|0|终止法术效果
Dissonant Whispers|不谐低语|124|1|enchantment|Bard|Action|60 feet|V|Instantaneous|0|耳语造成心灵伤害并迫使远离
Divination|预言术|125|4|divination|Cleric,Druid,Wizard|Action or Ritual|Self|V,S,M|Instantaneous|1|获得关于未来行动的指引
Divine Favor|神恩术|125|1|transmutation|Paladin|Bonus Action|Self|V,S|1 minute|0|武器攻击附加光耀
Divine Smite|至圣斩|125|1|evocation|Paladin|Bonus Action|Self|V|Instantaneous|0|近战命中附加光耀
Divine Word|圣言术|125|7|evocation|Cleric|Bonus Action|30 feet|V|Instantaneous|0|以神言打击虚弱敌人
Dominate Beast|支配野兽|125|4|enchantment|Druid,Ranger,Sorcerer|Action|60 feet|V,S|Concentration, up to 1 minute|0|控制野兽
Dominate Monster|支配怪物|125|8|enchantment|Bard,Sorcerer,Warlock,Wizard|Action|60 feet|V,S|Concentration, up to 1 hour|0|控制生物
Dominate Person|支配人类|126|5|enchantment|Bard,Sorcerer,Wizard|Action|60 feet|V,S|Concentration, up to 1 minute|0|控制类人生物
Dragon's Breath|龙息术|126|2|transmutation|Sorcerer,Wizard|Bonus Action|Touch|V,S,M|Concentration, up to 1 minute|0|赋予元素吐息
Dream|托梦术|126|5|illusion|Bard,Warlock,Wizard|1 minute|Special|V,S,M|8 hours|0|进入梦境传讯或侵扰
Druidcraft|德鲁伊伎俩|126|0|transmutation|Druid|Action|30 feet|V,S|Instantaneous|0|施展细微自然效果
Earthquake|地震术|127|8|transmutation|Cleric,Druid,Sorcerer|Action|500 feet|V,S,M|Concentration, up to 1 minute|0|撼动大地与建筑
Eldritch Blast|魔能爆|127|0|evocation|Warlock|Action|120 feet|V,S|Instantaneous|0|发射力场射线
Elementalism|元素伎俩|127|0|transmutation|Druid,Sorcerer,Wizard|Action|30 feet|V,S|Instantaneous|0|操控微量元素
Enhance Ability|强化属性|127|2|transmutation|Bard,Cleric,Druid,Ranger,Sorcerer,Wizard|Action|Touch|V,S,M|Concentration, up to 1 hour|0|强化一种属性的检定
Enlarge/Reduce|变巨术／缩小术|127|2|transmutation|Bard,Druid,Sorcerer,Wizard|Action|30 feet|V,S,M|Concentration, up to 1 minute|0|改变目标体型
Ensnaring Strike|束缚打击|128|1|conjuration|Ranger|Bonus Action|Self|V|Concentration, up to 1 minute|0|命中时以藤蔓缠绕
Entangle|纠缠术|128|1|conjuration|Druid,Ranger|Action|90 feet|V,S|Concentration, up to 1 minute|0|使植物纠缠区域内生物
Enthrall|注目术|128|2|enchantment|Bard,Warlock|Action|60 feet|V,S|Concentration, up to 1 minute|0|吸引注意力
Etherealness|以太化|128|7|conjuration|Bard,Cleric,Sorcerer,Warlock,Wizard|Action|Self|V,S|Up to 8 hours|0|进入以太位面
Expeditious Retreat|脚底抹油|129|1|transmutation|Sorcerer,Warlock,Wizard|Bonus Action|Self|V,S|Concentration, up to 10 minutes|0|以附赠动作疾走
Eyebite|凝视术|129|6|necromancy|Bard,Sorcerer,Warlock,Wizard|Action|Self|V,S|Concentration, up to 1 minute|0|以目光施加负面效果
Fabricate|鬼斧神工|129|4|transmutation|Wizard|10 minutes|120 feet|V,S|Instantaneous|0|将原料制成物品
Faerie Fire|妖火|129|1|evocation|Bard,Druid|Action|60 feet|V|Concentration, up to 1 minute|0|勾勒轮廓使目标易受攻击
Faithful Hound|忠诚猎犬|129|4|conjuration|Wizard|Action|30 feet|V,S,M|8 hours|0|召出隐形守卫
False Life|虚假生命|129|1|necromancy|Sorcerer,Wizard|Action|Self|V,S,M|Instantaneous|0|获得临时生命
Fear|恐惧术|130|3|illusion|Bard,Sorcerer,Warlock,Wizard|Action|Self|V,S,M|Concentration, up to 1 minute|0|使目标恐慌逃散
Feather Fall|羽落术|130|1|transmutation|Bard,Sorcerer,Wizard|Reaction|60 feet|V,M|1 minute|0|减缓下落
Find Familiar|寻获魔宠|130|1|conjuration|Wizard|1 hour or Ritual|10 feet|V,S,M|Instantaneous|1|获得魔宠伙伴
Find Steed|寻获坐骑|130|2|conjuration|Paladin|Action|30 feet|V,S|Instantaneous|0|召来魔法坐骑
Find Traps|寻找陷阱|131|2|divination|Cleric,Druid,Ranger|Action|120 feet|V,S|Instantaneous|0|感知附近陷阱
Finger of Death|死亡一指|131|7|necromancy|Sorcerer,Warlock,Wizard|Action|60 feet|V,S|Instantaneous|0|以暗蚀重创目标
Fireball|火球术|131|3|evocation|Sorcerer,Wizard|Action|150 feet|V,S,M|Instantaneous|0|释放半径20尺的烈焰爆炸，基础8d6火焰
Find the Path|寻路术|131|6|divination|Bard,Cleric,Druid|1 minute|Self|V,S,M|Concentration, up to 1 day|0|指引通往熟悉地点的路线
Fire Bolt|火焰箭|132|0|evocation|Sorcerer,Wizard|Action|120 feet|V,S|Instantaneous|0|发射火焰
Fire Shield|火焰护盾|132|4|evocation|Druid,Sorcerer,Wizard|Action|Self|V,S,M|10 minutes|0|异温护盾反击近敌
Fire Storm|火焰风暴|132|7|evocation|Cleric,Druid,Sorcerer|Action|150 feet|V,S|Instantaneous|0|在多处区域降下火焰
Flame Blade|火焰刀|132|2|evocation|Druid,Sorcerer|Bonus Action|Self|V,S,M|Concentration, up to 10 minutes|0|以火焰形成近战刀刃
Flame Strike|焰击术|132|5|evocation|Cleric|Action|60 feet|V,S,M|Instantaneous|0|降下火焰与光耀
Flaming Sphere|炽焰法球|132|2|conjuration|Druid,Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 minute|0|操纵移动火球
Flesh to Stone|石化术|133|6|transmutation|Druid,Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 minute|0|逐步将目标石化
Floating Disk|浮空碟|133|1|conjuration|Wizard|Action or Ritual|30 feet|V,S,M|1 hour|1|召出载物浮盘
Fly|飞行术|133|3|transmutation|Sorcerer,Warlock,Wizard|Action|Touch|V,S,M|Concentration, up to 10 minutes|0|赋予飞行速度
Fog Cloud|云雾术|133|1|conjuration|Druid,Ranger,Sorcerer,Wizard|Action|120 feet|V,S|Concentration, up to 1 hour|0|制造浓雾
Forbiddance|禁制术|133|6|abjuration|Cleric|10 minutes or Ritual|Touch|V,S,M|1 day|1|阻止区域内的传送
Forcecage|力场监牢|134|7|evocation|Bard,Warlock,Wizard|Action|100 feet|V,S,M|Concentration, up to 1 hour|0|以力场困住目标
Foresight|预知术|134|9|divination|Bard,Druid,Warlock,Wizard|1 minute|Touch|V,S,M|8 hours|0|预见危险
Freedom of Movement|行动自如|134|4|abjuration|Bard,Cleric,Druid,Ranger|Action|Touch|V,S,M|1 hour|0|使移动免受多种限制
Freezing Sphere|冰封法球|134|6|evocation|Sorcerer,Wizard|Action|300 feet|V,S,M|Instantaneous|0|释放大范围寒气
Gaseous Form|气化形体|134|3|transmutation|Sorcerer,Warlock,Wizard|Action|Touch|V,S,M|Concentration, up to 1 hour|0|化为雾气移动
Gate|异界之门|135|9|conjuration|Cleric,Sorcerer,Warlock,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 minute|0|打开位面传送门
Geas|指使术|135|5|enchantment|Bard,Cleric,Druid,Paladin,Wizard|1 minute|60 feet|V|30 days|0|以魔法约束行为
Gentle Repose|温和遗体|135|2|necromancy|Cleric,Paladin,Wizard|Action or Ritual|Touch|V,S,M|10 days|1|延缓尸体腐坏
Giant Insect|巨虫术|135|4|conjuration|Druid|Action|60 feet|V,S|Concentration, up to 10 minutes|0|召唤巨型昆虫
Glibness|巧言术|136|8|enchantment|Bard,Warlock|Action|Self|V|1 hour|0|强化魅力表现
Globe of Invulnerability|法术无效结界|136|6|abjuration|Sorcerer,Wizard|Action|Self|V,S,M|Concentration, up to 1 minute|0|阻挡低环法术
Glyph of Warding|守卫刻文|136|3|abjuration|Bard,Cleric,Wizard|1 hour|Touch|V,S,M|Until dispelled or triggered|0|设置触发式魔法刻文
Goodberry|神莓术|137|1|conjuration|Druid,Ranger|Action|Self|V,S,M|24 hours|0|制作可食用的治疗浆果
Grease|油腻术|137|1|conjuration|Sorcerer,Wizard|Action|60 feet|V,S,M|1 minute|0|制造湿滑地面
Greater Invisibility|高等隐形术|137|4|illusion|Bard,Sorcerer,Wizard|Action|Touch|V,S|Concentration, up to 1 minute|0|攻击或施法后仍可隐形
Greater Restoration|高等复原术|137|5|abjuration|Bard,Cleric,Druid,Paladin,Ranger|Action|Touch|V,S,M|Instantaneous|0|解除强力负面效果
Guardian of Faith|信仰守卫|137|4|conjuration|Cleric|Action|30 feet|V|8 hours|0|召来定点守卫
Guards and Wards|机关结界|137|6|abjuration|Bard,Wizard|1 hour|Touch|V,S,M|24 hours|0|为建筑设置魔法防护
Guidance|神导术|138|0|divination|Cleric,Druid|Action|Touch|V,S|Concentration, up to 1 minute|0|强化属性检定
Guiding Bolt|曳光弹|138|1|evocation|Cleric|Action|120 feet|V,S|1 round|0|光耀攻击并引导下一击
Gust of Wind|造风术|138|2|evocation|Druid,Ranger,Sorcerer,Wizard|Action|Self|V,S,M|Concentration, up to 1 minute|0|线形强风推离目标
Hallow|圣居术|138|5|abjuration|Cleric|24 hours|Touch|V,S,M|Until dispelled|0|祝圣或亵渎区域
Hallucinatory Terrain|幻景地形|139|4|illusion|Bard,Druid,Warlock,Wizard|10 minutes|300 feet|V,S,M|24 hours|0|伪造自然地形
Harm|重伤术|139|6|necromancy|Cleric|Action|60 feet|V,S|Instantaneous|0|以暗蚀削减生命
Haste|加速术|139|3|transmutation|Sorcerer,Wizard|Action|30 feet|V,S,M|Concentration, up to 1 minute|0|提高速度与防护并增加受限动作
Heal|医疗术|139|6|abjuration|Cleric,Druid|Action|60 feet|V,S|Instantaneous|0|强效单体治疗
Healing Word|治愈真言|139|1|abjuration|Bard,Cleric,Druid|Bonus Action|60 feet|V|Instantaneous|0|远距恢复2d4＋施法属性调整值生命
Heat Metal|灼热金属|139|2|transmutation|Bard,Druid|Action|60 feet|V,S,M|Concentration, up to 1 minute|0|加热金属物件
Hellish Rebuke|炼狱叱喝|140|1|evocation|Warlock|Reaction|60 feet|V,S|Instantaneous|0|受伤后以火焰反击
Heroes' Feast|英雄宴|140|6|conjuration|Bard,Cleric,Druid|10 minutes|Self|V,S,M|Instantaneous|0|宴饮后强化生存能力
Heroism|英雄气概|140|1|enchantment|Bard,Paladin|Action|Touch|V,S|Concentration, up to 1 minute|0|抵御恐慌并获得临时生命
Hex|脆弱诅咒|140|1|enchantment|Warlock|Bonus Action|90 feet|V,S,M|Concentration, up to 1 hour|0|诅咒并附加暗蚀
Hideous Laughter|狂笑术|140|1|enchantment|Bard,Warlock,Wizard|Action|30 feet|V,S,M|Concentration, up to 1 minute|0|使目标狂笑倒地
Hold Monster|定身怪物|140|5|enchantment|Bard,Sorcerer,Warlock,Wizard|Action|90 feet|V,S,M|Concentration, up to 1 minute|0|麻痹生物
Hold Person|定身人类|141|2|enchantment|Bard,Cleric,Druid,Sorcerer,Warlock,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 minute|0|麻痹类人生物
Holy Aura|神圣灵光|141|8|abjuration|Cleric|Action|Self|V,S,M|Concentration, up to 1 minute|0|以圣光守护盟友
Hunter's Mark|猎人印记|141|1|divination|Ranger|Bonus Action|90 feet|V|Concentration, up to 1 hour|0|标记猎物以追踪和增伤
Hypnotic Pattern|催眠图纹|141|3|illusion|Bard,Sorcerer,Warlock,Wizard|Action|120 feet|S,M|Concentration, up to 1 minute|0|以幻纹迷惑群体
Ice Knife|冰刃术|141|1|conjuration|Druid,Sorcerer,Wizard|Action|60 feet|S,M|Instantaneous|0|投出会爆裂的冰刃
Ice Storm|冰雹暴|141|4|evocation|Druid,Sorcerer,Wizard|Action|300 feet|V,S,M|Instantaneous|0|冰雹造成伤害并妨碍移动
Identify|鉴定术|142|1|divination|Bard,Wizard|1 minute or Ritual|Touch|V,S,M|Instantaneous|1|辨识物件魔法
Illusory Script|迷幻手稿|142|1|illusion|Bard,Warlock,Wizard|1 minute or Ritual|Touch|S,M|10 days|1|隐藏文字真意
Imprisonment|禁锢术|142|9|abjuration|Warlock,Wizard|1 minute|30 feet|V,S,M|Until dispelled|0|长期封禁目标
Incendiary Cloud|焚云术|142|8|conjuration|Druid,Sorcerer,Wizard|Action|150 feet|V,S|Concentration, up to 1 minute|0|制造翻滚火云
Inflict Wounds|致伤术|143|1|necromancy|Cleric|Action|Touch|V,S|Instantaneous|0|触碰造成暗蚀
Insect Plague|虫群疫灾|143|5|conjuration|Cleric,Druid,Sorcerer|Action|300 feet|V,S,M|Concentration, up to 10 minutes|0|召来噬咬虫群
Instant Summons|即时召回|143|6|conjuration|Wizard|1 minute or Ritual|Touch|V,S,M|Until dispelled|1|标记并召回物件
Irresistible Dance|不可抗拒之舞|143|6|enchantment|Bard,Wizard|Action|30 feet|V|Concentration, up to 1 minute|0|迫使目标起舞
Invisibility|隐形术|143|2|illusion|Bard,Sorcerer,Warlock,Wizard|Action|Touch|V,S,M|Concentration, up to 1 hour|0|使目标隐形
Jump|跳跃术|143|1|transmutation|Druid,Ranger,Sorcerer,Wizard|Bonus Action|Touch|V,S,M|1 minute|0|增强跳跃能力
Knock|敲击术|143|2|transmutation|Bard,Sorcerer,Wizard|Action|60 feet|V|Instantaneous|0|开启封闭物件
Legend Lore|通晓传奇|144|5|divination|Bard,Cleric,Wizard|10 minutes|Self|V,S,M|Instantaneous|0|获取传奇事物的知识
Lesser Restoration|次级复原术|144|2|abjuration|Bard,Cleric,Druid,Paladin,Ranger|Bonus Action|Touch|V,S|Instantaneous|0|解除部分异常状态
Levitate|浮空术|144|2|transmutation|Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 10 minutes|0|垂直升降目标
Light|光亮术|144|0|evocation|Bard,Cleric,Sorcerer,Wizard|Action|Touch|V,M|1 hour|0|令物件发光
Lightning Bolt|闪电束|144|3|evocation|Sorcerer,Wizard|Action|Self|V,S,M|Instantaneous|0|直线释放闪电
Locate Animals or Plants|定位动植物|144|2|divination|Bard,Druid,Ranger|Action or Ritual|Self|V,S,M|Instantaneous|1|寻找特定动植物
Locate Creature|定位生物|145|4|divination|Bard,Cleric,Druid,Paladin,Ranger,Wizard|Action|Self|V,S,M|Concentration, up to 1 hour|0|寻找熟悉生物
Locate Object|定位物件|145|2|divination|Bard,Cleric,Druid,Paladin,Ranger,Wizard|Action|Self|V,S,M|Concentration, up to 10 minutes|0|寻找特定物件
Longstrider|大步奔行|145|1|transmutation|Bard,Druid,Ranger,Wizard|Action|Touch|V,S,M|1 hour|0|提高步行速度
Mage Armor|法师护甲|145|1|abjuration|Sorcerer,Wizard|Action|Touch|V,S,M|8 hours|0|无甲时，基础AC为13加敏捷调整值
Mage Hand|法师之手|145|0|conjuration|Bard,Sorcerer,Warlock,Wizard|Action|30 feet|V,S|1 minute|0|遥控魔法手掌操作物件
Magic Circle|防护法阵|145|3|abjuration|Cleric,Paladin,Warlock,Wizard|1 minute|10 feet|V,S,M|1 hour|0|隔绝特定类型生物
Magic Jar|魔魂壶|146|6|necromancy|Wizard|1 minute|Self|V,S,M|Until dispelled|0|将灵魂寄于容器
Magic Missile|魔法飞弹|146|1|evocation|Sorcerer,Wizard|Action|120 feet|V,S|Instantaneous|0|三枚必中的力场飞弹，每枚1d4+1
Magic Mouth|魔嘴术|146|2|illusion|Bard,Wizard|1 minute or Ritual|30 feet|V,S,M|Until dispelled|1|让物件在触发时传话
Magic Weapon|魔化武器|146|2|transmutation|Paladin,Ranger,Sorcerer,Wizard|Bonus Action|Touch|V,S|1 hour|0|强化武器
Magnificent Mansion|豪宅术|147|7|conjuration|Bard,Wizard|1 minute|300 feet|V,S,M|24 hours|0|制造异次元住所
Major Image|高等幻影|147|3|illusion|Bard,Sorcerer,Warlock,Wizard|Action|120 feet|V,S,M|Concentration, up to 10 minutes|0|制造多感官幻象
Mass Cure Wounds|群体疗伤术|147|5|abjuration|Bard,Cleric,Druid|Action|60 feet|V,S|Instantaneous|0|区域内多人治疗
Mass Heal|群体医疗术|147|9|abjuration|Cleric|Action|60 feet|V,S|Instantaneous|0|分配大量治疗
Mass Healing Word|群体治愈真言|148|3|abjuration|Bard,Cleric|Bonus Action|60 feet|V|Instantaneous|0|远距快速群疗
Mass Suggestion|群体暗示术|148|6|enchantment|Bard,Sorcerer,Wizard|Action|60 feet|V,M|24 hours|0|同时影响多名目标
Maze|迷宫术|148|8|conjuration|Wizard|Action|60 feet|V,S|Concentration, up to 10 minutes|0|将目标困入异次元迷宫
Meld into Stone|融身入石|148|3|transmutation|Cleric,Druid,Ranger|Action or Ritual|Touch|V,S|8 hours|1|藏身石中
Mending|修复术|148|0|transmutation|Bard,Cleric,Druid,Sorcerer,Wizard|1 minute|Touch|V,S,M|Instantaneous|0|修补细小破损
Message|传讯术|148|0|transmutation|Bard,Druid,Sorcerer,Wizard|Action|120 feet|S,M|1 round|0|定向传递短语
Meteor Swarm|流星爆|149|9|evocation|Sorcerer,Wizard|Action|1 mile|V,S|Instantaneous|0|在多处降下陨星
Mind Blank|心灵屏障|149|8|abjuration|Bard,Wizard|Action|Touch|V,S|24 hours|0|保护心智与隐私
Mind Spike|心灵尖刺|149|2|divination|Sorcerer,Warlock,Wizard|Action|120 feet|S|Concentration, up to 1 hour|0|精神打击并感知位置
Minor Illusion|次级幻影|149|0|illusion|Bard,Sorcerer,Warlock,Wizard|Action|30 feet|S,M|1 minute|0|营造小型声音或影像幻觉
Mirage Arcane|海市蜃楼|149|7|illusion|Bard,Druid,Wizard|10 minutes|Sight|V,S|10 days|0|改变大片地貌的感官表现
Mirror Image|镜影术|150|2|illusion|Bard,Sorcerer,Warlock,Wizard|Action|Self|V,S|1 minute|0|产生迷惑敌人的分身
Mislead|假象术|150|5|illusion|Bard,Warlock,Wizard|Action|Self|S|Concentration, up to 1 hour|0|隐身并留下虚假替身
Misty Step|迷踪步|150|2|conjuration|Sorcerer,Warlock,Wizard|Bonus Action|Self|V|Instantaneous|0|传送至30尺内可见空位
Modify Memory|修改记忆|150|5|enchantment|Bard,Wizard|Action|30 feet|V,S|Concentration, up to 1 minute|0|重塑一段记忆
Moonbeam|月华之光|150|2|evocation|Druid|Action|120 feet|V,S,M|Concentration, up to 1 minute|0|移动的光柱造成光耀
Move Earth|移土术|151|6|transmutation|Druid,Sorcerer,Wizard|Action|120 feet|V,S,M|Concentration, up to 2 hours|0|大规模重塑地形
Nondetection|回避侦测|151|3|abjuration|Bard,Ranger,Wizard|Action|Touch|V,S,M|8 hours|0|避开预言侦测
Passwall|穿墙术|151|5|transmutation|Wizard|Action|30 feet|V,S,M|1 hour|0|开出临时通道
Pass without Trace|行踪无迹|151|2|abjuration|Druid,Ranger|Action|Self|V,S,M|Concentration, up to 1 hour|0|提高队伍隐匿能力
Phantasmal Force|幻影之力|151|2|illusion|Bard,Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 minute|0|以幻象欺骗单个目标
Phantasmal Killer|魅影杀手|152|4|illusion|Bard,Wizard|Action|120 feet|V,S|Concentration, up to 1 minute|0|具象化恐惧
Phantom Steed|魅影驹|152|3|illusion|Wizard|1 minute or Ritual|30 feet|V,S|1 hour|1|召来幻影坐骑
Planar Ally|异界盟友|152|6|conjuration|Cleric|10 minutes|60 feet|V,S|Instantaneous|0|请求异界生物协助
Planar Binding|异界誓缚|152|5|abjuration|Bard,Cleric,Druid,Warlock,Wizard|1 hour|60 feet|V,S,M|24 hours|0|约束异界生物效力
Plane Shift|异界传送|153|7|conjuration|Cleric,Druid,Sorcerer,Warlock,Wizard|Action|Touch|V,S,M|Instantaneous|0|跨位面旅行
Plant Growth|植物滋长|153|3|transmutation|Bard,Druid,Ranger|Action (Overgrowth) or 8 hours (Enrichment)|150 feet|V,S|Instantaneous|0|催生植物或提升收成
Poison Spray|毒气喷溅|153|0|necromancy|Druid,Sorcerer,Warlock,Wizard|Action|30 feet|V,S|Instantaneous|0|喷射毒气
Polymorph|变形术|153|4|transmutation|Bard,Druid,Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 hour|0|变为野兽
Power Word Heal|律令医疗|154|9|enchantment|Bard,Cleric|Action|60 feet|V|Instantaneous|0|以律令恢复生命
Power Word Kill|律令死亡|154|9|enchantment|Bard,Sorcerer,Warlock,Wizard|Action|60 feet|V|Instantaneous|0|用律令击杀虚弱目标
Power Word Stun|律令震慑|154|8|enchantment|Bard,Sorcerer,Warlock,Wizard|Action|60 feet|V|Instantaneous|0|用律令震慑目标
Prayer of Healing|治疗祷言|154|2|abjuration|Cleric,Paladin|10 minutes|30 feet|V|Instantaneous|0|短时祷告后治疗多人
Prestidigitation|魔法伎俩|154|0|transmutation|Bard,Sorcerer,Warlock,Wizard|Action|10 feet|V,S|Up to 1 hour|0|制造细微魔法效果
Prismatic Spray|虹光喷射|154|7|evocation|Bard,Sorcerer,Wizard|Action|Self|V,S|Instantaneous|0|放出多种色彩射线
Prismatic Wall|虹光法墙|155|9|abjuration|Bard,Wizard|Action|60 feet|V,S|10 minutes|0|建立多层彩色屏障
Private Sanctum|私人密室|156|4|abjuration|Wizard|10 minutes|120 feet|V,S,M|24 hours|0|隔绝窥探和传送
Produce Flame|燃火术|156|0|conjuration|Druid|Bonus Action|Self|V,S|10 minutes|0|在手中生火并可掷出
Programmed Illusion|预置幻影|156|6|illusion|Bard,Wizard|Action|120 feet|V,S,M|Until dispelled|0|预制条件触发的幻象
Project Image|投影术|156|7|illusion|Bard,Wizard|Action|500 miles|V,S,M|Concentration, up to 1 day|0|在远处投射分身
Protection from Energy|防护能量|157|3|abjuration|Cleric,Druid,Ranger,Sorcerer,Wizard|Action|Touch|V,S|Concentration, up to 1 hour|0|赋予特定能量抗性
Protection from Evil and Good|防护善恶|157|1|abjuration|Cleric,Druid,Paladin,Warlock,Wizard|Action|Touch|V,S,M|Concentration up to 10 minutes|0|抵御特定异界生物
Protection from Poison|防护毒素|157|2|abjuration|Cleric,Druid,Paladin,Ranger|Action|Touch|V,S|1 hour|0|保护目标免受毒害
Purify Food and Drink|净化食粮|157|1|transmutation|Cleric,Druid,Paladin|Action or Ritual|10 feet|V,S|Instantaneous|1|净化饮食
Raise Dead|起死回生|157|5|necromancy|Bard,Cleric,Paladin|1 hour|Touch|V,S,M|Instantaneous|0|使死者重返生命
Ray of Enfeeblement|衰弱射线|157|2|necromancy|Warlock,Wizard|Action|60 feet|V,S|Concentration, up to 1 minute|0|削弱目标力量
Ray of Frost|冷冻射线|157|0|evocation|Sorcerer,Wizard|Action|60 feet|V,S|Instantaneous|0|射线造成寒冷并减速
Regenerate|再生术|158|7|transmutation|Bard,Cleric,Druid|1 minute|Touch|V,S,M|1 hour|0|持续治疗并再生肢体
Ray of Sickness|致病射线|158|1|necromancy|Sorcerer,Wizard|Action|60 feet|V,S|Instantaneous|0|毒性射线
Reincarnate|转生术|158|5|necromancy|Druid|1 hour|Touch|V,S,M|Instantaneous|0|以新躯体重生
Remove Curse|移除诅咒|158|3|abjuration|Cleric,Paladin,Warlock,Wizard|Action|Touch|V,S|Instantaneous|0|解除诅咒
Resilient Sphere|弹力法球|158|4|abjuration|Wizard|Action|30 feet|V,S,M|Concentration, up to 1 minute|0|以球形力场隔绝目标
Resistance|抵抗术|158|0|abjuration|Cleric,Druid|Action|Touch|V,S|Concentration, up to 1 minute|0|减免所选类型的伤害
Resurrection|复生术|158|7|necromancy|Bard,Cleric|1 hour|Touch|V,S,M|Instantaneous|0|使死亡已久者复生
Reverse Gravity|反重力|159|7|transmutation|Druid,Sorcerer,Wizard|Action|100 feet|V,S,M|Concentration, up to 1 minute|0|反转区域内重力
Revivify|回生术|159|3|necromancy|Cleric,Druid,Paladin,Ranger|Action|Touch|V,S,M|Instantaneous|0|救回一分钟内的死者
Rope Trick|绳技术|159|2|transmutation|Wizard|Action|Touch|V,S,M|1 hour|0|创造绳索通往的藏身处
Sacred Flame|圣火术|159|0|evocation|Cleric|Action|60 feet|V,S|Instantaneous|0|圣焰灼烧目标
Sanctuary|庇护术|159|1|abjuration|Cleric|Bonus Action|30 feet|V,S,M|1 minute|0|妨碍攻击受护者
Scorching Ray|灼热射线|159|2|evocation|Sorcerer,Wizard|Action|120 feet|V,S|Instantaneous|0|发射多道火焰射线
Scrying|探知术|160|5|divination|Bard,Cleric,Druid,Warlock,Wizard|10 minutes|Self|V,S,M|Concentration, up to 10 minutes|0|远程窥探
Searing Smite|炽焰斩|160|1|evocation|Paladin|Bonus Action|Self|V|1 minute|0|命中后持续灼烧
Secret Chest|秘藏箱|160|4|conjuration|Wizard|Action|Touch|V,S,M|Until dispelled|0|将箱子藏入异界
See Invisibility|识破隐形|160|2|divination|Bard,Sorcerer,Wizard|Action|Self|V,S,M|1 hour|0|看见隐形目标
Seeming|伪装术|160|5|illusion|Bard,Sorcerer,Wizard|Action|30 feet|V,S|8 hours|0|改变多人外貌
Sending|短讯术|161|3|divination|Bard,Cleric,Wizard|Action|Unlimited|V,S,M|Instantaneous|0|远距离发送简讯
Sequester|隐匿术|161|7|transmutation|Wizard|Action|Touch|V,S,M|Until dispelled|0|隐藏并隔绝侦测
Shapechange|形体变化|161|9|transmutation|Druid,Wizard|Action|Self|V,S,M|Concentration, up to 1 hour|0|变为强大生物
Shatter|粉碎音波|161|2|evocation|Bard,Sorcerer,Wizard|Action|60 feet|V,S,M|Instantaneous|0|音波冲击区域
Shield|护盾术|161|1|abjuration|Sorcerer,Wizard|Reaction|Self|V,S|1 round|0|反应提升AC并抵挡魔法飞弹
Shield of Faith|虔诚护盾|162|1|abjuration|Cleric,Paladin|Bonus Action|60 feet|V,S,M|Concentration, up to 10 minutes|0|提升目标AC
Shillelagh|橡棍术|162|0|transmutation|Druid|Bonus Action|Self|V,S,M|1 minute|0|强化木棒或长棍
Shining Smite|辉光斩|162|2|transmutation|Paladin|Bonus Action|Self|V|Concentration, up to 1 minute|0|命中后发光并显形
Shocking Grasp|电爪|162|0|evocation|Sorcerer,Wizard|Action|Touch|V,S|Instantaneous|0|近战电击干扰反应
Silence|沉默术|162|2|illusion|Bard,Cleric,Ranger|Action or Ritual|120 feet|V,S|Concentration, up to 10 minutes|1|建立无声区域
Silent Image|无声幻影|162|1|illusion|Bard,Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 10 minutes|0|制造无声视觉幻象
Simulacrum|拟像术|162|7|illusion|Wizard|12 hours|Touch|V,S,M|Until dispelled|0|制造生物的魔法复制体
Sleep|睡眠术|163|1|enchantment|Bard,Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 minute|0|令生物入睡
Sleet Storm|冰雨暴|163|3|conjuration|Druid,Sorcerer,Wizard|Action|150 feet|V,S,M|Concentration, up to 1 minute|0|冰雨遮蔽并阻碍行动
Slow|缓慢术|163|3|transmutation|Bard,Sorcerer,Wizard|Action|120 feet|V,S,M|Concentration, up to 1 minute|0|限制移动和动作
Sorcerous Burst|术法爆发|163|0|evocation|Sorcerer|Action|120 feet|V,S|Instantaneous|0|释放可能迸发的元素能量
Spare the Dying|维生术|163|0|necromancy|Cleric,Druid|Action|15 feet|V,S|Instantaneous|0|稳定濒死目标
Speak with Animals|动物交谈|164|1|divination|Bard,Druid,Ranger,Warlock|Action or Ritual|Self|V,S|10 minutes|1|与野兽交流
Speak with Dead|死者交谈|164|3|necromancy|Bard,Cleric,Wizard|Action|10 feet|V,S,M|10 minutes|0|询问尸体
Speak with Plants|植物交谈|164|3|transmutation|Bard,Druid,Ranger|Action|Self|V,S|10 minutes|0|与植物交流
Spider Climb|蛛行术|164|2|transmutation|Sorcerer,Warlock,Wizard|Action|Touch|V,S,M|Concentration, up to 1 hour|0|沿墙壁和天花板移动
Spike Growth|荆棘丛生|164|2|transmutation|Druid,Ranger|Action|150 feet|V,S,M|Concentration, up to 10 minutes|0|地面布满伤人尖刺
Spirit Guardians|灵体卫士|164|3|conjuration|Cleric|Action|Self|V,S,M|Concentration, up to 10 minutes|0|灵体环绕并伤害敌人
Spiritual Weapon|灵体武器|165|2|evocation|Cleric|Bonus Action|60 feet|V,S|Concentration, up to 1 minute|0|唤出可移动的魔法武器
Starry Wisp|星光微芒|165|0|evocation|Bard,Druid|Action|60 feet|V,S|Instantaneous|0|星光伤害并照亮目标
Stinking Cloud|臭云术|165|3|conjuration|Bard,Sorcerer,Wizard|Action|90 feet|V,S,M|Concentration, up to 1 minute|0|制造令人作呕的毒云
Stone Shape|塑石术|165|4|transmutation|Cleric,Druid,Wizard|Action|Touch|V,S,M|Instantaneous|0|重塑石材
Stoneskin|石肤术|165|4|transmutation|Druid,Ranger,Sorcerer,Wizard|Action|Touch|V,S,M|Concentration, up to 1 hour|0|强化物理防护
Storm of Vengeance|复仇风暴|165|9|conjuration|Druid|Action|1 mile|V,S|Concentration, up to 1 minute|0|大范围多轮风暴
Suggestion|暗示术|166|2|enchantment|Bard,Sorcerer,Warlock,Wizard|Action|30 feet|V,M|Concentration, up to 8 hours|0|影响目标行动
Summon Dragon|召唤龙灵|166|5|conjuration|Wizard|Action|60 feet|V,S,M|Concentration, up to 1 hour|0|召来龙形精魂
Sunbeam|阳炎射线|166|6|evocation|Cleric,Druid,Sorcerer,Wizard|Action|Self|V,S,M|Concentration, up to 1 minute|0|发射强光射线
Sunburst|阳炎爆|167|8|evocation|Cleric,Druid,Sorcerer,Wizard|Action|150 feet|V,S,M|Instantaneous|0|大范围爆发强光
Symbol|符文术|167|7|abjuration|Bard,Cleric,Druid,Wizard|1 minute|Touch|V,S,M|Until dispelled or triggered|0|设下强力触发符文
Telekinesis|心灵遥控|167|5|transmutation|Sorcerer,Wizard|Action|60 feet|V,S|Concentration, up to 10 minutes|0|以念力移动生物或物件
Telepathic Bond|心灵联结|168|5|divination|Bard,Wizard|Action or Ritual|30 feet|V,S,M|1 hour|1|建立多人心灵通信
Teleport|传送术|168|7|conjuration|Bard,Sorcerer,Wizard|Action|10 feet|V|Instantaneous|0|跨越长距离传送
Teleportation Circle|传送法阵|168|5|conjuration|Bard,Sorcerer,Warlock,Wizard|1 minute|10 feet|V,M|1 round|0|连接已知传送法阵
Thaumaturgy|奇术|169|0|transmutation|Cleric|Action|30 feet|V|Up to 1 minute|0|展现细微神迹
Thunderwave|雷鸣波|169|1|evocation|Bard,Druid,Sorcerer,Wizard|Action|Self|V,S|Instantaneous|0|以雷鸣震退近敌
Time Stop|时间停止|169|9|transmutation|Sorcerer,Wizard|Action|Self|V|Instantaneous|0|暂停他人的时间
Tiny Hut|微型小屋|169|3|evocation|Bard,Wizard|1 minute or Ritual|Self|V,S,M|8 hours|1|以自身为中心形成固定的10尺扩散区域，离开或再次施放时结束
Tongues|巧舌术|169|3|divination|Bard,Cleric,Sorcerer,Warlock,Wizard|Action|Touch|V,M|1 hour|0|跨越语言障碍
Transport via Plants|植物传送|170|6|conjuration|Druid|Action|10 feet|V,S|1 minute|0|借大型植物远行
Tree Stride|树间穿行|170|5|conjuration|Druid,Ranger|Action|Self|V,S|Concentration, up to 1 minute|0|在树木间移动
True Polymorph|完全变形术|170|9|transmutation|Bard,Warlock,Wizard|Action|30 feet|V,S,M|Concentration, up to 1 hour|0|长效改变形态
True Resurrection|真正复生术|170|9|necromancy|Cleric,Druid|1 hour|Touch|V,S,M|Instantaneous|0|使死者复生并重塑身体
True Seeing|真实视觉|171|6|divination|Bard,Cleric,Sorcerer,Warlock,Wizard|Action|Touch|V,S,M|1 hour|0|赋予真实视觉
True Strike|克敌机先|171|0|divination|Bard,Sorcerer,Warlock,Wizard|Action|Self|S,M|Instantaneous|0|以施法属性发动一次武器攻击
Tsunami|海啸术|171|8|conjuration|Druid|1 minute|1 mile|V,S|Concentration, up to 6 rounds|0|以巨浪卷走生物
Unseen Servant|隐形仆役|171|1|conjuration|Bard,Warlock,Wizard|Action or Ritual|60 feet|V,S,M|1 hour|1|召出无形仆役
Vampiric Touch|吸血鬼之触|171|3|necromancy|Sorcerer,Warlock,Wizard|Action|Self|V,S|Concentration, up to 1 minute|0|造成暗蚀并吸取生命
Vicious Mockery|恶言相加|171|0|enchantment|Bard|Action|60 feet|V|Instantaneous|0|以嘲讽干扰攻击
Vitriolic Sphere|强酸法球|172|4|evocation|Sorcerer,Wizard|Action|150 feet|V,S,M|Instantaneous|0|酸液爆发并持续腐蚀
Wall of Fire|火墙术|172|4|evocation|Druid,Sorcerer,Wizard|Action|120 feet|V,S,M|Concentration, up to 1 minute|0|竖起伤人的火墙
Wall of Force|力墙术|172|5|evocation|Wizard|Action|120 feet|V,S,M|Concentration, up to 10 minutes|0|形成力场屏障
Wall of Ice|冰墙术|172|6|evocation|Wizard|Action|120 feet|V,S,M|Concentration, up to 10 minutes|0|塑造冰墙
Wall of Stone|石墙术|173|5|evocation|Druid,Sorcerer,Wizard|Action|120 feet|V,S,M|Concentration, up to 10 minutes|0|塑造石墙
Wall of Thorns|棘墙术|173|6|conjuration|Druid|Action|120 feet|V,S,M|Concentration, up to 10 minutes|0|筑起尖刺屏障
Warding Bond|守护之链|173|2|abjuration|Cleric,Paladin|Action|Touch|V,S,M|1 hour|0|分担伤害并加强防护
Water Breathing|水下呼吸|173|3|transmutation|Druid,Ranger,Sorcerer,Wizard|Action or Ritual|30 feet|V,S,M|24 hours|1|赋予水下呼吸
Water Walk|水上行走|173|3|transmutation|Cleric,Druid,Ranger,Sorcerer|Action or Ritual|30 feet|V,S,M|1 hour|1|让目标在液面行走
Web|蛛网术|174|2|conjuration|Sorcerer,Wizard|Action|60 feet|V,S,M|Concentration, up to 1 hour|0|制造黏性蛛网
Weird|怪影杀手|174|9|illusion|Warlock,Wizard|Action|120 feet|V,S|Concentration, up to 1 minute|0|恐惧幻象袭击群体
Wind Walk|御风而行|174|6|transmutation|Druid|1 minute|30 feet|V,S,M|8 hours|0|化作云雾快速旅行
Wind Wall|风墙术|174|3|evocation|Druid,Ranger|Action|120 feet|V,S,M|Concentration, up to 1 minute|0|竖起强风屏障
Wish|祈愿术|175|9|conjuration|Sorcerer,Wizard|Action|Self|V|Instantaneous|0|复制其他法术或许愿
Word of Recall|回返真言|175|6|conjuration|Cleric|Action|5 feet|V|Instantaneous|0|传送回预设圣所
Zone of Truth|诚实之域|175|2|enchantment|Bard,Cleric,Paladin|Action|60 feet|V,S|10 minutes|0|限制刻意说谎
`.trim();
// Class index | subclass flag | page | level | English | 中文
export const features24 = `
0|0|28|1|Rage|狂暴
0|0|29|1|Unarmored Defense|无甲防御
0|0|29|1|Weapon Mastery|武器精通
0|0|29|2|Danger Sense|危险感知
0|0|29|2|Reckless Attack|鲁莽攻击
0|0|29|3|Barbarian Subclass|野蛮人子职
0|0|29|3|Primal Knowledge|原初学识
0|0|29|4|Ability Score Improvement|属性值提升
0|0|29|5|Extra Attack|额外攻击
0|0|29|5|Fast Movement|快速移动
0|0|29|7|Feral Instinct|野性直觉
0|0|29|7|Instinctive Pounce|本能飞扑
0|0|29|9|Brutal Strike|凶蛮打击
0|0|30|11|Relentless Rage|不屈狂暴
0|0|30|13|Improved Brutal Strike|精进凶蛮打击
0|0|30|15|Persistent Rage|持久狂暴
0|0|30|17|Improved Brutal Strike|精进凶蛮打击
0|0|30|18|Indomitable Might|不屈之力
0|0|30|19|Epic Boon|传奇恩惠
0|0|30|20|Primal Champion|原初勇士
0|1|30|3|Frenzy|狂热
0|1|30|6|Mindless Rage|无心狂暴
0|1|30|10|Retaliation|反击
0|1|30|14|Intimidating Presence|威吓气势
1|0|31|1|Bardic Inspiration|诗人激励
1|0|32|1|Spellcasting|施法
1|0|32|2|Expertise|专精
1|0|32|2|Jack of All Trades|万事通
1|0|32|3|Bard Subclass|吟游诗人子职
1|0|32|4|Ability Score Improvement|属性值提升
1|0|32|5|Font of Inspiration|激励之源
1|0|33|7|Countercharm|反魅惑
1|0|33|10|Magical Secrets|魔法奥秘
1|0|33|18|Superior Inspiration|卓越激励
1|0|33|19|Epic Boon|传奇恩惠
1|0|33|20|Words of Creation|创生之言
1|1|35|3|Bonus Proficiencies|附赠熟练项
1|1|35|3|Cutting Words|尖刻言辞
1|1|35|6|Magical Discoveries|魔法发现
1|1|35|14|Peerless Skill|绝世技艺
2|0|36|1|Spellcasting|施法
2|0|37|1|Divine Order|神职
2|0|37|2|Channel Divinity|引导神力
2|0|37|3|Cleric Subclass|牧师子职
2|0|37|4|Ability Score Improvement|属性值提升
2|0|37|5|Sear Undead|灼烧亡灵
2|0|38|7|Blessed Strikes|祝福打击
2|0|38|10|Divine Intervention|神圣干预
2|0|38|14|Improved Blessed Strikes|精进祝福打击
2|0|38|19|Epic Boon|传奇恩惠
2|0|38|20|Greater Divine Intervention|强效神圣干预
2|1|40|3|Disciple of Life|生命门徒
2|1|40|3|Life Domain Spells|生命领域法术
2|1|40|3|Preserve Life|维持生命
2|1|40|6|Blessed Healer|受祝福的医者
2|1|40|17|Supreme Healing|至高治疗
3|0|41|1|Spellcasting|施法
3|0|42|1|Druidic|德鲁伊语
3|0|42|1|Primal Order|原初职分
3|0|42|2|Wild Shape|荒野形态
3|0|43|2|Wild Companion|野性伙伴
3|0|43|3|Druid Subclass|德鲁伊子职
3|0|43|4|Ability Score Improvement|属性值提升
3|0|43|5|Wild Resurgence|野性复苏
3|0|43|7|Elemental Fury|元素之怒
3|0|43|15|Improved Elemental Fury|精进元素之怒
3|0|43|18|Beast Spells|兽形施法
3|0|43|19|Epic Boon|传奇恩惠
3|0|43|20|Archdruid|大德鲁伊
3|1|46|3|Circle of the Land Spells|大地结社法术
3|1|46|3|Land's Aid|大地援助
3|1|46|6|Natural Recovery|自然恢复
3|1|46|10|Nature's Ward|自然守护
3|1|46|14|Nature's Sanctuary|自然庇护
4|0|47|1|Fighting Style|战斗风格
4|0|48|1|Second Wind|回气
4|0|48|1|Weapon Mastery|武器精通
4|0|48|2|Action Surge|动作如潮
4|0|48|2|Tactical Mind|战术思维
4|0|48|3|Fighter Subclass|战士子职
4|0|48|4|Ability Score Improvement|属性值提升
4|0|48|5|Extra Attack|额外攻击
4|0|48|5|Tactical Shift|战术转移
4|0|48|9|Indomitable|不屈
4|0|48|9|Tactical Master|战术大师
4|0|48|11|Two Extra Attacks|两次额外攻击
4|0|48|13|Studied Attacks|研判攻击
4|0|48|19|Epic Boon|传奇恩惠
4|0|48|20|Three Extra Attacks|三次额外攻击
4|1|49|3|Improved Critical|强化重击
4|1|49|3|Remarkable Athlete|卓越运动员
4|1|49|7|Additional Fighting Style|额外战斗风格
4|1|49|10|Heroic Warrior|英勇战士
4|1|49|15|Superior Critical|卓越重击
4|1|49|18|Survivor|幸存者
5|0|50|1|Martial Arts|武艺
5|0|50|1|Unarmored Defense|无甲防御
5|0|50|2|Monk's Focus|武僧专注
5|0|51|2|Unarmored Movement|无甲移动
5|0|51|2|Uncanny Metabolism|超凡代谢
5|0|51|3|Deflect Attacks|拨挡攻击
5|0|51|3|Monk Subclass|武僧子职
5|0|51|4|Ability Score Improvement|属性值提升
5|0|51|4|Slow Fall|缓落
5|0|51|5|Extra Attack|额外攻击
5|0|51|5|Stunning Strike|震慑打击
5|0|51|6|Empowered Strikes|强化打击
5|0|51|7|Evasion|反射闪避
5|0|51|9|Acrobatic Movement|腾跃身法
5|0|51|10|Heightened Focus|深度专注
5|0|52|10|Self-Restoration|自我复原
5|0|52|13|Deflect Energy|拨挡能量
5|0|52|14|Disciplined Survivor|戒律求生
5|0|52|15|Perfect Focus|完美专注
5|0|52|18|Superior Defense|卓越防御
5|0|52|19|Epic Boon|传奇恩惠
5|0|52|20|Body and Mind|身心合一
5|1|52|3|Open Hand Technique|散打技艺
5|1|52|6|Wholeness of Body|身体完整
5|1|52|11|Fleet Step|疾步
5|1|52|17|Quivering Palm|震颤掌
6|0|53|1|Lay On Hands|圣疗
6|0|54|1|Spellcasting|施法
6|0|54|1|Weapon Mastery|武器精通
6|0|54|2|Fighting Style|战斗风格
6|0|54|2|Paladin's Smite|圣武士之斩
6|0|54|3|Channel Divinity|引导神力
6|0|55|3|Paladin Subclass|圣武士子职
6|0|55|4|Ability Score Improvement|属性值提升
6|0|55|5|Extra Attack|额外攻击
6|0|55|5|Faithful Steed|忠诚坐骑
6|0|55|6|Aura of Protection|守护灵光
6|0|55|9|Abjure Foes|斥退群敌
6|0|55|10|Aura of Courage|勇气灵光
6|0|55|11|Radiant Strikes|光耀打击
6|0|55|14|Restoring Touch|复原之触
6|0|55|18|Aura Expansion|灵光扩展
6|0|55|19|Epic Boon|传奇恩惠
6|1|56|3|Oath of Devotion Spells|奉献誓言法术
6|1|56|3|Sacred Weapon|神圣武器
6|1|56|7|Aura of Devotion|奉献灵光
6|1|57|15|Smite of Protection|守护之斩
6|1|57|20|Holy Nimbus|神圣光轮
7|0|57|1|Spellcasting|施法
7|0|58|1|Favored Enemy|宿敌
7|0|58|1|Weapon Mastery|武器精通
7|0|59|2|Deft Explorer|探索能手
7|0|59|2|Fighting Style|战斗风格
7|0|59|3|Ranger Subclass|游侠子职
7|0|59|4|Ability Score Improvement|属性值提升
7|0|59|5|Extra Attack|额外攻击
7|0|59|6|Roving|漫游
7|0|59|9|Expertise|专精
7|0|59|10|Tireless|不知疲倦
7|0|59|13|Relentless Hunter|不懈猎手
7|0|59|14|Nature's Veil|自然面纱
7|0|59|17|Precise Hunter|精准猎手
7|0|59|18|Feral Senses|野性感官
7|0|59|19|Epic Boon|传奇恩惠
7|0|59|20|Foe Slayer|猎杀宿敌
7|1|61|3|Hunter's Lore|猎人学识
7|1|61|3|Hunter's Prey|猎物
7|1|61|7|Defensive Tactics|防御战术
7|1|61|11|Superior Hunter's Prey|高等猎物
7|1|61|15|Superior Hunter's Defense|高等猎人防御
8|0|61|1|Expertise|专精
8|0|61|1|Sneak Attack|偷袭
8|0|62|1|Thieves' Cant|盗贼黑话
8|0|62|1|Weapon Mastery|武器精通
8|0|62|2|Cunning Action|灵巧动作
8|0|62|3|Rogue Subclass|游荡者子职
8|0|62|3|Steady Aim|稳定瞄准
8|0|63|4|Ability Score Improvement|属性值提升
8|0|63|5|Cunning Strike|灵巧打击
8|0|63|5|Uncanny Dodge|直觉闪避
8|0|63|7|Evasion|反射闪避
8|0|63|7|Reliable Talent|可靠才能
8|0|63|11|Improved Cunning Strike|精进灵巧打击
8|0|63|14|Devious Strikes|诡诈打击
8|0|63|15|Slippery Mind|圆滑心智
8|0|63|18|Elusive|难以捉摸
8|0|63|19|Epic Boon|传奇恩惠
8|0|63|20|Stroke of Luck|幸运一击
8|1|64|3|Fast Hands|快手
8|1|64|3|Second-Story Work|攀爬巧手
8|1|64|9|Supreme Sneak|至高潜行
8|1|64|13|Use Magic Device|使用魔法装置
8|1|64|17|Thief's Reflexes|盗贼反射
9|0|64|1|Spellcasting|施法
9|0|65|1|Innate Sorcery|天生术法
9|0|66|2|Font of Magic|魔力之源
9|0|66|2|Metamagic|超魔法
9|0|66|3|Sorcerer Subclass|术士子职
9|0|66|4|Ability Score Improvement|属性值提升
9|0|66|5|Sorcerous Restoration|术力复原
9|0|66|7|Sorcery Incarnate|术法化身
9|0|66|19|Epic Boon|传奇恩惠
9|0|66|20|Arcane Apotheosis|奥术化身
9|1|69|3|Draconic Resilience|龙族韧性
9|1|70|3|Draconic Spells|龙族法术
9|1|70|6|Elemental Affinity|元素亲和
9|1|70|14|Dragon Wings|龙翼
9|1|70|18|Dragon Companion|龙族伙伴
10|0|70|1|Eldritch Invocations|魔能祈唤
10|0|71|1|Pact Magic|契约魔法
10|0|72|2|Magical Cunning|魔法机巧
10|0|72|3|Warlock Subclass|魔契师子职
10|0|72|4|Ability Score Improvement|属性值提升
10|0|72|9|Contact Patron|联络宗主
10|0|72|11|Mystic Arcanum|玄奥秘法
10|0|72|19|Epic Boon|传奇恩惠
10|0|72|20|Eldritch Master|魔能宗师
10|1|76|3|Dark One's Blessing|黑暗赐福
10|1|76|3|Fiend Spells|邪魔法术
10|1|76|6|Dark One's Own Luck|暗主之运
10|1|76|10|Fiendish Resilience|邪魔韧性
10|1|76|14|Hurl Through Hell|穿越地狱
11|0|77|1|Spellcasting|施法
11|0|78|1|Ritual Adept|仪式专家
11|0|78|1|Arcane Recovery|奥术回想
11|0|78|2|Scholar|学者
11|0|78|3|Wizard Subclass|法师子职
11|0|79|4|Ability Score Improvement|属性值提升
11|0|79|5|Memorize Spell|铭记法术
11|0|79|18|Spell Mastery|法术精通
11|0|79|19|Epic Boon|传奇恩惠
11|0|79|20|Signature Spells|招牌法术
11|1|82|3|Evocation Savant|塑能学者
11|1|82|3|Potent Cantrip|强力戏法
11|1|82|6|Sculpt Spells|法术塑形
11|1|82|10|Empowered Evocation|强效塑能
11|1|82|14|Overchannel|超载
`.trim();
// Group | page | minimum level | English | 中文
export const abilities24 = `
meta|66|1|Careful Spell|谨慎法术
meta|67|1|Distant Spell|远距法术
meta|67|1|Empowered Spell|强效法术
meta|67|1|Extended Spell|延时法术
meta|67|1|Heightened Spell|升阶法术
meta|67|1|Quickened Spell|瞬发法术
meta|67|1|Seeking Spell|追踪法术
meta|67|1|Subtle Spell|隐微法术
meta|67|1|Transmuted Spell|转化法术
meta|67|1|Twinned Spell|孪生法术
invoke|72|2|Agonizing Blast|苦痛魔爆
invoke|72|1|Armor of Shadows|暗影护甲
invoke|72|5|Ascendant Step|升腾步
invoke|72|2|Devil's Sight|魔鬼视界
invoke|72|12|Devouring Blade|吞噬之刃
invoke|72|1|Eldritch Mind|魔能心智
invoke|72|5|Eldritch Smite|魔能斩
invoke|73|2|Eldritch Spear|魔能长矛
invoke|73|2|Fiendish Vigor|邪魔活力
invoke|73|5|Gaze of Two Minds|双心凝视
invoke|73|5|Gift of the Depths|深海馈赠
invoke|73|9|Gift of the Protectors|守护者馈赠
invoke|73|5|Investment of the Chain Master|链主投资
invoke|73|2|Lessons of the First Ones|先民教诲
invoke|73|9|Lifedrinker|饮命者
invoke|73|2|Mask of Many Faces|千面假面
invoke|73|5|Master of Myriad Forms|万形宗师
invoke|74|2|Misty Visions|迷雾幻象
invoke|74|5|One with Shadows|融身暗影
invoke|74|2|Otherworldly Leap|异界飞跃
invoke|74|1|Pact of the Blade|刃之契
invoke|74|1|Pact of the Chain|链之契
invoke|74|1|Pact of the Tome|书之契
invoke|74|2|Repelling Blast|斥力魔爆
invoke|74|5|Thirsting Blade|饥渴之刃
invoke|74|9|Visions of Distant Realms|遥境视界
invoke|74|7|Whispers of the Grave|墓穴低语
invoke|74|15|Witch Sight|女巫视界
`.trim();
// English | 中文 | page | type | rarity | attunement
export const magic24 = `
Adamantine Armor|精金护甲|209|armor|uncommon|0
Ammunition, +1, +2, or +3|加值弹药|209|weapon|uncommon|0
Ammunition of Slaying|屠戮弹药|209|weapon|very rare|0
Amulet of Health|健康护符|209|wondrous|rare|1
Amulet of Proof against Detection and Location|防探测与定位护符|209|wondrous|uncommon|1
Amulet of the Planes|位面护符|209|wondrous|very rare|1
Animated Shield|活化盾|209|armor|very rare|1
Apparatus of the Crab|蟹形机甲|210|wondrous|legendary|0
Armor, +1, +2, or +3|加值护甲|210|armor|rare|0
Armor of Invulnerability|无敌护甲|210|armor|legendary|1
Armor of Resistance|抗性护甲|210|armor|rare|1
Armor of Vulnerability|易伤护甲|211|armor|rare|1
Arrow-Catching Shield|捕箭盾|211|armor|rare|1
Bag of Beans|魔豆袋|211|wondrous|rare|0
Bag of Devouring|吞噬袋|212|wondrous|very rare|0
Bag of Holding|次元袋|212|wondrous|uncommon|0
Bag of Tricks|戏法袋|212|wondrous|uncommon|0
Bead of Force|力场珠|212|wondrous|rare|0
Bead of Nourishment|营养珠|213|wondrous|common|0
Belt of Dwarvenkind|矮人腰带|213|wondrous|rare|1
Belt of Giant Strength|巨人力量腰带|213|wondrous|varies|1
Berserker Axe|狂战斧|213|weapon|rare|1
Boots of Elvenkind|精灵靴|213|wondrous|uncommon|0
Boots of Levitation|浮空靴|213|wondrous|rare|1
Boots of Speed|迅捷靴|214|wondrous|rare|1
Boots of Striding and Springing|健步跳跃靴|214|wondrous|uncommon|1
Boots of the Winterlands|冬境靴|214|wondrous|uncommon|1
Bowl of Commanding Water Elementals|水元素号令碗|214|wondrous|rare|0
Bracers of Archery|箭术护腕|214|wondrous|uncommon|1
Bracers of Defense|防御护腕|214|wondrous|rare|1
Brazier of Commanding Fire Elementals|火元素号令盆|214|wondrous|rare|0
Brooch of Shielding|护盾胸针|214|wondrous|uncommon|1
Broom of Flying|飞天扫帚|214|wondrous|uncommon|1
Candle of Invocation|祈唤蜡烛|214|wondrous|very rare|1
Cape of the Mountebank|江湖客披肩|215|wondrous|rare|0
Carpet of Flying|飞毯|215|wondrous|very rare|0
Censer of Controlling Air Elementals|气元素控制香炉|215|wondrous|rare|0
Chime of Opening|开锁音叉|215|wondrous|rare|0
Circlet of Blasting|爆破头环|215|wondrous|uncommon|0
Cloak of Arachnida|蜘蛛斗篷|215|wondrous|very rare|1
Cloak of Displacement|移位斗篷|215|wondrous|rare|1
Cloak of Elvenkind|精灵斗篷|215|wondrous|uncommon|1
Cloak of Invisibility|隐形斗篷|215|wondrous|legendary|1
Cloak of Protection|防护斗篷|216|wondrous|uncommon|1
Cloak of the Bat|蝙蝠斗篷|216|wondrous|rare|1
Cloak of the Manta Ray|蝠鲼斗篷|216|wondrous|uncommon|1
Crystal Ball|水晶球|216|wondrous|very rare|1
Crystal Ball of Mind Reading|读心水晶球|216|wondrous|legendary|1
Crystal Ball of Telepathy|心灵感应水晶球|216|wondrous|legendary|1
Crystal Ball of True Seeing|真视水晶球|216|wondrous|legendary|1
Cube of Force|力场立方|216|wondrous|rare|1
Cubic Gate|立方门|216|wondrous|legendary|0
Dagger of Venom|毒液匕首|216|weapon|rare|0
Dancing Sword|舞空剑|217|weapon|very rare|1
Decanter of Endless Water|无尽水壶|217|wondrous|uncommon|0
Deck of Illusions|幻象牌|217|wondrous|uncommon|0
Defender|防御者|218|weapon|legendary|1
Demon Armor|恶魔甲|218|armor|very rare|1
Dimensional Shackles|次元镣铐|218|wondrous|rare|0
Dragon Orb|龙珠|218|wondrous|artifact|1
Dragon Scale Mail|龙鳞甲|218|armor|very rare|1
Dragon Slayer|屠龙者|219|weapon|rare|0
Dust of Disappearance|隐形粉|219|wondrous|uncommon|0
Dust of Dryness|干燥粉|219|wondrous|uncommon|0
Dust of Sneezing and Choking|喷嚏窒息粉|219|wondrous|uncommon|0
Dwarven Plate|矮人板甲|219|armor|very rare|0
Dwarven Thrower|矮人投锤|219|weapon|very rare|1
Efficient Quiver|便利箭袋|219|wondrous|uncommon|0
Efreeti Bottle|火巨灵瓶|220|wondrous|very rare|0
Elemental Gem|元素宝石|220|wondrous|uncommon|0
Elixir of Health|健康灵药|220|potion|rare|0
Elven Chain|精灵链甲|220|armor|rare|0
Energy Bow|能量弓|220|weapon|very rare|1
Eversmoking Bottle|无尽烟瓶|220|wondrous|uncommon|0
Eyes of Charming|魅惑眼镜|221|wondrous|uncommon|1
Eyes of Minute Seeing|微视眼镜|221|wondrous|uncommon|0
Eyes of the Eagle|鹰眼镜|221|wondrous|uncommon|0
Feather Token|羽毛符|221|wondrous|varies|0
Figurine of Wondrous Power|奇力雕像|221|wondrous|varies|0
Flame Tongue|火舌|223|weapon|rare|1
Folding Boat|折叠船|223|wondrous|rare|0
Frost Brand|霜印|223|weapon|very rare|1
Gauntlets of Ogre Power|食人魔力量护手|223|wondrous|uncommon|1
Gem of Brightness|光耀宝石|223|wondrous|uncommon|0
Gem of Seeing|视界宝石|223|wondrous|rare|1
Giant Slayer|巨人杀手|223|weapon|rare|0
Glamoured Studded Leather|幻饰镶钉皮甲|223|armor|rare|0
Gloves of Missile Snaring|捕弹手套|224|wondrous|uncommon|1
Gloves of Swimming and Climbing|游泳攀爬手套|224|wondrous|uncommon|1
Gloves of Thievery|盗窃手套|224|wondrous|uncommon|0
Goggles of Night|夜视镜|224|wondrous|uncommon|0
Hammer of Thunderbolts|雷霆之锤|224|weapon|legendary|1
Handy Haversack|便利背囊|224|wondrous|rare|0
Hat of Disguise|伪装帽|224|wondrous|uncommon|1
Hat of Many Spells|万法帽|224|wondrous|very rare|1
Headband of Intellect|智力头带|225|wondrous|uncommon|1
Helm of Brilliance|光辉头盔|225|wondrous|very rare|1
Helm of Comprehending Languages|通晓语言头盔|226|wondrous|uncommon|0
Helm of Telepathy|心灵感应头盔|226|wondrous|uncommon|1
Helm of Teleportation|传送头盔|226|wondrous|rare|1
Holy Avenger|神圣复仇者|226|weapon|legendary|1
Horn of Blasting|爆鸣号角|226|wondrous|rare|0
Horn of Valhalla|英灵殿号角|226|wondrous|rare|0
Horseshoes of a Zephyr|西风马蹄铁|226|wondrous|very rare|0
Horseshoes of Speed|速度马蹄铁|227|wondrous|rare|0
Immovable Rod|不动权杖|227|rod|uncommon|0
Instant Fortress|瞬时要塞|227|wondrous|rare|1
Ioun Stone|艾恩石|227|wondrous|varies|1
Iron Bands|铁箍|228|wondrous|rare|0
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
Mysterious Deck|神秘牌|231|wondrous|legendary|0
Necklace of Adaptation|适应项链|232|wondrous|uncommon|1
Necklace of Fireballs|火球项链|233|wondrous|rare|0
Necklace of Prayer Beads|祈祷珠项链|233|wondrous|rare|1
Nine Lives Stealer|九命窃贼|233|weapon|very rare|1
Oathbow|誓约弓|233|weapon|very rare|1
Oil of Etherealness|以太油|233|potion|rare|0
Oil of Sharpness|锋锐油|233|potion|very rare|0
Oil of Slipperiness|滑溜油|233|potion|uncommon|0
Pearl of Power|力量珍珠|234|wondrous|uncommon|1
Periapt of Health|健康护符坠|234|wondrous|uncommon|1
Periapt of Proof against Poison|防毒护符坠|234|wondrous|rare|1
Periapt of Wound Closure|愈合护符坠|234|wondrous|uncommon|1
Philter of Love|爱情灵药|234|potion|uncommon|0
Pipes of Haunting|惊魂笛|234|wondrous|uncommon|0
Pipes of the Sewers|鼠群笛|234|wondrous|uncommon|1
Plate Armor of Etherealness|以太板甲|234|armor|legendary|1
Portable Hole|便携洞|234|wondrous|rare|0
Potion of Animal Friendship|动物友谊药水|235|potion|uncommon|0
Potion of Clairvoyance|鹰眼药水|235|potion|rare|0
Potion of Climbing|攀爬药水|235|potion|common|0
Potion of Diminution|缩小药水|235|potion|rare|0
Potion of Flying|飞行药水|235|potion|very rare|0
Potion of Gaseous Form|气化药水|235|potion|rare|0
Potion of Giant Strength|巨人力量药水|235|potion|varies|0
Potion of Growth|变巨药水|235|potion|uncommon|0
Potions of Healing|治疗药水系列|236|potion|varies|0
Potion of Heroism|英雄药水|236|potion|rare|0
Potion of Invisibility|隐形药水|236|potion|rare|0
Potion of Invulnerability|无敌药水|236|potion|rare|0
Potion of Longevity|长寿药水|236|potion|very rare|0
Potion of Mind Reading|读心药水|236|potion|rare|0
Potion of Poison|毒药水|236|potion|uncommon|0
Potion of Resistance|抗性药水|236|potion|uncommon|0
Potion of Speed|速度药水|236|potion|very rare|0
Potion of Vitality|活力药水|236|potion|very rare|0
Potion of Water Breathing|水下呼吸药水|236|potion|uncommon|0
Quarterstaff of the Acrobat|杂技长棍|237|weapon|very rare|1
Ring of Animal Influence|动物影响戒指|237|ring|rare|0
Ring of Djinni Summoning|风巨灵召唤戒指|237|ring|legendary|1
Ring of Elemental Command|元素号令戒指|237|ring|legendary|1
Ring of Evasion|闪避戒指|238|ring|rare|1
Ring of Feather Falling|羽落戒指|238|ring|rare|1
Ring of Free Action|自由行动戒指|238|ring|rare|1
Ring of Invisibility|隐形戒指|238|ring|legendary|1
Ring of Jumping|跳跃戒指|238|ring|uncommon|1
Ring of Mind Shielding|心灵防护戒指|238|ring|uncommon|1
Ring of Protection|防护戒指|238|ring|rare|1
Ring of Regeneration|再生戒指|238|ring|very rare|1
Ring of Resistance|抗性戒指|238|ring|rare|0
Ring of Shooting Stars|流星戒指|238|ring|very rare|1
Ring of Spell Storing|储法戒指|239|ring|rare|1
Ring of Spell Turning|法术反转戒指|239|ring|legendary|1
Ring of Swimming|游泳戒指|239|ring|uncommon|0
Ring of Telekinesis|心灵遥控戒指|239|ring|very rare|1
Ring of the Ram|公羊戒指|239|ring|rare|1
Ring of Three Wishes|三愿戒指|239|ring|legendary|0
Ring of Warmth|保暖戒指|239|ring|uncommon|1
Ring of Water Walking|水上行走戒指|239|ring|uncommon|0
Ring of X-ray Vision|透视戒指|239|ring|rare|1
Robe of Eyes|百眼法袍|240|wondrous|rare|1
Robe of Scintillating Colors|绚彩法袍|240|wondrous|very rare|1
Robe of Stars|群星法袍|240|wondrous|very rare|1
Robe of the Archmagi|大法师之袍|240|wondrous|legendary|1
Robe of Useful Items|百宝袍|240|wondrous|uncommon|0
Rod of Absorption|吸收权杖|241|rod|very rare|1
Rod of Alertness|警戒权杖|241|rod|very rare|1
Rod of Lordly Might|威权之杖|241|rod|legendary|1
Rod of Resurrection|复生权杖|242|rod|legendary|1
Rod of Rulership|统治权杖|242|rod|rare|1
Rod of Security|避难权杖|242|rod|very rare|0
Rope of Climbing|攀爬绳|242|wondrous|uncommon|0
Rope of Entanglement|纠缠绳|242|wondrous|rare|0
Scarab of Protection|防护圣甲虫|243|wondrous|legendary|1
Scimitar of Speed|速度弯刀|243|weapon|very rare|1
Sending Stones|传讯石|243|wondrous|uncommon|0
Sentinel Shield|哨兵盾|243|armor|uncommon|0
Shield, +1, +2, or +3|加值盾|243|armor|uncommon|0
Shield of Missile Attraction|引弹盾|243|armor|rare|1
Shield of the Cavalier|骑士盾|243|armor|very rare|1
Slippers of Spider Climbing|蛛行便鞋|244|wondrous|uncommon|1
Sovereign Glue|万能胶|244|wondrous|legendary|0
Spellguard Shield|护法盾|244|armor|very rare|1
Spell Scroll|法术卷轴|244|scroll|varies|0
Sphere of Annihilation|毁灭法球|244|wondrous|legendary|0
Staff of Charming|魅惑法杖|245|staff|rare|1
Staff of Fire|火焰法杖|245|staff|very rare|1
Staff of Frost|冰霜法杖|245|staff|very rare|1
Staff of Healing|治疗法杖|245|staff|rare|1
Staff of Power|力量法杖|245|staff|very rare|1
Staff of Striking|打击法杖|246|staff|very rare|1
Staff of Swarming Insects|虫群法杖|246|staff|rare|1
Staff of the Magi|贤者法杖|246|staff|legendary|1
Staff of the Python|巨蟒法杖|247|staff|uncommon|1
Staff of the Woodlands|林地法杖|247|staff|rare|1
Staff of Thunder and Lightning|雷电法杖|247|staff|very rare|1
Staff of Withering|凋零法杖|248|staff|rare|1
Stone of Controlling Earth Elementals|土元素控制石|248|wondrous|rare|0
Stone of Good Luck (Luckstone)|好运石|248|wondrous|uncommon|1
Sun Blade|阳炎剑|248|weapon|rare|1
Sword of Life Stealing|窃命剑|248|weapon|rare|1
Sword of Sharpness|锋锐剑|248|weapon|very rare|1
Sword of Wounding|创伤剑|248|weapon|rare|1
Talisman of Pure Good|至善护符|248|wondrous|legendary|1
Talisman of the Sphere|法球护符|249|wondrous|legendary|1
Talisman of Ultimate Evil|极恶护符|249|wondrous|legendary|1
Thunderous Greatclub|雷鸣巨棒|249|weapon|very rare|1
Tome of Clear Thought|清明之书|249|wondrous|very rare|0
Tome of Leadership and Influence|领袖之书|249|wondrous|very rare|0
Tome of Understanding|领悟之书|250|wondrous|very rare|0
Trident of Fish Command|驭鱼三叉戟|250|weapon|uncommon|1
Universal Solvent|万能溶剂|250|wondrous|legendary|0
Vicious Weapon|凶残武器|250|weapon|rare|0
Vorpal Sword|斩首剑|250|weapon|legendary|1
Wand of Binding|束缚魔杖|250|wand|rare|1
Wand of Enemy Detection|侦敌魔杖|250|wand|rare|1
Wand of Fear|恐惧魔杖|250|wand|rare|1
Wand of Fireballs|火球魔杖|250|wand|rare|1
Wand of Lightning Bolts|闪电魔杖|251|wand|rare|1
Wand of Magic Detection|侦测魔法魔杖|251|wand|uncommon|0
Wand of Magic Missiles|魔法飞弹魔杖|251|wand|uncommon|0
Wand of Paralysis|麻痹魔杖|251|wand|rare|1
Wand of Polymorph|变形魔杖|251|wand|very rare|1
Wand of Secrets|探秘魔杖|251|wand|uncommon|0
Wand of the War Mage, +1, +2, or +3|战法师魔杖|251|wand|uncommon|1
Wand of Web|蛛网魔杖|251|wand|uncommon|1
Wand of Wonder|奇迹魔杖|251|wand|rare|1
Weapon, +1, +2, or +3|加值武器|253|weapon|uncommon|0
Weapon of Warning|预警武器|253|weapon|uncommon|1
Well of Many Worlds|万界之井|253|wondrous|legendary|0
Wind Fan|风扇|253|wondrous|uncommon|0
Winged Boots|飞翼靴|253|wondrous|uncommon|1
Wings of Flying|飞行之翼|253|wondrous|rare|1
`.trim();
