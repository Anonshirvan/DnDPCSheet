/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { TextArea, PageTitle, Panel } from "../primitives";
import type { CharacterData } from "../../types";
import type { SheetViewModel } from "../view-model";

export function JournalPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    character,
    editing,
    mutate,
  } = sheet;
  return (
    <>
      <PageTitle eyebrow="第七页 · 私人记录" title="旅途札记" />
      <div className="journal-grid">
        {(
          [
            ["appearance", "外貌与特征", 4],
            ["personality", "个性特点", 4],
            ["ideals", "理想", 4],
            ["bonds", "羁绊", 4],
            ["flaws", "缺点", 4],
            ["backstory", "背景故事", 8],
            ["allies", "盟友与组织", 5],
            ["treasure", "重要宝藏", 5],
            ["notes", "冒险笔记", 8],
          ] as Array<[keyof CharacterData["biography"], string, number]>
        ).map(([key, label, rows]) => (
          <Panel
            title={label}
            icon={key === "backstory" ? "book" : "feather"}
            key={key}
            className={
              key === "backstory" || key === "notes" ? "journal-wide" : ""
            }
          >
            <TextArea
              value={character.biography[key]}
              editing={editing}
              rows={rows}
              label={label}
              onChange={(value) =>
                mutate((draft) => {
                  draft.biography[key] = value;
                })
              }
            />
          </Panel>
        ))}
      </div>
    </>
  );
}
