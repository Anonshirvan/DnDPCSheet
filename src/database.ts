/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */

export const REVISION_STORE = "characterRevisions";
export const HEAD_STORE = "characterRevisionHeads";
export const CREATED_AT_INDEX = "createdAt";
export const SHEET_STORE = "currentSheet";

export function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("本地数据库操作失败"));
  });
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("pcsheet-public", 3);
    let blocked = false;
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(REVISION_STORE)) {
        db.createObjectStore(REVISION_STORE, { keyPath: "id" })
          .createIndex(CREATED_AT_INDEX, CREATED_AT_INDEX);
      }
      if (!db.objectStoreNames.contains(HEAD_STORE)) {
        db.createObjectStore(HEAD_STORE, { keyPath: "characterId" });
      }
      if (!db.objectStoreNames.contains(SHEET_STORE)) db.createObjectStore(SHEET_STORE);
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      if (blocked) db.close();
      else resolve(db);
    };
    request.onerror = () => reject(request.error || new Error("无法打开本地数据库"));
    request.onblocked = () => {
      blocked = true;
      reject(new Error("请关闭其他角色卡页面后重试"));
    };
  });
}

// 事务内只等待同一事务的 IDB 请求。请求成功后仍可能因配额不足而提交失败。
export async function withTransaction<T>(
  stores: string[],
  mode: IDBTransactionMode,
  run: (tx: IDBTransaction) => Promise<T>,
): Promise<T> {
  const database = await openDatabase();
  try {
    const tx = database.transaction(stores, mode);
    const completion = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error || new Error("本地存储事务已取消"));
    });
    try {
      const result = await run(tx);
      await completion;
      return result;
    } catch (error) {
      try { tx.abort(); } catch { /* 事务可能已终止 */ }
      await completion.catch(() => undefined);
      throw error;
    }
  } finally {
    database.close();
  }
}

// One page owns one snapshot. The record and its token must commit or abort together.
const versionKey = "pcsheet.write-version";
let expectedVersion: string | undefined;
export const conflictEvent = "pcsheet:write-conflict";

export async function readWriteVersion(store: IDBObjectStore) {
  expectedVersion = await requestResult(store.get(versionKey));
}

export function advanceVersion(tx: IDBTransaction) {
  const next = crypto.getRandomValues(new Uint32Array(4)).join("-");
  tx.objectStore(SHEET_STORE).put(next, versionKey);
  tx.addEventListener("complete", () => { expectedVersion = next; });
}

export function guardedWrite<T>(
  stores: string[],
  run: (tx: IDBTransaction) => Promise<T>,
  didWrite: (result: T) => boolean = () => true,
) {
  return withTransaction(stores, "readwrite", async tx => {
    const version = await requestResult(tx.objectStore(SHEET_STORE).get(versionKey));
    if (version !== expectedVersion) {
      window.dispatchEvent(new Event(conflictEvent));
      throw new Error("其他页面已更新数据，本页未覆盖新版本。请导出草稿后重新载入。");
    }
    const result = await run(tx);
    if (didWrite(result)) advanceVersion(tx);
    return result;
  });
}
