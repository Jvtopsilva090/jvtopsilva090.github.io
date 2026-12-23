-- Apply only after reviewing and backing up the production database.
-- No existing application tables or policies are modified.
begin;
create schema jv_music_private;
revoke all on schema jv_music_private from public, anon, authenticated;

create table jv_music_private.buckets (
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null check (hits > 0),
  expires_at timestamptz not null,
  primary key (bucket, window_start)
);
alter table jv_music_private.buckets enable row level security;
create index jv_music_buckets_expiry on jv_music_private.buckets (expires_at);
revoke all on jv_music_private.buckets from public, anon, authenticated;

create function jv_music_private.take_bucket(
  p_bucket text, p_start timestamptz, p_expiry timestamptz, p_limit integer
) returns boolean language plpgsql set search_path = '' as $$
declare n integer;
begin
  insert into jv_music_private.buckets as b(bucket, window_start, hits, expires_at)
  values (p_bucket, p_start, 1, p_expiry)
  on conflict (bucket, window_start) do update set hits = b.hits + 1
    where b.hits < p_limit
  returning hits into n;
  return n is not null;
end;
$$;
revoke all on function jv_music_private.take_bucket(text,timestamptz,timestamptz,integer)
  from public, anon, authenticated;

create function public.jv_music_rate_gate(p_user uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  t timestamptz := now();
  minute_start timestamptz := date_trunc('minute', t);
  day_start timestamptz := date_trunc('day', t at time zone 'America/Los_Angeles')
    at time zone 'America/Los_Angeles';
begin
  if p_user is null then return false; end if;
  delete from jv_music_private.buckets where ctid in (
    select ctid from jv_music_private.buckets where expires_at < t limit 500
  );
  if not jv_music_private.take_bucket('user-minute:' || p_user::text,
    minute_start, minute_start + interval '2 minutes', 12) then return false; end if;
  return jv_music_private.take_bucket('user-day:' || p_user::text,
    day_start, day_start + interval '26 hours', 100);
end;
$$;

create function public.jv_music_reserve(p_kind text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  t timestamptz := now();
  day_start timestamptz := date_trunc('day', t at time zone 'America/Los_Angeles')
    at time zone 'America/Los_Angeles';
  cap integer;
begin
  cap := case p_kind when 'search' then 80 when 'videos' then 3000 else 0 end;
  if cap = 0 then return false; end if;
  return jv_music_private.take_bucket('global:' || p_kind,
    day_start, day_start + interval '26 hours', cap);
end;
$$;
revoke all on function public.jv_music_rate_gate(uuid) from public, anon, authenticated;
revoke all on function public.jv_music_reserve(text) from public, anon, authenticated;
grant execute on function public.jv_music_rate_gate(uuid) to service_role;
grant execute on function public.jv_music_reserve(text) to service_role;
commit;
