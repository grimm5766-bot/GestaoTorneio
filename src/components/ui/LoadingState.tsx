export function LoadingState({ label = "Carregando..." }: { label?: string }) {
  return (
    <div className="rounded-xl border border-brand-blue/15 p-5 text-center text-sm text-zinc-700 dark:border-white/10 dark:text-zinc-200">
      {label}
    </div>
  );
}
