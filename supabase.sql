create table public.messages (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  message text not null,
  created_at timestamp with time zone not null default now()
);

alter table public.messages enable row level security;

create policy "Anyone can read messages"
on public.messages
for select
using (true);

create policy "Anyone can send messages"
on public.messages
for insert
with check (true);

alter publication supabase_realtime add table public.messages;