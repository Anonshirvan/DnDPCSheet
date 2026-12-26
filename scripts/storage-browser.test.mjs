/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.6. */
import { checkUsage } from "./usage-browser.test.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { withChrome } from "./chrome-test.mjs";

// Only run on a local build in a new disposable browser profile.
const url = pathToFileURL(process.argv[2] || "dist/index.html").href;
const { version } = JSON.parse(await readFile("package.json", "utf8"));
function readPack(year) {
  return JSON.stringify({
    schema:"pcsheet.resources/v2", id:"demo-" + year, version:"1", name:"样例" + year,
    entries:[{id:"demo-class-" + year, name:"自订职业", type:"class",
      data:{ ruleset:"5e" + year, classKey:"demo", features:[], hitDie:8, subclassLevel:3 }}],
  });
}

function installHelpers(dbName) {
  window.ask = [];
  window.allow = true;
  window.confirm = (message) => { ask.push(message); return allow; };
  const realURL = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => { window.download = blob; return realURL(blob); };
  HTMLAnchorElement.prototype.click = () => {};
  window.click = (label) => {
    const button = [...document.querySelectorAll("button")].find((el) => el.textContent.trim() === label);
    if (!button || button.disabled) throw new Error("按钮不可用 " + label);
    button.click();
  };
  window.upload = (index, ...parts) => {
    const transfer = new DataTransfer();
    parts.forEach((part, i) => transfer.items.add(new File([part], index === 2 ? "avatar.png" : i + ".json",
      { type: index === 2 ? "image/png" : "application/json" })));
    const input = document.querySelectorAll("input[type=file]")[index];
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  window.rename = (name) => {
    const field = document.querySelector(".hero-name");
    if (field.disabled) throw new Error("未开启编辑");
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(field, name);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  };
  window.dbTask = async (work) => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open(dbName);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      const tx = db.transaction(["currentSheet", "characterRevisions", "characterRevisionHeads"], "readwrite");
      const req = work(...["currentSheet", "characterRevisions", "characterRevisionHeads"].map(k => tx.objectStore(k)));
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
      return req?.result;
    } finally { db.close(); }
  };
  window.character = () => dbTask(s => s.get("pcsheet.character.v9"));
  window.library = () => dbTask(s => s.get("pcsheet.resources.v2"));
  window.historyRows = () => dbTask((_, r) => r.getAll());
  window.seed = async (count) => {
    const c = await character();
    await dbTask((_, revisions, heads) => {
      revisions.clear();
      heads.clear();
      for (let i = 0; i < count; i++) {
        c.identity.name = "历史" + i;
        revisions.put({ id: "rev" + i, character: c, characterId: c.id, ruleset: c.ruleset,
          characterName: c.identity.name, level: 1, parentRevisionId: i ? "rev" + (i - 1) : undefined,
          createdAt: new Date(1710000000000 + i * 1000).toISOString(), reason: "edit-commit" });
      }
      heads.put({ characterId: c.id, revisionId: "rev" + (count - 1) });
    });
  };
  const original = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (value, key) {
    if (key && key === window.abortKey) {
      const request = original.call(this, ...arguments);
      request.addEventListener("success", () => this.transaction.abort());
      return request;
    }
    if (window.failKey && key === failKey) throw new DOMException("模拟配额不足", "QuotaExceededError");
    return original.call(this, ...arguments);
  };
  window.portrait = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 860;
    const ctx = canvas.getContext("2d");
    const pixels = ctx.createImageData(960, 860);
    for (let i = 0; i < pixels.data.length; i++) pixels.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
    ctx.putImageData(pixels, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (blob.size < 2500000 || blob.size > 3145728) throw new Error("测试头像大小异常");
    upload(2, blob);
  };
}

await withChrome(async ({ command, evaluate, waitFor, socket }) => {
  const errors = [];
  socket.addEventListener("message", ({ data }) => {
    const event = JSON.parse(data);
    if (event.method === "Runtime.exceptionThrown") errors.push(event.params.exceptionDetails.text);
  });
  const run = (expr) => evaluate("(async () => { " + expr + " })()");
  const check = async (expr) => assert.ok(await run("return " + expr), expr);
  const until = (expr) => waitFor("(async () => " + expr + ")()", expr);
  const action = async (expr) => {
    await run(expr);
    await until('document.querySelector(".app-shell")?.inert === false');
  };
  const click = label => action("click(" + JSON.stringify(label) + ")");
  async function reload(expected = ".quick-stats") {
    await run("window.previousPage = true");
    await command("Page.reload");
    await until("!window.previousPage && !!document.querySelector(" + JSON.stringify(expected) + ")");
  }

  await command("Page.enable");
  await command("Runtime.enable");
  const helpers = "(" + installHelpers.toString() + ")(" + JSON.stringify("pcsheet-public") + ")";
  await command("Page.addScriptToEvaluateOnNewDocument", { source: helpers });
  await command("Page.navigate", { url });
  await until('!!document.querySelector(".quick-stats")');
  assert.ok((await evaluate('document.querySelector(".page-footer").textContent')).includes("v" + version));
  await check('document.querySelector("#license-notices").textContent.includes("GPL-3.0-only")');
  await check('document.querySelector(".license-link").textContent.trim() === "GPLv3 许可"');
  await action('document.querySelector(".license-link").click()');
  await check('document.querySelector("dialog[open] pre").textContent.includes("Version 3, 29 June 2007")');
  await check('document.querySelector("dialog[open] pre").textContent.includes("END OF TERMS AND CONDITIONS")');
  await check('document.querySelector("dialog[open] pre").textContent.includes("Third-party notices and attribution")');
  await action('document.querySelector("dialog[open] button").click()');
  await check('!document.querySelector("dialog[open]")');
  await check('JSON.stringify(await library()).length < 100');
  await until('!!window.PCSheetResources');
  assert.equal(await run('return PCSheetResources.listPacks().length'), 2);
  await checkUsage({ command, run, action, click, check, until, reload, url, helpers });
  await click("编辑");
  await action('rename("甲")');
  await until('(await character()).identity.name === "甲"');
  await click("导出");
  await action('window.archive = download; rename("乙")');
  await until('(await character()).identity.name === "乙"');
  await action('upload(0, JSON.stringify({app:"PCSheet",character:{schema:"pcsheet.character/v9"}}))');
  await check('!ask.length && (await character()).identity.name === "乙"');
  await action('allow=false; upload(0, archive)');
  await check('ask.length === 1 && !(await historyRows()).length && (await character()).identity.name === "乙"');
  await action('allow=true; window.failKey="pcsheet.character.v9"; upload(0, archive)');
  await check('!(await historyRows()).length && (await character()).identity.name === "乙"');
  await action('failKey=""; window.abortKey="pcsheet.character.v9"; upload(0, archive)');
  await check('!(await historyRows()).length && (await character()).identity.name === "乙"');
  await action('abortKey=""; upload(0, archive)');
  await until('(await character()).identity.name === "甲"');
  await check('(await historyRows())[0].character.identity.name === "乙"');
  console.log("PASS 角色校验、取消、写入失败回滚、确认后备份");

  await click("编辑");
  await action('failKey="pcsheet.character.v9"; rename("未保存")');
  await until('!!document.querySelector(".storage-alert")');
  await check('(await character()).identity.name === "甲"');
  await click("导出当前角色");
  await check('JSON.parse(await download.text()).character.identity.name === "未保存"');
  await action('failKey=""; click("重试保存")');
  await until('!document.querySelector(".storage-alert") && (await character()).identity.name === "未保存"');
  await click("完成编辑");
  console.log("PASS 自动保存异常时保留旧值、导出及重试");

  await run("await seed(99)");
  await click("编辑");
  await click("完成编辑");
  await check('(await historyRows()).length === 100');
  await click("历史版本");
  await until('document.querySelectorAll(".history-select").length === 100');
  await check('document.querySelectorAll(".history-tree > li").length === 1');
  await action('document.querySelector(".history-select").click(); window.failKey="pcsheet.character.v9"');
  await click("恢复所选版本");
  await check('(await historyRows()).some(r=>r.id==="rev0") && !(await historyRows()).some(r=>r.reason==="before-restore")');
  await action('failKey=""; click("恢复所选版本")');
  await until('(await character()).identity.name === "历史0"');
  await check('(await historyRows()).length === 100 && (await historyRows()).some(r=>r.reason==="before-restore")');
  await check('(await dbTask((_,r,h)=>h.getAll()))[0].revisionId === "rev0"');
  await click("历史版本");
  await until('document.querySelectorAll(".history-select").length === 100');
  await check('document.querySelectorAll(".history-tree > li").length === 2');
  await action('allow=false; document.querySelectorAll(".history-tree > li")[1].querySelector(".history-delete").click()');
  await check('ask.at(-1).includes("98 个后代")');
  await click("关闭");
  await reload();
  await check('document.querySelector(".hero-name").value === "历史0"');
  console.log("PASS 99、100、101 次写入，恢复保护、失败回滚、分支与删除范围一致");

  // Old local-edition data must not seed a public sheet, even on shared file origins.
  await run(`localStorage["pcsheet.resources.v2"] = "{old";
    localStorage["pcsheet.character.v9"] = "{old";
    await dbTask(s => s.clear())`);
  await reload();
  await check('PCSheetResources.listPacks().length===2 && PCSheetResources.listPacks().every(p=>p.enabled)');
  await check('!document.querySelector(".library-prompt")');
  await check('(await indexedDB.databases()).some(db=>db.name==="pcsheet-public")');
  await check('!(await indexedDB.databases()).some(db=>db.name==="pcsheet")');
  await check('document.querySelector("#license-notices").textContent.includes("creativecommons.org/licenses/by/4.0/legalcode")');
  const built = await run('return PCSheetResources.exportPacks()');
  assert.deepEqual(built.map(p=>p.id), ["pcsheet-srd-2024","pcsheet-srd-2014"]);
  for (const p of built) {
    assert.equal(p.entries.filter(e=>e.type==="class").length,12);
    assert.equal(p.entries.filter(e=>e.type==="spell").length,p.id.endsWith("2024")?339:319);
  }
  await click("编辑");
  await click("角色");
  await check('document.querySelector(".class-selector-row select").options.length===13');
  await action('const f=document.querySelector(".class-selector-row select");f.value="pcsheet-srd-2024-class-wizard";f.dispatchEvent(new Event("change",{bubbles:true}))');
  await until('(await character()).spellSources.some(s=>s.ability==="int")');
  await click("完成编辑");
  await click("资源");
  await check('document.querySelectorAll(".builtin").length===2 && !document.querySelector(".builtin .danger")');
  await action('document.querySelector(".builtin .pack-toggle").click()');
  await until('!(await library()).srdEnabled[0]');
  await reload();
  await check('!PCSheetResources.listPacks()[0].enabled && PCSheetResources.listPacks()[1].enabled');
  const oldPack = {schema:"pcsheet.resources/v2",id:"old-pack",name:"自制职业",version:"1",enabled:true,
    entries:[{type:"class",id:"old-class",name:"先驱",data:{classKey:"old",features:[],ruleset:"5e2014"}}]};
  await run('await dbTask(s=>s.put({coreEnabled:false,external:['+JSON.stringify(oldPack)+']},"pcsheet.resources.v2"))');
  await reload();
  await check('PCSheetResources.listPacks()[0].enabled && !PCSheetResources.listPacks()[1].enabled && PCSheetResources.listPacks()[2].id==="old-pack"');
  await check('(await character()).classes[0].classResourceId==="pcsheet-srd-2024-class-wizard"');
  await run('await dbTask(s=>s.put({coreEnabled:false,external:[]},"pcsheet.resources.v2"))');
  await reload();
  await check('PCSheetResources.listPacks().every(p=>p.enabled)');
  await click("资源");
  for(let i=0;i<2;i++){
    await action('document.querySelector(".builtin.enabled .pack-toggle").click()');
    await until('!(await library()).srdEnabled['+i+']');
  }
  await reload();
  await check('!!document.querySelector(".library-prompt") && !(await library()).external.length');
  await click("打开书库");
  console.log("PASS 公开版双 SRD、法师建卡、独立启停、旧版书库升级与隔离");

  for (const year of [2014, 2024]) {
    const raw = readPack(year);
    const pack = JSON.parse(raw);
    const classes = pack.entries.filter(e => e.type === "class");
    const load = () => action("upload(1, " + JSON.stringify(raw) + ")");
    await load();
    await until("PCSheetResources.listPacks().slice(2).length === 1");
    await load();
    await reload();
    const list = await run("return PCSheetResources.listPacks().slice(2)");
    assert.equal(list.length, 1);
    assert.equal(list[0].id, pack.id);
    assert.equal(list[0].entries, pack.entries.length);
    await check('(await library()).external.length === 1');
    await click("编辑");
    await click("角色");
    if ((await run("return (await character()).ruleset")) !== "5e" + year) {
      await action(`const rules = document.querySelector(".identity-panel select");
        rules.value = "5e${year}";
        rules.dispatchEvent(new Event("change", {bubbles:true}))`);
      await until(`(await character()).ruleset === "5e${year}"`);
    }
    const classSelect = 'document.querySelector(".class-selector-row select")';
    const available = await run("return [..." + classSelect + ".options].slice(1).map(option=>option.value)");
    assert.deepEqual(available.sort(), classes.map(c=>c.id).sort());
    await action("const field=" + classSelect + ";field.selectedIndex=1;field.dispatchEvent(new Event('change',{bubbles:true}))");
    await until('!!(await character()).classes[0].classResourceId');
    await click("完成编辑");
    await click("资源");
    await check('document.querySelectorAll(".builtin").length === 2');
    await action('document.querySelector(".pack-card:not(.builtin) .pack-toggle").click()');
    await until('!PCSheetResources.listPacks().slice(2)[0].enabled');
    await reload();
    await click("角色");
    await check(classSelect + ".options.length === 1");
    await click("资源");
    await action('document.querySelector(".pack-card:not(.builtin) .pack-toggle").click()');
    await until('PCSheetResources.listPacks().slice(2)[0].enabled');
    await click("角色");
    await check(classSelect + ".value === (await character()).classes[0].classResourceId");
    await click("资源");
    await action('document.querySelector(".pack-card .danger").click()');
    await until("!PCSheetResources.listPacks().slice(2).length");
    await reload();
    await check('!(await library()).external.length && !PCSheetResources.listPacks().slice(2).length');
    console.log("PASS", year, pack.entries.length, "条，单独导入、重复导入、职业选择、停用、启用、删除和重载");
  }

  const files = [readPack(2024), readPack(2014)].map(s => JSON.stringify(s)).join(",");
  await action('window.abortKey="pcsheet.resources.v2"; upload(1,' + files + ')');
  await check('!PCSheetResources.listPacks().slice(2).length && !(await library()).external.length');
  await action('abortKey=""; upload(1,' + files + ')');
  await until("PCSheetResources.listPacks().slice(2).length === 2");
  await click("编辑");
  await action("await portrait()");
  await until('(await character()).identity.portrait.length > 3300000');
  await reload();
  await check('document.querySelector(".portrait img").src.length > 3300000 && (await library()).external.length === 2');
  await click("资源");
  await click("备份书库");
  const backup = await run("return await download.text()");
  await run("await dbTask(s => s.delete('pcsheet.resources.v2'))");
  await reload();
  await check("!PCSheetResources.listPacks().slice(2).length");
  await action("upload(1, " + JSON.stringify(backup) + ")");
  await until("PCSheetResources.listPacks().slice(2).length === 2");
  await reload();
  assert.deepEqual(await run("return PCSheetResources.exportPacks()"), JSON.parse(backup).packs);
  console.log("PASS 双包导入、事务回滚、大头像、书库备份和还原");
  assert.deepEqual(errors, []);
});
