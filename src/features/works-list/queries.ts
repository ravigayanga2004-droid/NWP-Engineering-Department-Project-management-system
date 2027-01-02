// Server-only: loads the data for the works list page.
import "server-only";
import { selectWorks, type WorksFilters } from "./filters";
import {
  MOCK_DIVISION_OPTIONS,
  MOCK_FUND_OPTIONS,
  MOCK_WORKS,
  MOCK_YEAR_OPTIONS,
} from "./mock";

// Week 1: mock data.
// Weeks 3–4: read works_overview with the Supabase client from requireUser()
// (so RLS decides which rows each user sees) and filter/paginate in SQL.
export async function getWorksList(filters: WorksFilters) {
  return selectWorks(MOCK_WORKS, filters);
}

// Weeks 3–4: use getDivisions() and getFunds() from "@/features/reference".
export async function getFilterOptions() {
  return {
    years: MOCK_YEAR_OPTIONS,
    funds: MOCK_FUND_OPTIONS,
    divisions: MOCK_DIVISION_OPTIONS,
  };
}

export type FilterOptions = Awaited<ReturnType<typeof getFilterOptions>>;