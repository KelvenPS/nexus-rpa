import { logger } from "../system/logger.js";

const PATTERN = /\{\{(\w+)\}\}/g;

/**
 * Interpolates {{variable}} placeholders in a string.
 * If a variable is not found, leaves the placeholder intact and logs a warning.
 */
export function interpolate(
  value: string,
  variables: Record<string, unknown>,
  context = "interpolator"
): string {
  return value.replace(PATTERN, (match, key) => {
    if (key in variables) {
      return String(variables[key]);
    }
    logger.warn(context, `Variável '${key}' não encontrada. Usando placeholder literal.`);
    return match;
  });
}

/**
 * Recursively interpolates all string values in a config object.
 */
export function interpolateConfig(
  config: Record<string, unknown>,
  variables: Record<string, unknown>,
  context = "interpolator"
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(config)) {
    if (typeof v === "string") {
      result[k] = interpolate(v, variables, context);
    } else if (Array.isArray(v)) {
      result[k] = v.map((item) =>
        typeof item === "string" ? interpolate(item, variables, context) : item
      );
    } else if (v !== null && typeof v === "object") {
      result[k] = interpolateConfig(v as Record<string, unknown>, variables, context);
    } else {
      result[k] = v;
    }
  }
  return result;
}
