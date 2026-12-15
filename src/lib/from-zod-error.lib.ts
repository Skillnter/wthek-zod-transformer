import { KitHttpError } from "http-error-kit";
import { BAD_REQUEST } from "http-response-status-code";
import type { IKitZodTransformerOptions } from "../interfaces";
import { isZodError, sanitizeZodIssue } from "../utils";

/**
 * Converts a Zod error into a `KitHttpError` without throwing.
 * Returns `null` if the value is not a Zod error.
 *
 * Works with Zod 3, Zod 4 and Zod Mini, from ES modules and CommonJS. The issues
 * go in `details.issues`, through `sanitizeZodIssue`: Zod's shape without the
 * values Zod copies from the request (`input`, `received`, unrecognized
 * `keys`), so the response never echoes the request data.
 *
 * @param {unknown} error The error to check and transform.
 * @param {IKitZodTransformerOptions} [options] Optional message and status.
 * @returns {KitHttpError | null} The transformed `KitHttpError`, or `null` if not a Zod error.
 *
 * @example
 * ```typescript
 * import { fromZodError } from "@wthek/zod-transformer";
 *
 * const kitError = fromZodError(error, { message: "Invalid Input" });
 * if (kitError) {
 *   // handle kitError
 * }
 * ```
 */
export function fromZodError(
  error: unknown,
  options?: IKitZodTransformerOptions,
): KitHttpError | null {
  if (!isZodError(error)) return null;

  const { message = "Zod Validation Failed", statusCode = BAD_REQUEST } =
    options ?? {};
  return new KitHttpError(statusCode, message, {
    issues: error.issues.map(sanitizeZodIssue),
  });
}
