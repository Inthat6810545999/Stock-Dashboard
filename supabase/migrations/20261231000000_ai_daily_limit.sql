alter table public.ai_request_limits
  add column if not exists usage_day date,
  add column if not exists usage_count integer not null default 0;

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
  now_at timestamptz := clock_timestamp();
  today date := (clock_timestamp() at time zone 'Asia/Bangkok')::date;
  daily_limit integer;
  accepted boolean;
  current_row public.ai_request_limits%rowtype;
begin
  if p_user_id is null or p_operation not in ('analysis', 'translation')
     or p_cooldown_seconds not between 1 and 3600 then
    raise exception 'Invalid rate limit request';
  end if;

  daily_limit := case p_operation when 'analysis' then 30 else 100 end;

  insert into public.ai_request_limits as limits (user_id, operation, next_allowed_at, usage_day, usage_count)
  values (p_user_id, p_operation, now_at + make_interval(secs => p_cooldown_seconds), today, 1)
  on conflict (user_id, operation) do update
    set next_allowed_at = excluded.next_allowed_at,
        usage_day = today,
        usage_count = case when limits.usage_day = today then limits.usage_count + 1 else 1 end
    where limits.next_allowed_at <= now_at
      and (limits.usage_day is distinct from today or limits.usage_count < daily_limit)
  returning true into accepted;

  if accepted then
    return query select true, 0;
    return;
  end if;

  select * into current_row
  from public.ai_request_limits as limits
  where limits.user_id = p_user_id and limits.operation = p_operation;

  if current_row.usage_day = today and current_row.usage_count >= daily_limit then
    return query select false, greatest(1, ceil(extract(epoch from
      ((today + 1)::timestamp at time zone 'Asia/Bangkok') - now_at))::integer);
    return;
  end if;

  return query select false, greatest(1, ceil(extract(epoch from current_row.next_allowed_at - now_at))::integer);
end;
$$;

revoke all on function public.consume_ai_request_limit(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_request_limit(uuid, text, integer) to service_role;
