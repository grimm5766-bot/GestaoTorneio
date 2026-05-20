"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { LiveScoreboard } from "@/components/live/LiveScoreboard";
import { GroupStandingsTable } from "@/components/standings/GroupStandingsTable";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import { buildHighlights } from "@/lib/highlights";
import { calculateStandings, getSemifinalsPrediction } from "@/lib/standings";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import type { GroupRow, MatchRow, PlayerRow, TeamRow } from "@/types/database";

export default function LivePage() {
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
          .order("scheduled_order", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true }),
      ]);

      setGroups(groupsRes.data ?? []);
      setTeams(teamsRes.data ?? []);
      setPlayers(playersRes.data ?? []);
      setMatches(matchesRes.data ?? []);

      if (!silent) setLoading(false);
    },
    [supabase]
  );

  useEffect(() => {
    loadData();

    const channel = supabase
      .channel("live-view")
      .on("postgres_changes", { event: "*", schema: "public", table: "matches" }, () => {
        loadData(true);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "teams" }, () => {
        loadData(true);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "players" }, () => {
        loadData(true);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData, supabase]);

  if (loading) return <LoadingState label="Carregando tela ao vivo..." />;

  const court1Live = matches.find((match) => match.court === 1 && (match.status === "live" || match.status === "paused")) ?? null;
  const court2Live = matches.find((match) => match.court === 2 && (match.status === "live" || match.status === "paused")) ?? null;

  const standings = calculateStandings(groups, teams, matches);
  const semifinals = getSemifinalsPrediction(groups, standings);
  const highlights = buildHighlights(matches, teams, players);

  return (
    <main className="min-h-screen bg-[#0b0f1e] px-4 py-4 text-brand-ice">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <header className="rounded-xl border border-white/10 bg-[#11182f] p-4">
          <h1 className="text-3xl font-black tracking-wide text-white">Rixto Gestor | Ao Vivo</h1>
        </header>

        <section className="grid gap-4 xl:grid-cols-2">
          <LiveScoreboard court={1} match={court1Live} teams={teams} />
          <LiveScoreboard court={2} match={court2Live} teams={teams} />
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          {groups.map((group) => (
            <GroupStandingsTable key={group.id} title={group.name} standings={standings.get(group.id) ?? []} />
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <Card className="!bg-[#11182f] !text-brand-ice">
            <h2 className="text-xl font-bold text-white">Ranking geral de destaques</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 p-3">
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-white">Melhor jogador</h3>
                <ul className="space-y-1 text-sm">
                  {highlights.maleRanking.slice(0, 8).map((row) => (
                    <li key={row.playerId} className="flex items-center justify-between gap-2">
                      <span>
                        {row.playerName} - {row.teamName}
                      </span>
                      <strong>{row.awards}</strong>
                    </li>
                  ))}
                  {highlights.maleRanking.length === 0 ? <li>Sem dados.</li> : null}
                </ul>
              </div>

              <div className="rounded-lg border border-white/10 p-3">
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-white">Melhor jogadora</h3>
                <ul className="space-y-1 text-sm">
                  {highlights.femaleRanking.slice(0, 8).map((row) => (
                    <li key={row.playerId} className="flex items-center justify-between gap-2">
                      <span>
                        {row.playerName} - {row.teamName}
                      </span>
                      <strong>{row.awards}</strong>
                    </li>
                  ))}
                  {highlights.femaleRanking.length === 0 ? <li>Sem dados.</li> : null}
                </ul>
              </div>
            </div>
          </Card>

          <Card className="!bg-[#11182f] !text-brand-ice">
            <h2 className="text-xl font-bold text-white">Semifinais</h2>
            <p className="mt-4 text-lg">Semifinal 1: {semifinals.semi1}</p>
            <p className="mt-2 text-lg">Semifinal 2: {semifinals.semi2}</p>
          </Card>
        </section>
      </div>
    </main>
  );
}
