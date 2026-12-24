-- The pet wall: one table nobody can reach directly, and four small functions the site calls.
-- A photo holds a pet's name, the drawing (its strokes, as numbers), its stickers, a line for the back and the day.
-- It shows only after it is approved. This is the whole store as it stands after the migrations
-- goldtag_pet_tags, goldtag_functions_anon_only and goldtag_wall.
create table if not exists public.goldtag_tags (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 14),
  drawing text not null check (drawing ~ '^[0-9 |]+$' and char_length(drawing) <= 16000),
  stickers text not null default '' check (stickers ~ '^[a-z0-9:;-]*$' and char_length(stickers) <= 160),
  line smallint not null default 0 check (line between 0 and 20),
  seconds integer not null default 0 check (seconds between 0 and 3600),
  status text not null default 'waiting' check (status in ('waiting','up','out')),
  hung_at timestamptz not null default now()
);
create index if not exists goldtag_tags_status on public.goldtag_tags (status, id desc);
-- only the sha256 of the checking key is kept
create table if not exists public.goldtag_keys (hash text primary key);
alter table public.goldtag_tags enable row level security;
alter table public.goldtag_keys enable row level security;
revoke all on public.goldtag_tags, public.goldtag_keys from anon, authenticated;

create or replace function public.goldtag_wall() returns table (id bigint, name text, drawing text, stickers text, line smallint, seconds integer, hung_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select t.id, t.name, t.drawing, t.stickers, t.line, t.seconds, t.hung_at from public.goldtag_tags t where t.status = 'up' order by t.id desc limit 120;
$$;

create or replace function public.goldtag_pin(p_name text, p_drawing text, p_stickers text, p_line integer, p_seconds integer) returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare new_id bigint;
begin
  -- a flood stops here instead of filling the table
  if (select count(*) from public.goldtag_tags where hung_at > now() - interval '1 hour') >= 120
  or (select count(*) from public.goldtag_tags where status = 'waiting') >= 600 then raise exception 'busy'; end if;
  insert into public.goldtag_tags (name, drawing, stickers, line, seconds)
  values (btrim(p_name), p_drawing, p_stickers, p_line::smallint, p_seconds) returning id into new_id;
  return new_id;
end $$;

create or replace function public.goldtag_check(p_key text) returns table (id bigint, name text, drawing text, stickers text, line smallint, seconds integer, status text, hung_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.goldtag_keys k where k.hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')) then raise exception 'no'; end if;
  return query (select t.id, t.name, t.drawing, t.stickers, t.line, t.seconds, t.status, t.hung_at from public.goldtag_tags t where t.status = 'waiting' order by t.id limit 60)
    union all (select t.id, t.name, t.drawing, t.stickers, t.line, t.seconds, t.status, t.hung_at from public.goldtag_tags t where t.status = 'up' order by t.id desc limit 60);
end $$;

create or replace function public.goldtag_decide(p_key text, p_id bigint, p_up boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.goldtag_keys k where k.hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')) then raise exception 'no'; end if;
  if p_up then update public.goldtag_tags set status = 'up' where id = p_id;
  else delete from public.goldtag_tags where id = p_id; end if; -- a photo left out is not kept
end $$;

revoke execute on function public.goldtag_wall(), public.goldtag_pin(text, text, text, integer, integer), public.goldtag_check(text), public.goldtag_decide(text, bigint, boolean) from public, authenticated;
grant execute on function public.goldtag_wall(), public.goldtag_pin(text, text, text, integer, integer), public.goldtag_check(text), public.goldtag_decide(text, bigint, boolean) to anon;
