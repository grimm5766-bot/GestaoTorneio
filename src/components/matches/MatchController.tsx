"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";
import { canFinishMatch, getMatchWinner, validateHighlightSelection } from "@/lib/matches";
import type { MatchRow, PlayerRow, TeamRow } from "@/types/database";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { HighlightSelector } from "@/components/matches/HighlightSelector";
import { ScoreControl } from "@/components/matches/ScoreControl";
import { Badge } from "@/components/ui/Badge";

type MatchControllerProps = {
  match: MatchRow;
  teams: TeamRow[];
  players: PlayerRow[];
  onUpdated?: (match: MatchRow) => void;
  backHref?: string;
};

export function MatchController({ match, teams, players, onUpdated, backHref }: MatchControllerProps) {
  const [current, setCurrent] = useState(match);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bestMaleId, setBestMaleId] = useState(match.best_male_player_id ?? "");
  const [bestFemaleId, setBestFemaleId] = useState(match.best_female_player_id ?? "");

  useEffect(() => {
    setCurrent(match);
    setBestMaleId(match.best_male_player_id ?? "");
    setBestFemaleId(match.best_female_player_id ?? "");
  }, [match]);

  const supabase = createClient();
  const teamA = teams.find((team) => team.id === current.team_a_id);
  const teamB = teams.find((team) => team.id === current.team_b_id);

  const matchPlayers = useMemo(() => {
    const ids = [current.team_a_id, current.team_b_id].filter(Boolean);
    return players.filter((player) => ids.includes(player.team_id));
  }, [players, current.team_a_id, current.team_b_id]);

  const maleOptions = matchPlayers.filter((player) => player.gender === "male");
  const femaleOptions = matchPlayers.filter((player) => player.gender === "female");

  async function patchMatch(partial: Partial<MatchRow>) {
    setLoading(true);
    setError(null);

    const { data, error: updateError } = await supabase
      .from("matches")
      .update(partial)
      .eq("id", current.id)
      .select("*")
      .single();

    setLoading(false);

    if (updateError || !data) {
      setError("Não foi possível atualizar a partida.");
      return;
    }

    setCurrent(data);
    onUpdated?.(data);
  }

  function adjustScore(side: "a" | "b", delta: number) {
    const key = side === "a" ? "team_a_score" : "team_b_score";
    const next = Math.max(0, (current[key] ?? 0) + delta);
    patchMatch({ [key]: next } as Partial<MatchRow>);
  }

  async function startMatch() {
    await patchMatch({ status: "live", started_at: new Date().toISOString() });
  }

  async function pauseMatch() {
    await patchMatch({ status: "paused" });
  }

  async function resumeMatch() {
    await patchMatch({ status: "live" });
  }

  async function swapTeamsSides() {
    if (!current.team_a_id || !current.team_b_id) {
      setError("Não é possível trocar os lados sem os dois times definidos.");
      return;
    }

    await patchMatch({
      team_a_id: current.team_b_id,
      team_b_id: current.team_a_id,
      team_a_score: current.team_b_score,
      team_b_score: current.team_a_score,
    });
  }

  async function finishMatch() {
    const male = matchPlayers.find((player) => player.id === bestMaleId) ?? null;
    const female = matchPlayers.find((player) => player.id === bestFemaleId) ?? null;

    if (!canFinishMatch(current)) {
      setError("Não é possível finalizar com empate ou sem times definidos.");
      return;
    }

    if (!male || !female) {
      setError("Selecione melhor homem e melhor mulher antes de finalizar.");
      return;
    }

    const highlightError = validateHighlightSelection(current, male, female);
    if (highlightError) {
      setError(highlightError);
      return;
    }

    const winner = getMatchWinner(current);

    await patchMatch({
      status: "finished",
      winner_team_id: winner,
      best_male_player_id: male.id,
      best_female_player_id: female.id,
      finished_at: new Date().toISOString(),
    });
  }

  async function saveHighlightsOnly() {
    const male = matchPlayers.find((player) => player.id === bestMaleId) ?? null;
    const female = matchPlayers.find((player) => player.id === bestFemaleId) ?? null;
    const highlightError = validateHighlightSelection(current, male, female);
    if (highlightError) {
      setError(highlightError);
      return;
    }

    await patchMatch({
      best_male_player_id: male?.id ?? null,
      best_female_player_id: female?.id ?? null,
    });
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xl font-bold text-brand-blue dark:text-brand-ice">
          {teamA?.name ?? "Time A"} x {teamB?.name ?? "Time B"}
        </p>
        <Badge status={current.status} />
      </div>

      <div className="flex">
        <Button
          variant="secondary"
          onClick={swapTeamsSides}
          disabled={loading || current.status === "finished" || current.status === "cancelled"}
        >
          Trocar lado dos times
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <ScoreControl
          sideLabel="Lado esquerdo"
          label={teamA?.name ?? "Time A"}
          score={current.team_a_score}
          onIncrement={() => adjustScore("a", 1)}
          onDecrement={() => adjustScore("a", -1)}
        />
        <ScoreControl
          sideLabel="Lado direito"
          label={teamB?.name ?? "Time B"}
          score={current.team_b_score}
          onIncrement={() => adjustScore("b", 1)}
          onDecrement={() => adjustScore("b", -1)}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        {current.status === "scheduled" ? (
          <Button onClick={startMatch} disabled={loading}>
            Iniciar partida
          </Button>
        ) : null}

        {current.status === "live" ? (
          <Button variant="ghost" onClick={pauseMatch} disabled={loading}>
            Pausar
          </Button>
        ) : null}

        {current.status === "paused" ? (
          <Button onClick={resumeMatch} disabled={loading}>
            Retomar
          </Button>
        ) : null}

        {(current.status === "live" || current.status === "paused") ? (
          <Button variant="danger" onClick={finishMatch} disabled={loading}>
            Finalizar partida
          </Button>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <HighlightSelector label="Melhor homem da partida" value={bestMaleId} options={maleOptions} onChange={setBestMaleId} />
        <HighlightSelector label="Melhor mulher da partida" value={bestFemaleId} options={femaleOptions} onChange={setBestFemaleId} />
      </div>

      {backHref ? (
        <div className="flex flex-wrap gap-2">
          <Link
            href={backHref}
            className="inline-flex h-11 items-center rounded-lg border border-brand-blue/25 px-4 text-sm font-semibold text-brand-blue hover:bg-brand-blue/10 dark:border-white/25 dark:text-brand-ice dark:hover:bg-white/10"
          >
            Voltar
          </Link>
          {current.status === "finished" ? (
            <Button variant="secondary" onClick={saveHighlightsOnly} disabled={loading}>
              Salvar correção
            </Button>
          ) : null}
        </div>
      ) : current.status === "finished" ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={saveHighlightsOnly} disabled={loading}>
            Salvar correção
          </Button>
        </div>
      ) : null}

      {error ? <p className="text-sm font-medium text-brand-red">{error}</p> : null}
    </Card>
  );
}
