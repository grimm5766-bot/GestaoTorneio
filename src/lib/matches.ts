import type { MatchRow } from "@/types/database";

export function getMatchWinner(match: Pick<MatchRow, "team_a_id" | "team_b_id" | "team_a_score" | "team_b_score">) {
  if (!match.team_a_id || !match.team_b_id) return null;
  if (match.team_a_score === match.team_b_score) return null;

  return match.team_a_score > match.team_b_score ? match.team_a_id : match.team_b_id;
}

export function canFinishMatch(match: Pick<MatchRow, "team_a_score" | "team_b_score" | "team_a_id" | "team_b_id">) {
  return Boolean(match.team_a_id && match.team_b_id && match.team_a_score !== match.team_b_score);
}
