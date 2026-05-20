"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/LoadingState";
import { createClient } from "@/lib/supabase/client";
import { getActiveTournamentId } from "@/lib/supabase/queries";
import type { MatchRow } from "@/types/database";

type Summary = {
  teams: number;
  players: number;
  scheduled: number;
  live: number;
  finished: number;
  nextMatches: MatchRow[];
};

const shortcuts = [
  { href: "/admin/times", label: "Gerenciar times" },
  { href: "/admin/grupos", label: "Gerenciar grupos" },
  { href: "/admin/partidas", label: "Gerenciar partidas" },
  { href: "/admin/classificacao", label: "Ver classificação" },
  { href: "/admin/destaques", label: "Ver destaques" },
  { href: "/ao-vivo", label: "Abrir tela ao vivo" },
];

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      setLoading(true);
      const tournamentId = await getActiveTournamentId(supabase);

      const [teamsRes, playersRes, matchesRes] = await Promise.all([
        supabase.from("teams").select("id").eq("tournament_id", tournamentId),
        supabase.from("players").select("id"),
        supabase
          .from("matches")
          .select("*")
          .eq("tournament_id", tournamentId)
          .order("scheduled_order", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true }),
      ]);

      const matches = matchesRes.data ?? [];

      setSummary({
        teams: teamsRes.data?.length ?? 0,
        players: playersRes.data?.length ?? 0,
        scheduled: matches.filter((match) => match.status === "scheduled").length,
        live: matches.filter((match) => match.status === "live").length,
        finished: matches.filter((match) => match.status === "finished").length,
        nextMatches: matches.filter((match) => match.status === "scheduled").slice(0, 3),
      });
      setLoading(false);
    }

    load();
  }, []);

  if (loading || !summary) return <LoadingState label="Carregando dashboard..." />;

  return (
    <div className="space-y-4">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Total de times</p>
          <p className="text-3xl font-bold text-brand-blue dark:text-brand-ice">{summary.teams}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Total de jogadores</p>
          <p className="text-3xl font-bold text-brand-blue dark:text-brand-ice">{summary.players}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Partidas agendadas</p>
          <p className="text-3xl font-bold text-brand-blue dark:text-brand-ice">{summary.scheduled}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Partidas ao vivo</p>
          <p className="text-3xl font-bold text-brand-red">{summary.live}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Partidas finalizadas</p>
          <p className="text-3xl font-bold text-brand-blue dark:text-brand-ice">{summary.finished}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Próximas partidas</p>
          <p className="text-xl font-bold text-brand-blue dark:text-brand-ice">{summary.nextMatches.length}</p>
        </Card>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shortcuts.map((shortcut) => (
          <Link
            key={shortcut.href}
            href={shortcut.href}
            className="rounded-xl border border-brand-blue/15 bg-white p-4 text-base font-semibold text-brand-blue transition hover:bg-brand-blue hover:text-white dark:border-white/10 dark:bg-[#151a2b] dark:text-brand-ice dark:hover:bg-brand-blue dark:hover:text-white"
          >
            {shortcut.label}
          </Link>
        ))}
      </section>
    </div>
  );
}
