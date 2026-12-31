import type { AppRole } from "@/lib/auth/roles";
import type { Work } from "./mock";

export function waitingForHO(work: Work) {
  return work.status === "EUP" && !!work.submitted && !work.approved;
}

export function waitingForDE(work: Work) {
  return work.status === "EUP" && !!work.forwarded && !work.prepared && !work.submitted;
}

type Scope = { role: AppRole; division?: string; funds?: string[] };

// Apply the same scope on inbox rows and direct links until works RLS exists.
export function visibleWorks(works: Work[], scope: Scope): Work[] {
  switch (scope.role) {
    case "de_to":
    case "de_engineer":
      return works.filter((work) => work.division === scope.division);
    case "ho_to":
      return works.filter(waitingForHO);
    case "subject_clerk":
      return works.filter((work) => scope.funds?.includes(work.fund));
    case "head_engineer":
      return works;
    default:
      // No mock staff assignments. Admins have no access to work data.
      return [];
  }
}

export function inboxRows(works: Work[], queue: "de" | "ho") {
  const date = queue === "de" ? "expected" : "submitted";
  return works.filter(queue === "de" ? waitingForDE : waitingForHO)
    .sort((a, b) => (a[date] ?? "9999").localeCompare(b[date] ?? "9999"));
}

export function formatDate(iso: string) {
  return iso.split("-").reverse().join("/");
}

export function formatAmount(amount: number) {
  return "Rs " + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
