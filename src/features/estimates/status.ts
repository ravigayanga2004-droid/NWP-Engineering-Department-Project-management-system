import english from "../../../messages/en/estimates.json";

// Position is the shared reporting rank. Cancelled works never count.
const ranked = [
  "REG", "EUP", "EP", "TC", "AW", "WIP", "WC",
  "FBTP", "RTR", "RR", "RRD", "TS", "TER",
] as const;

export type WorkStatus = (typeof ranked)[number] | "CAN";

export function statusRank(status: WorkStatus): number | null {
  return status === "CAN" ? null : ranked.indexOf(status);
}

// Minimum ranks from contracts.md. Completion depends on physical progress.
export const FUNNEL_STAGES = {
  works: 1,
  estimated: 2,
  tendered: 3,
  awarded: 4,
} as const;

export function statusLabel(status: WorkStatus): string {
  return english.status[status];
}
