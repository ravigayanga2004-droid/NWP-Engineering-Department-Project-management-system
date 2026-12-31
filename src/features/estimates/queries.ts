import "server-only";
import type { requireUser } from "@/lib/auth/require-user";
import { mockWorks } from "./mock";
import { visibleWorks } from "./workflow";

type Session = Awaited<ReturnType<typeof requireUser>>;

// The register isn't available yet. Map the signed-in staff member's real
// assignments to the codes in the samples, using the RLS-protected client.
export async function getVisibleWorks({ profile, supabase, user }: Session) {
  const { role, division_id } = profile;
  if (role === "de_to" || role === "de_engineer") {
    if (!division_id) return [];
    const { data, error } = await supabase
      .from("divisions")
      .select("code")
      .eq("id", division_id)
      .single();
    // A failed lookup is different from an empty inbox.
    if (error) return null;
    return visibleWorks(mockWorks, { role, division: data.code });
  }

  if (role === "subject_clerk") {
    const { data, error } = await supabase
      .from("funds")
      .select("code, profile_funds!inner(user_id)")
      .eq("profile_funds.user_id", user.id);
    if (error) return null;
    return visibleWorks(mockWorks, { role, funds: data.map((fund) => fund.code) });
  }

  return visibleWorks(mockWorks, { role });
}
