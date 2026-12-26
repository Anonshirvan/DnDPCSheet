/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import type { AbilityKey, BonusAdjustment, RollAdjustment } from "./types";

export type FormulaVariables = Record<AbilityKey | "pb" | "level", number>;

type Token = { type: "number" | "name" | "operator" | "left" | "right"; value: string };

function tokenize(expression: string): Token[] {
  if (expression.length > 200) throw new Error("公式过长（最多 200 个字符）");
  const normalized = expression.replaceAll("−", "-").replaceAll("×", "*").replaceAll("÷", "/").replaceAll("（", "(").replaceAll("）", ")");
  const tokens: Token[] = [];
  let index = 0;
  while (index < normalized.length) {
    const rest = normalized.slice(index);
    const whitespace = rest.match(/^\s+/);
    if (whitespace) { index += whitespace[0].length; continue; }
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
    if (number) { tokens.push({ type: "number", value: number[0] }); index += number[0].length; continue; }
    const name = rest.match(/^[a-zA-Z]+/);
    if (name) { tokens.push({ type: "name", value: name[0].toLowerCase() }); index += name[0].length; continue; }
    const char = normalized[index];
    if ("+-*/".includes(char)) tokens.push({ type: "operator", value: char });
    else if (char === "(") tokens.push({ type: "left", value: char });
    else if (char === ")") tokens.push({ type: "right", value: char });
    else throw new Error(`无法识别「${char}」`);
    index += 1;
  }
  if (tokens.length > 128) throw new Error("公式过于复杂（最多 128 个符号）");
  return tokens;
}

export function evaluateFormula(expression: string, variables: FormulaVariables): number {
  if (!expression.trim()) return 0;
  const tokens = tokenize(expression);
  let cursor = 0;
  const peek = () => tokens[cursor];
  const take = () => tokens[cursor++];

  const factor = (): number => {
    const token = take();
    if (!token) throw new Error("公式不完整");
    if (token.type === "operator" && (token.value === "+" || token.value === "-")) {
      const value = factor();
      return token.value === "-" ? -value : value;
    }
    if (token.type === "number") return Number(token.value);
    if (token.type === "name") {
      if (!(token.value in variables)) throw new Error(`未知变量「${token.value}」`);
      return variables[token.value as keyof FormulaVariables];
    }
    if (token.type === "left") {
      const value = expressionValue();
      if (take()?.type !== "right") throw new Error("缺少右括号");
      return value;
    }
    throw new Error("公式格式错误");
  };
  const term = (): number => {
    let value = factor();
    while (peek()?.type === "operator" && "*/".includes(peek().value)) {
      const operator = take().value;
      const right = factor();
      if (operator === "/" && right === 0) throw new Error("不能除以 0");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  };
  const expressionValue = (): number => {
    let value = term();
    while (peek()?.type === "operator" && "+-".includes(peek().value)) {
      const operator = take().value;
      const right = term();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  };

  const result = expressionValue();
  if (cursor !== tokens.length) throw new Error("公式末尾存在多余内容");
  if (!Number.isFinite(result)) throw new Error("公式结果无效");
  return result;
}

export function adjustmentBonus(adjustment: BonusAdjustment, variables: FormulaVariables) {
  return Number(adjustment.bonus || 0) + evaluateFormula(adjustment.formula || "", variables);
}

export function rollTotal(baseModifier: number, adjustment: RollAdjustment, variables: FormulaVariables) {
  return baseModifier + Math.floor(variables.pb * adjustment.proficiency) + adjustmentBonus(adjustment, variables);
}
