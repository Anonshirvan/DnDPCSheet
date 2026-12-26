/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import type { ReactNode } from "react";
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
}: {
  value: string | number;
  editing: boolean;
  onChange: (value: string) => void;
  label: string;
  className?: string;
  type?: "text" | "number";
  min?: number;
  max?: number;
}) {
  return (
    <input
      className={`field ${className}`}
      aria-label={label}
      title={label}
      type={type}
      value={value}
      min={min}
      max={max}
      disabled={!editing}
      onChange={(event) => onChange(event.target.value)}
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
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      className={`toolbar-button ${primary ? "primary" : ""} ${danger ? "danger" : ""}`}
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
}: {
  entry: SheetEntry;
  editing: boolean;
  onUpdate: (next: SheetEntry) => void;
  onDelete: () => void;
  badge?: string;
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
      <details className="entry-description">
        <summary>简介</summary>
        <TextArea
          value={entry.description}
          editing={editing}
          label="描述"
          rows={3}
          onChange={(description) => onUpdate({ ...entry, description })}
        />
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
