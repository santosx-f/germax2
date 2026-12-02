-- GERMAX - Banco de dados no Supabase (PostgreSQL) - rode no SQL Editor do Supabase
-- 1) Crie um projeto grátis em https://supabase.com
-- 2) Cole este SQL inteiro e clique em Run
-- 3) Copie Project URL + anon key em Settings > API e cole em config.js

create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  email text not null unique,
  whatsapp text,
  senha_hash text not null,
  criado_em timestamptz not null default now()
);

create table if not exists public.cotacoes (
  id uuid primary key default gen_random_uuid(),
  usuario_email text,
  nome text not null,
  whatsapp text not null,
  tipo text not null,
  cidade text default 'Confresa-MT',
  mensagem text,
  status text not null default 'Recebida',
  criado_em timestamptz not null default now()
);

-- Permissão: site público pode criar conta, logar (ler seu próprio registro via email) e criar/ver cotações.
-- Para um site real, depois troque por Auth do Supabase + RLS por usuário.
alter table public.usuarios enable row level security;
alter table public.cotacoes enable row level security;

drop policy if exists "publico_usuarios_insert" on public.usuarios;
drop policy if exists "publico_usuarios_select" on public.usuarios;
drop policy if exists "publico_usuarios_update" on public.usuarios;
drop policy if exists "publico_cotacoes_insert" on public.cotacoes;
drop policy if exists "publico_cotacoes_select" on public.cotacoes;
drop policy if exists "publico_cotacoes_update" on public.cotacoes;

create policy "publico_usuarios_insert" on public.usuarios for insert with check (true);
create policy "publico_usuarios_select" on public.usuarios for select using (true);
create policy "publico_usuarios_update" on public.usuarios for update using (true) with check (true);
create policy "publico_cotacoes_insert" on public.cotacoes for insert with check (true);
create policy "publico_cotacoes_select" on public.cotacoes for select using (true);
create policy "publico_cotacoes_update" on public.cotacoes for update using (true) with check (true);
