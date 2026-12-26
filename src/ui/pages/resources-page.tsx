/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.6. */
import { Icon } from "../icons";
import { PageTitle, Panel, EmptyState } from "../primitives";
import { LIBRARY_SCHEMA } from "../../schema";
import { resourceTemplate } from "../../resources";
import type { SheetViewModel } from "../view-model";

export function ResourcesPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    packs,
    character,
    setPacks,
    downloadJson,
    resourceImportRef,
    builtInPackIds,
  } = sheet;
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
        {builtInPackIds.length === 2 && "内置 SRD 中英条目与速查数据（CC BY 4.0）。导入同版外部资源后，如遇同名选项，可单独停用相应的 SRD。"}
        当前使用 {character.ruleset === "5e2014" ? "2014" : "2024"} 规则。2014 和 2024 资源包可单独导入，也可多选。
        导入不会切换规则。如需切换，请在「编辑 → 角色 → 规则版本」中选择。确认后会备份当前角色并新建空白角色。
      </p>
      <Panel title="资源来源" icon="book">
        <div className="pack-list">
          {packs.length ? (
            packs.map((pack) => {
              const counts = Object.entries(
                pack.entries.reduce<Record<string, number>>((acc, entry) => {
                  acc[entry.type] = (acc[entry.type] || 0) + 1;
                  return acc;
                }, {}),
              );
              const isBuiltIn = builtInPackIds.includes(pack.id);
              return (
                <article
                  className={`pack-card ${pack.enabled ? "enabled" : ""} ${isBuiltIn ? "builtin" : ""}`}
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
                      {isBuiltIn && (
                        <span className="builtin-pack-label">内置</span>
                      )}
                    </h3>
                    <div className="pack-counts">
                      {counts.map(([type, count]) => (
                        <span key={type}>
                          {{class:"职业",subclass:"子职",feat:"专长",background:"背景",race:"种族",feature:"特性",specialAbility:"特殊能力",spell:"法术",item:"物品"}[type]} {count}
                        </span>
                      ))}
                      <span>共 {pack.entries.length} 条</span>
                    </div>
                  </div>
                  {!isBuiltIn && (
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
                  )}
                </article>
              );
            })
          ) : (
            <EmptyState>书库为空。选择本地资源包，或下载模板制作自己的条目。</EmptyState>
          )}
        </div>
      </Panel>
    </>
  );
}
