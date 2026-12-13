/**
 * The part of a Zod error this package reads. Zod 3, Zod 4, Zod Mini and the `zod/v3`,
 * `zod/v4` and `zod/v4/core` subpaths all have it.
 *
 * @example
 * ```typescript
 * import type { IZodErrorLike } from "@wthek/zod-transformer";
 *
 * const error: IZodErrorLike = { name: "ZodError", issues: [] };
 * ```
 */
export interface IZodErrorLike {
  /** `"ZodError"` or `"$ZodError"`. */
  name: string;
  /** Zod's issues, sent to the client as `details.issues`. */
  issues: unknown[];
}
