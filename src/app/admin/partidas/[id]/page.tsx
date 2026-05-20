"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import { MatchController } from "@/components/matches/MatchController";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { createClient } from "@/lib/supabase/client";
import type { MatchRow, PlayerRow, TeamRow } from "@/types/database";

export default function AdminMatchDetailPage() {
  const params = useParams<{ id: string }>();
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState<MatchRow | null>(null);
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [players, setPlayers] = useState<PlayerRow[]>([]);

  useEffect(() => {
    const matchId = params.id;
    if (!matchId) return;

    async function load() {
      setLoading(true);
      const [matchRes, teamsRes, playersRes] = await Promise.all([
        supabase.from("matches").select("*").eq("id", matchId).maybeSingle(),
        supabase.from("teams").select("*").order("name"),
        supabase.from("players").select("*").order("name"),
      ]);

      setMatch(matchRes.data ?? null);
      setTeams(teamsRes.data ?? []);
      setPlayers(playersRes.data ?? []);
      setLoading(false);
    }

    load();

    const channel = supabase
      .channel(`match-${matchId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "matches",
          filter: `id=eq.${matchId}`,
        },
        (payload) => {
          setMatch(payload.new as MatchRow);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [params.id, supabase]);

  if (loading) return <LoadingState label="Carregando partida..." />;
  if (!match) return <EmptyState title="Partida não encontrada" description="Confira se a partida ainda existe." />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-brand-blue dark:text-brand-ice">Controle da partida</h1>
      <MatchController match={match} teams={teams} players={players} onUpdated={setMatch} backHref="/admin/partidas" />
    </div>
  );
}

