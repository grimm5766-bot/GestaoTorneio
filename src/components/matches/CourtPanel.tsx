import type { MatchRow, TeamRow } from "@/types/database";

import { MatchCard } from "./MatchCard";

export function CourtPanel({
  court,
  liveMatch,
  nextMatch,
  teams,
}: {
  court: number;
  liveMatch: MatchRow | null;
  nextMatch: MatchRow | null;
  teams: TeamRow[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-brand-blue dark:text-brand-ice">Quadra {court}</h2>
      {liveMatch ? (
        <MatchCard match={liveMatch} teams={teams} />
      ) : (
        <div className="rounded-xl border border-dashed border-brand-blue/30 p-4 text-sm dark:border-white/20">
          Nenhuma partida em andamento.
          <br />
          Próxima partida: {nextMatch ? "disponível" : "não definida"}
        </div>
      )}
    </section>
  );
}
