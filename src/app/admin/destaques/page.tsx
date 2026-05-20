"use client";

import { useEffect, useMemo, useState } from "react";

import { LoadingState } from "@/components/ui/LoadingState";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import { buildHighlights } from "@/lib/highlights";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import type { MatchRow, PlayerRow, TeamRow } from "@/types/database";

export default function AdminHighlightsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [players, setPlayers] = useState<PlayerRow[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const tournamentId = await getActiveTournamentId(supabase);

      const [matchesRes, teamsRes, playersRes] = await Promise.all([
        supabase.from("matches").select("*").eq("tournament_id", tournamentId).order("finished_at", { ascending: false }),
        supabase.from("teams").select("*").eq("tournament_id", tournamentId),
        supabase.from("players").select("*"),
      ]);

      setMatches(matchesRes.data ?? []);
      setTeams(teamsRes.data ?? []);
      setPlayers(playersRes.data ?? []);
      setLoading(false);
    }

    load();
  }, []);

  if (loading) return <LoadingState label="Carregando destaques..." />;

  const highlights = buildHighlights(matches, teams, players);

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold text-brand-blue dark:text-brand-ice">Destaques por partida</h1>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-brand-blue/10 dark:border-white/10">
                <th>Partida</th>
                <th>Melhor homem</th>
                <th>Melhor mulher</th>
              </tr>
            </thead>
            <tbody>
              {highlights.items.map((item) => (
                <tr key={item.matchId} className="border-b border-brand-blue/5 dark:border-white/5">
                  <td className="py-2">{item.matchLabel}</td>
                  <td>{item.bestMale}</td>
                  <td>{item.bestFemale}</td>
                </tr>
              ))}
              {highlights.items.length === 0 ? (
                <tr>
                  <td className="py-2" colSpan={3}>
                    Nenhuma partida finalizada com destaque ainda.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold text-brand-blue dark:text-brand-ice">Ranking masculino</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {highlights.maleRanking.map((row) => (
              <li key={row.playerId} className="flex justify-between rounded-lg border border-brand-blue/10 p-2 dark:border-white/10">
                <span>
                  {row.playerName} | {row.teamName}
                </span>
                <strong>{row.awards}</strong>
              </li>
            ))}
            {highlights.maleRanking.length === 0 ? <li>Sem dados.</li> : null}
          </ul>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-brand-blue dark:text-brand-ice">Ranking feminino</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {highlights.femaleRanking.map((row) => (
              <li key={row.playerId} className="flex justify-between rounded-lg border border-brand-blue/10 p-2 dark:border-white/10">
                <span>
                  {row.playerName} | {row.teamName}
                </span>
                <strong>{row.awards}</strong>
              </li>
            ))}
            {highlights.femaleRanking.length === 0 ? <li>Sem dados.</li> : null}
          </ul>
        </Card>
      </div>
    </div>
  );
}
