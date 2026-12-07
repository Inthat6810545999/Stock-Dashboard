create table public.ai_request_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation text not null check (operation in ('analysis', 'translation')),
  next_allowed_at timestamptz not null,
  primary key (user_id, operation)
);

alter table public.ai_request_limits enable row level security;
revoke all on public.ai_request_limits from public, anon, authenticated;
grant select, insert, update, delete on public.ai_request_limits to service_role;

create or replace function public.consume_ai_request_limit(
  p_user_id uuid,
  p_operation text,
  p_cooldown_seconds integer
)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_time timestamptz := clock_timestamp();
  accepted boolean;
  wait_until timestamptz;
begin
  if p_user_id is null or p_operation not in ('analysis', 'translation')
     or p_cooldown_seconds not between 1 and 3600 then
    raise exception 'Invalid rate limit request';
  end if;

  insert into public.ai_request_limits as limits (user_id, operation, next_allowed_at)
  values (p_user_id, p_operation, current_time + make_interval(secs => p_cooldown_seconds))
  on conflict (user_id, operation) do update
    set next_allowed_at = excluded.next_allowed_at
    where limits.next_allowed_at <= current_time
  returning true into accepted;

  if accepted then
    return query select true, 0;
    return;
  end if;

  select limits.next_allowed_at into wait_until
  from public.ai_request_limits as limits
  where limits.user_id = p_user_id and limits.operation = p_operation;
  return query select false, greatest(1, ceil(extract(epoch from wait_until - current_time))::integer);
end;
$$;

revoke all on function public.consume_ai_request_limit(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_request_limit(uuid, text, integer) to service_role;
