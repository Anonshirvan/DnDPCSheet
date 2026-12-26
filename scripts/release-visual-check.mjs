/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.6. */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { withChrome } from "./chrome-test.mjs";

const target = process.argv[2] || "dist/index.html";
const appUrl = /^(https?|file):/.test(target) ? target : pathToFileURL(target).href;
const outputDir = path.resolve(process.argv[3] || "artifacts/release-visual-check");
await mkdir(outputDir, { recursive: true });

await withChrome(async ({ command, evaluate, waitFor, delay }) => {
  async function setViewport(width, height) {
    await command("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width <= 560,
    });
    await delay(150);
  }

  async function inspect(name, width, height) {
    await setViewport(width, height);
    const layout = await evaluate(`(() => {
      const root = document.documentElement;
      const offenders = [...document.querySelectorAll("body *")]
        .filter((element) => {
          const style = getComputedStyle(element);
          if (style.position === "fixed" || style.position === "absolute") return false;
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1);
        })
        .slice(0, 12)
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          className: String(element.className || ""),
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
        }));
      const hero = document.querySelector(".hero-card")?.getBoundingClientRect();
      const badge = document.querySelector(".inspiration")?.getBoundingClientRect();
      if (hero && badge && (badge.top < hero.top || badge.bottom > hero.bottom || badge.right > hero.right)) {
        offenders.push({className:"inspiration", reason:"outside hero"});
      }
      return {
        viewport: innerWidth,
        clientWidth: root.clientWidth,
        scrollWidth: root.scrollWidth,
        offenders,
      };
    })()`);
    const screenshot = await command("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path.join(outputDir, `${name}-${width}.png`), Buffer.from(screenshot.data, "base64"));
    return { name, ...layout };
  }

  async function openBookmark(label, heading) {
    await evaluate(`(() => {
      const button = [...document.querySelectorAll(".bookmarks button")]
        .find((entry) => entry.textContent.includes(${JSON.stringify(label)}));
      button?.click();
    })()`);
    await waitFor(
      `[...document.querySelectorAll(".page-title h2")].some((entry) => entry.textContent.includes(${JSON.stringify(heading)}))`,
      `${heading}页`,
    );
  }

  const results = [];

  await command("Page.enable");
  await command("Runtime.enable");
  await command("Page.navigate", { url: appUrl });
  await waitFor(`document.readyState === "complete" && Boolean(document.querySelector(".quick-stats"))`, "应用首页");

  results.push(await inspect("overview", 1440, 1000));
  results.push(await inspect("overview", 1152, 900));
  results.push(await inspect("overview", 960, 900));
  results.push(await inspect("overview", 375, 812));
  results.push(await inspect("overview", 320, 812));

  if (await evaluate("window.PCSheetResources.listPacks().some(p=>p.id==='pcsheet-srd-2024')")) {
    await openBookmark("资源", "资源书库");
    results.push(await inspect("srd-library", 375, 812));
    results.push(await inspect("srd-library", 320, 812));
  }
  await openBookmark("物品", "物品与行囊");
  await waitFor(`Boolean(document.querySelector(".inventory-table"))`, "物品页");

  await evaluate(`(() => {
    const edit = [...document.querySelectorAll(".toolbar-button")]
      .find((entry) => entry.textContent.includes("编辑"));
    edit?.click();
  })()`);
  await waitFor(`Boolean(document.querySelector(".add-entry-button"))`, "物品添加按钮");
  await evaluate(`document.querySelector(".add-entry-button")?.click()`);
  await waitFor(`Boolean(document.querySelector(".library-results button"))`, "物品资源列表");
  await evaluate(`document.querySelector(".library-results button")?.click()`);
  await evaluate(`(() => {
    const confirm = [...document.querySelectorAll(".modal button")]
      .find((entry) => entry.textContent.includes("加入角色卡"));
    confirm?.click();
  })()`);
  await waitFor(`document.querySelectorAll(".inventory-row:not(.inventory-head)").length > 0`, "物品条目");

  results.push(await inspect("inventory", 375, 812));
  results.push(await inspect("inventory", 320, 812));

  await openBookmark("角色", "角色档案");
  results.push(await inspect("character", 1440, 1000));
  results.push(await inspect("character", 375, 812));

  await openBookmark("法术", "法术书");
  results.push(await inspect("spells", 1440, 1000));
  results.push(await inspect("spells", 375, 812));

  await openBookmark("资源", "资源书库");
  results.push(await inspect("resources", 1440, 1000));
  results.push(await inspect("resources", 375, 812));

  const forbiddenText = [
    "游玩时可直接填写",
    "结余由起始财富与流水实时重算",
    "由当前角色的派生数值生成",
    "全施法者、1/2 施法者和 1/3 施法者",
    "支持 PCS 资源协议",
    "单文件页面会公开一个小型运行时接口",
    "恢复会把工作基点切到所选节点",
  ];
  const visibleText = await evaluate(`document.body.innerText`);
  const visibleForbiddenText = forbiddenText.filter((entry) => visibleText.includes(entry));

  const failures = results.filter((result) => result.scrollWidth > result.clientWidth || result.offenders.length > 0);
  console.log(JSON.stringify({ outputDir, results, visibleForbiddenText }, null, 2));
  if (failures.length || visibleForbiddenText.length) process.exitCode = 1;
});
