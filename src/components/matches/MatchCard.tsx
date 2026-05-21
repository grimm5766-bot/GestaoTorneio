import Link from "next/link";

import type { MatchRow, TeamRow } from "@/types/database";
import { formatDateTime, stageLabel } from "@/lib/utils";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function MatchCard({ match, teams, href }: { match: MatchRow; teams: TeamRow[]; href?: string }) {
  const teamA = teams.find((team) => team.id === match.team_a_id);
  const teamB = teams.find((team) => team.id === match.team_b_id);

  const content = (
    <Card className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-brand-blue dark:text-brand-ice">{stageLabel(match.stage)}</p>
        <Badge status={match.status} />
      </div>
      <p className="text-base font-bold">
        {teamA?.name ?? "Time A"} {match.team_a_score} x {match.team_b_score} {teamB?.name ?? "Time B"}
      </p>
      <p className="text-xs text-zinc-600 dark:text-zinc-300">
        Quadra {match.court} • Ordem {match.scheduled_order ?? "-"} • Criada em {formatDateTime(match.created_at)}
      </p>
    </Card>
  );

  if (!href) return content;

  return <Link href={href}>{content}</Link>;
}
