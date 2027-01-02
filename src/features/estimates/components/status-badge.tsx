import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { WorkStatus } from "../status";

const colors: Partial<Record<WorkStatus | "HO", string>> = {
  REG: "bg-neutral-100 text-neutral-700",
  EUP: "bg-amber-100 text-amber-800",
  HO: "bg-blue-100 text-blue-800",
  EP: "bg-green-100 text-green-800",
  CAN: "bg-red-100 text-red-800",
};

type Props = { status: WorkStatus; waitingHoCheck?: boolean };

export function StatusBadge({ status, waitingHoCheck }: Props) {
  const t = useTranslations("estimates.status");
  // HO review is a substage of EUP, never a separate database status.
  const label = status === "EUP" && waitingHoCheck ? "HO" : status;
  const color = colors[label] ?? colors.REG;

  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", color)}>
      {t(label)}
    </span>
  );
}
