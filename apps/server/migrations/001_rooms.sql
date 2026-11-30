-- Salas e membros. Só o servidor (papel postgres) acessa estas tabelas:
-- RLS ligado e nenhuma política, e sem permissão para anon/authenticated.

create table if not exists public.rooms (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]{10}$'),
  name        text not null check (char_length(name) between 1 and 60),
  owner_id    uuid not null references auth.users (id) on delete cascade,
  settings    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists rooms_owner_idx on public.rooms (owner_id);

create table if not exists public.room_members (
  id               uuid primary key default gen_random_uuid(),
  room_id          uuid not null references public.rooms (id) on delete cascade,
  user_id          uuid references auth.users (id) on delete set null,
  display_name     text not null check (char_length(display_name) between 1 and 40),
  role             text not null check (role in ('gm', 'player', 'tv')),
  status           text not null default 'pending' check (status in ('pending', 'accepted', 'kicked')),
  color            text,
  guest_token_hash text,
  created_at       timestamptz not null default now()
);
create index if not exists room_members_room_idx on public.room_members (room_id);

alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
revoke all on public.rooms, public.room_members from anon, authenticated;
