"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { LiveScoreboard } from "@/components/live/LiveScoreboard";
import { GroupStandingsTable } from "@/components/standings/GroupStandingsTable";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { buildHighlights } from "@/lib/highlights";
import { calculateStandings, getSemifinalsPrediction } from "@/lib/standings";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import { stageLabelWithGroup } from "@/lib/utils";
import type { GroupRow, MatchRow, PlayerRow, TeamRow } from "@/types/database";

function getScheduledQueueByCourt(matches: MatchRow[], court: 1 | 2) {
  return matches
    .filter((match) => match.court === court && match.status === "scheduled")
    .sort((a, b) => {
      const aOrder = a.scheduled_order ?? Number.MAX_SAFE_INTEGER;
      const bOrder = b.scheduled_order ?? Number.MAX_SAFE_INTEGER;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    })
    .slice(0, 2);
}

export default function LivePage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [showCourt2Manual, setShowCourt2Manual] = useState(false);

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
  const court1Queue = getScheduledQueueByCourt(matches, 1);
  const court2Queue = getScheduledQueueByCourt(matches, 2);
  const showCourt2 = showCourt2Manual || Boolean(court2Live);

  const standings = calculateStandings(groups, teams, matches);
  const semifinals = getSemifinalsPrediction(groups, standings);
  const highlights = buildHighlights(matches, teams, players);

  return (
    <main className="min-h-screen bg-[#0b0f1e] px-4 py-4 text-brand-ice">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <header className="rounded-xl border border-white/10 bg-[#11182f] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-black tracking-wide text-white">Rixto Gestor | Ao Vivo</h1>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  if (court2Live) return;
                  setShowCourt2Manual((prev) => !prev);
                }}
                className="border-white/25 text-white hover:bg-white/10 hover:text-white"
                title={court2Live ? "Quadra 2 está ao vivo e permanece visível." : undefined}
              >
                {court2Live ? "Quadra 2 ao vivo" : showCourt2 ? "Ocultar Quadra 2" : "Mostrar Quadra 2"}
              </Button>
              <Link
                href="/partidas-publicas"
                className="inline-flex h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold text-brand-blue hover:bg-slate-200"
              >
                Ver todas as partidas
              </Link>
            </div>
          </div>
        </header>

        <section className={`grid gap-4 ${showCourt2 ? "xl:grid-cols-2" : "xl:grid-cols-1"}`}>
          <LiveScoreboard court={1} match={court1Live} teams={teams} />
          {showCourt2 ? <LiveScoreboard court={2} match={court2Live} teams={teams} /> : null}
        </section>

        <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {groups.map((group) => (
            <GroupStandingsTable key={group.id} title={group.name} standings={standings.get(group.id) ?? []} />
          ))}
          {[{ court: 1 as const, queue: court1Queue }, { court: 2 as const, queue: court2Queue }].map(({ court, queue }) => {
            const nextMatch = queue[0] ?? null;
            const laterMatch = queue[1] ?? null;
            const nextTeamA = teams.find((team) => team.id === nextMatch?.team_a_id);
            const nextTeamB = teams.find((team) => team.id === nextMatch?.team_b_id);
            const laterTeamA = teams.find((team) => team.id === laterMatch?.team_a_id);
            const laterTeamB = teams.find((team) => team.id === laterMatch?.team_b_id);
            const nextGroupName = groups.find((group) => group.id === nextMatch?.group_id)?.name ?? null;
            const laterGroupName = groups.find((group) => group.id === laterMatch?.group_id)?.name ?? null;

            return (
              <Card key={court} className="h-full !bg-white !text-brand-black dark:!bg-white dark:!text-brand-black">
                <h2 className="text-xl font-bold text-brand-blue">Próximas partidas - Quadra {court}</h2>
                {nextMatch ? (
                  <div className="mt-3 space-y-2 text-base">
                    <p className="text-sm font-bold uppercase tracking-wide text-zinc-600">Próximo</p>
                    <p className="text-lg font-semibold text-brand-black">
                      {nextTeamA?.name ?? "Time A"} x {nextTeamB?.name ?? "Time B"}
                    </p>
                    <p>{stageLabelWithGroup(nextMatch.stage, nextGroupName)}</p>

                    {laterMatch ? (
                      <>
                        <hr className="my-2 border-brand-blue/10" />
                        <p className="text-sm font-bold uppercase tracking-wide text-zinc-600">Depois</p>
                        <p className="text-lg font-semibold text-brand-black">
                          {laterTeamA?.name ?? "Time A"} x {laterTeamB?.name ?? "Time B"}
                        </p>
                        <p>{stageLabelWithGroup(laterMatch.stage, laterGroupName)}</p>
                      </>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-brand-black">Nenhuma partida agendada nesta quadra.</p>
                )}
              </Card>
            );
          })}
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
