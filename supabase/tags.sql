-- Hang a tag: one table nobody can reach directly, and four small functions the site calls.
-- A tag holds a pet's name, a shape and the day. It shows only after it is approved.
create table if not exists public.goldtag_tags (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 14),
  shape text not null check (shape in ('round','oval','bone','heart')),
  status text not null default 'waiting' check (status in ('waiting','up','out')),
  hung_at timestamptz not null default now()
);
create index if not exists goldtag_tags_status on public.goldtag_tags (status, id desc);
-- only the sha256 of the checking key is kept
create table if not exists public.goldtag_keys (hash text primary key);
alter table public.goldtag_tags enable row level security;
alter table public.goldtag_keys enable row level security;
revoke all on public.goldtag_tags, public.goldtag_keys from anon, authenticated;

create or replace function public.goldtag_tree() returns table (id bigint, name text, shape text, hung_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select t.id, t.name, t.shape, t.hung_at from public.goldtag_tags t where t.status = 'up' order by t.id desc limit 240;
$$;

create or replace function public.goldtag_hang(p_name text, p_shape text) returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare new_id bigint;
begin
  -- a flood stops here instead of filling the table
  if (select count(*) from public.goldtag_tags where hung_at > now() - interval '1 hour') >= 120
  or (select count(*) from public.goldtag_tags where status = 'waiting') >= 1000 then raise exception 'busy'; end if;
  insert into public.goldtag_tags (name, shape) values (btrim(p_name), p_shape) returning id into new_id;
  return new_id;
end $$;

create or replace function public.goldtag_check(p_key text) returns table (id bigint, name text, shape text, status text, hung_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.goldtag_keys k where k.hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')) then raise exception 'no'; end if;
  return query (select t.id, t.name, t.shape, t.status, t.hung_at from public.goldtag_tags t where t.status = 'waiting' order by t.id limit 100)
    union all (select t.id, t.name, t.shape, t.status, t.hung_at from public.goldtag_tags t where t.status = 'up' order by t.id desc limit 60);
end $$;

create or replace function public.goldtag_decide(p_key text, p_id bigint, p_up boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.goldtag_keys k where k.hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')) then raise exception 'no'; end if;
  if p_up then update public.goldtag_tags set status = 'up' where id = p_id;
  else delete from public.goldtag_tags where id = p_id; end if; -- a tag left out is not kept
end $$;

revoke execute on function public.goldtag_tree(), public.goldtag_hang(text, text), public.goldtag_check(text), public.goldtag_decide(text, bigint, boolean) from public, authenticated;
grant execute on function public.goldtag_tree(), public.goldtag_hang(text, text), public.goldtag_check(text), public.goldtag_decide(text, bigint, boolean) to anon;
