# SETUP

## 1. Pré-requisitos

- Node.js 20+
- npm 10+
- Projeto Supabase criado

## 2. Instalação

```bash
npm install
```

## 3. Variáveis de ambiente

1. Copie `.env.example` para `.env.local`.
2. Preencha:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## 4. Banco de dados

Execute os SQLs no editor SQL do Supabase, na ordem:

1. `supabase/schema.sql`
2. `supabase/policies.sql`
3. `supabase/seed.sql`

## 5. Executar

```bash
npm run dev
```

## 6. Build de produção

```bash
npm run build
npm run start
```

## 7. Deploy

- Recomendado na Vercel.
- Configure as mesmas variáveis de ambiente do `.env.local`.
