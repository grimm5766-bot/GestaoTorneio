import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  const variants = {
    primary: "bg-brand-red text-white hover:bg-red-700 hover:text-white",
    secondary: "bg-brand-blue text-white hover:bg-blue-950 hover:text-white",
    danger: "bg-red-700 text-white hover:bg-red-800 hover:text-white",
    ghost:
      "bg-transparent border border-brand-blue/25 text-brand-blue hover:bg-brand-blue/10 hover:text-brand-blue dark:border-white/25 dark:text-brand-ice dark:hover:bg-white/10 dark:hover:text-white",
  };

  return (
    <button
      className={cn(
        "h-11 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red/40 disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
