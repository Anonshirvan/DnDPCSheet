/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.9. */
import { useState } from "react";
import { Icon } from "../icons";
import { PageTitle, Panel, EmptyState } from "../primitives";
import { LIBRARY_SCHEMA } from "../../schema";
import { addMissingBooks, bundledLibrary, resourceTemplate } from "../../resources";
import type { SheetViewModel } from "../view-model";

export function ResourcesPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    packs,
    character,
    setPacks,
    downloadJson,
    resourceImportRef,
  } = sheet;
  const [query, setQuery] = useState("");
  const enabled = new Set(packs.filter(pack => pack.enabled).map(pack => pack.id));
  const visible = packs.filter(pack => pack.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <PageTitle eyebrow="第八页 · 资源书库" title="资源书库">
        <span className="page-note">
          {packs.filter((pack) => pack.enabled).length} 个来源已启用
        </span>
      </PageTitle>
      <div className="resource-intro">
        <div className="drop-card">
          <Icon name="database" size={30} />
          <div>
            <strong>导入资源包或书库备份</strong>
          </div>
          <button
            className="small-button accent"
            type="button"
            onClick={() => resourceImportRef.current?.click()}
          >
            <Icon name="upload" size={15} />
            选择 JSON
          </button>
        </div>
        <div className="resource-actions">
          {bundledLibrary() && (
            <button className="small-button" type="button" onClick={() => {
              if (window.confirm("补回已删除的内置书？现有书目、版本和启停状态均保持不变。"))
                setPacks(addMissingBooks);
            }}>补回内置书</button>
          )}
          <button
            className="small-button"
            type="button"
            onClick={() =>
              downloadJson("pcsheet-resource-template.json", resourceTemplate)
            }
          >
            <Icon name="download" size={15} />
            下载模板
          </button>
          <button
            className="small-button"
            type="button"
            disabled={!packs.length}
            onClick={() =>
              downloadJson("pcsheet-resource-library.json", {
                schema: LIBRARY_SCHEMA,
                packs,
              })
            }
          >
            <Icon name="download" size={15} />
            备份书库
          </button>
        </div>
      </div>
      <p className="library-note">
        当前角色采用 {character.ruleset.slice(2)} 规则。可多选分书 JSON，或一次导入整套书库。扩展书需配合同版基础书使用。
        每本书可独立启停。导入不会更改角色的规则版本。
      </p>
      <Panel title="资源来源" icon="book">
        {(packs.length > 1 || query) && (
          <div className="library-search">
            <Icon name="book" size={16} />
            <input type="search" placeholder="搜索书名或年份…" aria-label="搜索书名或年份"
              value={query} onChange={event => setQuery(event.target.value)} />
            <span>{visible.length} / {packs.length} 本</span>
          </div>
        )}
        <div className="pack-list">
          {visible.length ? (
            visible.map((pack) => {
              const missing = pack.requires?.filter(book => !enabled.has(book.id)) ?? [];
              const counts = Object.entries(
                pack.entries.reduce<Record<string, number>>((acc, entry) => {
                  acc[entry.type] = (acc[entry.type] || 0) + 1;
                  return acc;
                }, {}),
              );
              return (
                <article
                  className={`pack-card ${pack.enabled ? "enabled" : ""}`}
                  key={pack.id}
                >
                  <button
                    className="pack-toggle"
                    type="button"
                    onClick={() =>
                      setPacks((current) =>
                        current.map((item) =>
                          item.id === pack.id
                            ? { ...item, enabled: !item.enabled }
                            : item,
                        ),
                      )
                    }
                  >
                    <span />
                    <strong>{pack.enabled ? "已启用" : "已停用"}</strong>
                  </button>
                  <div>
                    <h3>
                      {pack.name}
                      <small>v{pack.version}</small>
                    </h3>
                    {pack.enabled && missing.length > 0 && (
                      <p className="missing-source">请导入并启用 {missing.map(book => book.name).join("、")}</p>
                    )}
                    <div className="pack-counts">
                      {counts.map(([type, count]) => (
                        <span key={type}>
                          {{class:"职业",subclass:"子职",feat:"专长",background:"背景",race:"种族",feature:"特性",specialAbility:"特殊能力",spell:"法术",item:"物品"}[type]} {count}
                        </span>
                      ))}
                      <span>共 {pack.entries.length} 条</span>
                    </div>
                  </div>
                  <button
                    className="icon-button danger"
                    type="button"
                    aria-label="删除资源包"
                    onClick={() => {
                      if (
                        window.confirm(
                          `移除资源包「${pack.name}」？已加入角色卡的条目不会被删除。`,
                        )
                      )
                        setPacks((current) =>
                          current.filter(
                            (item) => item.id !== pack.id,
                          ),
                        );
                    }}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </article>
              );
            })
          ) : (
            <EmptyState>{packs.length ? "没有匹配的书目。" : "书库为空。请先导入对应版本的基础书，再按需添加扩展书。"}</EmptyState>
          )}
        </div>
      </Panel>
    </>
  );
}
