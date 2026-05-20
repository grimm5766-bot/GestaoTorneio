export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-brand-blue/30 p-6 text-center dark:border-white/20">
      <p className="text-base font-semibold text-brand-blue dark:text-brand-ice">{title}</p>
      <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{description}</p>
    </div>
  );
}
