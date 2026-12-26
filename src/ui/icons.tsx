/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import type { ReactNode } from "react";

export type IconName =
  | "book"
  | "edit"
  | "lock"
  | "download"
  | "upload"
  | "history"
  | "reset"
  | "shield"
  | "heart"
  | "spark"
  | "sword"
  | "bag"
  | "scroll"
  | "feather"
  | "database"
  | "plus"
  | "trash"
  | "moon"
  | "sun"
  | "check"
  | "chevron"
  | "user"
  | "coins"
  | "speed"
  | "dice"
  | "print";

const iconPaths: Record<IconName, ReactNode> = {
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M5 21h14" />
    </>
  ),
  history: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2M3 12H1m2-5L1.5 5.5" />
    </>
  ),
  reset: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />,
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z" />
  ),
  spark: (
    <path d="m12 3-1.7 4.8L6 10l4.3 2.2L12 17l1.7-4.8L18 10l-4.3-2.2L12 3ZM5 16l-.8 2.2L2 19l2.2.8L5 22l.8-2.2L8 19l-2.2-.8L5 16Zm14-14-.8 2.2L16 5l2.2.8L19 8l.8-2.2L22 5l-2.2-.8L19 2Z" />
  ),
  sword: (
    <>
      <path d="m14.5 5.5 4-4 4 4-4 4" />
      <path d="m13 7 4 4" />
      <path d="M2 22 13.5 10.5" />
      <path d="m8 17-3-3" />
    </>
  ),
  bag: (
    <>
      <path d="M6 8h12l2 13H4L6 8Z" />
      <path d="M9 8V5a3 3 0 0 1 6 0v3" />
    </>
  ),
  scroll: (
    <>
      <path d="M6 3h12v18H7a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2Z" />
      <path d="M9 7h6M9 11h6M9 15h4" />
    </>
  ),
  feather: (
    <>
      <path d="M20.2 3.8c-4-4-11 1-13.7 5.5C4.3 13 4 17 4 20c3-1 7-1.3 10.7-3.5 4.5-2.7 9.5-8.7 5.5-12.7Z" />
      <path d="M4 20 16 8" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6" />
    </>
  ),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 22a8 8 0 0 1 16 0" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="8" cy="8" rx="5" ry="3" />
      <path d="M3 8v4c0 1.7 2.2 3 5 3 1 0 2-.2 2.7-.5" />
      <path d="M13 11c2.8 0 5 1.3 5 3s-2.2 3-5 3-5-1.3-5-3 2.2-3 5-3Z" />
      <path d="M8 14v4c0 1.7 2.2 3 5 3s5-1.3 5-3v-4" />
    </>
  ),
  speed: (
    <>
      <path d="M3 12h7M5 8h7M7 16h5" />
      <path d="M14 6l6 6-6 6" />
    </>
  ),
  dice: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8" cy="8" r="1" />
      <circle cx="16" cy="8" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="8" cy="16" r="1" />
      <circle cx="16" cy="16" r="1" />
    </>
  ),
  print: (
    <>
      <path d="M6 9V3h12v6" />
      <rect x="4" y="9" width="16" height="8" rx="2" />
      <path d="M7 14h10v7H7z" />
    </>
  ),
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}
