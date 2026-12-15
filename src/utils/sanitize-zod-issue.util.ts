import type { IKitZodIssue } from "../interfaces";

/**
 * Issue fields kept from Zod's issue: they come from the schema or from the
 * developer. Anything else (`input`, `received`, `keys`, the nested `errors` /
 * `unionErrors` of a union, a format's `pattern`) is left out.
 */
const KEPT_FIELDS = [
  "expected",
  "origin",
  "type",
  "format",
  "validation",
  "minimum",
  "maximum",
  "inclusive",
  "exact",
  "divisor",
  "multipleOf",
  "values",
  "options",
  "discriminator",
  "prefix",
  "suffix",
  "includes",
  "note",
  "params",
] as const;

/** Zod's default `unrecognized_keys` messages, which end with the keys sent. */
const UNRECOGNIZED_KEYS_MESSAGE =
  /^(Unrecognized key\(s\) in object|Unrecognized keys?): /;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Makes a value safe to send as JSON: a BigInt (a `z.bigint()` limit) becomes
 * a string, inside arrays and plain objects too.
 */
function toJsonSafe(value: unknown): unknown {
  if (typeof value === "bigint") return value.toString();
  if (Array.isArray(value)) return value.map(toJsonSafe);
  if (isRecord(value) && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, toJsonSafe(item)]),
    );
  }
  return value;
}

/**
 * Zod's message without the request's values. Two default messages contain
 * them: `unrecognized_keys` (the keys sent) and Zod 3's `invalid_enum_value`
 * (the value sent). Custom messages are kept as written.
 */
function safeMessage(issue: Record<string, unknown>): string {
  const message =
    typeof issue.message === "string" ? issue.message : "Invalid input";

  if (issue.code === "unrecognized_keys") {
    const match = UNRECOGNIZED_KEYS_MESSAGE.exec(message);
    if (match) return match[1];
  }

  if (issue.code === "invalid_enum_value" && issue.received !== undefined) {
    const tail = `, received '${String(issue.received)}'`;
    if (message.endsWith(tail)) return message.slice(0, -tail.length);
  }

  return message;
}

/**
 * Returns the parts of a Zod issue that are safe to send to a client: the
 * code, the path, the message without the request's values, and the schema's
 * limits. Works for Zod 3 and Zod 4 issues.
 *
 * @param {unknown} issue - One item of `ZodError.issues`.
 * @returns {IKitZodIssue} The issue as `fromZodError` puts it in `details.issues`.
 *
 * @example
 * ```typescript
 * const result = z.object({ age: z.number() }).safeParse(
 *   { age: "16" },
 *   { reportInput: true },
 * );
 * sanitizeZodIssue(result.error.issues[0]);
 * // { code: "invalid_type", path: ["age"], expected: "number",
 * //   message: "Invalid input: expected number, received string" }  (no `input`)
 * ```
 */
export function sanitizeZodIssue(issue: unknown): IKitZodIssue {
  const record = isRecord(issue) ? issue : {};
  const out: IKitZodIssue = {
    code: typeof record.code === "string" ? record.code : "custom",
    path: Array.isArray(record.path)
      ? record.path.map((key: unknown) =>
          typeof key === "string" || typeof key === "number"
            ? key
            : String(key),
        )
      : [],
    message: safeMessage(record),
  };
  const values = new Map(Object.entries(record));
  const kept: [string, unknown][] = [];
  for (const field of KEPT_FIELDS) {
    const value = values.get(field);
    if (value !== undefined) kept.push([field, toJsonSafe(value)]);
  }
  return Object.assign(out, Object.fromEntries(kept));
}
