/**
 * Configuration options for `KitZodTransformer` and `fromZodError`.
 *
 * @example
 * ```typescript
 * const options: IKitZodTransformerOptions = {
 *   message: "Invalid input provided",
 *   statusCode: 422,
 * };
 * ```
 */
export interface IKitZodTransformerOptions {
  /**
   * Custom message for the transformed error.
   *
   * @default "Zod Validation Failed"
   */
  message?: string;

  /**
   * Custom HTTP status code for the validation error.
   *
   * @default 400 (BAD_REQUEST)
   */
  statusCode?: number;
}
