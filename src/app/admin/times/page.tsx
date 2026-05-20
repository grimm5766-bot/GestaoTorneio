"use client";

import { useEffect, useMemo, useState } from "react";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Modal } from "@/components/ui/Modal";
import { TeamCard } from "@/components/teams/TeamCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { createClient } from "@/lib/supabase/client";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import { genderLabel } from "@/lib/utils";
import type { GroupRow, PlayerRow, TeamRow } from "@/types/database";

type PlayerFormGender = "male" | "female";

export default function AdminTeamsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [tournamentId, setTournamentId] = useState<string>("");
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [teamName, setTeamName] = useState("");
  const [teamGroupId, setTeamGroupId] = useState("");

  const [selectedTeam, setSelectedTeam] = useState<TeamRow | null>(null);
  const [editTeamName, setEditTeamName] = useState("");
  const [editTeamGroupId, setEditTeamGroupId] = useState("");

  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerGender, setNewPlayerGender] = useState<PlayerFormGender>("male");
  const [deleteTeamId, setDeleteTeamId] = useState<string | null>(null);

  const teamPlayers = useMemo(() => {
    if (!selectedTeam) return [];
    return players.filter((player) => player.team_id === selectedTeam.id);
  }, [players, selectedTeam]);

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      const activeTournamentId = await getActiveTournamentId(supabase);
      setTournamentId(activeTournamentId);

      const [groupsRes, teamsRes, playersRes] = await Promise.all([
        supabase.from("groups").select("*").eq("tournament_id", activeTournamentId).order("name"),
        supabase.from("teams").select("*").eq("tournament_id", activeTournamentId).order("name"),
        supabase.from("players").select("*").order("name"),
      ]);

      setGroups(groupsRes.data ?? []);
      setTeams(teamsRes.data ?? []);
      setPlayers(playersRes.data ?? []);
    } catch {
      setError("Falha ao carregar times e jogadores.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openTeam(team: TeamRow) {
    setSelectedTeam(team);
    setEditTeamName(team.name);
    setEditTeamGroupId(team.group_id ?? "");
    setNewPlayerName("");
    setNewPlayerGender("male");
  }

  async function createTeam(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!teamName.trim()) {
      setError("Nome do time é obrigatório.");
      return;
    }

    const { error: insertError } = await supabase.from("teams").insert({
      tournament_id: tournamentId,
      name: teamName.trim(),
      group_id: teamGroupId || null,
    });

    if (insertError) {
      setError("Não foi possível criar o time.");
      return;
    }

    setTeamName("");
    setTeamGroupId("");
    await loadData();
  }

  async function saveTeam() {
    if (!selectedTeam) return;
    if (!editTeamName.trim()) {
      setError("Nome do time é obrigatório.");
      return;
    }

    const { error: updateError } = await supabase
      .from("teams")
      .update({ name: editTeamName.trim(), group_id: editTeamGroupId || null })
      .eq("id", selectedTeam.id);

    if (updateError) {
      setError("Não foi possível atualizar o time.");
      return;
    }

    await loadData();
    setSelectedTeam(null);
  }

  async function deleteTeam() {
    if (!deleteTeamId) return;

    const { error: deleteError } = await supabase.from("teams").delete().eq("id", deleteTeamId);
    if (deleteError) {
      setError("Não foi possível excluir o time.");
      return;
    }

    setDeleteTeamId(null);
    setSelectedTeam(null);
    await loadData();
  }

  async function addPlayer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTeam) return;
    if (!newPlayerName.trim()) {
      setError("Nome do jogador é obrigatório.");
      return;
    }

    const { error: addError } = await supabase.from("players").insert({
      team_id: selectedTeam.id,
      name: newPlayerName.trim(),
      gender: newPlayerGender,
    });

    if (addError) {
      setError("Não foi possível adicionar jogador.");
      return;
    }

    setNewPlayerName("");
    await loadData();
  }

  async function editPlayer(player: PlayerRow) {
    const name = window.prompt("Nome do jogador", player.name);
    if (!name?.trim()) return;

    const genderPrompt = window.prompt("Gênero (male/female)", player.gender);
    const gender = genderPrompt === "female" ? "female" : genderPrompt === "male" ? "male" : null;

    if (!gender) {
      setError("Gênero inválido. Use male ou female.");
      return;
    }

    const { error: updateError } = await supabase.from("players").update({ name: name.trim(), gender }).eq("id", player.id);

    if (updateError) {
      setError("Não foi possível editar jogador.");
      return;
    }

    await loadData();
  }

  async function deletePlayer(playerId: string) {
    const { error: deleteError } = await supabase.from("players").delete().eq("id", playerId);
    if (deleteError) {
      setError("Não foi possível excluir jogador.");
      return;
    }

    await loadData();
  }

  if (loading) return <LoadingState label="Carregando times..." />;

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold text-brand-blue dark:text-brand-ice">Cadastrar time</h1>
        <form className="mt-3 grid gap-3 sm:grid-cols-[1fr_220px_auto]" onSubmit={createTeam}>
          <Input value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Nome do time" required />
          <Select value={teamGroupId} onChange={(event) => setTeamGroupId(event.target.value)}>
            <option value="">Sem grupo</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </Select>
          <Button type="submit">Cadastrar time</Button>
        </form>
      </Card>

      {error ? <p className="text-sm font-medium text-brand-red">{error}</p> : null}

      {teams.length === 0 ? (
        <EmptyState title="Nenhum time cadastrado" description="Cadastre o primeiro time para começar o torneio." />
      ) : (
        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => {
            const group = groups.find((item) => item.id === team.group_id);
            const count = players.filter((player) => player.team_id === team.id).length;

            return (
              <TeamCard
                key={team.id}
                team={team}
                groupName={group?.name ?? "Sem grupo"}
                playersCount={count}
                action={
                  <Button variant="ghost" onClick={() => openTeam(team)}>
                    Editar
                  </Button>
                }
              />
            );
          })}
        </section>
      )}

      <Modal
        open={Boolean(selectedTeam)}
        title={selectedTeam ? `Time: ${selectedTeam.name}` : "Time"}
        onClose={() => setSelectedTeam(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTeamId(selectedTeam?.id ?? null)}>
              Excluir time
            </Button>
            <Button onClick={saveTeam}>Salvar time</Button>
          </>
        }
      >
        <label className="block space-y-1">
          <span className="text-sm font-medium">Nome do time</span>
          <Input value={editTeamName} onChange={(event) => setEditTeamName(event.target.value)} />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Grupo</span>
          <Select value={editTeamGroupId} onChange={(event) => setEditTeamGroupId(event.target.value)}>
            <option value="">Sem grupo</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </Select>
        </label>

        <hr className="border-brand-blue/15 dark:border-white/10" />

        <h2 className="text-base font-semibold text-brand-blue dark:text-brand-ice">Jogadores</h2>

        <form className="grid gap-2 sm:grid-cols-[1fr_160px_auto]" onSubmit={addPlayer}>
          <Input value={newPlayerName} onChange={(event) => setNewPlayerName(event.target.value)} placeholder="Nome do jogador" required />
          <Select value={newPlayerGender} onChange={(event) => setNewPlayerGender(event.target.value as PlayerFormGender)}>
            <option value="male">Masculino</option>
            <option value="female">Feminino</option>
          </Select>
          <Button type="submit">Adicionar</Button>
        </form>

        <ul className="space-y-2">
          {teamPlayers.map((player) => (
            <li key={player.id} className="flex items-center justify-between gap-2 rounded-lg border border-brand-blue/10 p-2 text-sm dark:border-white/10">
              <span>
                {player.name} | {genderLabel(player.gender)}
              </span>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" className="h-9 px-2" onClick={() => editPlayer(player)}>
                  Editar
                </Button>
                <Button type="button" variant="danger" className="h-9 px-2" onClick={() => deletePlayer(player.id)}>
                  Excluir
                </Button>
              </div>
            </li>
          ))}
          {teamPlayers.length === 0 ? <li className="text-sm text-zinc-600 dark:text-zinc-300">Sem jogadores.</li> : null}
        </ul>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTeamId)}
        title="Excluir time"
        description="Essa ação remove o time e seus jogadores. Deseja continuar?"
        onCancel={() => setDeleteTeamId(null)}
        onConfirm={deleteTeam}
      />
    </div>
  );
}

