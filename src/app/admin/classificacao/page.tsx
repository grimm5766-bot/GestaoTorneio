"use client";

import { useEffect, useMemo, useState } from "react";

import { GroupStandingsTable } from "@/components/standings/GroupStandingsTable";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import { calculateStandings, getSemifinalsPrediction } from "@/lib/standings";
import type { GroupRow, MatchRow, TeamRow } from "@/types/database";

export default function AdminStandingsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);

  async function loadData() {
    setLoading(true);

    const tournamentId = await getActiveTournamentId(supabase);

    const [groupsRes, teamsRes, matchesRes] = await Promise.all([
      supabase.from("groups").select("*").eq("tournament_id", tournamentId).order("name"),
      supabase.from("teams").select("*").eq("tournament_id", tournamentId).order("name"),
      supabase.from("matches").select("*").eq("tournament_id", tournamentId),
    ]);

    setGroups(groupsRes.data ?? []);
    setTeams(teamsRes.data ?? []);
    setMatches(matchesRes.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <LoadingState label="Carregando classificação..." />;

  const standings = calculateStandings(groups, teams, matches);
  const semifinals = getSemifinalsPrediction(groups, standings);

  return (
    <div className="space-y-4">
      <section className="grid gap-3 lg:grid-cols-2">
        {groups.map((group) => (
          <GroupStandingsTable key={group.id} title={`Classificação ${group.name}`} standings={standings.get(group.id) ?? []} />
        ))}
      </section>

      <Card>
        <h2 className="text-lg font-bold text-brand-blue dark:text-brand-ice">Semifinais previstas</h2>
        <p className="mt-2 text-sm">Semifinal 1: {semifinals.semi1}</p>
        <p className="mt-1 text-sm">Semifinal 2: {semifinals.semi2}</p>
      </Card>
    </div>
  );
}
