import type { PlayerRow } from "@/types/database";
import { genderLabel } from "@/lib/utils";

export function PlayerList({ players }: { players: PlayerRow[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {players.map((player) => (
        <li key={player.id} className="rounded-lg border border-brand-blue/10 p-2 dark:border-white/10">
          {player.name} | {genderLabel(player.gender)}
        </li>
      ))}
      {players.length === 0 ? <li className="text-zinc-600 dark:text-zinc-300">Nenhum jogador cadastrado.</li> : null}
    </ul>
  );
}
