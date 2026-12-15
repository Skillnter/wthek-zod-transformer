import { KitHttpError } from "http-error-kit";
import { UNPROCESSABLE_ENTITY } from "http-response-status-code";
import * as z4 from "zod";
import * as zMini from "zod/mini";
import * as zV3 from "zod/v3";
import * as zCore from "zod/v4/core";
import * as z3 from "zod3";
import * as z3v4 from "zod3/v4";
import {
  KitZodTransformer,
  ZOD_ERROR_NAMES,
  fromZodError,
  isZodError,
  sanitizeZodIssue,
} from "../src";

// One failing parse per Zod build and subpath an app may use.
const zodErrors: Record<string, unknown> = {
  "zod 4": z4.object({ email: z4.string() }).safeParse({ email: 1 }).error,
  "zod/mini": zMini.object({ email: zMini.string() }).safeParse({ email: 1 })
    .error,
  "zod/v3 (in zod 4)": zV3
    .object({ email: zV3.string() })
    .safeParse({ email: 1 }).error,
  "zod/v4/core": (() => {
    try {
      zCore.parse(zMini.object({ email: zMini.string() }), { email: 1 });
    } catch (error) {
      return error;
    }
  })(),
  "zod 3": z3.object({ email: z3.string() }).safeParse({ email: 1 }).error,
  "zod/v4 (in zod 3.25)": z3v4
    .object({ email: z3v4.string() })
    .safeParse({ email: 1 }).error,
};

describe("@wthek/zod-transformer", () => {
  describe.each(Object.entries(zodErrors))("%s", (_name, zodError) => {
    it("is recognised and converted to a 400 with the issues", () => {
      expect(isZodError(zodError)).toBe(true);
      const kitError = fromZodError(zodError);
      expect(kitError).toBeInstanceOf(KitHttpError);
      expect(kitError?.statusCode).toBe(400);
      expect(kitError?.message).toBe("Zod Validation Failed");
      const { issues } = kitError?.details as { issues: unknown[] };
      expect(issues).toEqual(
        (zodError as { issues: unknown[] }).issues.map(sanitizeZodIssue),
      );
      expect(issues[0]).toMatchObject({ path: ["email"] });
    });

    it("is thrown as a KitHttpError by KitZodTransformer", () => {
      expect(() => KitZodTransformer(zodError)).toThrow(KitHttpError);
    });
  });

  it("covers both names Zod uses", () => {
    expect(
      Array.from(
        new Set(
          Object.values(zodErrors).map((e) => (e as { name: string }).name),
        ),
      ).sort(),
    ).toEqual([...ZOD_ERROR_NAMES].sort());
  });

  it("respects a custom message and status", () => {
    const kitError = fromZodError(zodErrors["zod 4"], {
      message: "Input validation error",
      statusCode: UNPROCESSABLE_ENTITY,
    });
    expect(kitError?.message).toBe("Input validation error");
    expect(kitError?.statusCode).toBe(422);

    try {
      KitZodTransformer(zodErrors["zod 3"], { statusCode: 422 });
    } catch (error) {
      expect((error as KitHttpError).statusCode).toBe(422);
    }
  });

  it("returns null for anything that is not a Zod error", () => {
    const notZod: unknown[] = [
      new Error("Generic error"),
      null,
      undefined,
      "ZodError",
      { name: "ZodError" },
      { name: "ZodError", issues: "not an array" },
      { name: "ValiError", issues: [] },
      { name: 1, issues: [] },
    ];
    for (const value of notZod) {
      expect(isZodError(value)).toBe(false);
      expect(fromZodError(value)).toBeNull();
    }
  });

  it("rethrows anything that is not a Zod error unchanged", () => {
    const regularError = new Error("Standard runtime error");
    expect(() => KitZodTransformer(regularError)).toThrow(regularError);
    expect(() => KitZodTransformer("string error")).toThrow("string error");
  });
});
