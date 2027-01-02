import { useTranslations } from "next-intl";

export function Notice({ message }: { message: "noAccess" | "unavailable" }) {
  const t = useTranslations("estimates");
  return (
    <main className="mx-auto max-w-xl p-6">
      <p role="alert" className="rounded-lg border bg-card p-4 text-sm">
        {t(message)}
      </p>
    </main>
  );
}
