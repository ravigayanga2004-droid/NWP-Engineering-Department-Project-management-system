// The shapes of the data on the works list page.

/** All work statuses, in workflow order (same as the work_status enum in contracts.md). */
export const WORK_STATUSES = [
  "REG", "EUP", "EP", "TC", "AW", "WIP", "WC",
  "FBTP", "RTR", "RR", "RRD", "TS", "TER", "CAN",
] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

/** Who the project is for: Education (schools), Health (hospitals), Other Department. */
export const SECTIONS = ["E", "H", "O"] as const;
export type Section = (typeof SECTIONS)[number];

export type WorkType = "new" | "repair";

/** The status tabs at the top of the page. */
export const STAGES = ["reg", "de", "ho", "sent", "can"] as const;
export type Stage = (typeof STAGES)[number];

/** One row of the table. Later this comes from Member 3's works_overview view. */
export type WorkRow = {
  id: string;
  estimate_no: string;
  estimate_year: number;
  section: Section;
  /** The place the work is for: a school, hospital, office… */
  site_name: string;
  description: string;
  division_code: string;
  division_name: string;
  fund_code: string;
  work_type: WorkType;
  budget: number;
  estimate_total: number | null;
  status: WorkStatus;
  waiting_ho_check: boolean;
};

export type Option = { value: string; label: string };
