import { redirect } from "next/navigation";

import type { ProfileRole } from "@/types/database";
import { routeForRole } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export async function getServerUserProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, role: null as ProfileRole | null, name: null as string | null };
  }

  const { data: profile } = await supabase.from("profiles").select("role, name").eq("id", user.id).single();

  return {
    user,
    role: profile?.role ?? null,
    name: profile?.name ?? null,
  };
}

export async function requireAuth() {
  const profile = await getServerUserProfile();
  if (!profile.user) redirect("/login");
  return profile;
}

export { routeForRole };
