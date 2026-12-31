import { describe, expect, it } from "vitest";
import { mockWorks } from "./mock";
import { FUNNEL_STAGES, statusLabel, statusRank } from "./status";
import { inboxRows, visibleWorks } from "./workflow";

describe("reporting stages", () => {
  it("keeps registration and cancellations out of the works funnel", () => {
    expect(statusRank("REG")).toBeLessThan(FUNNEL_STAGES.works);
    expect(statusRank("CAN")).toBeNull();
    expect(statusRank("EUP")).toBe(FUNNEL_STAGES.works);
    expect(statusRank("EP")).toBe(FUNNEL_STAGES.estimated);
    expect(statusRank("TC")).toBe(FUNNEL_STAGES.tendered);
    expect(statusRank("AW")).toBe(FUNNEL_STAGES.awarded);
    expect(statusRank("TER")).toBe(12);
    expect(statusLabel("EP")).toBe("Sent");
  });
});

describe("work visibility and queues", () => {
  it("orders a DE's outstanding work by due date and excludes submissions", () => {
    const works = visibleWorks(mockWorks, { role: "de_to", division: "Kur" });
    expect(inboxRows(works, "de").map((w) => w.id)).toEqual(["mock-9", "mock-2", "mock-16"]);
    const maho = visibleWorks(mockWorks, { role: "de_engineer", division: "Mah" });
    expect(maho.some((w) => w.id === "mock-9")).toBe(false);
    expect(inboxRows(maho, "de")).toEqual([]);
  });

  it("limits HO to pending submissions even when a budget is high", () => {
    const works = visibleWorks([...mockWorks].reverse(), { role: "ho_to" });
    expect(inboxRows(works, "ho").map((w) => w.id)).toEqual(["mock-3", "mock-10"]);
    expect(works).toHaveLength(2);
    const approved = { ...works[0], approved: "2026-12-31" };
    expect(inboxRows([approved], "de")).toEqual([]);
    expect(inboxRows([approved], "ho")).toEqual([]);
  });

  it("restricts clerk links to assigned funds and denies missing assignments", () => {
    const clerk = visibleWorks(mockWorks, { role: "subject_clerk", funds: ["DON"] });
    expect(clerk.map((w) => w.id)).toEqual(["mock-4", "mock-9"]);
    expect(visibleWorks(mockWorks, { role: "head_engineer" })).toHaveLength(mockWorks.length);
    for (const role of ["admin", "de_to", "designer", "draughtsman", "subject_clerk"] as const) {
      expect(visibleWorks(mockWorks, { role })).toEqual([]);
    }
  });
});
