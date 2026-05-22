"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { MatchCard } from "@/components/matches/MatchCard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { createClient } from "@/lib/supabase/client";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import type { GroupRow, MatchRow, TeamRow } from "@/types/database";

type Stage = "group" | "semifinal" | "final" | "third_place";

type MatchForm = {
  stage: Stage;
  groupId: string;
  court: "1" | "2";
  teamAId: string;
  teamBId: string;
  scheduledOrder: string;
};

const initialForm: MatchForm = {
  stage: "group",
  groupId: "",
  court: "1",
  teamAId: "",
  teamBId: "",
  scheduledOrder: "",
};

export default function AdminMatchesPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const [tournamentId, setTournamentId] = useState<string>("");
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);

  const [form, setForm] = useState<MatchForm>(initialForm);
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [deleteMatchId, setDeleteMatchId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [courtFilter, setCourtFilter] = useState<string>("all");

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      const activeTournamentId = await getActiveTournamentId(supabase);
      setTournamentId(activeTournamentId);

      const [groupsRes, teamsRes, matchesRes] = await Promise.all([
        supabase.from("groups").select("*").eq("tournament_id", activeTournamentId).order("name"),
        supabase.from("teams").select("*").eq("tournament_id", activeTournamentId).order("name"),
        supabase
          .from("matches")
          .select("*")
          .eq("tournament_id", activeTournamentId)
          .order("scheduled_order", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true }),
      ]);

      setGroups(groupsRes.data ?? []);
      setTeams(teamsRes.data ?? []);
      setMatches(matchesRes.data ?? []);
    } catch {
      setError("Não foi possível carregar partidas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      if (statusFilter !== "all" && match.status !== statusFilter) return false;
      if (groupFilter !== "all" && match.group_id !== groupFilter) return false;
      if (courtFilter !== "all" && String(match.court) !== courtFilter) return false;
      return true;
    });
  }, [matches, statusFilter, groupFilter, courtFilter]);

  const availableTeams = useMemo(() => {
    if (form.stage !== "group") return teams;
    if (!form.groupId) return [];
    return teams.filter((team) => team.group_id === form.groupId);
  }, [teams, form.stage, form.groupId]);

  const nextOrderForContext = useMemo(() => {
    if (form.stage === "group") {
      if (!form.groupId) return "";

      const groupMatches = matches.filter((match) => match.stage === "group" && match.group_id === form.groupId);
      const maxOrder = groupMatches.reduce((max, match) => Math.max(max, match.scheduled_order ?? 0), 0);
      return String(maxOrder + 1);
    }

    const court = Number(form.court) as 1 | 2;
    const courtMatches = matches.filter((match) => match.court === court);
    const maxOrder = courtMatches.reduce((max, match) => Math.max(max, match.scheduled_order ?? 0), 0);
    return String(maxOrder + 1);
  }, [matches, form.court, form.stage, form.groupId]);

  useEffect(() => {
    if (editingMatchId) return;
    setForm((prev) => ({ ...prev, scheduledOrder: nextOrderForContext }));
  }, [nextOrderForContext, editingMatchId]);

  function updateForm<K extends keyof MatchForm>(key: K, value: MatchForm[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };

      if (key === "stage") {
        if (value !== "group") {
          next.groupId = "";
        }
        if (value === "group" && !next.groupId) {
          next.teamAId = "";
          next.teamBId = "";
        }
      }

      if (key === "groupId") {
        next.teamAId = "";
        next.teamBId = "";
      }

      return next;
    });
    setWarning(null);
  }

  function resetForm() {
    setEditingMatchId(null);
    setForm(initialForm);
    setWarning(null);
    setError(null);
  }

  function validateForm() {
    if (!form.stage) return "Etapa é obrigatória.";
    if (!form.court) return "Quadra é obrigatória.";
    if (!form.teamAId || !form.teamBId) return "Selecione os dois times.";
    if (form.teamAId === form.teamBId) return "Time A e Time B não podem ser iguais.";
    if (form.stage === "group" && !form.groupId) return "Partida de grupo exige grupo.";

    return null;
  }

  function checkGroupWarning() {
    if (form.stage !== "group") return null;

    const teamA = teams.find((team) => team.id === form.teamAId);
    const teamB = teams.find((team) => team.id === form.teamBId);

    if (!teamA || !teamB) return null;

    if (teamA.group_id !== form.groupId || teamB.group_id !== form.groupId) {
      return "Aviso: os times selecionados não pertencem ao grupo escolhido.";
    }

    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const groupWarning = checkGroupWarning();
    setWarning(groupWarning);

    const payload = {
      tournament_id: tournamentId,
      stage: form.stage,
      group_id: form.groupId || null,
      court: Number(form.court) as 1 | 2,
      team_a_id: form.teamAId,
      team_b_id: form.teamBId,
      scheduled_order: form.scheduledOrder ? Number(form.scheduledOrder) : null,
      status: "scheduled" as const,
      team_a_score: 0,
      team_b_score: 0,
    };

    const query = editingMatchId
      ? supabase.from("matches").update(payload).eq("id", editingMatchId)
      : supabase.from("matches").insert(payload);

    const { error: saveError } = await query;

    if (saveError) {
      setError("Não foi possível salvar partida.");
      return;
    }

    resetForm();
    await loadData();
  }

  function startEdit(match: MatchRow) {
    setEditingMatchId(match.id);
    setForm({
      stage: match.stage,
      groupId: match.group_id ?? "",
      court: String(match.court) as "1" | "2",
      teamAId: match.team_a_id ?? "",
      teamBId: match.team_b_id ?? "",
      scheduledOrder: match.scheduled_order ? String(match.scheduled_order) : "",
    });
    setWarning(null);
  }

  async function deleteMatch() {
    if (!deleteMatchId) return;

    const { error: deleteError } = await supabase.from("matches").delete().eq("id", deleteMatchId);

    if (deleteError) {
      setError("Falha ao excluir partida.");
      return;
    }

    setDeleteMatchId(null);
    await loadData();
  }

  if (loading) return <LoadingState label="Carregando partidas..." />;

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold text-brand-blue dark:text-brand-ice">{editingMatchId ? "Editar partida" : "Criar partida"}</h1>

        <form className="mt-3 grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="space-y-1">
            <span className="text-sm font-medium">Etapa</span>
            <Select value={form.stage} onChange={(event) => updateForm("stage", event.target.value as Stage)}>
              <option value="group">Fase de grupos</option>
              <option value="semifinal">Semifinal</option>
              <option value="final">Final</option>
              <option value="third_place">Disputa de terceiro</option>
            </Select>
          </label>

          {form.stage === "group" ? (
            <label className="space-y-1">
              <span className="text-sm font-medium">Grupo</span>
              <Select required value={form.groupId} onChange={(event) => updateForm("groupId", event.target.value)}>
                <option value="">Selecionar grupo</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </Select>
            </label>
          ) : (
            <div className="hidden md:block" />
          )}

          <label className="space-y-1">
            <span className="text-sm font-medium">Quadra</span>
            <Select required value={form.court} onChange={(event) => updateForm("court", event.target.value as "1" | "2")}>
              <option value="1">Quadra 1</option>
              <option value="2">Quadra 2</option>
            </Select>
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">Ordem da partida na quadra {editingMatchId ? "" : "(automática)"}</span>
            <Input
              type="number"
              min={1}
              value={form.scheduledOrder}
              readOnly={!editingMatchId}
              onChange={(event) => updateForm("scheduledOrder", event.target.value)}
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-300">
              {editingMatchId
                ? "Ao editar, você pode ajustar manualmente a ordem na quadra."
                : form.stage === "group"
                  ? "Definida automaticamente conforme a sequência do grupo selecionado."
                  : "Definida automaticamente conforme a sequência de partidas da quadra selecionada."}
            </p>
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">Time A</span>
            <Select
              required
              disabled={form.stage === "group" && !form.groupId}
              value={form.teamAId}
              onChange={(event) => updateForm("teamAId", event.target.value)}
            >
              <option value="">{form.stage === "group" && !form.groupId ? "Selecione o grupo primeiro" : "Selecionar"}</option>
              {availableTeams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </Select>
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">Time B</span>
            <Select
              required
              disabled={form.stage === "group" && !form.groupId}
              value={form.teamBId}
              onChange={(event) => updateForm("teamBId", event.target.value)}
            >
              <option value="">{form.stage === "group" && !form.groupId ? "Selecione o grupo primeiro" : "Selecionar"}</option>
              {availableTeams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </Select>
          </label>

          {error ? <p className="text-sm font-medium text-brand-red md:col-span-2">{error}</p> : null}
          {warning ? <p className="text-sm font-medium text-amber-700 md:col-span-2 dark:text-amber-300">{warning}</p> : null}

          <div className="flex gap-2 md:col-span-2">
            <Button type="submit">{editingMatchId ? "Salvar partida" : "Criar partida"}</Button>
            {editingMatchId ? (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancelar edição
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <Card className="grid gap-3 sm:grid-cols-3">
        <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">Todos os status</option>
          <option value="scheduled">Agendada</option>
          <option value="live">Ao vivo</option>
          <option value="paused">Pausada</option>
          <option value="finished">Finalizada</option>
          <option value="cancelled">Cancelada</option>
        </Select>
        <Select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}>
          <option value="all">Todos os grupos</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </Select>
        <Select value={courtFilter} onChange={(event) => setCourtFilter(event.target.value)}>
          <option value="all">Todas as quadras</option>
          <option value="1">Quadra 1</option>
          <option value="2">Quadra 2</option>
        </Select>
      </Card>

      {filteredMatches.length === 0 ? (
        <EmptyState title="Nenhuma partida encontrada" description="Ajuste os filtros ou crie uma nova partida." />
      ) : (
        <section className="space-y-3">
          {filteredMatches.map((match) => (
            <div key={match.id} className="space-y-2">
              <MatchCard match={match} teams={teams} groups={groups} href={`/admin/partidas/${match.id}`} />
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" className="h-9" onClick={() => startEdit(match)}>
                  Editar
                </Button>
                <Button variant="danger" className="h-9" onClick={() => setDeleteMatchId(match.id)}>
                  Excluir
                </Button>
                <Link href={`/admin/partidas/${match.id}`} className="inline-flex h-9 items-center rounded-lg bg-brand-blue px-3 text-sm font-semibold !text-white hover:bg-blue-950">
                  Controlar partida
                </Link>
              </div>
            </div>
          ))}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(deleteMatchId)}
        title="Excluir partida"
        description="Deseja excluir esta partida? Esta ação não pode ser desfeita."
        onCancel={() => setDeleteMatchId(null)}
        onConfirm={deleteMatch}
      />
    </div>
  );
}
