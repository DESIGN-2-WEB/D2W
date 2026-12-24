-- =====================================================================
-- D2W website: the whole database, with its security rules.
-- Supabase: SQL Editor, New query, paste all of this, Run.
-- It is safe to run again. When it works, it says "Database is ready".
--
-- The website's key is public, so anyone can use it to talk to the database
-- directly. These rules, not the website, decide what each person may do.
-- =====================================================================


-- --- Admins ----------------------------------------------------------
-- Only people listed here can use /admin. To add one, create the user under
-- Authentication, Users, then run (with their email):
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com';

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- No rules and no access: the list is only read through is_admin().
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

grant execute on function public.is_admin() to anon, authenticated;


-- --- Contact messages ------------------------------------------------

create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 100),
  email      text not null check (char_length(email) between 3 and 200),
  message    text not null check (char_length(message) between 1 and 5000),
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

-- Visitors fill in these three columns and nothing else, so nobody can fake a date.
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant insert (name, email, message) on public.messages to anon, authenticated;
grant select, delete, update (is_read) on public.messages to authenticated;

drop policy if exists "Anyone can send a message" on public.messages;
create policy "Anyone can send a message" on public.messages
  for insert to anon, authenticated with check (is_read = false);

drop policy if exists "Admins read messages" on public.messages;
create policy "Admins read messages" on public.messages
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins update messages" on public.messages;
create policy "Admins update messages" on public.messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete messages" on public.messages;
create policy "Admins delete messages" on public.messages
  for delete to authenticated using (public.is_admin());

-- Every new message needs a real-looking address. Also stops floods: 5 an hour from one address, 300 in total.
-- The total is high on purpose. Anyone can type any address, so a low total would let one person block the form for all.
create or replace function public.check_message()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  total int;
  from_sender int;
begin
  if new.email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise sqlstate 'PT400' using message = 'That is not an email address.';
  end if;

  -- One at a time, so messages sent at the same moment can't slip past the count.
  perform pg_advisory_xact_lock(hashtext('public.messages'));

  select count(*), count(*) filter (where lower(email) = lower(new.email))
    into total, from_sender
    from public.messages
    where created_at > now() - interval '1 hour';

  if total >= 300 or from_sender >= 5 then
    raise sqlstate 'PT429' using message = 'Too many messages. Try again later.';
  end if;
  return new;
end
$$;

revoke execute on function public.check_message() from public, anon, authenticated;
create index if not exists messages_created_at on public.messages (created_at);

drop trigger if exists check_message on public.messages;
create trigger check_message before insert on public.messages
  for each row execute function public.check_message();


-- --- Registrations and clients ---------------------------------------

-- Certificates such as MSME. One without a number or picture shows as a placeholder.
create table if not exists public.certificates (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (char_length(title) between 1 and 120),
  issuer     text not null default '' check (char_length(issuer) <= 160),
  number     text not null default '' check (char_length(number) <= 60),
  image_path text not null default '' check (image_path = '' or image_path ~ '^[a-z0-9-]+\.jpg$'),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- Clients: a logo, and a short review if they gave one.
create table if not exists public.clients (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  quote      text not null default '' check (char_length(quote) <= 300),
  person     text not null default '' check (char_length(person) <= 120),
  role       text not null default '' check (char_length(role) <= 120),
  image_path text not null default '' check (image_path = '' or image_path ~ '^[a-z0-9-]+\.(jpg|png)$'),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- The same rules for both: everyone sees the visible rows, only admins see hidden ones or change anything.
do $$
declare
  t text;
begin
  foreach t in array array['certificates', 'clients'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);

    execute format('drop policy if exists "Anyone sees visible rows" on public.%I', t);
    execute format('create policy "Anyone sees visible rows" on public.%I
      for select to anon, authenticated using (is_visible or public.is_admin())', t);

    execute format('drop policy if exists "Admins manage rows" on public.%I', t);
    execute format('create policy "Admins manage rows" on public.%I
      for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end
$$;

-- The two starting placeholders.
insert into public.certificates (title, issuer, created_at)
select * from (values
  ('MSME (Udyam) registration', 'Ministry of MSME, Government of India', now()),
  ('Company or shop registration', '', now() + interval '1 second')
) as seed(title, issuer, created_at)
where not exists (select 1 from public.certificates);


-- --- Files -----------------------------------------------------------
-- Anyone can open these files. Each place takes only its own kind of file, up to its size limit.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('certificates', 'certificates', true, 5242880, array['image/jpeg']),
  ('clients', 'clients', true, 5242880, array['image/jpeg', 'image/png']),
  ('catalog', 'catalog', true, 52428800, array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- The website looks here to see if there is a catalog.
drop policy if exists "Anyone can see the catalog" on storage.objects;
create policy "Anyone can see the catalog" on storage.objects
  for select to anon, authenticated using (bucket_id = 'catalog');

drop policy if exists "Admins manage website files" on storage.objects;
create policy "Admins manage website files" on storage.objects
  for all to authenticated
  using (bucket_id in ('certificates', 'clients', 'catalog') and public.is_admin())
  with check (bucket_id in ('certificates', 'clients', 'catalog') and public.is_admin());


select 'Database is ready' as result;
