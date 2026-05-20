import type { MatchRow, TeamRow } from "@/types/database";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function LiveScoreboard({ court, match, teams }: { court: number; match: MatchRow | null; teams: TeamRow[] }) {
  if (!match) {
    return (
      <Card className="min-h-52">
        <p className="text-sm font-semibold text-brand-blue dark:text-zinc-300">Quadra {court}</p>
        <p className="mt-8 text-2xl font-bold text-brand-black dark:text-white">Nenhuma partida em andamento</p>
      </Card>
    );
  }

  const teamA = teams.find((team) => team.id === match.team_a_id);
  const teamB = teams.find((team) => team.id === match.team_b_id);
  const aLeading = match.team_a_score > match.team_b_score;
  const bLeading = match.team_b_score > match.team_a_score;

  return (
    <Card className="min-h-52 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-brand-blue dark:text-zinc-300">Quadra {court}</p>
        <Badge status={match.status} />
      </div>
      <div className="grid grid-cols-[1fr_auto] items-center gap-3 text-2xl font-bold text-brand-black dark:text-white">
        <p className={aLeading ? "text-brand-red" : ""}>{teamA?.name ?? "Time A"}</p>
        <p>{match.team_a_score}</p>
        <p className={bLeading ? "text-brand-red" : ""}>{teamB?.name ?? "Time B"}</p>
        <p>{match.team_b_score}</p>
      </div>
    </Card>
  );
}
