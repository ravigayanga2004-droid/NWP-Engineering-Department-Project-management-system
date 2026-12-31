import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { WorkDetails } from "@/features/estimates/components/work-details";
import { Notice } from "@/features/estimates/components/notice";
import { getVisibleWorks } from "@/features/estimates/queries";

export default async function WorkPage({ params }: PageProps<"/works/[id]">) {
  const session = await requireUser();
  const { id } = await params;
  const works = await getVisibleWorks(session);
  if (!works) return <Notice message="unavailable" />;
  const work = works.find((item) => item.id === id);
  // Unknown and out-of-scope IDs return the same response.
  if (!work) notFound();

  const { role } = session.profile;
  const isDE = role === "de_to" || role === "de_engineer";
  const backTo = isDE ? "de" : role === "ho_to" ? "ho" : undefined;
  return <WorkDetails work={work} backTo={backTo} />;
}
