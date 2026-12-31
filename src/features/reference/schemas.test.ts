import { describe, expect, it } from "vitest";
import {
  districtSecretariatSchema,
  instituteSchema,
  programSchema,
  sectionSchema,
} from "./schemas";

describe("reference data schemas", () => {
  it("accepts the three section codes", () => {
    for (const code of ["E", "H", "O"] as const) {
      expect(sectionSchema.safeParse({ code, name: "Example section" }).success)
        .toBe(true);
    }
    expect(sectionSchema.safeParse({ code: "X", name: "Example" }).success)
      .toBe(false);
  });

  it("trims institute values and accepts mixed-case initials", () => {
    expect(
      instituteSchema.parse({ code: " DoSD ", name: " Example Institute " }),
    ).toEqual({ code: "DoSD", name: "Example Institute" });
    expect(instituteSchema.safeParse({ code: "do-sd", name: "Example" }).success)
      .toBe(false);
  });

  it("rejects blank and overlong reference names", () => {
    expect(programSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(programSchema.safeParse({ name: "a".repeat(161) }).success).toBe(false);
  });

  it("requires a valid division id for district secretariats", () => {
    expect(
      districtSecretariatSchema.safeParse({
        name: "Synthetic District Secretariat",
        divisionId: "00000000-0000-4000-8000-000000000001",
      }).success,
    ).toBe(true);
    expect(
      districtSecretariatSchema.safeParse({
        name: "Synthetic District Secretariat",
        divisionId: "not-a-uuid",
      }).success,
    ).toBe(false);
  });
});
