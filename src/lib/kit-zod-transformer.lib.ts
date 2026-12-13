import type { IKitZodTransformerOptions } from "../interfaces";
import { fromZodError } from "./from-zod-error.lib";

/**
 * Transforms a Zod error into a `KitHttpError` (status `400` by default) and throws it.
 * Any other value is thrown unchanged.
 *
 * @param {unknown} error The error to check and transform.
 * @param {IKitZodTransformerOptions} [options] Optional message and status.
 * @throws {KitHttpError} If the error is a Zod error.
 * @throws {unknown} Otherwise, the original value.
 *
 * @example
 * ```typescript
 * import { KitZodTransformer } from "@wthek/zod-transformer";
 *
 * try {
 *   schema.parse(data);
 * } catch (err) {
 *   KitZodTransformer(err); // Throws KitHttpError if ZodError, or rethrows err
 * }
 * ```
 */
export function KitZodTransformer(
  error: unknown,
  options?: IKitZodTransformerOptions,
): never {
  const kitError = fromZodError(error, options);
  if (kitError) throw kitError;
  throw error;
}
