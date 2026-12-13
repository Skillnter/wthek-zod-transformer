import { ZOD_ERROR_NAMES } from "../constants";
import type { IZodErrorLike } from "../interfaces";

/**
 * Recognises a Zod validation error by its shape, not with `instanceof ZodError`:
 * an app may load a different copy or build of Zod (ES module or CommonJS, Zod 3 or 4,
 * `zod/mini`) than this package would import, and `instanceof` fails across them.
 *
 * @param {unknown} error The value to check.
 * @returns {boolean} `true` if the value is a Zod validation error.
 *
 * @example
 * ```typescript
 * import { isZodError } from "@wthek/zod-transformer";
 *
 * if (isZodError(err)) console.log(err.issues);
 * ```
 */
export function isZodError(error: unknown): error is IZodErrorLike {
  if (typeof error !== "object" || error === null) return false;
  const { name, issues } = error as { name?: unknown; issues?: unknown };
  return (
    typeof name === "string" &&
    ZOD_ERROR_NAMES.indexOf(name) !== -1 &&
    Array.isArray(issues)
  );
}
