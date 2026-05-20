import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

export async function getActiveTournamentId(supabase: SupabaseClient<Database>) {
  const { data, error } = await supabase
    .from("tournaments")
    .select("id")
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Nenhum torneio ativo encontrado.");

  return data.id;
}
