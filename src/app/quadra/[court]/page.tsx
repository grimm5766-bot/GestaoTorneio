"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import { MatchController } from "@/components/matches/MatchController";
import { MatchCard } from "@/components/matches/MatchCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import type { GroupRow, MatchRow, PlayerRow, TeamRow } from "@/types/database";

export default function CourtPage() {
  const params = useParams<{ court: string }>();
  const court = Number(params.court);
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);

      const tournamentId = await getActiveTournamentId(supabase);

      const [groupsRes, teamsRes, playersRes, matchesRes] = await Promise.all([
        supabase.from("groups").select("*").eq("tournament_id", tournamentId).order("name"),
        supabase.from("teams").select("*").eq("tournament_id", tournamentId).order("name"),
        supabase.from("players").select("*").order("name"),
        supabase
          .from("matches")
          .select("*")
          .eq("tournament_id", tournamentId)
          .eq("court", court as 1 | 2)
          .order("scheduled_order", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true }),
      ]);

      setGroups(groupsRes.data ?? []);
      setTeams(teamsRes.data ?? []);
      setPlayers(playersRes.data ?? []);
      setMatches(matchesRes.data ?? []);
      if (!silent) setLoading(false);
    },
    [court, supabase]
  );

  useEffect(() => {
    if (![1, 2].includes(court)) return;

    loadData();

    const channel = supabase
      .channel(`court-${court}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "matches" }, () => {
        loadData(true);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [court, loadData, supabase]);

  if (![1, 2].includes(court)) return <EmptyState title="Quadra inválida" description="Use /quadra/1 ou /quadra/2." />;
  if (loading) return <LoadingState label="Carregando quadra..." />;

  const liveMatch = matches.find((match) => match.status === "live" || match.status === "paused") ?? null;
  const nextMatches = matches.filter((match) => match.status === "scheduled");
  const finishedMatches = matches.filter((match) => match.status === "finished").slice(0, 5);
  const selected = liveMatch ?? nextMatches[0] ?? null;

  return (
    <div className="min-h-screen pb-8">
      <AppHeader subtitle={`Operação da Quadra ${court}`} />
      <main className="mx-auto w-full max-w-3xl space-y-4 px-3 py-4">
        <Card>
          <h1 className="text-2xl font-bold text-brand-blue dark:text-brand-ice">Quadra {court}</h1>
        </Card>

        {selected ? (
          <MatchController
            match={selected}
            teams={teams}
            players={players}
            backHref={`/quadra/${court}`}
            onUpdated={(updated) => setMatches((prev) => prev.map((match) => (match.id === updated.id ? updated : match)))}
          />
        ) : (
          <EmptyState title="Sem partidas nesta quadra" description="Crie partidas em /admin/partidas." />
        )}

        <Card>
          <h2 className="text-lg font-bold text-brand-blue dark:text-brand-ice">Próximas partidas</h2>
          <div className="mt-2 space-y-2">
            {nextMatches.map((match) => (
              <MatchCard key={match.id} match={match} teams={teams} groups={groups} />
            ))}
            {nextMatches.length === 0 ? <p className="text-sm">Sem partidas agendadas.</p> : null}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-brand-blue dark:text-brand-ice">Partidas finalizadas</h2>
          <div className="mt-2 space-y-2">
            {finishedMatches.map((match) => (
              <MatchCard key={match.id} match={match} teams={teams} groups={groups} />
            ))}
            {finishedMatches.length === 0 ? <p className="text-sm">Sem partidas finalizadas.</p> : null}
          </div>
        </Card>
      </main>
    </div>
  );
}

