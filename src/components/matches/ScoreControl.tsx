"use client";

import { Button } from "@/components/ui/Button";

export function ScoreControl({
  sideLabel,
  label,
  score,
  onIncrement,
  onDecrement,
}: {
  sideLabel?: string;
  label: string;
  score: number;
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  return (
    <div className="rounded-xl border border-brand-blue/15 p-3 dark:border-white/10">
      {sideLabel ? <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-300">{sideLabel}</p> : null}
      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">{label}</p>
      <p className="my-2 text-3xl font-bold text-brand-blue dark:text-brand-ice">{score}</p>
      <div className="flex gap-2">
        <Button type="button" variant="ghost" className="flex-1" onClick={onDecrement}>
          -1
        </Button>
        <Button type="button" className="flex-1" onClick={onIncrement}>
          +1
        </Button>
      </div>
    </div>
  );
}
