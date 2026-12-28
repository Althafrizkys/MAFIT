-- Phones that get reminder notifications (docs/notifications-plan.md). Applied to the
-- "mafit" Supabase project.
--
-- One row per installed app: where to send, and in which language and time zone. Each
-- person can see and change only their own rows. Deleting the account deletes them.

create table public.push_devices (
  -- The address the phone's push service gave out; unique per installed app.
  endpoint text primary key
    -- The server sends requests to this address, so only real push services are accepted.
    check (
      length(endpoint) <= 1000
      and endpoint ~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'
    ),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  p256dh text not null check (length(p256dh) <= 200),
  auth text not null check (length(auth) <= 100),
  language text not null check (language in ('id', 'en')),
  timezone text not null check (length(timezone) <= 100),
  created_at timestamptz not null default now()
);

create index push_devices_user_id on public.push_devices (user_id);

alter table public.push_devices enable row level security;

revoke all on public.push_devices from anon, authenticated;
grant select, insert, update, delete on public.push_devices to authenticated;
-- For the sender: reads the addresses, and deletes the ones that no longer work.
grant select, delete on public.push_devices to service_role;

create policy "push_devices: owner can read"
  on public.push_devices for select to authenticated
  using (user_id = (select auth.uid()));

create policy "push_devices: owner can add"
  on public.push_devices for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "push_devices: owner can change"
  on public.push_devices for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "push_devices: owner can delete"
  on public.push_devices for delete to authenticated
  using (user_id = (select auth.uid()));
