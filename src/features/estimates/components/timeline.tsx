import { Check, CircleDashed } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Work } from "../mock";
import { formatDate } from "../workflow";

export function EstimateStageTimeline({ work }: { work: Work }) {
  const t = useTranslations("estimates");
  // A completed DE-only estimate skips the two optional review stages.
  const stages = ["forwarded", "prepared", "submitted", "approved", "sent"] as const;

  return (
    <ol className="mt-4 space-y-4 text-sm">
      {stages.map((stage) => {
        if ((stage === "submitted" || stage === "approved") && !work.submitted) return null;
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
              {date ? <time dateTime={date}>{formatDate(date)}</time> : t("pending")}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
