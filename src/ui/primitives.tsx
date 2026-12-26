/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { useState, type ReactNode } from "react";
import type { SheetEntry } from "../types";
import { Icon } from "./icons";
import type { IconName } from "./icons";

export function Field({
  value,
  editing,
  onChange,
  label,
  className = "",
  type = "text",
  min,
  max,
  step,
  commitOnBlur = false,
}: {
  value: string | number;
  editing: boolean;
  onChange: (value: string) => void;
  label: string;
  className?: string;
  type?: "text" | "number";
  min?: number;
  max?: number;
  step?: number;
  commitOnBlur?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      className={`field ${className}`}
      aria-label={label}
      title={label}
      type={type}
      value={draft ?? value}
      min={min}
      max={max}
      step={step}
      disabled={!editing}
      onChange={(event) => commitOnBlur ? setDraft(event.target.value) : onChange(event.target.value)}
      onBlur={commitOnBlur ? event => {
        if (draft !== null && draft !== "" && event.currentTarget.validity.valid && Number(draft) !== value)
          onChange(draft);
        setDraft(null);
      } : undefined}
      onKeyDown={commitOnBlur ? event => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setDraft(null);
      } : undefined}
    />
  );
}

export function TextArea({
  value,
  editing,
  onChange,
  label,
  rows = 4,
}: {
  value: string;
  editing: boolean;
  onChange: (value: string) => void;
  label: string;
  rows?: number;
}) {
  return (
    <textarea
      className="field textarea"
      aria-label={label}
      title={label}
      rows={rows}
      value={value}
      disabled={!editing}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function PageTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-title">
      <div>
        <p>{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {children && <div className="page-title-actions">{children}</div>}
    </header>
  );
}

export function Panel({
  title,
  icon,
  action,
  children,
  className = "",
}: {
  title: string;
  icon?: IconName;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <header className="panel-title">
        <span>
          {icon && <Icon name={icon} size={17} />}
          {title}
        </span>
        {action}
      </header>
      {children}
    </section>
  );
}

export function ToolbarButton({
  icon,
  children,
  onClick,
  primary = false,
  danger = false,
  disabled = false,
}: {
  icon: IconName;
  children: string;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      className={`toolbar-button ${primary ? "primary" : ""} ${danger ? "danger" : ""}`}
      aria-label={children}
      title={children}
      type="button"
      onClick={onClick}
      disabled={disabled}
    >
      <Icon name={icon} size={16} />
      <span>{children}</span>
    </button>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-glyph">✦</span>
      {children}
    </div>
  );
}

export function AddEntryButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className="add-entry-button"
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon name="plus" size={17} />
    </button>
  );
}

export function EntryCard({
  entry,
  editing,
  onUpdate,
  onDelete,
  badge,
  children,
}: {
  entry: SheetEntry;
  editing: boolean;
  onUpdate: (next: SheetEntry) => void;
  onDelete: () => void;
  badge?: string;
  children?: ReactNode;
}) {
  return (
    <article className="entry-card">
      <div className="entry-card-head">
        <div>
          <Field
            value={entry.name}
            editing={editing}
            label="名称"
            className="entry-name"
            onChange={(name) => onUpdate({ ...entry, name })}
          />
          <Field
            value={entry.source}
            editing={editing}
            label="来源"
            className="entry-source"
            onChange={(source) => onUpdate({ ...entry, source })}
          />
        </div>
        <div className="entry-tools">
          {badge && <span className="paper-badge">{badge}</span>}
          {editing && (
            <button
              className="icon-button danger"
              type="button"
              aria-label="删除"
              onClick={onDelete}
            >
              <Icon name="trash" size={15} />
            </button>
          )}
        </div>
      </div>
      {children}
      <details className="entry-description">
        <summary>
          {entry.description ? "查看详情" : editing ? "补充说明" : "来源未提供说明"}
          {entry.description && <span>{entry.description.replace(/^[^\n]*[A-Za-z][^\n]*\n/, "").trim() || entry.description}</span>}
        </summary>
        {editing ? (
          <TextArea
            value={entry.description}
            editing
            label="描述"
            rows={6}
            onChange={(description) => onUpdate({ ...entry, description })}
          />
        ) : (
          <div className="entry-body">{entry.description}</div>
        )}
      </details>
    </article>
  );
}

export function Dots({
  value,
  onChange,
  danger = false,
}: {
  value: number;
  onChange: (value: number) => void;
  danger?: boolean;
}) {
  return (
    <span className={`dots ${danger ? "danger" : ""}`}>
      {[1, 2, 3].map((dot) => (
        <button
          type="button"
          key={dot}
          className={value >= dot ? "active" : ""}
          aria-label={`设置为 ${dot}`}
          onClick={() => onChange(value === dot ? dot - 1 : dot)}
        />
      ))}
    </span>
  );
}
