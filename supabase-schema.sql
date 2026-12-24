-- ============================================================================
-- NOËL · 圣诞奇遇 — Production Supabase Cloud Sync Schema (v2)
-- Features:
--   * Full Row-Level Security (RLS) — zero direct public table access
--   * Atomic server-side 20-prize weighted draw with pg_advisory_xact_lock
--   * Real-time cross-device public leaderboard & live stock (zero IP leakage)
--   * Server-side real IP extraction from HTTP headers (fallback if client fails)
--   * Complete owner-authenticated Sentinel monitor & admin mutation RPCs
--   * Idempotent: safe to run on a brand-new project OR upgrading v1 schema
--
-- Paste into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

create schema if not exists noel_internal;
revoke all on schema noel_internal from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

create table if not exists public.noel_config (
  id smallint primary key default 1 check (id = 1),
  owner_key_hash text not null default '0bab1c5fd261264b4ce04acdc66eb874cfdd996730548384a0a688684fe6533a',
  consume_stock boolean not null default true,
  ip_lock_enabled boolean not null default true,
  blocked_attempts integer not null default 0,
  ip_blocked_attempts integer not null default 0,
  card_downloads integer not null default 0,
  draw_seq integer not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.noel_config (id) values (1) on conflict (id) do nothing;

create table if not exists public.noel_prizes (
  id text primary key,
  sort_order integer not null default 0,
  name text not null,
  short_name text not null,
  tier text not null,
  kind text not null default 'redpacket',
  amount numeric(10, 2) not null default 0,
  weight integer not null default 1,
  stock integer not null default 1,
  max_stock integer not null default 1,
  image text not null,
  description text not null default '',
  claim_note text not null default ''
);

insert into public.noel_prizes (
  id, sort_order, name, short_name, tier, kind, amount, weight, stock, max_stock, image, description, claim_note
) values
  (
    'mystery_1', 1,
    'MYSTERY GIFT · 神秘大奖', 'MYSTERY GIFT', 'MYSTERY', 'mystery', 0,
    1, 1, 1, './assets/prize-ssr.jpg',
    '全场仅 1 份 · 炫彩终极神秘惊喜，抽中后向我本人联系领取',
    '全场唯一神秘大奖！请截图此卡包凭证，向我本人联系领取专属惊喜'
  ),
  (
    'ssr_30', 2,
    '30 RMB 圣诞红包', '30元红包', 'SSR', 'redpacket', 30.00,
    1, 1, 1, './assets/prize-redpacket-ssr.jpg',
    '全场仅 1 份 · 鎏金头等圣诞现金红包，已自动存入个人卡包',
    '请凭此卡包凭证截图，向我本人联系领取 ¥30.00 圣诞红包'
  ),
  (
    'sr_091', 3,
    '0.91 RMB 圣诞红包', '0.91元红包', 'SR', 'redpacket', 0.91,
    4, 4, 4, './assets/gift-box-red.jpg',
    '限量 4 份 · 冬日暖心圣诞红包，已自动存入个人卡包',
    '请凭此卡包凭证截图，向我本人联系领取 ¥0.91 圣诞红包'
  ),
  (
    'r_008', 4,
    '0.08 RMB 圣诞红包', '0.08元红包', 'R', 'redpacket', 0.08,
    6, 6, 6, './assets/gift-box-emerald.jpg',
    '限量 6 份 · 初雪幸运小红包，已自动存入个人卡包',
    '请凭此卡包凭证截图，向我本人联系领取 ¥0.08 圣诞红包'
  ),
  (
    'n_log', 5,
    '滚木', '滚木', 'N', 'log', 0,
    8, 8, 8, './assets/prize-log.svg',
    '限量 8 份 · 一根戴着圣诞帽滚过雪地的松木，喜提非酋认证',
    '平安夜非酋纪念认证 · 愿来年欧气爆棚！'
  )
on conflict (id) do nothing;

create table if not exists public.noel_guests (
  account text primary key,
  display_name text not null,
  ip text not null default '',
  ip_masked text not null default '未知',
  ip_hash text not null default '',
  ip_location text not null default '',
  device_id text not null default '',
  first_login_at timestamptz not null default now(),
  last_login_at timestamptz not null default now(),
  has_drawn boolean not null default false,
  draw_id uuid,
  drawn_at timestamptz,
  blocked_hits integer not null default 0
);

create table if not exists public.noel_draws (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  serial text not null,
  account text not null unique,
  raw_account text not null default '',
  display_name text not null,
  ip text not null default '',
  ip_hash text not null default '',
  ip_masked text not null default '未知',
  ip_location text not null default '',
  device_id text not null default '',
  ip_lock_active boolean not null default true,
  device_lock_active boolean not null default true,
  prize_id text not null,
  prize_name text not null,
  short_name text not null default '',
  prize_image text not null,
  tier text not null,
  kind text not null default 'redpacket',
  amount numeric(10, 2) not null default 0,
  prize_desc text not null default '',
  claim_note text not null default '',
  fortune text not null,
  mode text not null default 'wish',
  created_at timestamptz not null default now()
);

-- Upgrade compatibility if v1 schema was previously executed
alter table public.noel_draws add column if not exists ip text not null default '';
alter table public.noel_draws add column if not exists ip_lock_active boolean not null default true;
alter table public.noel_draws add column if not exists device_lock_active boolean not null default true;
alter table public.noel_draws add column if not exists short_name text not null default '';
alter table public.noel_draws add column if not exists kind text not null default 'redpacket';
alter table public.noel_draws add column if not exists amount numeric(10, 2) not null default 0;
alter table public.noel_draws add column if not exists prize_desc text not null default '';
alter table public.noel_draws add column if not exists claim_note text not null default '';
alter table public.noel_draws add column if not exists raw_account text not null default '';
alter table public.noel_draws add column if not exists mode text not null default 'wish';
alter table public.noel_draws drop constraint if exists noel_draws_ip_hash_key;

update public.noel_draws
set ip = ip_masked
where ip = '' and ip_masked <> '';

create table if not exists public.noel_events (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  event_type text not null,
  message text not null,
  meta jsonb not null default '{}'::jsonb,
  ip_masked text not null default '',
  created_at timestamptz not null default now()
);

alter table public.noel_events add column if not exists meta jsonb not null default '{}'::jsonb;

-- Indexes
create index if not exists idx_noel_guests_last_login on public.noel_guests (last_login_at desc);
create index if not exists idx_noel_draws_created_at on public.noel_draws (created_at desc);
create index if not exists idx_noel_draws_ip_hash_active
  on public.noel_draws (ip_hash) where ip_lock_active = true and ip_hash <> '';
create index if not exists idx_noel_draws_device_active
  on public.noel_draws (device_id) where device_lock_active = true and device_id <> '';
create index if not exists idx_noel_events_created_at on public.noel_events (created_at desc);

-- ----------------------------------------------------------------------------
-- 2. Strict RLS & Least-Privilege Table Permissions
-- ----------------------------------------------------------------------------

alter table public.noel_config enable row level security;
alter table public.noel_prizes enable row level security;
alter table public.noel_guests enable row level security;
alter table public.noel_draws enable row level security;
alter table public.noel_events enable row level security;

revoke all on table public.noel_config from public, anon, authenticated;
revoke all on table public.noel_prizes from public, anon, authenticated;
revoke all on table public.noel_guests from public, anon, authenticated;
revoke all on table public.noel_draws from public, anon, authenticated;
revoke all on table public.noel_events from public, anon, authenticated;

drop policy if exists "noel_draws_no_direct_select" on public.noel_draws;
drop policy if exists "noel_events_no_direct_select" on public.noel_events;

-- ----------------------------------------------------------------------------
-- 3. Internal Helper Functions (Non-Exposed Schema: noel_internal)
-- ----------------------------------------------------------------------------

create or replace function noel_internal.mask_ip(p_ip text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_parts text[];
begin
  if p_ip is null or pg_catalog.btrim(p_ip) = '' or p_ip = 'unknown' then
    return '未知';
  end if;
  if p_ip like 'local-%' then
    return '本地网络';
  end if;
  if pg_catalog.strpos(p_ip, '.') > 0 then
    v_parts := pg_catalog.string_to_array(p_ip, '.');
    if pg_catalog.array_length(v_parts, 1) = 4 then
      return v_parts[1] || '.' || v_parts[2] || '.*.*';
    end if;
  end if;
  if pg_catalog.strpos(p_ip, ':') > 0 then
    v_parts := pg_catalog.string_to_array(p_ip, ':');
    return coalesce(v_parts[1], '') || ':' || coalesce(v_parts[2], '') || ':' || coalesce(v_parts[3], '') || ':****';
  end if;
  return pg_catalog.left(p_ip, 6) || '***';
end;
$$;

create or replace function noel_internal.resolve_net(
  p_client_ip text,
  p_client_location text,
  p_device_id text
)
returns table (
  ip text,
  ip_masked text,
  ip_hash text,
  ip_location text,
  device_id text,
  is_fallback_ip boolean
)
language plpgsql
stable
set search_path = ''
as $$
declare
  v_headers jsonb := '{}'::jsonb;
  v_hdr_ip text := '';
  v_clean_client text := pg_catalog.btrim(coalesce(p_client_ip, ''));
  v_dev text := pg_catalog.left(pg_catalog.btrim(coalesce(p_device_id, '')), 64);
  v_ip text := '';
  v_is_fallback boolean := false;
begin
  begin
    v_headers := coalesce(pg_catalog.current_setting('request.headers', true), '{}')::jsonb;
  exception when others then
    v_headers := '{}'::jsonb;
  end;

  v_hdr_ip := coalesce(
    nullif(pg_catalog.btrim(v_headers ->> 'cf-connecting-ip'), ''),
    nullif(pg_catalog.btrim(pg_catalog.split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1)), ''),
    nullif(pg_catalog.btrim(v_headers ->> 'x-real-ip'), ''),
    ''
  );

  -- Prefer edge-verified public IP from HTTP headers when non-private; fallback to client IP
  if v_hdr_ip <> ''
     and v_hdr_ip <> 'unknown'
     and v_hdr_ip not like '127.%'
     and v_hdr_ip <> '::1'
     and v_hdr_ip not like '10.%'
     and v_hdr_ip not like '192.168.%' then
    v_ip := v_hdr_ip;
  elsif v_clean_client <> '' and v_clean_client <> 'unknown' and v_clean_client not like 'local-%' then
    v_ip := v_clean_client;
  elsif v_hdr_ip <> '' and v_hdr_ip <> 'unknown' then
    v_ip := v_hdr_ip;
  else
    v_is_fallback := true;
    v_ip := 'local-' || pg_catalog.left(coalesce(nullif(v_dev, ''), 'anon'), 8);
  end if;

  ip := v_ip;
  ip_masked := noel_internal.mask_ip(v_ip);
  ip_location := pg_catalog.left(pg_catalog.btrim(coalesce(p_client_location, '')), 80);
  device_id := v_dev;
  is_fallback_ip := v_is_fallback;

  if v_is_fallback then
    if v_dev <> '' then
      ip_hash := pg_catalog.encode(
        pg_catalog.sha256(pg_catalog.convert_to('NOEL_IP_FALLBACK::' || v_dev, 'UTF8')),
        'hex'
      );
    else
      ip_hash := '';
    end if;
  else
    ip_hash := pg_catalog.encode(
      pg_catalog.sha256(pg_catalog.convert_to('NOEL_IP::' || v_ip, 'UTF8')),
      'hex'
    );
  end if;

  return next;
end;
$$;

create or replace function noel_internal.draw_to_public_json(d public.noel_draws)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', d.id,
    'serial', d.serial,
    'account', d.account,
    'displayName', d.display_name,
    'prizeId', d.prize_id,
    'prizeName', d.prize_name,
    'shortName', coalesce(nullif(d.short_name, ''), d.prize_name),
    'prizeImage', d.prize_image,
    'tier', d.tier,
    'kind', d.kind,
    'amount', d.amount,
    'desc', d.prize_desc,
    'claimNote', coalesce(nullif(d.claim_note, ''), '请截图此卡包凭证，向我本人联系领取'),
    'fortune', d.fortune,
    'createdAt', d.created_at
  );
$$;

create or replace function noel_internal.pick_fortune()
returns text
language sql
volatile
set search_path = ''
as $$
  select (array[
    '雪落无声，所有温柔与惊喜都在奔赴你的路上。',
    '愿今晚壁炉的暖光与最珍贵的人，将你温柔环抱。',
    '圣诞钟声敲响之时，一整年的期盼都将迎来灿烂回响。',
    '极光划破长夜，你心底的小愿望正在悄然发芽。',
    '愿热红酒的香气与初雪的清冽，陪你奔赴滚烫的新一年。',
    '此刻飘落的每一片雪晶，都是冬夜写给你的限定情书。',
    '愿你眼底常有星辰，手边常有热茶，心底永远住着童话。',
    '平安夜风雪正好，宜许愿、宜重逢、宜满载星光而归。'
  ])[1 + pg_catalog.floor(pg_catalog.random() * 8)::int];
$$;

create or replace function noel_internal.build_public_state(
  p_account text,
  p_ip_hash text,
  p_device_id text
)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_cfg public.noel_config%rowtype;
  v_acc text := pg_catalog.lower(pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(p_account, '')), '\s+', '', 'g'));
  v_my_draw public.noel_draws%rowtype;
  v_found boolean := false;
  v_prizes jsonb;
  v_leaderboard jsonb;
begin
  select * into v_cfg from public.noel_config where id = 1;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', p.id,
      'name', p.name,
      'shortName', p.short_name,
      'tier', p.tier,
      'kind', p.kind,
      'amount', p.amount,
      'weight', p.weight,
      'stock', p.stock,
      'maxStock', p.max_stock,
      'image', p.image,
      'desc', p.description,
      'claimNote', p.claim_note
    ) order by p.sort_order asc, p.id asc
  ), '[]'::jsonb)
  into v_prizes
  from public.noel_prizes p;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', d.id,
      'serial', d.serial,
      'displayName', d.display_name,
      'prizeId', d.prize_id,
      'prizeName', d.prize_name,
      'shortName', coalesce(nullif(d.short_name, ''), d.prize_name),
      'prizeImage', d.prize_image,
      'tier', d.tier,
      'kind', d.kind,
      'amount', d.amount,
      'createdAt', d.created_at
    ) order by d.created_at desc
  ), '[]'::jsonb)
  into v_leaderboard
  from (
    select * from public.noel_draws order by created_at desc limit 60
  ) d;

  if v_acc <> '' then
    select * into v_my_draw from public.noel_draws where account = v_acc limit 1;
    v_found := found;
  end if;

  if not v_found and v_cfg.ip_lock_enabled then
    if coalesce(p_ip_hash, '') <> '' then
      select * into v_my_draw
      from public.noel_draws
      where ip_lock_active = true and ip_hash = p_ip_hash
      order by created_at desc
      limit 1;
      v_found := found;
    end if;

    if not v_found and coalesce(p_device_id, '') <> '' then
      select * into v_my_draw
      from public.noel_draws
      where device_lock_active = true and device_id = p_device_id
      order by created_at desc
      limit 1;
      v_found := found;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'consumeStock', v_cfg.consume_stock,
    'ipLockEnabled', v_cfg.ip_lock_enabled,
    'prizes', v_prizes,
    'leaderboard', v_leaderboard,
    'exhausted', v_found,
    'myDraw', case when v_found then noel_internal.draw_to_public_json(v_my_draw) else null end
  );
end;
$$;

create or replace function noel_internal.build_admin_snapshot()
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_cfg public.noel_config%rowtype;
  v_prizes jsonb;
  v_guests jsonb;
  v_draws jsonb;
  v_events jsonb;
begin
  select * into v_cfg from public.noel_config where id = 1;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', p.id,
      'name', p.name,
      'shortName', p.short_name,
      'tier', p.tier,
      'kind', p.kind,
      'amount', p.amount,
      'weight', p.weight,
      'stock', p.stock,
      'maxStock', p.max_stock,
      'image', p.image,
      'desc', p.description,
      'claimNote', p.claim_note
    ) order by p.sort_order asc, p.id asc
  ), '[]'::jsonb)
  into v_prizes
  from public.noel_prizes p;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'account', g.account,
      'displayName', g.display_name,
      'ip', g.ip,
      'ipMasked', g.ip_masked,
      'ipHash', g.ip_hash,
      'ipLocation', g.ip_location,
      'deviceId', g.device_id,
      'firstLoginAt', g.first_login_at,
      'lastLoginAt', g.last_login_at,
      'hasDrawn', g.has_drawn,
      'drawId', g.draw_id,
      'drawnAt', g.drawn_at,
      'blockedHits', g.blocked_hits
    ) order by g.last_login_at desc
  ), '[]'::jsonb)
  into v_guests
  from public.noel_guests g;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', d.id,
      'serial', d.serial,
      'account', d.account,
      'displayName', d.display_name,
      'ip', coalesce(nullif(d.ip, ''), d.ip_masked),
      'ipMasked', d.ip_masked,
      'ipHash', d.ip_hash,
      'ipLocation', d.ip_location,
      'deviceId', d.device_id,
      'ipLockActive', d.ip_lock_active,
      'deviceLockActive', d.device_lock_active,
      'prizeId', d.prize_id,
      'prizeName', d.prize_name,
      'shortName', coalesce(nullif(d.short_name, ''), d.prize_name),
      'prizeImage', d.prize_image,
      'tier', d.tier,
      'kind', d.kind,
      'amount', d.amount,
      'desc', d.prize_desc,
      'claimNote', coalesce(nullif(d.claim_note, ''), '请截图此卡包凭证，向我本人联系领取'),
      'fortune', d.fortune,
      'createdAt', d.created_at
    ) order by d.created_at desc
  ), '[]'::jsonb)
  into v_draws
  from public.noel_draws d;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', e.id,
      'type', e.event_type,
      'message', e.message,
      'meta', e.meta,
      'createdAt', e.created_at
    ) order by e.created_at desc
  ), '[]'::jsonb)
  into v_events
  from (
    select * from public.noel_events order by created_at desc limit 200
  ) e;

  return jsonb_build_object(
    'ok', true,
    'config', jsonb_build_object(
      'consumeStock', v_cfg.consume_stock,
      'ipLockEnabled', v_cfg.ip_lock_enabled,
      'blockedAttempts', v_cfg.blocked_attempts,
      'ipBlockedAttempts', v_cfg.ip_blocked_attempts,
      'cardDownloads', v_cfg.card_downloads
    ),
    'prizes', v_prizes,
    'guests', v_guests,
    'draws', v_draws,
    'events', v_events
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. Public Guest RPCs (Exposed via PostgREST, Zero IP Leakage)
-- ----------------------------------------------------------------------------

create or replace function public.noel_get_public_state(
  p_account text default '',
  p_client_ip text default '',
  p_device_id text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_net record;
begin
  select * into v_net from noel_internal.resolve_net(p_client_ip, '', p_device_id);
  return noel_internal.build_public_state(p_account, v_net.ip_hash, v_net.device_id);
end;
$$;

create or replace function public.noel_guest_login(
  p_display_name text,
  p_client_ip text default '',
  p_client_location text default '',
  p_device_id text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := pg_catalog.left(pg_catalog.btrim(coalesce(p_display_name, '')), 24);
  v_account text := pg_catalog.lower(pg_catalog.regexp_replace(v_name, '\s+', '', 'g'));
  v_net record;
  v_cfg public.noel_config%rowtype;
  v_existing_guest public.noel_guests%rowtype;
  v_is_new boolean := false;
  v_collision public.noel_draws%rowtype;
  v_has_collision boolean := false;
  v_loc_suffix text := '';
  v_pub jsonb;
begin
  if pg_catalog.char_length(v_name) < 1 then
    return jsonb_build_object('ok', false, 'error', '请写下你的名字');
  end if;

  select * into v_cfg from public.noel_config where id = 1;
  select * into v_net from noel_internal.resolve_net(p_client_ip, p_client_location, p_device_id);

  if v_net.ip_location <> '' then
    v_loc_suffix := ' (' || v_net.ip_location || ')';
  end if;

  select * into v_existing_guest from public.noel_guests where account = v_account;
  v_is_new := not found;

  if v_is_new then
    insert into public.noel_guests (
      account, display_name, ip, ip_masked, ip_hash, ip_location, device_id
    ) values (
      v_account, v_name, v_net.ip, v_net.ip_masked, v_net.ip_hash, v_net.ip_location, v_net.device_id
    )
    returning * into v_existing_guest;

    insert into public.noel_events (event_type, message, meta, ip_masked)
    values (
      'login',
      pg_catalog.format('新宾客「%s」入场 · IP %s%s', v_name, v_net.ip, v_loc_suffix),
      jsonb_build_object('account', v_account, 'ip', v_net.ip),
      v_net.ip_masked
    );
  else
    update public.noel_guests
    set display_name = v_name,
        ip = v_net.ip,
        ip_masked = v_net.ip_masked,
        ip_hash = v_net.ip_hash,
        ip_location = case when v_net.ip_location <> '' then v_net.ip_location else ip_location end,
        device_id = case when v_net.device_id <> '' then v_net.device_id else device_id end,
        last_login_at = now()
    where account = v_account
    returning * into v_existing_guest;

    insert into public.noel_events (event_type, message, meta, ip_masked)
    values (
      'login',
      pg_catalog.format('宾客「%s」再次入场 · IP %s%s', v_name, v_net.ip, v_loc_suffix),
      jsonb_build_object('account', v_account, 'ip', v_net.ip),
      v_net.ip_masked
    );
  end if;

  -- Silent IP / device collision telemetry on login
  if not v_existing_guest.has_drawn and v_cfg.ip_lock_enabled then
    select * into v_collision
    from public.noel_draws
    where account <> v_account
      and (
        (ip_lock_active = true and ip_hash = v_net.ip_hash and v_net.ip_hash <> '')
        or (device_lock_active = true and device_id = v_net.device_id and v_net.device_id <> '')
      )
    order by created_at desc
    limit 1;

    if found then
      v_has_collision := true;
      update public.noel_guests set blocked_hits = blocked_hits + 1 where account = v_account;
      update public.noel_config
      set blocked_attempts = blocked_attempts + 1,
          ip_blocked_attempts = ip_blocked_attempts + 1,
          updated_at = now()
      where id = 1;

      insert into public.noel_events (event_type, message, meta, ip_masked)
      values (
        'ip_block',
        pg_catalog.format('静默拦截小号：「%s」与已抽宾客「%s」同源 · IP %s%s', v_name, v_collision.display_name, v_net.ip, v_loc_suffix),
        jsonb_build_object('account', v_account, 'ip', v_net.ip, 'originalAccount', v_collision.account),
        v_net.ip_masked
      );
    end if;
  end if;

  v_pub := noel_internal.build_public_state(v_account, v_net.ip_hash, v_net.device_id);

  return jsonb_build_object(
    'ok', true,
    'user', jsonb_build_object(
      'account', v_existing_guest.account,
      'displayName', v_existing_guest.display_name,
      'hasDrawn', v_existing_guest.has_drawn,
      'drawId', v_existing_guest.draw_id
    ),
    'silentCollision', v_has_collision,
    'state', v_pub
  );
end;
$$;

create or replace function public.noel_execute_draw(
  p_account text,
  p_display_name text default '',
  p_client_ip text default '',
  p_client_location text default '',
  p_device_id text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_account text := pg_catalog.lower(pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(p_account, '')), '\s+', '', 'g'));
  v_name text := pg_catalog.left(pg_catalog.btrim(coalesce(p_display_name, '')), 24);
  v_net record;
  v_cfg public.noel_config%rowtype;
  v_guest public.noel_guests%rowtype;
  v_existing public.noel_draws%rowtype;
  v_collision public.noel_draws%rowtype;
  v_loc_suffix text := '';
  v_total_weight double precision := 0;
  v_roll double precision := 0;
  v_prize public.noel_prizes%rowtype;
  v_chosen public.noel_prizes%rowtype;
  v_has_chosen boolean := false;
  v_eff_w double precision;
  v_seq integer;
  v_serial text;
  v_fortune text;
  v_draw public.noel_draws%rowtype;
begin
  if v_account = '' then
    return jsonb_build_object('ok', false, 'reason', 'NOT_LOGGED_IN', 'error', '请先输入名字入场');
  end if;

  -- Serialize all concurrent draws atomically to guarantee exact prize stock & monotonic serials
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('noel_christmas_draw_lock'));

  select * into v_cfg from public.noel_config where id = 1 for update;
  select * into v_net from noel_internal.resolve_net(p_client_ip, p_client_location, p_device_id);
  if v_net.ip_location <> '' then
    v_loc_suffix := ' (' || v_net.ip_location || ')';
  end if;

  select * into v_guest from public.noel_guests where account = v_account;
  if not found then
    if v_name = '' then
      return jsonb_build_object('ok', false, 'reason', 'USER_MISSING', 'error', '会话已刷新，请重新输入名字');
    end if;
    insert into public.noel_guests (
      account, display_name, ip, ip_masked, ip_hash, ip_location, device_id
    ) values (
      v_account, v_name, v_net.ip, v_net.ip_masked, v_net.ip_hash, v_net.ip_location, v_net.device_id
    )
    returning * into v_guest;
  else
    if v_name = '' then
      v_name := v_guest.display_name;
    end if;
  end if;

  -- 1) Check if this account already drew
  select * into v_existing from public.noel_draws where account = v_account limit 1;
  if found then
    update public.noel_guests set blocked_hits = blocked_hits + 1 where account = v_account;
    update public.noel_config set blocked_attempts = blocked_attempts + 1, updated_at = now() where id = 1;
    insert into public.noel_events (event_type, message, meta, ip_masked)
    values (
      'blocked',
      pg_catalog.format('拦截重复点击：「%s」已用完本次机会 · IP %s%s', v_name, v_net.ip, v_loc_suffix),
      jsonb_build_object('account', v_account, 'ip', v_net.ip),
      v_net.ip_masked
    );
    return jsonb_build_object(
      'ok', false,
      'reason', 'ALREADY_PARTICIPATED',
      'error', '今夜的圣诞礼遇已为你开启，每位贵宾仅限参与一次，可在「我的卡包」重温凭证',
      'existingDraw', noel_internal.draw_to_public_json(v_existing),
      'state', noel_internal.build_public_state(v_account, v_net.ip_hash, v_net.device_id)
    );
  end if;

  -- 2) Check silent same-IP / same-device lock
  if v_cfg.ip_lock_enabled then
    select * into v_collision
    from public.noel_draws
    where account <> v_account
      and (
        (ip_lock_active = true and ip_hash = v_net.ip_hash and v_net.ip_hash <> '')
        or (device_lock_active = true and device_id = v_net.device_id and v_net.device_id <> '')
      )
    order by created_at desc
    limit 1;

    if found then
      update public.noel_guests set blocked_hits = blocked_hits + 1 where account = v_account;
      update public.noel_config
      set blocked_attempts = blocked_attempts + 1,
          ip_blocked_attempts = ip_blocked_attempts + 1,
          updated_at = now()
      where id = 1;
      insert into public.noel_events (event_type, message, meta, ip_masked)
      values (
        'ip_block',
        pg_catalog.format('静默拦截多号抽奖：「%s」与「%s」同源 · IP %s%s', v_name, v_collision.display_name, v_net.ip, v_loc_suffix),
        jsonb_build_object('account', v_account, 'ip', v_net.ip, 'originalAccount', v_collision.account),
        v_net.ip_masked
      );
      return jsonb_build_object(
        'ok', false,
        'reason', 'ALREADY_PARTICIPATED',
        'error', '今夜的圣诞礼遇已为你开启，每位贵宾仅限参与一次，可在「我的卡包」重温凭证',
        'existingDraw', noel_internal.draw_to_public_json(v_collision),
        'state', noel_internal.build_public_state(v_account, v_net.ip_hash, v_net.device_id)
      );
    end if;
  end if;

  -- 3) Compute total eligible weight from live DB inventory
  for v_prize in
    select * from public.noel_prizes
    where weight > 0 and (not v_cfg.consume_stock or stock <> 0)
    order by sort_order asc, id asc
  loop
    if v_cfg.consume_stock and v_prize.stock > 0 and v_prize.weight = v_prize.max_stock then
      v_eff_w := v_prize.stock::double precision;
    else
      v_eff_w := greatest(0, v_prize.weight)::double precision;
    end if;
    v_total_weight := v_total_weight + v_eff_w;
  end loop;

  if v_total_weight <= 0 then
    return jsonb_build_object(
      'ok', false,
      'reason', 'OUT_OF_STOCK',
      'error', '今夜全部圣诞礼遇已抽完，感谢你的到来！',
      'state', noel_internal.build_public_state(v_account, v_net.ip_hash, v_net.device_id)
    );
  end if;

  -- 4) Weighted random draw inside serialized transaction
  v_roll := pg_catalog.random() * v_total_weight;
  for v_prize in
    select * from public.noel_prizes
    where weight > 0 and (not v_cfg.consume_stock or stock <> 0)
    order by sort_order asc, id asc
  loop
    if v_cfg.consume_stock and v_prize.stock > 0 and v_prize.weight = v_prize.max_stock then
      v_eff_w := v_prize.stock::double precision;
    else
      v_eff_w := greatest(0, v_prize.weight)::double precision;
    end if;
    v_chosen := v_prize;
    v_has_chosen := true;
    v_roll := v_roll - v_eff_w;
    exit when v_roll <= 0;
  end loop;

  if not v_has_chosen then
    return jsonb_build_object('ok', false, 'reason', 'OUT_OF_STOCK', 'error', '奖池暂不可用');
  end if;

  -- 5) Atomic stock deduction & serial sequence increment
  if v_cfg.consume_stock and v_chosen.stock > 0 then
    update public.noel_prizes set stock = stock - 1 where id = v_chosen.id;
  end if;

  update public.noel_config
  set draw_seq = greatest(draw_seq, (select count(*)::int from public.noel_draws)) + 1,
      updated_at = now()
  where id = 1
  returning draw_seq into v_seq;

  v_serial := '#NOEL-' || pg_catalog.lpad(v_seq::text, 4, '0');
  v_fortune := noel_internal.pick_fortune();

  insert into public.noel_draws (
    serial, account, raw_account, display_name,
    ip, ip_hash, ip_masked, ip_location, device_id,
    ip_lock_active, device_lock_active,
    prize_id, prize_name, short_name, prize_image, tier, kind, amount,
    prize_desc, claim_note, fortune, mode
  ) values (
    v_serial, v_account, v_name, v_name,
    v_net.ip, v_net.ip_hash, v_net.ip_masked, v_net.ip_location, v_net.device_id,
    true, true,
    v_chosen.id, v_chosen.name, v_chosen.short_name, v_chosen.image, v_chosen.tier, v_chosen.kind, v_chosen.amount,
    v_chosen.description, v_chosen.claim_note, v_fortune, 'wheel'
  )
  returning * into v_draw;

  update public.noel_guests
  set display_name = v_name,
      ip = v_net.ip,
      ip_masked = v_net.ip_masked,
      ip_hash = v_net.ip_hash,
      ip_location = case when v_net.ip_location <> '' then v_net.ip_location else ip_location end,
      device_id = case when v_net.device_id <> '' then v_net.device_id else device_id end,
      has_drawn = true,
      draw_id = v_draw.id,
      drawn_at = v_draw.created_at,
      last_login_at = now()
  where account = v_account;

  insert into public.noel_events (event_type, message, meta, ip_masked)
  values (
    case when v_chosen.tier in ('MYSTERY', 'SSR') then 'rare' else 'draw' end,
    pg_catalog.format('宾客「%s」抽中 [%s] %s · IP %s%s', v_name, v_chosen.tier, v_chosen.name, v_net.ip, v_loc_suffix),
    jsonb_build_object('account', v_account, 'tier', v_chosen.tier, 'ip', v_net.ip, 'serial', v_serial),
    v_net.ip_masked
  );

  return jsonb_build_object(
    'ok', true,
    'record', noel_internal.draw_to_public_json(v_draw),
    'state', noel_internal.build_public_state(v_account, v_net.ip_hash, v_net.device_id)
  );
end;
$$;

create or replace function public.noel_record_card_download(
  p_display_name text,
  p_prize_name text,
  p_serial text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.noel_config
  set card_downloads = card_downloads + 1,
      updated_at = now()
  where id = 1;

  insert into public.noel_events (event_type, message)
  values (
    'download',
    pg_catalog.format('宾客「%s」保存了「%s」卡券海报 (%s)',
      pg_catalog.left(coalesce(p_display_name, ''), 24),
      pg_catalog.left(coalesce(p_prize_name, ''), 40),
      pg_catalog.left(coalesce(p_serial, ''), 24)
    )
  );

  return jsonb_build_object('ok', true);
end;
$$;

-- ----------------------------------------------------------------------------
-- 5. Owner-Only Sentinel RPCs (Verified via Salted SHA-256 owner_key_hash)
-- ----------------------------------------------------------------------------

create or replace function public.noel_verify_owner(p_owner_key_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cfg public.noel_config%rowtype;
begin
  select * into v_cfg from public.noel_config where id = 1;
  if coalesce(p_owner_key_hash, '') <> v_cfg.owner_key_hash then
    update public.noel_config set blocked_attempts = blocked_attempts + 1, updated_at = now() where id = 1;
    insert into public.noel_events (event_type, message)
    values ('blocked', '云端拦截未授权监控台鉴权尝试');
    return jsonb_build_object('ok', false, 'error', '主理人专属密钥验证未通过');
  end if;

  insert into public.noel_events (event_type, message)
  values ('admin', '主理人已进入 NOËL SENTINEL 云端实时监控台');

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.noel_admin_snapshot(p_owner_key_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cfg public.noel_config%rowtype;
begin
  select * into v_cfg from public.noel_config where id = 1;
  if coalesce(p_owner_key_hash, '') <> v_cfg.owner_key_hash then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHORIZED');
  end if;

  return noel_internal.build_admin_snapshot();
end;
$$;

create or replace function public.noel_admin_action(
  p_owner_key_hash text,
  p_action text,
  p_payload jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cfg public.noel_config%rowtype;
  v_account text;
  v_guest public.noel_guests%rowtype;
  v_draw public.noel_draws%rowtype;
  v_item jsonb;
  v_new_hash text;
  v_seq integer;
  v_prize public.noel_prizes%rowtype;
  v_samples jsonb;
  v_sample jsonb;
  v_s_name text;
  v_s_acc text;
  v_s_ip text;
  v_s_loc text;
  v_s_tier text;
  v_s_ts timestamptz;
  v_idx integer := 0;
  v_added integer := 0;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('noel_christmas_draw_lock'));

  select * into v_cfg from public.noel_config where id = 1 for update;
  if coalesce(p_owner_key_hash, '') <> v_cfg.owner_key_hash then
    return jsonb_build_object('ok', false, 'error', 'UNAUTHORIZED');
  end if;

  if p_action = 'reset_user' then
    v_account := pg_catalog.lower(pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(p_payload ->> 'account', '')), '\s+', '', 'g'));
    select * into v_guest from public.noel_guests where account = v_account;
    if not found then
      return jsonb_build_object('ok', false, 'error', '未找到该宾客');
    end if;

    select * into v_draw from public.noel_draws where account = v_account limit 1;
    if found then
      update public.noel_prizes
      set stock = stock + 1
      where id = v_draw.prize_id and stock >= 0 and max_stock > 0 and stock < max_stock;
      delete from public.noel_draws where id = v_draw.id;
    end if;

    update public.noel_guests
    set has_drawn = false, draw_id = null, drawn_at = null
    where account = v_account;

    insert into public.noel_events (event_type, message)
    values ('admin', pg_catalog.format('主理人为「%s」重赋资格并释放其 IP 绑定', v_guest.display_name));

  elsif p_action = 'unblock_ip' then
    v_account := pg_catalog.lower(pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(p_payload ->> 'account', '')), '\s+', '', 'g'));
    select * into v_guest from public.noel_guests where account = v_account;
    if not found then
      return jsonb_build_object('ok', false, 'error', '未找到该宾客');
    end if;

    update public.noel_draws
    set ip_lock_active = false,
        device_lock_active = false
    where account = v_account
       or (v_guest.ip_hash <> '' and ip_hash = v_guest.ip_hash)
       or (v_guest.device_id <> '' and device_id = v_guest.device_id);

    insert into public.noel_events (event_type, message)
    values ('admin', pg_catalog.format('主理人已释放 IP %s 的限制', coalesce(v_guest.ip, '')));

  elsif p_action = 'delete_user' then
    v_account := pg_catalog.lower(pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(p_payload ->> 'account', '')), '\s+', '', 'g'));
    select * into v_guest from public.noel_guests where account = v_account;
    if not found then
      return jsonb_build_object('ok', false, 'error', '未找到该宾客');
    end if;

    if coalesce((p_payload ->> 'releasePrize')::boolean, true) then
      select * into v_draw from public.noel_draws where account = v_account limit 1;
      if found then
        update public.noel_prizes
        set stock = stock + 1
        where id = v_draw.prize_id and stock >= 0 and max_stock > 0 and stock < max_stock;
      end if;
    end if;

    delete from public.noel_draws where account = v_account;
    delete from public.noel_guests where account = v_account;

    insert into public.noel_events (event_type, message)
    values (
      'admin',
      pg_catalog.format('主理人人工核验删除「%s」档案%s',
        v_guest.display_name,
        case when coalesce(pg_catalog.btrim(p_payload ->> 'reason'), '') <> ''
          then '（备注：' || pg_catalog.left(pg_catalog.btrim(p_payload ->> 'reason'), 40) || '）'
          else ''
        end
      )
    );

  elsif p_action = 'update_settings' then
    update public.noel_config
    set consume_stock = coalesce((p_payload ->> 'consumeStock')::boolean, consume_stock),
        ip_lock_enabled = coalesce((p_payload ->> 'ipLockEnabled')::boolean, ip_lock_enabled),
        updated_at = now()
    where id = 1;

    if jsonb_typeof(p_payload -> 'prizes') = 'array' then
      for v_item in select * from jsonb_array_elements(p_payload -> 'prizes') loop
        update public.noel_prizes
        set name = coalesce(nullif(pg_catalog.btrim(v_item ->> 'name'), ''), name),
            tier = coalesce(nullif(pg_catalog.btrim(v_item ->> 'tier'), ''), tier),
            weight = greatest(1, coalesce((v_item ->> 'weight')::int, weight)),
            stock = coalesce((v_item ->> 'stock')::int, stock),
            max_stock = case
              when (v_item ->> 'maxStock') is not null and (v_item ->> 'maxStock')::int > 0
                then (v_item ->> 'maxStock')::int
              when (v_item ->> 'stock') is not null and (v_item ->> 'stock')::int > max_stock
                then (v_item ->> 'stock')::int
              else max_stock
            end,
            description = coalesce(v_item ->> 'desc', description)
        where id = (v_item ->> 'id');
      end loop;
    end if;

    insert into public.noel_events (event_type, message)
    values ('admin', '主理人更新了奖池配置与静默防重策略');

  elsif p_action = 'restore_stock' then
    update public.noel_prizes
    set stock = max_stock
    where max_stock > 0;

    insert into public.noel_events (event_type, message)
    values ('admin', '主理人补满了全部奖品库存');

  elsif p_action = 'clear_all' then
    delete from public.noel_draws where true;
    delete from public.noel_guests where true;
    delete from public.noel_events where true;
    update public.noel_prizes set stock = max_stock where max_stock > 0;
    update public.noel_config
    set blocked_attempts = 0,
        ip_blocked_attempts = 0,
        card_downloads = 0,
        draw_seq = 0,
        updated_at = now()
    where id = 1;

    insert into public.noel_events (event_type, message)
    values ('admin', '主理人已清空全部云端监控档案并恢复奖池库存');

  elsif p_action = 'rotate_key' then
    v_new_hash := pg_catalog.btrim(coalesce(p_payload ->> 'newKeyHash', ''));
    if pg_catalog.char_length(v_new_hash) < 16 then
      return jsonb_build_object('ok', false, 'error', '新密钥哈希格式无效');
    end if;
    update public.noel_config set owner_key_hash = v_new_hash, updated_at = now() where id = 1;
    insert into public.noel_events (event_type, message)
    values ('admin', '主理人已更新云端 SHA-256 加密密钥');

  elsif p_action = 'seed_demo' then
    v_samples := '[
      ["林星河","114.242.18.41","中国 · 北京","SSR"],
      ["苏晚晴","183.192.64.22","中国 · 上海","SR"],
      ["陈屿白","113.88.210.17","中国 · 深圳","N"],
      ["温知夏","125.118.42.93","中国 · 杭州","R"],
      ["陆景明","118.114.91.55","中国 · 成都","N"],
      ["沈清欢","112.97.45.108","中国 · 广州","MYSTERY"],
      ["顾时安","221.226.19.77","中国 · 南京","N"],
      ["周子瑜","117.136.38.64","中国 · 武汉","R"],
      ["许嘉言","123.151.72.14","中国 · 天津","SR"],
      ["宋南乔","223.104.51.88","中国 · 苏州","N"],
      ["江逾白","111.196.24.39","中国 · 北京","R"],
      ["夏听风","101.81.142.66","中国 · 上海","N"]
    ]'::jsonb;

    for v_sample in select * from jsonb_array_elements(v_samples) loop
      v_idx := v_idx + 1;
      v_s_name := v_sample ->> 0;
      v_s_acc := pg_catalog.lower(v_s_name);
      v_s_ip := v_sample ->> 1;
      v_s_loc := v_sample ->> 2;
      v_s_tier := v_sample ->> 3;

      if exists (select 1 from public.noel_guests where account = v_s_acc) then
        continue;
      end if;

      select * into v_prize from public.noel_prizes where tier = v_s_tier limit 1;
      if not found or (v_cfg.consume_stock and v_prize.stock = 0) then
        continue;
      end if;

      if v_cfg.consume_stock and v_prize.stock > 0 then
        update public.noel_prizes set stock = stock - 1 where id = v_prize.id;
      end if;

      update public.noel_config
      set draw_seq = greatest(draw_seq, (select count(*)::int from public.noel_draws)) + 1
      where id = 1
      returning draw_seq into v_seq;

      v_s_ts := now() - ((13 - v_idx) * interval '16 minutes');

      insert into public.noel_draws (
        serial, account, raw_account, display_name,
        ip, ip_hash, ip_masked, ip_location, device_id,
        prize_id, prize_name, short_name, prize_image, tier, kind, amount,
        prize_desc, claim_note, fortune, mode, created_at
      ) values (
        '#NOEL-' || pg_catalog.lpad(v_seq::text, 4, '0'),
        v_s_acc, v_s_name, v_s_name,
        v_s_ip, 'demo_ip_' || v_idx::text, noel_internal.mask_ip(v_s_ip), v_s_loc, 'demo_dev_' || v_idx::text,
        v_prize.id, v_prize.name, v_prize.short_name, v_prize.image, v_prize.tier, v_prize.kind, v_prize.amount,
        v_prize.description, v_prize.claim_note, noel_internal.pick_fortune(), 'wheel', v_s_ts
      )
      returning * into v_draw;

      insert into public.noel_guests (
        account, display_name, ip, ip_masked, ip_hash, ip_location, device_id,
        first_login_at, last_login_at, has_drawn, draw_id, drawn_at, blocked_hits
      ) values (
        v_s_acc, v_s_name, v_s_ip, noel_internal.mask_ip(v_s_ip), 'demo_ip_' || v_idx::text, v_s_loc, 'demo_dev_' || v_idx::text,
        v_s_ts - interval '30 seconds', v_s_ts, true, v_draw.id, v_s_ts,
        case when v_idx = 3 then 1 else 0 end
      );

      insert into public.noel_events (event_type, message, ip_masked, created_at)
      values (
        case when v_s_tier in ('MYSTERY', 'SSR') then 'rare' else 'draw' end,
        pg_catalog.format('宾客「%s」抽中 [%s] %s · IP %s (%s)', v_s_name, v_s_tier, v_prize.name, v_s_ip, v_s_loc),
        noel_internal.mask_ip(v_s_ip),
        v_s_ts
      );

      if v_idx = 3 then
        update public.noel_config
        set blocked_attempts = blocked_attempts + 1,
            ip_blocked_attempts = ip_blocked_attempts + 1
        where id = 1;
        insert into public.noel_events (event_type, message, ip_masked, created_at)
        values (
          'ip_block',
          pg_catalog.format('静默拦截小号：同 IP %s (%s) 试图换名重抽，原已由「%s」参与', v_s_ip, v_s_loc, v_s_name),
          noel_internal.mask_ip(v_s_ip),
          v_s_ts + interval '90 seconds'
        );
      end if;

      v_added := v_added + 1;
    end loop;

  else
    return jsonb_build_object('ok', false, 'error', '未知操作: ' || coalesce(p_action, ''));
  end if;

  return jsonb_build_object(
    'ok', true,
    'added', v_added,
    'snapshot', noel_internal.build_admin_snapshot()
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. Explicit Function Execute Grants (Least Privilege)
-- ----------------------------------------------------------------------------

revoke all on function public.noel_get_public_state(text, text, text) from public;
revoke all on function public.noel_guest_login(text, text, text, text) from public;
revoke all on function public.noel_execute_draw(text, text, text, text, text) from public;
revoke all on function public.noel_record_card_download(text, text, text) from public;
revoke all on function public.noel_verify_owner(text) from public;
revoke all on function public.noel_admin_snapshot(text) from public;
revoke all on function public.noel_admin_action(text, text, jsonb) from public;

grant usage on schema public to anon, authenticated;
grant execute on function public.noel_get_public_state(text, text, text) to anon, authenticated;
grant execute on function public.noel_guest_login(text, text, text, text) to anon, authenticated;
grant execute on function public.noel_execute_draw(text, text, text, text, text) to anon, authenticated;
grant execute on function public.noel_record_card_download(text, text, text) to anon, authenticated;
grant execute on function public.noel_verify_owner(text) to anon, authenticated;
grant execute on function public.noel_admin_snapshot(text) to anon, authenticated;
grant execute on function public.noel_admin_action(text, text, jsonb) to anon, authenticated;
