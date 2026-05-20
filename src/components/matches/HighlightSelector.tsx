import type { PlayerRow } from "@/types/database";

import { Select } from "@/components/ui/Select";

export function HighlightSelector({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: PlayerRow[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">{label}</span>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Selecionar</option>
        {options.map((player) => (
          <option key={player.id} value={player.id}>
            {player.name}
          </option>
        ))}
      </Select>
    </label>
  );
}
