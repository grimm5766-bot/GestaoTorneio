# SUPABASE

## 1. Criar projeto no Supabase

1. Acesse https://supabase.com.
2. Crie um novo projeto.
3. Copie URL e ANON KEY para `.env.local`.

## 2. Estruturar banco

No SQL Editor, execute:

1. `supabase/schema.sql`
2. `supabase/policies.sql`
3. `supabase/seed.sql`

Isso cria:

- `profiles`
- `tournaments`
- `groups`
- `teams`
- `players`
- `matches`

E popula:

- `Torneio Rixto Experience`
- `Grupo A`
- `Grupo B`

## 3. Usuários pré-definidos

Crie usuários em **Authentication > Users**:

- admin@rixto.com (perfil `admin`)
- quadra1@rixto.com (perfil `court_1`)
- quadra2@rixto.com (perfil `court_2`)

Depois, insira na tabela `profiles` com o mesmo `id` de `auth.users`:

```sql
insert into public.profiles (id, name, role)
values
  ('<UUID_ADMIN>', 'Administrador', 'admin'),
  ('<UUID_COURT_1>', 'Operador Quadra 1', 'court_1'),
  ('<UUID_COURT_2>', 'Operador Quadra 2', 'court_2');
```

## 4. Realtime

No Supabase, ative Realtime para tabela `matches`.

Opcionalmente ative também para `teams` e `players`.

## 5. RLS e políticas

`supabase/policies.sql` já configura:

- Leitura pública para dados necessários da tela `/ao-vivo`
- Escrita somente para usuários autenticados
- Controle básico de perfil em `profiles`
