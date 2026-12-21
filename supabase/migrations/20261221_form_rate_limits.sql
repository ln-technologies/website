-- Shared rate-limit counters for the contact and FAQ email forms.
-- The table is locked (RLS on, no policies, no grants): the site can only
-- touch it through hit_rate_limit(), which adds one and returns the count.
-- Keys are HMAC-SHA256 hex digests made with the server-only RATE_LIMIT_SECRET:
-- callers holding only the publishable key cannot guess or pre-fill real keys.

create table if not exists public.form_rate_limits (
  key text primary key,
  count integer not null,
  expires_at timestamptz not null
);

alter table public.form_rate_limits enable row level security;
revoke all on public.form_rate_limits from anon, authenticated;

create or replace function public.hit_rate_limit(p_key text, p_ttl_seconds integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' or p_ttl_seconds is null
     or p_ttl_seconds < 1 or p_ttl_seconds > 172800 then
    raise exception 'invalid rate limit input';
  end if;

  -- Housekeeping: rows are useless a day after their window ends.
  delete from public.form_rate_limits where expires_at < now() - interval '1 day';

  insert into public.form_rate_limits as f (key, count, expires_at)
  values (p_key, 1, now() + make_interval(secs => p_ttl_seconds))
  on conflict (key) do update
    set count = case when f.expires_at < now() then 1 else f.count + 1 end,
        expires_at = case when f.expires_at < now()
                          then now() + make_interval(secs => p_ttl_seconds)
                          else f.expires_at end
  returning f.count into new_count;

  return new_count;
end;
$$;

revoke all on function public.hit_rate_limit(text, integer) from public;
grant execute on function public.hit_rate_limit(text, integer) to anon;
