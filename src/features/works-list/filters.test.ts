import { describe, expect, it } from "vitest";
import { PAGE_SIZE, parseWorksFilters, selectWorks, stageOf, toQuery } from "./filters";
import { MOCK_WORKS } from "./mock";

describe("parseWorksFilters", () => {
  it("reads good values", () => {
    const f = parseWorksFilters({ year: "2026", division: "Kul", type: "new", stage: "ho", page: "2" });
    expect(f).toMatchObject({ year: 2026, division: "Kul", type: "new", stage: "ho", page: 2 });
  });

  it("ignores bad values instead of crashing", () => {
    const f = parseWorksFilters({ section: "X", year: "abc", type: "big", stage: "xyz", page: "-5" });
    expect(f.section).toBeUndefined();
    expect(f.year).toBeUndefined();
    expect(f.type).toBeUndefined();
    expect(f.stage).toBeUndefined();
    expect(f.page).toBe(1);
  });
});

describe("stageOf", () => {
  it("puts EUP waiting for HO check in the HO check tab", () => {
    const row = { ...MOCK_WORKS[0], status: "EUP" as const, waiting_ho_check: true };
    expect(stageOf(row)).toBe("ho");
    expect(stageOf({ ...row, waiting_ho_check: false })).toBe("de");
  });
});

describe("selectWorks", () => {
  it("shows one page at a time", () => {
    const result = selectWorks(MOCK_WORKS, parseWorksFilters({}));
    expect(result.rows).toHaveLength(PAGE_SIZE);
    expect(result.total).toBe(MOCK_WORKS.length);
  });

  it("filters by division and search text", () => {
    const result = selectWorks(MOCK_WORKS, parseWorksFilters({ division: "Kul", q: "toilet" }));
    expect(result.total).toBeGreaterThan(0);
    for (const row of result.rows) {
      expect(row.division_code).toBe("Kul");
      expect(row.description.toLowerCase()).toContain("toilet");
    }
  });

  it("filters by section, so hospital works are listed apart from school works", () => {
    const result = selectWorks(MOCK_WORKS, parseWorksFilters({ section: "H" }));
    expect(result.total).toBeGreaterThan(0);
    expect(result.total).toBeLessThan(MOCK_WORKS.length);
    for (const row of result.rows) expect(row.estimate_no).toMatch(/^NWPEng\/H\//);
  });

  it("finds a work by its site name", () => {
    const result = selectWorks(MOCK_WORKS, parseWorksFilters({ q: "base hospital" }));
    expect(result.total).toBeGreaterThan(0);
    for (const row of result.rows) expect(row.site_name).toBe("Wewagama Base Hospital");
  });

  it("tab counts add up and ignore the chosen tab", () => {
    const result = selectWorks(MOCK_WORKS, parseWorksFilters({ stage: "can" }));
    const { all, reg, de, ho, sent, can } = result.counts;
    expect(reg + de + ho + sent + can).toBe(all);
    expect(result.total).toBe(can);
  });
});

describe("toQuery", () => {
  it("drops empty values and page 1", () => {
    const f = parseWorksFilters({ fund: "PSDG", page: "3" });
    expect(toQuery(f, { division: "Kur" })).toEqual({ fund: "PSDG", division: "Kur" });
    expect(toQuery(f, { page: 4 })).toEqual({ fund: "PSDG", page: "4" });
  });
});
