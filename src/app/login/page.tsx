"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AppHeader } from "@/components/layout/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { routeForRole } from "@/lib/routes";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    let supabase: ReturnType<typeof createClient>;

    try {
      supabase = createClient();
    } catch {
      setError("Supabase não configurado. Confira as variáveis de ambiente na Vercel.");
      setLoading(false);
      return;
    }

    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError || !data.user) {
      setError("Não foi possível entrar. Verifique email e senha.");
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();

    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next || routeForRole(profile?.role ?? null));
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-blue via-[#0f1b5f] to-brand-black">
      <AppHeader subtitle="Acesso ao sistema" />
      <main className="mx-auto flex min-h-[calc(100vh-64px)] w-full max-w-md items-center px-4 pb-10">
        <Card className="w-full bg-white/98">
          <h1 className="text-2xl font-bold text-brand-blue">Rixto Gestor</h1>
          <p className="mt-1 text-sm text-zinc-700">Controle seu torneio com placar ao vivo.</p>

          <form className="mt-5 space-y-3" onSubmit={onSubmit}>
            <label className="block space-y-1">
              <span className="text-sm font-medium">Email</span>
              <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">Senha</span>
              <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </label>

            {error ? <p className="text-sm font-medium text-brand-red">{error}</p> : null}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}


