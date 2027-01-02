import { ArrowUpRight, ClipboardCheck, Inbox as InboxIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { Work } from "../mock";
import { inboxRows, type Queue } from "../workflow";
import { StatusBadge } from "./status-badge";
import { formatAmount, WorkDate } from "./values";

type Props = { queue: Queue; works: Work[] };

type RowProps = { queue: Queue; work: Work; today: string };

function InboxRow({ queue, work, today }: RowProps) {
  const t = useTranslations("estimates");
  const isDE = queue === "de";
  const date = isDE ? work.expected : work.submitted;
  const amount = isDE ? work.budget : work.total;

  return (
    <li>
      <Link
        href={`/works/${work.id}`}
        className="group grid grid-cols-2 items-center gap-4 p-4 text-sm hover:bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:grid-cols-[1fr_10rem_10rem_auto]"
      >
        <div className="col-span-2 grid gap-1 md:col-span-1">
          <h3 className="font-semibold">{work.site}</h3>
          <p className="text-muted-foreground">{work.description}</p>
          <span className="break-all font-mono text-xs text-blue-600 group-hover:underline">
            {work.estimateNo}
          </span>
        </div>
        <div className="grid gap-1 tabular-nums md:text-right">
          <span className="text-xs text-muted-foreground">{t(isDE ? "expected" : "submitted")}</span>
          <WorkDate value={date} />
          {isDE && date && date < today && (
            <span className="text-xs font-medium text-destructive">{t("overdue")}</span>
          )}
          {isDE && date === today && (
            <span className="text-xs font-medium">{t("today")}</span>
          )}
        </div>
        <div className="grid gap-1 text-right tabular-nums">
          <span className="text-xs text-muted-foreground">{t(isDE ? "budget" : "total")}</span>
          <span className="font-medium">{amount == null ? "—" : formatAmount(amount)}</span>
        </div>
        <ArrowUpRight className="hidden size-4 text-muted-foreground md:block" aria-hidden />
      </Link>
    </li>
  );
}

export function Inbox({ queue, works }: Props) {
  const t = useTranslations("estimates");
  const rows = inboxRows(works, queue);
  const Icon = queue === "de" ? InboxIcon : ClipboardCheck;
  // sv-SE gives YYYY-MM-DD for comparison with the register's ISO dates.
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Colombo" });

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <Icon className="size-6" aria-hidden />
          <h1 className="text-2xl font-semibold">{t(`${queue}.title`)}</h1>
          <span className="ml-auto text-xs text-muted-foreground">{t("sample")}</span>
        </div>
        <p className="text-sm text-muted-foreground">{t(`${queue}.description`)}</p>
      </header>

      <section className="overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b bg-muted px-4 py-3">
          <h2 className="text-sm font-medium">{t("count", { count: rows.length })}</h2>
          <StatusBadge status="EUP" waitingHoCheck={queue === "ho"} />
        </div>
        {rows.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">{t(`${queue}.empty`)}</p>
        ) : (
          <ul className="divide-y">
            {rows.map((work) => (
              <InboxRow key={work.id} queue={queue} work={work} today={today} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
