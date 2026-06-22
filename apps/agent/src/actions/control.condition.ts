import type { ActionContext, ActionResult } from "../executor/action-context.js";
import { interpolate } from "../executor/variable-interpolator.js";
import { logger } from "../system/logger.js";

type Operator =
  | "equals"
  | "notEquals"
  | "contains"
  | "isEmpty"
  | "isNotEmpty"
  | "greaterThan"
  | "lessThan";

function resolveValue(raw: unknown, variables: Record<string, unknown>): unknown {
  if (typeof raw === "string") {
    const interpolated = interpolate(raw, variables, "control.condition");
    // Try to parse booleans/numbers from string
    if (interpolated === "true") return true;
    if (interpolated === "false") return false;
    const n = Number(interpolated);
    if (!isNaN(n) && interpolated.trim() !== "") return n;
    return interpolated;
  }
  return raw;
}

function evaluate(left: unknown, operator: Operator, right: unknown): boolean {
  switch (operator) {
    case "equals":
      return String(left) === String(right);
    case "notEquals":
      return String(left) !== String(right);
    case "contains":
      return String(left).toLowerCase().includes(String(right).toLowerCase());
    case "isEmpty":
      return left === "" || left === null || left === undefined;
    case "isNotEmpty":
      return left !== "" && left !== null && left !== undefined;
    case "greaterThan":
      return Number(left) > Number(right);
    case "lessThan":
      return Number(left) < Number(right);
    default:
      return false;
  }
}

export async function executeControlCondition(ctx: ActionContext): Promise<ActionResult> {
  const left = resolveValue(ctx.config.left, ctx.variables);
  const operator = String(ctx.config.operator ?? "equals") as Operator;
  const right = resolveValue(ctx.config.right, ctx.variables);

  const result = evaluate(left, operator, right);

  logger.info(
    "control.condition",
    `${JSON.stringify(left)} ${operator} ${JSON.stringify(right)} → ${result}`
  );

  return {
    success: true,
    output: { result, left, operator, right },
  };
}
