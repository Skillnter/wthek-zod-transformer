/**
 * Error names thrown by Zod: `ZodError` (Zod 3 and 4, including the `zod/v3` and
 * `zod/v4` subpaths) and `$ZodError` (Zod Mini and `zod/v4/core`).
 *
 * @example
 * ```typescript
 * import { ZOD_ERROR_NAMES } from "@wthek/zod-transformer";
 *
 * ZOD_ERROR_NAMES.includes(error.name);
 * ```
 */
export const ZOD_ERROR_NAMES: readonly string[] = ["ZodError", "$ZodError"];
