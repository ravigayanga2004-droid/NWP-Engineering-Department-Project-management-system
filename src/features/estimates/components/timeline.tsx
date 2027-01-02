import { Check, CircleDashed } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Work } from "../mock";
import { WorkDate } from "./values";

export function EstimateStageTimeline({ work }: { work: Work }) {
  const t = useTranslations("estimates");
  // Only show the optional HO steps once the division submits for review.
  const stages = work.submitted
    ? (["forwarded", "prepared", "submitted", "approved", "sent"] as const)
    : (["forwarded", "prepared", "sent"] as const);

  return (
    <ol className="mt-4 space-y-4 text-sm">
      {stages.map((stage) => {
        const date = work[stage];
        return (
          <li key={stage} className="flex items-center gap-2">
            {date ? (
              <Check aria-hidden className="size-5 rounded-full bg-primary p-1 text-primary-foreground" />
            ) : (
              <CircleDashed aria-hidden className="size-5 text-muted-foreground" />
            )}
            {t(stage)}
            <span className="ml-auto text-xs text-muted-foreground tabular-nums">
              {date ? <WorkDate value={date} /> : t("pending")}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
