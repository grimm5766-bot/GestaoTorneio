import type { TeamRow } from "@/types/database";

import { Card } from "@/components/ui/Card";

export function TeamCard({
  team,
  groupName,
  playersCount,
  action,
}: {
  team: TeamRow;
  groupName: string;
  playersCount: number;
  action?: React.ReactNode;
}) {
  return (
    <Card className="space-y-2">
      <p className="text-base font-bold text-brand-blue dark:text-brand-ice">{team.name}</p>
      <p className="text-sm text-zinc-700 dark:text-zinc-200">{groupName}</p>
      <p className="text-sm text-zinc-700 dark:text-zinc-200">Jogadores: {playersCount}</p>
      {action}
    </Card>
  );
}
