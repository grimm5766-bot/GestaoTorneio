"use client";

import { useEffect, useMemo, useState } from "react";

import { GroupStandingsTable } from "@/components/standings/GroupStandingsTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { createClient } from "@/lib/supabase/client";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import { calculateStandings } from "@/lib/standings";
import type { GroupRow, MatchRow, TeamRow } from "@/types/database";

export default function AdminGroupsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [drawing, setDrawing] = useState(false);
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      const tournamentId = await getActiveTournamentId(supabase);

      const [groupsRes, teamsRes, matchesRes] = await Promise.all([
        supabase.from("groups").select("*").eq("tournament_id", tournamentId).order("name"),
        supabase.from("teams").select("*").eq("tournament_id", tournamentId).order("name"),
        supabase.from("matches").select("*").eq("tournament_id", tournamentId),
      ]);

      setGroups(groupsRes.data ?? []);
      setTeams(teamsRes.data ?? []);
      setMatches(matchesRes.data ?? []);
    } catch {
      setError("Erro ao carregar grupos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function moveTeam(teamId: string, groupId: string) {
    setSuccess(null);
    const { error: updateError } = await supabase
      .from("teams")
      .update({ group_id: groupId || null })
      .eq("id", teamId);

    if (updateError) {
      setError("Não foi possível mover o time.");
      return;
    }

    await loadData();
  }

  async function drawGroups() {
    setError(null);
    setSuccess(null);
    setDrawing(true);

    const ungroupedTeams = teams.filter((team) => !team.group_id);
    if (ungroupedTeams.length !== 8) {
      setError("Para sortear os grupos, é necessário ter exatamente 8 times sem grupo.");
      setDrawing(false);
      return;
    }

    const groupA = groups.find((group) => group.name.toLowerCase() === "grupo a");
    const groupB = groups.find((group) => group.name.toLowerCase() === "grupo b");

    if (!groupA || !groupB) {
      setError("Grupos A e B não encontrados. Verifique os grupos cadastrados.");
      setDrawing(false);
      return;
    }

    // Fisher-Yates shuffle para distribuição aleatória justa.
    const shuffled = [...ungroupedTeams];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const updates = shuffled.map((team, index) => {
      const groupId = index < 4 ? groupA.id : groupB.id;
      return supabase.from("teams").update({ group_id: groupId }).eq("id", team.id);
    });

    const results = await Promise.all(updates);
    const hasError = results.some((result) => result.error);
    if (hasError) {
      setError("Não foi possível concluir o sorteio dos grupos.");
      setDrawing(false);
      return;
    }

    setSuccess("Sorteio concluído: 4 times no Grupo A e 4 times no Grupo B.");
    setDrawing(false);
    await loadData();
  }

  if (loading) return <LoadingState label="Carregando grupos..." />;

  const standings = calculateStandings(groups, teams, matches);

  return (
    <div className="space-y-4">
      {error ? <p className="text-sm font-medium text-brand-red">{error}</p> : null}
      {success ? <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{success}</p> : null}

      <section className="grid gap-3 lg:grid-cols-2">
        {groups.map((group) => {
          const groupTeams = teams.filter((team) => team.group_id === group.id);

          return (
            <Card key={group.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-brand-blue dark:text-brand-ice">{group.name}</h1>
                <p className="text-sm text-zinc-700 dark:text-zinc-200">Times: {groupTeams.length}</p>
              </div>

              {groupTeams.length > 4 ? (
                <p className="text-sm font-medium text-amber-700 dark:text-amber-300">Aviso: este grupo ultrapassou 4 times.</p>
              ) : null}

              <ul className="space-y-2">
                {groupTeams.map((team) => (
                  <li key={team.id} className="flex items-center justify-between gap-2 rounded-lg border border-brand-blue/10 p-2 text-sm dark:border-white/10">
                    <span>{team.name}</span>
                    <Select value={team.group_id ?? ""} className="h-9 w-44" onChange={(event) => moveTeam(team.id, event.target.value)}>
                      <option value="">Sem grupo</option>
                      {groups.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </Select>
                  </li>
                ))}
                {groupTeams.length === 0 ? <li className="text-sm text-zinc-600 dark:text-zinc-300">Sem times neste grupo.</li> : null}
              </ul>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        {groups.map((group) => (
          <GroupStandingsTable key={group.id} title={`Classificação ${group.name}`} standings={standings.get(group.id) ?? []} />
        ))}
      </section>

      {groups.length === 0 ? <EmptyState title="Sem grupos" description="Crie Grupo A e Grupo B no Supabase seed inicial." /> : null}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-brand-blue dark:text-brand-ice">Times sem grupo</h2>
          <Button onClick={drawGroups} disabled={drawing}>
            {drawing ? "Sorteando..." : "Sortear grupos"}
          </Button>
        </div>
        <ul className="mt-2 space-y-2">
          {teams
            .filter((team) => !team.group_id)
            .map((team) => (
              <li key={team.id} className="flex items-center justify-between gap-2 rounded-lg border border-brand-blue/10 p-2 dark:border-white/10">
                <span>{team.name}</span>
                <div className="flex gap-2">
                  {groups.map((group) => (
                    <Button key={group.id} variant="ghost" className="h-9 px-2" onClick={() => moveTeam(team.id, group.id)}>
                      {group.name}
                    </Button>
                  ))}
                </div>
              </li>
            ))}
          {teams.every((team) => team.group_id) ? <li className="text-sm text-zinc-600 dark:text-zinc-300">Todos os times já estão vinculados.</li> : null}
        </ul>
      </Card>
    </div>
  );
}
