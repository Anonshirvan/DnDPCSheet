/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { execFileSync } from "node:child_process";

// Inspect the index, including staged additions even when the working copy differs.
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const files = git("ls-files", "--stage", "-z").split("\0").filter(Boolean);
if (!files.length) throw new Error("Git 暂存区为空，请从仓库根目录运行");
const root = new Set([
  ".gitattributes", ".gitignore", ".npmrc", "LICENSE", "NOTICE", "README.md", "index.html",
  "eslint.config.js", "vite.config.ts", "package.json", "package-lock.json",
  "tsconfig.json", "tsconfig.node.json", "tsconfig.app.json",
]);
const objects = [];
for (const record of files) {
  const [meta, path] = record.split("\t");
  const [mode, hash, stage] = meta.split(" ");
  if (mode !== "100644" || stage !== "0" || path.includes("\n") || record.split("\t").length !== 2)
    throw new Error("异常文件或未解决的冲突 " + path);
  const app = /^src\/(?!generated\/)[\w/-]+\.(?:tsx?|css)$/.test(path);
  const script = /^scripts\/(?:[\w-]+\.test\.ts|(?:check-source|chrome-test|prepare-dist|release-visual-check|rollback|(?:storage|usage)-browser\.test)\.mjs)$/.test(path);
  if (!root.has(path) && !app && !script)
    throw new Error("请核对新增文件的分发范围 " + path);
  objects.push({ path, hash });
}

const input = objects.map(({ hash }) => hash + "\n").join("");
const sizes = execFileSync("git", ["cat-file", "--batch-check=%(objectsize)"], { input, encoding: "utf8" }).trim().split("\n").map(Number);
for (const [i, size] of sizes.entries()) {
  if (!Number.isInteger(size) || size > 256 * 1024)
    throw new Error("无法读取对象或文件超出源码体积上限 " + objects[i].path);
}
const data = execFileSync("git", ["cat-file", "--batch"], { input, maxBuffer: 32 * 1024 * 1024 });
let offset = 0;
for (const [i, { path, hash }] of objects.entries()) {
  const start = data.indexOf(10, offset) + 1;
  if (data.toString("utf8", offset, start - 1) !== hash + " blob " + sizes[i])
    throw new Error("Git 对象异常 " + path);
  const source = data.toString("utf8", start, start + sizes[i]);
  offset = start + sizes[i] + 1;
  if (source.includes("\0") || /["'](?:schema|entries)["']\s*:\s*(?:["']pcsheet\.resources\/|\[\s*\{)/.test(source))
    throw new Error("发现二进制或资源数据，请检查 " + path);
}
console.log("公开源码清单检查通过，共", files.length, "个文件");
