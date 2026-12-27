/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function singleFileBundle(): Plugin {
  return {
    name: "pcsheet-single-file",
    enforce: "post",
    transformIndexHtml(html) {
      const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
      const library = new URL("./resources/DnDPCSheet.library.json", import.meta.url);
      let books = "";
      if (existsSync(library)) {
        const raw = readFileSync(library, "utf8");
        if (createHash("sha256").update(raw).digest("hex") !== "c3e9b782c954e47a7593cb7cdd4312d4929dedfca51e9f7671d24f84f87391cc")
          throw new Error("内置书库与 2026.12.26.2 发行版本不一致，请检查 DnDPCSheet.library.json");
        // Keep the book data inert, including any HTML in third-party descriptions.
        books = '<script type="application/json" id="pcsheet-books" data-edition="2026.12.26.2">' +
          raw.replaceAll("<", "\\u003c") + "</script>\n";
      }
      const notices = [
        "PCSheet · Copyright (C) 2026 PCSheet contributors",
        "GPL covers original code and documentation. Third-party books are subject to their own terms.",
        ...(books ? ["内置书库 2026.12.26.2 · 2014 与 2024 角色资源选编。原作 Wizards of the Coast，整理与翻译来自 DND5eChm 不全书社区。各书的来源链接保留在资源包 description 字段。"] : []),
        "GNU General Public License version 3 only · GPL-3.0-only",
        "There is NO WARRANTY.",
        "LICENSE", read("./LICENSE"), "NOTICE", read("./NOTICE"),
        ...["react", "react-dom", "scheduler"].map(name =>
          name + "\n" + read("./node_modules/" + name + "/LICENSE")),
      ].join("\n\n");
      if (/<\/script/i.test(notices)) throw new Error("许可文本包含脚本结束标记");
      return html.replace("</body>", () =>
        books + '<script type="text/plain" id="license-notices">\n' + notices + '\n</script>\n</body>');
    },
    generateBundle(_options, bundle) {
      const htmlEntry = Object.values(bundle).find((entry) => entry.type === "asset" && entry.fileName.endsWith(".html"));
      if (!htmlEntry || htmlEntry.type !== "asset" || typeof htmlEntry.source !== "string") return;

      let html = htmlEntry.source;
      for (const [fileName, entry] of Object.entries(bundle)) {
        if (entry === htmlEntry) continue;
        if (entry.type === "chunk" && entry.isEntry) {
          const scriptPattern = new RegExp(`<script[^>]+src=["'][^"']*${fileName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]*><\\/script>`);
          const inlineScript = `<script type="module">${entry.code.split("</script").join("<\\/script")}</script>`;
          html = html.replace(scriptPattern, () => inlineScript);
          delete bundle[fileName];
        } else if (entry.type === "asset" && fileName.endsWith(".css")) {
          const stylePattern = new RegExp(`<link[^>]+href=["'][^"']*${fileName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]*>`);
          const inlineStyle = `<style>${String(entry.source).split("</style").join("<\\/style")}</style>`;
          html = html.replace(stylePattern, () => inlineStyle);
          delete bundle[fileName];
        }
      }
      htmlEntry.source = html;
    },
  };
}

export default defineConfig({
  publicDir: false,
  base: "./",
  plugins: [react(), singleFileBundle()],
  build: {
    outDir: "dist",
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
