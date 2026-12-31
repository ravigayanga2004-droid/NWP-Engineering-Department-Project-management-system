import { describe, expect, it } from "vitest";
import {
  formatEstimateNo,
  instituteInitials,
  parseEstimateNo,
  validateEstimateNo,
} from "./index";

describe("Estimate No helpers", () => {
  it.each([
    "NWPEng/E/2026/266/MOE/OTHER/Kul 033",
    "NWPEng/E/2025/1072/DoSD/SPORTS/Wen 113",
    "NWPEng/H/2026/001/CM/PSDG/Kur 002",
    "NWPEng/O/2026/004/PED/OTHER-D/Put 009",
  ])("parses and validates %s", (value) => {
    expect(parseEstimateNo(value)).not.toBeNull();
    expect(validateEstimateNo(value)).toMatchObject({ valid: true, errors: [] });
  });

  it("formats serials with at least three digits and uppercases the fund", () => {
    expect(
      formatEstimateNo({
        section: "E",
        year: 2026,
        serial: 7,
        institute: "MOE",
        fund: "other-d",
        division: "Kul",
        divisionSerial: 33,
      }),
    ).toBe("NWPEng/E/2026/007/MOE/OTHER-D/Kul 033");
  });

  it("keeps four-digit serials intact", () => {
    const result = parseEstimateNo("NWPEng/E/2025/1072/DoSD/SPORTS/Wen 113");
    expect(result?.serial).toBe(1072);
  });

  it.each([
    "NWPEng/E/2026/266/MOE/OTHER -D/Kul 033",
    "NWPEng/E/2026/266/MOE/OTHER/war 033",
    "NWPEng/X/2026/266/MOE/OTHER/Kul 033",
    "NWPEng/E/0000/266/MOE/OTHER/Kul 033",
    "NWPEng/E/2026/000/MOE/OTHER/Kul 033",
    "NWPEng/E/2026/266/MOE/OTHER/Kul 000",
  ])("rejects invalid Estimate No %s", (value) => {
    expect(validateEstimateNo(value).valid).toBe(false);
  });

  it("builds department institute initials", () => {
    expect(instituteInitials("Chief Ministry")).toBe("CM");
    expect(instituteInitials("Provincial Education Department")).toBe("PED");
    expect(instituteInitials("Department of Sports Development")).toBe("DoSD");
  });
});
