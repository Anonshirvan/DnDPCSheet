/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
export const CHARACTER_SCHEMA = "pcsheet.character/v9" as const;
export const RESOURCE_SCHEMA = "pcsheet.resources/v2" as const;

export const LIBRARY_SCHEMA = "pcsheet.resources/library-v1" as const;

export const storageKeys = {
  character: "pcsheet.character.v9",
  resources: "pcsheet.resources.v2",
} as const;
