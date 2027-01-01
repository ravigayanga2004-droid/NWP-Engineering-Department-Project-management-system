import { requireUser } from "@/lib/auth/require-user";
import { Inbox } from "@/features/estimates/components/inbox";
import { Notice } from "@/features/estimates/components/notice";
import { getVisibleWorks } from "@/features/estimates/queries";
import { inboxFor } from "@/features/estimates/workflow";

export default async function HoCheckPage() {
  const session = await requireUser();
  if (inboxFor(session.profile.role) !== "ho") return <Notice message="noAccess" />;

  const works = await getVisibleWorks(session);
  if (!works) return <Notice message="unavailable" />;
  return <Inbox queue="ho" works={works} />;
}
