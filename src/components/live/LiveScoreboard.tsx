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
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-brand-blue/15 p-3 dark:border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-300">Lado esquerdo</p>
          <p className={`mt-1 text-2xl font-bold ${aLeading ? "text-brand-red" : "text-brand-black dark:text-white"}`}>{teamA?.name ?? "Time A"}</p>
          <p className="mt-1 text-4xl font-black text-brand-black dark:text-white">{match.team_a_score}</p>
        </div>
        <div className="rounded-lg border border-brand-blue/15 p-3 dark:border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-300">Lado direito</p>
          <p className={`mt-1 text-2xl font-bold ${bLeading ? "text-brand-red" : "text-brand-black dark:text-white"}`}>{teamB?.name ?? "Time B"}</p>
          <p className="mt-1 text-4xl font-black text-brand-black dark:text-white">{match.team_b_score}</p>
        </div>
      </div>
    </Card>
  );
}
