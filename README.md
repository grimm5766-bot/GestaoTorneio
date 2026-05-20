# Rixto Gestor

Sistema web para gestão de torneios esportivos com controle de placar ao vivo, fase de grupos, operação por quadra e tela pública para TV.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Auth + PostgreSQL + Realtime)

## Funcionalidades principais

- Login com usuários pré-criados (`admin`, `court_1`, `court_2`)
- Dashboard administrativo
- Cadastro e edição de times e jogadores
- Gestão de grupos (A/B) com movimentação de times
- Criação manual de partidas
- Controle de placar em tempo real
- Operação simplificada por quadra (`/quadra/1` e `/quadra/2`)
- Tela pública ao vivo (`/ao-vivo`)
- Classificação automática por grupo
- Previsão de semifinais
- Registro de melhor homem e melhor mulher
- Ranking de destaques

## Rotas

- `/login`
- `/admin`
- `/admin/times`
- `/admin/grupos`
- `/admin/partidas`
- `/admin/partidas/[id]`
- `/admin/classificacao`
- `/admin/destaques`
- `/quadra/1`
- `/quadra/2`
- `/ao-vivo`

## Como rodar localmente

1. Instale dependências:

```bash
npm install
```

2. Crie `.env.local` a partir de `.env.example` e preencha as chaves do Supabase.

3. Rode em desenvolvimento:

```bash
npm run dev
```

4. Abra `http://localhost:3000/login`.

## Banco de dados

Os arquivos SQL ficam em `supabase/`:

- `schema.sql`
- `seed.sql`
- `policies.sql`

Consulte também `SUPABASE.md` para o passo a passo completo.
