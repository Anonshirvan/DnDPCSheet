/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.7. */
import assert from "node:assert/strict";

// Run in the same disposable profile as the storage tests, before their fixtures.
export async function checkUsage({ command, run, action, click, check, until, reload, url, helpers }) {
  const pack = {
    schema: "pcsheet.resources/v2", id: "trial", version: "1", name: "测试来源",
    entries: [
      { id: "trial-class", type: "class", name: "巡灯人",
        data: { ruleset: "5e2024", classKey: "trail", hitDie: 8, subclassLevel: 3, features: [] } },
      { id: "trial-path", type: "subclass", name: "引路者",
        data: { ruleset: "5e2024", classKey: "trail", features: [
          { id: "light", name: "照明", level: 3, description: "", spellcasting: { mode: "third-down", ability: "int" } },
        ] } },
    ],
  };
  const load = (...packs) => action("upload(1," + packs.map(p => JSON.stringify(JSON.stringify(p))).join(",") + ")");
  const level = 'document.querySelector(".class-selector-row input[type=number]")';
  const setLevel = async text => {
    await run(level + ".focus();" + level + ".select()");
    await command("Input.insertText", { text });
    await action(level + ".blur()");
  };
  const select = (i, id) => action('const s=document.querySelectorAll(".class-selector-row select")[' + i + '];' +
    's.value=' + JSON.stringify(id) + ';s.dispatchEvent(new Event("change",{bubbles:true}))');
  const assertSpells = () => check('(await character()).classes[0].subclassId==="trial-path" && ' +
    '(await character()).spellSources[0].spells.some(s=>s.name==="引灯" && s.prepared && s.freeUsesCurrent===1)');
  await load(pack);
  await click("编辑");
  await click("角色");
  await select(0, "trial-class");
  await setLevel("9");
  await until('(await character()).classes[0].level===9');
  await select(1, "trial-path");
  await until('(await character()).spellSources.length===1');
  await run(`const c=await character();
    c.spellSources[0].spells.push({id:"hand",name:"引灯",level:1,prepared:true,freeUsesCurrent:1,freeUsesMax:2});
    await dbTask(s=>s.put(c,"pcsheet.character.v9"))`);
  await reload();
  await click("编辑");
  await click("角色");
  await run(level + ".focus();" + level + ".select()");
  for (const text of ["1", "0"]) await command("Input.insertText", { text });
  await check('(await character()).classes[0].level===9');
  await run(level + ".blur()");
  await until('(await character()).classes[0].level===10');
  await reload();
  await assertSpells();
  console.log("PASS 逐键输入 9 → 10，保留子职、手选法术与剩余次数");

  await click("编辑");
  await click("角色");
  await setLevel("1.5");
  await check(level + '.value==="10"');
  await action('allow=false');
  await setLevel("2");
  await check('ask.length>0 && ' + level + '.value==="10"');
  await action('allow=true');
  await click("总览");
  await action('rename("等级 10")');
  await click("完成编辑");
  await reload();
  await check('(await character()).classes[0].level===10 && (await historyRows())[0].character.combat.hitDicePools[0].count===10');
  await run(`const c=await character(); c.classes[0].level=9.5; c.combat.hitDicePools[0].count=9.5;
    await dbTask(s=>s.put(c,"pcsheet.character.v9"))`);
  await reload(".storage-alert");
  await check('(await character()).classes[0].level===9.5');
  await run('window.alert=message=>window.failure=message; window.abortKey="pcsheet.character.v9"; click("修复等级")');
  await until("!!window.failure");
  await check('(await character()).classes[0].level===9.5 && !(await dbTask(s=>s.getAllKeys())).some(k=>k.startsWith("pcsheet.recovery."))');
  await run('abortKey=""; click("修复等级")');
  await until('!!document.querySelector(".quick-stats")');
  await check('(await character()).classes[0].level===9 && (await character()).combat.hitDicePools[0].count===9');
  await check('(await dbTask(s=>s.getAllKeys())).some(k=>k.startsWith("pcsheet.recovery.character"))');
  await assertSpells();
  console.log("PASS 拒绝小数等级、取消降级、历史写入、旧档修复");

  const bad = structuredClone(pack);
  bad.version = "2";
  bad.entries[1].data.features = [null];
  await load({ ...pack, id: "another" }, bad);
  await check('(await library()).external.length===1 && (await library()).external[0].version==="1"');
  await run(`const lib=await library();lib.external.push(${JSON.stringify({...bad, id:"broken"})});
    await dbTask(s=>s.put(lib,"pcsheet.resources.v2"))`);
  await reload(".storage-alert");
  await check('(await library()).external.length===2');
  await run('click("隔离异常资源包")');
  await until('!!document.querySelector(".quick-stats")');
  await check('(await library()).external.length===1 && (await library()).external[0].id==="trial"');
  await assertSpells();
  console.log("PASS 拒绝异常批次，启动隔离坏包后保留可用书库");

  const toggle = () => action('[...document.querySelectorAll(".pack-card")].find(el=>el.textContent.includes("测试来源")).querySelector(".pack-toggle").click()');
  await click("资源");
  await toggle();
  await until('!(await library()).external[0].enabled');
  await reload();
  await click("编辑");
  await click("角色");
  await check(level + '.disabled && !!document.querySelector(".missing-source")');
  await click("资源");
  await toggle();
  await until('(await library()).external[0].enabled');
  await click("角色");
  await setLevel("10");
  await until('(await character()).classes[0].level===10');
  await reload();
  await assertSpells();
  console.log("PASS 缺少来源时保护构筑，重新启用后升级并保留法术");

  // A second document shares IndexedDB, but has its own in-memory write queue.
  const { targetId } = await command("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await command("Target.attachToTarget", { targetId, flatten: true });
  const other = async expression => {
    const response = await command("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result.value;
  };
  try {
    await command("Page.enable", {}, sessionId);
    await command("Page.addScriptToEvaluateOnNewDocument", { source: helpers }, sessionId);
    await command("Page.navigate", { url }, sessionId);
    for (let i=0; i<80 && !await other("!!window.PCSheetResources"); i++)
      await new Promise(resolve=>setTimeout(resolve,50));
    assert.equal(await other('PCSheetResources.listPacks().some(p=>p.id==="trial")'), true);
    const waitOther = async expression => {
      for (let i=0; i<80; i++) {
        if (await other(expression)) return;
        await new Promise(resolve=>setTimeout(resolve,50));
      }
      throw new Error("第二页等待超时 " + expression);
    };
    await other('click("历史版本")');
    await waitOther('!!document.querySelector(".history-select")');
    await other('document.querySelector(".history-select").click()');
    await click("编辑");
    await action('rename("第一窗口")');
    await until('(await character()).identity.name==="第一窗口"');
    await other('click("恢复所选版本")');
    await waitOther('!!document.querySelector(".write-conflict")');
    await check('(await historyRows()).length===1 && (await character()).identity.name==="第一窗口"');
    await other('window.previousPage=true; click("重新载入最新数据")');
    await waitOther('!window.previousPage && !!window.PCSheetResources');
    await load({ ...pack, id: "first-only", entries: [] });
    await until('(await library()).external.length===2');
    await other('click("编辑")');
    await other('rename("第二窗口")');
    await waitOther('!!document.querySelector(".write-conflict")');
    await other('click("导出当前角色")');
    assert.equal(await other('download.text().then(s=>JSON.parse(s).character.identity.name)'), "第二窗口");
    await other("PCSheetResources.importPack(" + JSON.stringify({...pack,id:"stale"}) + ").then(()=>false,()=>true)").then(rejected=>assert.equal(rejected,true));
    await check('(await character()).identity.name==="第一窗口" && (await library()).external[1].id==="first-only"');
  } finally {
    await command("Target.closeTarget", { targetId });
  }
  console.log("PASS 双标签页过期写入被拒绝，草稿可导出，角色和书库未覆盖");
  await run("await dbTask((s,r,h)=>{s.clear();r.clear();h.clear()})");
  await reload();
}
