import { describe, expect, it } from "vitest";
import { formatMoney } from "./format";

describe("formatMoney", () => {
  it("shows thousands separators and 2 decimals", () => {
    expect(formatMoney(17500000)).toBe("17,500,000.00");
    expect(formatMoney(1234.5)).toBe("1,234.50");
  });

  it("shows zero as an amount, not as missing", () => {
    expect(formatMoney(0)).toBe("0.00");
  });

  it("shows a dash when there is no amount", () => {
    expect(formatMoney(null)).toBe("—");
  });
});
