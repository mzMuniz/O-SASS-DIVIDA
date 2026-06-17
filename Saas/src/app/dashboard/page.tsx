import DashboardApp from "@/components/DashboardApp";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    redirect("/login?next=/dashboard");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login?next=/dashboard");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("access_status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profile && profile.access_status !== "active") {
    redirect("/login?blocked=1");
  }

  return <DashboardApp />;
}
