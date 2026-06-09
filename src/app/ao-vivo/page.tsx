"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { LiveScoreboard } from "@/components/live/LiveScoreboard";
import { GroupStandingsTable } from "@/components/standings/GroupStandingsTable";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import { calculateStandings, getSemifinalsPrediction } from "@/lib/standings";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import { stageLabelWithGroup } from "@/lib/utils";
import type { GroupRow, MatchRow, TeamRow } from "@/types/database";

function getScheduledQueue(matches: MatchRow[]) {
  return matches
    .filter((match) => match.status === "scheduled")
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
      .channel("live-view")
      .on("postgres_changes", { event: "*", schema: "public", table: "matches" }, () => {
        loadData(true);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "teams" }, () => {
        loadData(true);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "groups" }, () => {
        loadData(true);
      })
      .subscribe((status, error) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error("Erro ao conectar Realtime da tela ao vivo:", error);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData, supabase]);

  if (loading) return <LoadingState label="Carregando tela ao vivo..." />;

  const liveMatch = matches.find((match) => match.status === "live" || match.status === "paused") ?? null;
  const queue = getScheduledQueue(matches);
  const nextMatch = queue[0] ?? null;
  const laterMatch = queue[1] ?? null;
  const nextTeamA = teams.find((team) => team.id === nextMatch?.team_a_id);
  const nextTeamB = teams.find((team) => team.id === nextMatch?.team_b_id);
  const laterTeamA = teams.find((team) => team.id === laterMatch?.team_a_id);
  const laterTeamB = teams.find((team) => team.id === laterMatch?.team_b_id);
  const nextGroupName = groups.find((group) => group.id === nextMatch?.group_id)?.name ?? null;
  const laterGroupName = groups.find((group) => group.id === laterMatch?.group_id)?.name ?? null;

  const standings = calculateStandings(groups, teams, matches);
  const semifinals = getSemifinalsPrediction(groups, standings);

  return (
    <main className="min-h-screen bg-[#0b0f1e] px-4 py-4 text-brand-ice">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <header className="rounded-xl border border-white/10 bg-[#11182f] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-black tracking-wide text-white">Rixto Gestor | Ao Vivo</h1>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/partidas-publicas"
                className="inline-flex h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold text-brand-blue hover:bg-slate-200"
              >
                Ver todas as partidas
              </Link>
            </div>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-4">
          <div className="xl:col-span-3">
            <LiveScoreboard court={1} match={liveMatch} teams={teams} />
          </div>
          <Card className="h-full !bg-white !text-brand-black dark:!bg-white dark:!text-brand-black">
            <h2 className="text-xl font-bold text-brand-blue">Próximas partidas</h2>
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
              <p className="mt-3 text-sm text-brand-black">Nenhuma partida agendada.</p>
            )}
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {groups.slice(0, 2).map((group) => (
            <GroupStandingsTable key={group.id} title={group.name} standings={standings.get(group.id) ?? []} />
          ))}

          <Card className="h-full text-center !bg-white !text-brand-black dark:!bg-white dark:!text-brand-black">
            <h2 className="text-xl font-bold text-brand-blue">Semifinais</h2>
            <p className="mt-4 text-lg">Semifinal 1: {semifinals.semi1}</p>
            <p className="mt-2 text-lg">Semifinal 2: {semifinals.semi2}</p>
          </Card>
        </section>
      </div>
    </main>
  );
}
