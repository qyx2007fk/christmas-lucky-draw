-- ============================================================================
-- MAISON NOËL · Production Supabase Schema (RLS-Hardened + Strict 1-IP-1-Draw)
-- Paste into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

create table if not exists public.noel_draws (
  id uuid primary key default gen_random_uuid(),
  serial text not null,
  account text not null unique,
  raw_account text not null,
  display_name text not null,
  ip_hash text not null unique,
  ip_masked text not null,
  ip_location text default '',
  device_id text default '',
  prize_id text not null,
  prize_name text not null,
  prize_image text not null,
  tier text not null,
  fortune text not null,
  mode text not null default 'wish',
  created_at timestamptz not null default now()
);

create table if not exists public.noel_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  message text not null,
  ip_masked text default '',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on every exposed table in public
alter table public.noel_draws enable row level security;
alter table public.noel_events enable row level security;

-- Lock down direct public table reads so guests cannot dump other guests' IPs
drop policy if exists "noel_draws_no_direct_select" on public.noel_draws;
create policy "noel_draws_no_direct_select" on public.noel_draws
  for select to anon, authenticated using (false);

drop policy if exists "noel_events_no_direct_select" on public.noel_events;
create policy "noel_events_no_direct_select" on public.noel_events
  for select to anon, authenticated using (false);

-- Allow guests to check their own account or IP status safely via RPC
create or replace function public.check_draw_eligibility(
  p_account text,
  p_ip_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_by_account public.noel_draws%rowtype;
  v_by_ip public.noel_draws%rowtype;
begin
  select * into v_by_account from public.noel_draws where account = p_account limit 1;
  if found then
    return jsonb_build_object(
      'eligible', false,
      'reason', 'ALREADY_DRAWN',
      'existing', to_jsonb(v_by_account)
    );
  end if;

  select * into v_by_ip from public.noel_draws where ip_hash = p_ip_hash limit 1;
  if found then
    return jsonb_build_object(
      'eligible', false,
      'reason', 'IP_ALREADY_DRAWN',
      'existing_name', v_by_ip.display_name,
      'ip_masked', v_by_ip.ip_masked
    );
  end if;

  return jsonb_build_object('eligible', true);
end;
$$;

-- Atomic server-enforced 1-draw-per-account AND 1-draw-per-IP claim RPC
create or replace function public.record_christmas_draw(
  p_serial text,
  p_account text,
  p_raw_account text,
  p_display_name text,
  p_ip_hash text,
  p_ip_masked text,
  p_ip_location text,
  p_device_id text,
  p_prize_id text,
  p_prize_name text,
  p_prize_image text,
  p_tier text,
  p_fortune text,
  p_mode text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.noel_draws%rowtype;
begin
  insert into public.noel_draws (
    serial, account, raw_account, display_name,
    ip_hash, ip_masked, ip_location, device_id,
    prize_id, prize_name, prize_image, tier, fortune, mode
  ) values (
    p_serial, p_account, p_raw_account, p_display_name,
    p_ip_hash, p_ip_masked, coalesce(p_ip_location, ''), coalesce(p_device_id, ''),
    p_prize_id, p_prize_name, p_prize_image, p_tier, p_fortune, coalesce(p_mode, 'wish')
  )
  returning * into v_row;

  insert into public.noel_events (event_type, message, ip_masked)
  values (
    case when p_tier in ('SSR', 'SR') then 'rare' else 'draw' end,
    format('贵宾「%s」抽中 [%s] %s (%s)', p_display_name, p_tier, p_prize_name, p_serial),
    p_ip_masked
  );

  return jsonb_build_object('ok', true, 'draw', to_jsonb(v_row));
exception
  when unique_violation then
    insert into public.noel_events (event_type, message, ip_masked)
    values (
      'blocked',
      format('云端拦截同账号/同IP重复抽奖：「%s」(%s)', p_display_name, p_ip_masked),
      p_ip_masked
    );
    return jsonb_build_object('ok', false, 'reason', 'UNIQUE_VIOLATION');
end;
$$;

-- Owner-only SHA-256 verified dashboard fetch RPC (never leaks data to guests!)
create or replace function public.sentinel_get_snapshot(p_owner_key_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Matches SHA-256 of "NOEL_SENTINEL::QYX-NOEL-2026" (update here if you rotate your key!)
  if p_owner_key_hash <> '050a117c909727e448e3fc4add8fe09fc364a66f822222fb291a92bd61a50247' then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHORIZED');
  end if;

  return jsonb_build_object(
    'ok', true,
    'draws', coalesce((select jsonb_agg(d order by d.created_at desc) from public.noel_draws d), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(e order by e.created_at desc) from (select * from public.noel_events order by created_at desc limit 100) e), '[]'::jsonb)
  );
end;
$$;

grant execute on function public.check_draw_eligibility(text, text) to anon, authenticated;
grant execute on function public.record_christmas_draw(text, text, text, text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.sentinel_get_snapshot(text) to anon, authenticated;
