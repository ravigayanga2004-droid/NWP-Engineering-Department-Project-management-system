import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { WorkDetails } from "@/features/estimates/components/work-details";
import { Notice } from "@/features/estimates/components/notice";
import { getVisibleWorks } from "@/features/estimates/queries";
import { inboxFor } from "@/features/estimates/workflow";

export default async function WorkPage({ params }: PageProps<"/works/[id]">) {
  const session = await requireUser();
  const { id } = await params;
  const works = await getVisibleWorks(session);
  if (!works) return <Notice message="unavailable" />;

  // Unknown and out-of-scope IDs return the same response.
  const work = works.find((item) => item.id === id);
  if (!work) notFound();

  return <WorkDetails work={work} backTo={inboxFor(session.profile.role)} />;
}
