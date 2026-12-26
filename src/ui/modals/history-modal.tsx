/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { useMemo, useState } from "react";
import { buildCharacterRevisionTrees } from "../../history";
import type { CharacterRevision, CharacterRevisionTreeNode } from "../../types";
import { Icon } from "../icons";
import { formatRevisionTime, rulesetLabels } from "../meta";
import { EmptyState } from "../primitives";

const revisionReasonLabels: Record<CharacterRevision["reason"], string> = {
  "edit-commit": "完成编辑",
  "before-import": "导入前备份",
  "before-reset": "重置前备份",
  "before-restore": "恢复前备份",
  manual: "手动保存",
};

function RevisionTreeNode({
  node,
  selectedId,
  headId,
  busy,
  onSelect,
  onDelete,
}: {
  node: CharacterRevisionTreeNode;
  selectedId: string;
  headId?: string;
  busy: boolean;
  onSelect: (id: string) => void;
  onDelete: (revision: CharacterRevision) => void;
}) {
  const { revision, children } = node;
  const selected = revision.id === selectedId;
  const isHead = revision.id === headId;
  return (
    <li className="history-tree-node">
      <div
        className={`history-row ${selected ? "selected" : ""} ${isHead ? "head" : ""}`}
      >
        <button
          type="button"
          className="history-select"
          role="radio"
          aria-checked={selected}
          onClick={() => onSelect(revision.id)}
          disabled={busy}
        >
          <i aria-hidden="true" />
          <span>
            <strong>{formatRevisionTime(revision.createdAt)}</strong>
            <small>{revisionReasonLabels[revision.reason]}</small>
          </span>
          <span className="history-meta">
            <b>
              {rulesetLabels[revision.ruleset]} · {revision.level} 级
            </b>
            <small>
              {isHead ? "当前基点" : `节点 ${revision.id.slice(0, 8)}`}
            </small>
          </span>
        </button>
        <button
          type="button"
          className="icon-button danger history-delete"
          aria-label={`删除 ${formatRevisionTime(revision.createdAt)} 的版本分支`}
          title={children.length ? `删除此节点及 ${children.length} 个直接分支` : "删除节点"}
          onClick={() => onDelete(revision)}
          disabled={busy}
        >
          <Icon name="trash" size={15} />
        </button>
      </div>
      {children.length > 0 && (
        <ul>
          {children.map((child) => (
            <RevisionTreeNode
              key={child.revision.id}
              node={child}
              selectedId={selectedId}
              headId={headId}
              busy={busy}
              onSelect={onSelect}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function HistoryModal({
  revisions,
  heads,
  currentCharacterId,
  loading,
  busy,
  onClose,
  onRestore,
  onDelete,
}: {
  revisions: CharacterRevision[];
  heads: Record<string, string>;
  currentCharacterId: string;
  loading: boolean;
  busy: boolean;
  onClose: () => void;
  onRestore: (revision: CharacterRevision) => Promise<void>;
  onDelete: (revision: CharacterRevision) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState(revisions[0]?.id || "");
  const trees = useMemo(
    () => buildCharacterRevisionTrees(revisions),
    [revisions],
  );
  const effectiveSelectedId = revisions.some(
    (revision) => revision.id === selectedId,
  )
    ? selectedId
    : revisions[0]?.id || "";
  const selected = revisions.find(
    (revision) => revision.id === effectiveSelectedId,
  );

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="modal history-modal" role="dialog" aria-modal="true">
        <div className="history-heading">
          <div>
            <p className="modal-kicker">角色版本管理</p>
            <h3>历史版本</h3>
          </div>
          <span>{loading ? "正在读取" : `${revisions.length} 个版本`}</span>
        </div>

        {loading ? (
          <div className="history-loading">正在读取本地版本历史...</div>
        ) : revisions.length === 0 ? (
          <EmptyState>尚无历史版本。</EmptyState>
        ) : (
          <div className="history-list" role="radiogroup" aria-label="历史版本树">
            {trees.map((tree) => (
              <section className="history-character-tree" key={tree.characterId}>
                <header>
                  <span>
                    <strong>{tree.characterName}</strong>
                    {tree.characterId === currentCharacterId && <b>当前角色</b>}
                  </span>
                  <small>{tree.revisionCount} 个节点</small>
                </header>
                <ul className="history-tree">
                  {tree.roots.map((root) => (
                    <RevisionTreeNode
                      key={root.revision.id}
                      node={root}
                      selectedId={effectiveSelectedId}
                      headId={heads[tree.characterId]}
                      busy={busy}
                      onSelect={setSelectedId}
                      onDelete={(revision) => void onDelete(revision)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <div className="modal-actions">
          <button className="small-button ghost" type="button" onClick={onClose} disabled={busy}>
            关闭
          </button>
          <button
            className="small-button accent"
            type="button"
            disabled={!selected || loading || busy}
            onClick={() => selected && void onRestore(selected)}
          >
            {busy ? "处理中..." : "恢复所选版本"}
          </button>
        </div>
      </div>
    </div>
  );
}
