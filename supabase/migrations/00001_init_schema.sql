create extension if not exists "uuid-ossp";

create table if not exists public.players (
  id uuid primary key default uuid_generate_v4(),
  nickname text not null,
  created_at timestamptz default now(),
  last_seen timestamptz default now()
);

create table if not exists public.rooms (
  id uuid primary key default uuid_generate_v4(),
  room_number text unique not null,
  password text,
  host_id uuid references public.players(id),
  status text default 'waiting',
  config jsonb default '{}'::jsonb,
  game_state jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.room_players (
  id uuid primary key default uuid_generate_v4(),
  room_id uuid references public.rooms(id) on delete cascade,
  player_id uuid references public.players(id),
  seat_index int,
  cards jsonb default '[]'::jsonb,
  status text default 'waiting',
  score int default 0,
  total_score int default 0,
  constraint unique_room_player unique(room_id, player_id),
  constraint unique_room_seat unique(room_id, seat_index)
);

create table if not exists public.game_records (
  id uuid primary key default uuid_generate_v4(),
  room_id uuid references public.rooms(id),
  record_data jsonb,
  created_at timestamptz default now()
);

alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.room_players;

alter table public.players enable row level security;
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;

create policy "Public players" on public.players for all using (true);
create policy "Public rooms" on public.rooms for all using (true);
create policy "Public room_players" on public.room_players for all using (true);
