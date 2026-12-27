/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import type { InventoryEntry } from "./types";

// Keep manual entries flexible. Resources can declare attunement either
// for the whole item or for individual effects.
export function canAttune(item: InventoryEntry) {
  return !item.resourcePackId || item.optionalAttunement || item.requiresAttunement || item.armorEffect?.requiresAttunement ||
    item.effects.some(effect => effect.requiresAttunement);
}

export function attunementIssue(item: InventoryEntry, active: InventoryEntry[], limit: number) {
  if (!canAttune(item)) return "此物品不需要调谐";
  if (item.quantity <= 0) return "物品数量为 0";
  if (active.some(other => (item.resourceId && item.resourceId === other.resourceId &&
      item.resourcePackId === other.resourcePackId) || item.name.trim() === other.name.trim()))
    return "同一物品不能重复调谐";
  if (active.length >= limit) return "已达到调谐上限，请先解除其他物品的调谐";
  return "";
}

// Old saves and level reductions may leave more attuned items than allowed.
// Suspend overflow in inventory order without deleting the player's choices.
export function resolveAttunements(inventory: InventoryEntry[], limit: number) {
  const active: InventoryEntry[] = [];
  const blocked = new Map<string, string>();
  for (const item of inventory) {
    if (!item.attuned) continue;
    const issue = attunementIssue(item, active, limit);
    if (issue) blocked.set(item.id, issue);
    else active.push(item);
  }
  return {
    active,
    blocked,
    items: blocked.size ? inventory.map(item => blocked.has(item.id) ? { ...item, attuned: false } : item) : inventory,
  };
}
