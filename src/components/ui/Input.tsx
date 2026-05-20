import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-lg border border-brand-blue/20 bg-white px-3 text-sm text-brand-black outline-none ring-brand-red/50 transition focus:ring-2 dark:border-white/15 dark:bg-brand-black dark:text-brand-ice",
        className
      )}
      {...props}
    />
  );
}
