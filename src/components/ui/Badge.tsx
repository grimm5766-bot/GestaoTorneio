import { cn, statusLabel } from "@/lib/utils";

type BadgeProps = {
  status: string;
};

export function Badge({ status }: BadgeProps) {
  const styleMap: Record<string, string> = {
    scheduled: "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
    live: "bg-brand-red text-white",
    paused: "bg-amber-200 text-amber-900 dark:bg-amber-700 dark:text-amber-100",
    finished: "bg-emerald-200 text-emerald-900 dark:bg-emerald-700 dark:text-emerald-100",
    cancelled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-100",
  };

  return (
    <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", styleMap[status] ?? styleMap.scheduled)}>
      {statusLabel(status)}
    </span>
  );
}
