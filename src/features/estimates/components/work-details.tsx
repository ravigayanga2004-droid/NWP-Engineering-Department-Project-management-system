import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { Work } from "../mock";
import { workStage, type Queue } from "../workflow";
import { StatusBadge } from "./status-badge";
import { EstimateStageTimeline } from "./timeline";
import { formatAmount, WorkDate } from "./values";

type Props = { work: Work; backTo?: Queue };

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border bg-card p-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function WorkDetails({ work, backTo }: Props) {
  const t = useTranslations("estimates");
  const stage = workStage(work);
  const details = [
    ["division", work.division],
    ["fund", work.fund],
    ["type", t(work.type)],
    ["expected", <WorkDate key="expected" value={work.expected} />],
    ["budget", formatAmount(work.budget)],
    ["total", work.total == null ? t("noAmount") : formatAmount(work.total)],
  ] as const;
  // The mock only records status changes. HO review dates belong in the timeline.
  const history = [
    ["REG", work.registered],
    ["EUP", work.forwarded],
    ["EP", work.sent],
  ] as const;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex items-center gap-2">
        {backTo && (
          <Link
            href={backTo === "de" ? "/inbox/de" : "/inbox/ho-check"}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft aria-hidden /> {t(`${backTo}.title`)}
          </Link>
        )}
        <span className="ml-auto text-xs text-muted-foreground">{t("sample")}</span>
      </div>
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{work.site}</h1>
          <StatusBadge status={work.status} waitingHoCheck={stage === "ho"} />
        </div>
        <p>{work.description}</p>
        <p className="text-sm text-muted-foreground">
          {t("estimateNo")} <span className="break-all font-mono text-foreground">{work.estimateNo}</span>
        </p>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="grid gap-4">
          <Panel title={t("details")}>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{t(label)}</dt>
                  <dd className="mt-1 font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel title={t("tasks")}>
            {work.tasks?.length ? (
              <ul className="mt-2 divide-y text-sm">
                {work.tasks.map(({ discipline, completed }) => (
                  <li key={discipline} className="flex flex-wrap justify-between gap-2 py-2">
                    {t(discipline)}
                    <span className="text-muted-foreground">
                      {completed ? (
                        <>{t("completed")} · <WorkDate value={completed} /></>
                      ) : t("pending")}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">{t("noTasks")}</p>
            )}
          </Panel>
        </div>
        <div className="grid gap-4">
          <Panel title={t("progress")}>
            <EstimateStageTimeline work={work} />
            <p className="mt-4 rounded-md bg-muted p-3 text-sm">{t(`stage.${stage}`)}</p>
          </Panel>
          <Panel title={t("history")}>
            <ol className="mt-3 space-y-3">
              {history.map(([status, date]) => date && (
                <li key={status} className="flex items-center justify-between gap-2">
                  <StatusBadge status={status} />
                  <span className="text-xs text-muted-foreground tabular-nums">
                    <WorkDate value={date} />
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </main>
  );
}
