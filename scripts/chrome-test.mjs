/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { spawn } from "node:child_process";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
export async function withChrome(run) {
  const profileDir = await mkdtemp(path.join(os.tmpdir(), "pcsheet-chrome-"));

  const chrome = spawn(chromePath, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ], { stdio: "ignore" });

  let launchError;
  chrome.once("error", error => { launchError = error; });
  const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

  async function debuggerTarget() {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      if (launchError) throw launchError;
      try {
        const port = Number((await readFile(path.join(profileDir, "DevToolsActivePort"), "utf8")).split("\n")[0]);
        const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
        const page = targets.find((target) => target.type === "page");
        if (page) return page;
      } catch {
        // Chrome may need a moment to expose its debugging endpoint.
      }
      await delay(100);
    }
    throw new Error("无法连接无头 Chrome");
  }

  let socket;
  try {
    const target = await debuggerTarget();
    socket = new WebSocket(target.webSocketDebuggerUrl);
    const pending = new Map();
    let messageId = 0;

    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !pending.has(message.id)) return;
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    });

    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });

    function command(method, params = {}, sessionId) {
      const id = ++messageId;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params, sessionId }));
      });
    }

    async function evaluate(expression) {
      const result = await command("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    }

    async function waitFor(expression, label) {
      for (let attempt = 0; attempt < 50; attempt += 1) {
        if (await evaluate(expression)) return;
        await delay(100);
      }
      throw new Error(`等待${label}超时`);
    }
    await run({ command, evaluate, waitFor, delay, socket });
  } finally {
    socket?.close();
    const chromeClosed = new Promise((resolve) => chrome.once("exit", resolve));
    chrome.kill();
    await Promise.race([chromeClosed, delay(2000)]);
    await rm(profileDir, { recursive: true, force: true }).catch(() => undefined);
  }
}
