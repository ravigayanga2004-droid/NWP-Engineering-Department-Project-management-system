// Reads the filters from the URL, checks them, and picks the rows to show.
// No React here, so it is easy to test (filters.test.ts).
import { z } from "zod";
import { SECTIONS, STAGES, type Stage, type WorkRow } from "./types";

export const PAGE_SIZE = 10;

/** Bad values in the URL are ignored (.catch) instead of crashing the page. */
export const worksFiltersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  section: z.enum(SECTIONS).optional().catch(undefined),
  year: z.coerce.number().int().min(2000).max(2100).optional().catch(undefined),
  fund: z.string().max(20).optional().catch(undefined),
  division: z.string().max(10).optional().catch(undefined),
  type: z.enum(["new", "repair"]).optional().catch(undefined),
  stage: z.enum(STAGES).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
});

export type WorksFilters = z.infer<typeof worksFiltersSchema>;

type SearchParams = Record<string, string | string[] | undefined>;

/** URL search params → checked filters. Empty values are dropped. */
export function parseWorksFilters(params: SearchParams): WorksFilters {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first) flat[key] = first;
  }
  return worksFiltersSchema.parse(flat);
}

/** Which status tab a work belongs to. null = a later status (not in Phase 1). */
export function stageOf(row: WorkRow): Stage | null {
  if (row.status === "CAN") return "can";
  if (row.status === "REG") return "reg";
  if (row.status === "EUP") return row.waiting_ho_check ? "ho" : "de";
  if (row.status === "EP") return "sent";
  return null;
}

/** All filters except the status tab. */
function matches(row: WorkRow, filters: WorksFilters): boolean {
  if (filters.section && row.section !== filters.section) return false;
  if (filters.year && row.estimate_year !== filters.year) return false;
  if (filters.fund && row.fund_code !== filters.fund) return false;
  if (filters.division && row.division_code !== filters.division) return false;
  if (filters.type && row.work_type !== filters.type) return false;
  if (filters.q) {
    const q = filters.q.toLowerCase();
    const text = `${row.estimate_no} ${row.site_name} ${row.description}`.toLowerCase();
    if (!text.includes(q)) return false;
  }
  return true;
}

export type StageCounts = Record<Stage | "all", number>;

export type WorksListResult = {
  rows: WorkRow[];
  total: number;
  page: number;
  pageCount: number;
  counts: StageCounts;
};

/** Filter → count per tab → pick the tab → cut out one page. */
export function selectWorks(all: WorkRow[], filters: WorksFilters): WorksListResult {
  const filtered = all.filter((row) => matches(row, filters));

  const counts: StageCounts = { all: filtered.length, reg: 0, de: 0, ho: 0, sent: 0, can: 0 };
  for (const row of filtered) {
    const stage = stageOf(row);
    if (stage) counts[stage] += 1;
  }

  const inStage = filters.stage
    ? filtered.filter((row) => stageOf(row) === filters.stage)
    : filtered;

  const pageCount = Math.max(1, Math.ceil(inStage.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const start = (page - 1) * PAGE_SIZE;

  return {
    rows: inStage.slice(start, start + PAGE_SIZE),
    total: inStage.length,
    page,
    pageCount,
    counts,
  };
}

/**
 * Filters (+ changes) → URL query object, for links and router.replace.
 * Any change goes back to page 1, unless the change is the page itself.
 */
export function toQuery(
  filters: WorksFilters,
  changes: Partial<WorksFilters> = {},
): Record<string, string> {
  const next = { ...filters, page: 1, ...changes };
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(next)) {
    if (value === undefined || value === "") continue;
    if (key === "page" && value === 1) continue;
    query[key] = String(value);
  }
  return query;
}
