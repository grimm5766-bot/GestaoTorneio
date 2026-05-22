import Link from "next/link";

import type { GroupRow, MatchRow, TeamRow } from "@/types/database";
import { formatDateTime, stageLabelWithGroup } from "@/lib/utils";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function MatchCard({
  match,
  teams,
  href,
  lightCard = false,
  groups,
}: {
  match: MatchRow;
  teams: TeamRow[];
  href?: string;
  lightCard?: boolean;
  groups?: GroupRow[];
}) {
  const teamA = teams.find((team) => team.id === match.team_a_id);
  const teamB = teams.find((team) => team.id === match.team_b_id);
  const groupName = groups?.find((group) => group.id === match.group_id)?.name ?? null;

  const content = (
    <Card className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-brand-blue dark:text-brand-ice">{stageLabelWithGroup(match.stage, groupName)}</p>
        <Badge status={match.status} />
      </div>
      <p className={cn("text-base font-bold", lightCard ? "text-brand-black" : "text-brand-black dark:text-brand-ice")}>
        {teamA?.name ?? "Time A"} {match.team_a_score} x {match.team_b_score} {teamB?.name ?? "Time B"}
      </p>
      <p
        className={cn(
          "text-xs",
          lightCard ? "text-zinc-700" : "text-zinc-600 dark:text-zinc-300"
        )}
      >
        Quadra {match.court} • Ordem {match.scheduled_order ?? "-"} • Criada em {formatDateTime(match.created_at)}
      </p>
    </Card>
  );

  if (!href) return content;

  return <Link href={href}>{content}</Link>;
}
