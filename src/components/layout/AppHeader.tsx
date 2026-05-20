"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Button } from "@/components/ui/Button";

export function AppHeader({ title = "Rixto Gestor", subtitle }: { title?: string; subtitle?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const canLogout = pathname !== "/login";

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-brand-blue/10 bg-app/95 backdrop-blur dark:border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/admin" className="block">
          <p className="text-lg font-bold text-brand-blue dark:text-brand-ice">{title}</p>
          {subtitle ? <p className="text-xs text-zinc-600 dark:text-zinc-300">{subtitle}</p> : null}
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {canLogout ? (
            <Button variant="ghost" onClick={handleLogout}>
              Sair
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
