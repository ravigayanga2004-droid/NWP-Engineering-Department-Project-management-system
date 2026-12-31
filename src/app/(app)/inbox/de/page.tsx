import { requireUser } from "@/lib/auth/require-user";
import { Inbox } from "@/features/estimates/components/inbox";
import { Notice } from "@/features/estimates/components/notice";
import { getVisibleWorks } from "@/features/estimates/queries";

export default async function DeInboxPage() {
  const session = await requireUser();
  const { role } = session.profile;
  if (role !== "de_to" && role !== "de_engineer") return <Notice message="noAccess" />;

  const works = await getVisibleWorks(session);
  if (!works) return <Notice message="unavailable" />;
  return <Inbox queue="de" works={works} />;
}
