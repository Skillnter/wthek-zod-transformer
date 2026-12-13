/**
 * A Zod issue as `fromZodError` puts it in `details.issues`: Zod's own shape,
 * with only what comes from the schema or the developer. Fields Zod copies
 * from the request (`input`, `received`, `keys` of unrecognized keys) and
 * nested union issues are left out; a BigInt becomes a string so the body can
 * be sent as JSON.
 * @interface
 */
export interface IKitZodIssue {
  /** Zod's issue code (`invalid_type`, `too_small`, `unrecognized_keys`, ...). */
  code: string;
  /** Where the issue is: object keys and array indexes. */
  path: (string | number)[];
  /** Zod's message, without the request's values. Custom messages are kept as written. */
  message: string;
  /** The expected type or value, from the schema. */
  expected?: unknown;
  /** Zod 4: the kind of value checked (`string`, `number`, `array`, ...). */
  origin?: string;
  /** Zod 3: the kind of value checked by `too_small` / `too_big`. */
  type?: string;
  /** Zod 4: the string format (`email`, `url`, `regex`, `starts_with`, ...). */
  format?: string;
  /** Zod 3: the string validation (`email`, `url`, `{ startsWith: "x" }`, ...). */
  validation?: unknown;
  /** The schema's limit, for `too_small`. A BigInt limit is a string. */
  minimum?: number | string;
  /** The schema's limit, for `too_big`. A BigInt limit is a string. */
  maximum?: number | string;
  /** Whether the limit itself is allowed. */
  inclusive?: boolean;
  /** Zod 3: whether the length must be exactly the limit. */
  exact?: boolean;
  /** Zod 4: the divisor of `not_multiple_of`. */
  divisor?: number | string;
  /** Zod 3: the divisor of `not_multiple_of`. */
  multipleOf?: number | string;
  /** Zod 4: the allowed values of `invalid_value` (enums, literals). */
  values?: unknown[];
  /** The allowed options of an enum or discriminated union. */
  options?: unknown[];
  /** Zod 4: the discriminator key of a discriminated union. */
  discriminator?: string;
  /** Zod 4: the prefix, suffix or substring a string must have. */
  prefix?: string;
  suffix?: string;
  includes?: string;
  /** Zod 4: a note Zod adds to some issues ("No matching discriminator"). */
  note?: string;
  /** The `params` you passed to `refine()` / `addIssue()`, as you wrote them. */
  params?: unknown;
}
