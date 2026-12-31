import { ArrowUpRight, ClipboardCheck, Inbox as InboxIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { Work } from "../mock";
import { formatAmount, formatDate, inboxRows } from "../workflow";
import { StatusBadge } from "./status-badge";

type Props = { queue: "de" | "ho"; works: Work[] };

export function Inbox({ queue, works }: Props) {
  const t = useTranslations("estimates");
  const rows = inboxRows(works, queue);
  const de = queue === "de";
  const Icon = de ? InboxIcon : ClipboardCheck;
  // Compare calendar dates in the office time zone, even on a UTC server.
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
          <StatusBadge status="EUP" waitingHoCheck={!de} />
        </div>
        {!rows.length && (
          <p className="p-6 text-center text-sm text-muted-foreground">{t(`${queue}.empty`)}</p>
        )}
        <ul className="divide-y">
          {rows.map((work) => {
            const date = de ? work.expected : work.submitted;
            const overdue = de && date && date < today;
            const amount = de ? work.budget : work.total;
            return (
              <li key={work.id}>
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
                    <span className="text-xs text-muted-foreground">{t(de ? "expected" : "submitted")}</span>
                    {date && <time dateTime={date}>{formatDate(date)}</time>}
                    {overdue && <span className="text-xs font-medium text-destructive">{t("overdue")}</span>}
                    {de && date === today && <span className="text-xs font-medium">{t("today")}</span>}
                  </div>
                  <div className="grid gap-1 text-right tabular-nums">
                    <span className="text-xs text-muted-foreground">{t(de ? "budget" : "total")}</span>
                    <span className="font-medium">{amount == null ? "—" : formatAmount(amount)}</span>
                  </div>
                  <ArrowUpRight className="hidden size-4 text-muted-foreground md:block" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
