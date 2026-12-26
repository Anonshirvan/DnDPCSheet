/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

const tag = process.argv[2];
const dir = "dist";
if (!/^v\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(tag ?? "")) {
  throw new Error("请指定版本标签，例如 npm run rollback -- v0.9.0-beta.2");
}

const sha = (data) => createHash("sha256").update(data).digest("hex");
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const hashes = new Map();
for (const name of git("tag", "--list", "v*").split("\n")) {
  if (!name) continue;
  const message = git("for-each-ref", "--format=%(contents)", "refs/tags/" + name);
  const pattern = /\bPUBLIC_SHA256[ :]+([0-9a-f]{64})\b/i;
  const hash = message.match(pattern)?.[1];
  if (hash) hashes.set(name, hash.toLowerCase());
}
const expected = hashes.get(tag);
if (!expected) throw new Error("此标签不存在或未记录成品 SHA256");
const filename = "DnD5E半自动角色卡.html";
const archive = join("releases", tag, filename);
const data = await readFile(archive);
if (sha(data) !== expected) throw new Error("归档文件与 Git 标签校验值不符，已停止");

const destinations = [join(dir, "index.html"), join(dir, filename)];
const known = new Set(hashes.values());
for (const file of destinations) {
  const current = await readFile(file).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (current && !known.has(sha(current))) {
    throw new Error(file + " 含未归档的构建，请先另存并移出所选目录");
  }
}
await mkdir(dir, { recursive: true });
for (const file of destinations) {
  const stage = file + "." + process.pid + ".tmp";
  await writeFile(stage, data, { flag: "wx" });
  await rename(stage, file);
  if (sha(await readFile(file)) !== expected) throw new Error(file + " 写入校验失败");
}
console.log("已恢复", "公开版", tag, expected);
console.log("源代码和浏览器数据未变动。");
