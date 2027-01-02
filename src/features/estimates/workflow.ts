import type { AppRole } from "@/lib/auth/roles";
import type { Work } from "./mock";

export type Queue = "de" | "ho";

export function inboxFor(role: AppRole): Queue | undefined {
  if (role === "de_to" || role === "de_engineer") return "de";
  if (role === "ho_to") return "ho";
}

// EUP spans preparation, review and the wait for dispatch. Use recorded
// milestones so the queue and the detail page agree, regardless of budget.
export function workStage(work: Work) {
  if (work.status === "EP") return "sent";
  if (work.status === "REG" || !work.forwarded) return "registered";
  if (work.submitted && !work.approved) return "ho";
  if (work.prepared) return "prepared";
  return "de";
}

type Scope = { role: AppRole; division?: string; funds?: string[] };

// Direct work links must respect the same staff assignments as the inbox.
export function visibleWorks(works: Work[], scope: Scope): Work[] {
  switch (scope.role) {
    case "de_to":
    case "de_engineer":
      return works.filter((work) => work.division === scope.division);
    case "ho_to":
      return works.filter((work) => workStage(work) === "ho");
    case "subject_clerk":
      return works.filter((work) => scope.funds?.includes(work.fund));
    case "head_engineer":
      return works;
    default:
      // No mock staff assignments. Admins have no access to work data.
      return [];
  }
}

export function inboxRows(works: Work[], queue: Queue) {
  const date = queue === "de" ? "expected" : "submitted";
  return works
    .filter((work) => workStage(work) === queue)
    .sort((a, b) => {
      // Keep undated works visible after all scheduled works.
      const first = a[date];
      const second = b[date];
      if (first === second) return 0;
      if (!first) return 1;
      if (!second) return -1;
      return first.localeCompare(second);
    });
}
