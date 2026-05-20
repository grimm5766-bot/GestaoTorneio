import type { MatchRow, PlayerRow } from "@/types/database";

export function getMatchWinner(match: Pick<MatchRow, "team_a_id" | "team_b_id" | "team_a_score" | "team_b_score">) {
  if (!match.team_a_id || !match.team_b_id) return null;
  if (match.team_a_score === match.team_b_score) return null;

  return match.team_a_score > match.team_b_score ? match.team_a_id : match.team_b_id;
}

export function canFinishMatch(match: Pick<MatchRow, "team_a_score" | "team_b_score" | "team_a_id" | "team_b_id">) {
  return Boolean(match.team_a_id && match.team_b_id && match.team_a_score !== match.team_b_score);
}

export function validateHighlightSelection(match: MatchRow, bestMalePlayer: PlayerRow | null, bestFemalePlayer: PlayerRow | null) {
  if (bestMalePlayer && bestMalePlayer.gender !== "male") {
    return "Melhor homem deve ser um jogador masculino.";
  }

  if (bestFemalePlayer && bestFemalePlayer.gender !== "female") {
    return "Melhor mulher deve ser uma jogadora feminina.";
  }

  const allowedTeamIds = [match.team_a_id, match.team_b_id].filter(Boolean);

  if (bestMalePlayer && !allowedTeamIds.includes(bestMalePlayer.team_id)) {
    return "Melhor homem precisa pertencer a um dos times da partida.";
  }

  if (bestFemalePlayer && !allowedTeamIds.includes(bestFemalePlayer.team_id)) {
    return "Melhor mulher precisa pertencer a um dos times da partida.";
  }

  return null;
}
