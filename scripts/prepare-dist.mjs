/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { copyFile, readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";

const dir = "dist";
const html = await readFile(dir + "/index.html");
const source = html.toString("utf8");
const { version, license } = JSON.parse(await readFile("package.json", "utf8"));
if (license !== "GPL-3.0-only" || !source.includes(license) || !source.includes("GPLv3 许可"))
  throw new Error("GPLv3 标识缺失或不一致");
if (!source.includes(version) || !source.includes('id="license-notices"') ||
    /<script\b[^>]*\bsrc\s*=/i.test(source) || !source.includes('<script type="module">')) {
  throw new Error("单文件构建缺少版本号、许可声明或内联脚本");
}
const bundled = source.match(/<script type="application\/json" id="pcsheet-books"[^>]*>([\s\S]*?)<\/script>/);
let bookSummary = "未提供书库，已构建空库版";
if (bundled) {
  const { schema, packs } = JSON.parse(bundled[1]);
  if (schema !== "pcsheet.resources/library-v1" || !packs.length ||
      new Set(packs.map(pack => pack.id)).size !== packs.length ||
      packs.some(pack => !pack.entries.length))
    throw new Error("内置书库不完整");
  const original = JSON.parse(await readFile("resources/DnDPCSheet.library.json", "utf8"));
  if (JSON.stringify(original) !== JSON.stringify(JSON.parse(bundled[1])))
    throw new Error("内置书库与构建输入不一致");
  bookSummary = "内置 " + packs.length + " 本书，共 " +
    packs.reduce((sum, pack) => sum + pack.entries.length, 0) + " 条";
}
const app = bundled ? source.replace(bundled[0], "") : source;
if (/\.resources\.json/.test(app) || Buffer.byteLength(app) > 800_000)
  throw new Error("应用代码包含额外资源或超出单文件体积上限");
const pinned = new Map([
  ["LICENSE", "3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986"],
  ["NOTICE", "39e1eadd7bd67f6cf9c502404f25f293e41d12828c0395ae25d7db89659b9d6e"],
]);
const notices = source.match(/<script type="text\/plain" id="license-notices">([\s\S]*?)<\/script>/)?.[1];
for (const file of [...pinned.keys(), "node_modules/react/LICENSE", "node_modules/react-dom/LICENSE", "node_modules/scheduler/LICENSE"]) {
  const text = await readFile(file, "utf8");
  if (!notices?.includes(text)) throw new Error("缺少许可 " + file);
  if (pinned.has(file) && createHash("sha256").update(text).digest("hex") !== pinned.get(file))
    throw new Error("许可文件与发行基线不符 " + file);
}
const name = "DnD5E半自动角色卡.html";
await copyFile(dir + "/index.html", dir + "/" + name);
if ((await readdir(dir)).some(file => file !== name && file !== "index.html"))
  throw new Error("输出目录有额外文件，请检查后再分发");
console.log(bookSummary);
console.log("PCSheet v" + version, "SHA-256", createHash("sha256").update(html).digest("hex"));
