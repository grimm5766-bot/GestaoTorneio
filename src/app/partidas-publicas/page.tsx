"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { MatchCard } from "@/components/matches/MatchCard";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import type { GroupRow, MatchRow, TeamRow } from "@/types/database";

export default function PublicMatchesPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);

      const tournamentId = await getActiveTournamentId(supabase);

      const [groupsRes, teamsRes, matchesRes] = await Promise.all([
        supabase.from("groups").select("*").eq("tournament_id", tournamentId).order("name"),
        supabase.from("teams").select("*").eq("tournament_id", tournamentId).order("name"),
        supabase
          .from("matches")
          .select("*")
          .eq("tournament_id", tournamentId)
          .order("court", { ascending: true })
          .order("scheduled_order", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true }),
      ]);

      setGroups(groupsRes.data ?? []);
      setTeams(teamsRes.data ?? []);
      setMatches(matchesRes.data ?? []);

      if (!silent) setLoading(false);
    },
    [supabase]
  );

  useEffect(() => {
    loadData();

    const channel = supabase
      .channel("public-matches-view")
      .on("postgres_changes", { event: "*", schema: "public", table: "matches" }, () => {
        loadData(true);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData, supabase]);

  if (loading) return <LoadingState label="Carregando partidas públicas..." />;

  return (
    <main className="min-h-screen bg-[#0b0f1e] px-4 py-4 text-brand-ice">
      <div className="mx-auto max-w-[1200px] space-y-4">
        <header className="rounded-xl border border-white/10 bg-[#11182f] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-black tracking-wide text-white">Rixto Gestor | Todas as Partidas</h1>
            <Link href="/ao-vivo" className="inline-flex h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold text-brand-blue hover:bg-slate-200">
              Voltar ao ao vivo
            </Link>
          </div>
        </header>

        <Card className="!bg-white !text-brand-black dark:!bg-white dark:!text-brand-black">
          <p className="text-sm text-zinc-600">Total de partidas: {matches.length}</p>
        </Card>

        <section className="space-y-3">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} teams={teams} groups={groups} lightCard />
          ))}
        </section>
      </div>
    </main>
  );
}
