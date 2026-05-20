import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-brand-blue/15 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#151a2b]",
        className
      )}
      {...props}
    />
  );
}
