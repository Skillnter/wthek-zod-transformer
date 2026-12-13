import * as z4 from "zod";
import * as z3 from "zod3";
import { fromZodError, sanitizeZodIssue } from "../src";

const SECRET = "hunter2-SECRET";

const issuesOf = (error: unknown): unknown[] => {
  const kitError = fromZodError(error);
  return (kitError?.details as { issues: unknown[] }).issues;
};

const firstIssue = (result: { error?: unknown }): unknown =>
  issuesOf(result.error)[0];

describe("sanitizeZodIssue", () => {
  describe("never echoes the request", () => {
    it("drops Zod 4's input (reportInput)", () => {
      const result = z4
        .object({ password: z4.number() })
        .safeParse({ password: SECRET }, { reportInput: true });
      expect((result.error?.issues[0] as { input?: unknown }).input).toBe(
        SECRET,
      );
      expect(firstIssue(result)).toEqual({
        code: "invalid_type",
        path: ["password"],
        expected: "number",
        message: "Invalid input: expected number, received string",
      });
    });

    it("drops Zod 3's received value of invalid_literal", () => {
      const issue = firstIssue(z3.literal("a").safeParse(SECRET));
      expect(issue).toEqual({
        code: "invalid_literal",
        path: [],
        expected: "a",
        message: 'Invalid literal value, expected "a"',
      });
    });

    it("cuts the value from Zod 3's invalid_enum_value message", () => {
      const issue = firstIssue(z3.enum(["a", "b"]).safeParse(SECRET));
      expect(issue).toEqual({
        code: "invalid_enum_value",
        path: [],
        options: ["a", "b"],
        message: "Invalid enum value. Expected 'a' | 'b'",
      });
    });

    it.each([
      ["Zod 4", z4, "Unrecognized key"],
      ["Zod 3", z3, "Unrecognized key(s) in object"],
    ] as const)(
      "drops the keys sent from %s's unrecognized_keys",
      (_name, z, message) => {
        const issue = firstIssue(
          (z as typeof z4)
            .object({ a: (z as typeof z4).string() })
            .strict()
            .safeParse({ a: "x", [SECRET]: 1 }),
        );
        expect(issue).toEqual({ code: "unrecognized_keys", path: [], message });
      },
    );

    it("keeps Zod 4's plural unrecognized_keys message without the keys", () => {
      const issue = firstIssue(
        z4.strictObject({}).safeParse({ [SECRET]: 1, other: 2 }),
      );
      expect(issue).toEqual({
        code: "unrecognized_keys",
        path: [],
        message: "Unrecognized keys",
      });
    });

    it.each([
      ["Zod 4", z4],
      ["Zod 3", z3],
    ] as const)("drops %s's nested union issues", (_name, z) => {
      const zz = z as typeof z4;
      const issue = firstIssue(
        zz.union([zz.string(), zz.number()]).safeParse({ k: SECRET }),
      );
      expect(issue).toEqual({
        code: "invalid_union",
        path: [],
        message: "Invalid input",
      });
    });

    it("drops Zod 4's format pattern but keeps the format", () => {
      const issue = firstIssue(z4.string().regex(/^x+$/).safeParse(SECRET));
      expect(issue).toEqual({
        code: "invalid_format",
        path: [],
        origin: "string",
        format: "regex",
        message: "Invalid string: must match pattern /^x+$/",
      });
    });

    it("never contains the secret, for every case above", () => {
      const results = [
        z4.object({ p: z4.number() }).safeParse(
          { p: SECRET },
          {
            reportInput: true,
          },
        ),
        z3.literal("a").safeParse(SECRET),
        z3.enum(["a"]).safeParse(SECRET),
        z4.strictObject({}).safeParse({ [SECRET]: 1 }),
        z3
          .object({})
          .strict()
          .safeParse({ [SECRET]: 1 }),
        z4.union([z4.string(), z4.number()]).safeParse({ k: SECRET }),
        z3.union([z3.string(), z3.number()]).safeParse({ k: SECRET }),
      ];
      for (const result of results) {
        expect(JSON.stringify(issuesOf(result.error))).not.toContain(SECRET);
      }
    });
  });

  describe("keeps what the schema and the developer wrote", () => {
    it("keeps Zod 4's limits", () => {
      expect(firstIssue(z4.number().min(18).safeParse(16))).toEqual({
        code: "too_small",
        path: [],
        origin: "number",
        minimum: 18,
        inclusive: true,
        message: "Too small: expected number to be >=18",
      });
    });

    it("keeps Zod 3's limits", () => {
      expect(firstIssue(z3.string().max(2).safeParse("abc"))).toEqual({
        code: "too_big",
        path: [],
        type: "string",
        maximum: 2,
        inclusive: true,
        exact: false,
        message: "String must contain at most 2 character(s)",
      });
    });

    it("keeps enum values, discriminators and string affixes", () => {
      expect(firstIssue(z4.enum(["a", "b"]).safeParse("c"))).toMatchObject({
        code: "invalid_value",
        values: ["a", "b"],
      });
      expect(
        firstIssue(
          z4
            .discriminatedUnion("t", [z4.object({ t: z4.literal("a") })])
            .safeParse({ t: "b" }),
        ),
      ).toMatchObject({
        code: "invalid_union",
        discriminator: "t",
        options: ["a"],
        note: "No matching discriminator",
        path: ["t"],
      });
      expect(
        firstIssue(z4.string().startsWith("x").safeParse("y")),
      ).toMatchObject({ format: "starts_with", prefix: "x" });
      expect(
        firstIssue(z3.string().startsWith("x").safeParse("y")),
      ).toMatchObject({
        code: "invalid_string",
        validation: { startsWith: "x" },
      });
    });

    it("keeps custom messages and params as written", () => {
      const schema = z4.string().refine(() => false, {
        message: "Unrecognized key: as the developer wrote it",
        params: { reason: "blocked" },
      });
      expect(firstIssue(schema.safeParse("x"))).toEqual({
        code: "custom",
        path: [],
        message: "Unrecognized key: as the developer wrote it",
        params: { reason: "blocked" },
      });
    });

    it("keeps a custom unrecognized_keys or enum message", () => {
      expect(
        sanitizeZodIssue({
          code: "unrecognized_keys",
          keys: [SECRET],
          path: [],
          message: "No extra fields, please",
        }),
      ).toEqual({
        code: "unrecognized_keys",
        path: [],
        message: "No extra fields, please",
      });
      expect(
        sanitizeZodIssue({
          code: "invalid_enum_value",
          received: SECRET,
          options: ["a"],
          path: [],
          message: "Pick a",
        }),
      ).toEqual({
        code: "invalid_enum_value",
        path: [],
        options: ["a"],
        message: "Pick a",
      });
    });
  });

  describe("is safe to send as JSON", () => {
    it.each([
      ["Zod 4", z4],
      ["Zod 3", z3],
    ] as const)("turns %s's BigInt limits into strings", (_name, z) => {
      const result = (z as typeof z4)
        .bigint()
        .min(BigInt(5))
        .safeParse(BigInt(1));
      expect(() => JSON.stringify(result.error?.issues)).toThrow(/BigInt/);
      const issues = issuesOf(result.error);
      expect(issues[0]).toMatchObject({ code: "too_small", minimum: "5" });
      expect(() => JSON.stringify(issues)).not.toThrow();
    });

    it("turns BigInts in nested values and params into strings", () => {
      const sanitized = sanitizeZodIssue({
        code: "custom",
        path: [],
        message: "m",
        values: [BigInt(1), "a"],
        params: { limit: BigInt(2), nested: { at: [BigInt(3)] } },
        validation: new Date(0),
      });
      expect(sanitized).toEqual({
        code: "custom",
        path: [],
        message: "m",
        values: ["1", "a"],
        params: { limit: "2", nested: { at: ["3"] } },
        validation: new Date(0),
      });
    });

    it("turns symbol path keys into strings", () => {
      const key = Symbol("key");
      expect(
        sanitizeZodIssue({ code: "custom", path: [key, 0], message: "m" }),
      ).toEqual({ code: "custom", path: ["Symbol(key)", 0], message: "m" });
    });
  });

  describe("tolerates malformed issues", () => {
    it.each([null, "text", 42, { path: "not an array", code: 7, message: 1 }])(
      "fills defaults for %p",
      (issue) => {
        expect(sanitizeZodIssue(issue)).toEqual({
          code: "custom",
          path: [],
          message: "Invalid input",
        });
      },
    );
  });
});
