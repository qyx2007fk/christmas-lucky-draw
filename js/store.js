/* ==========================================================================
   Noël · 圣诞奇遇 — Real-Time Supabase Cloud Sync, Silent IP/Geo Guard
   & Atomic 20-Prize Pool
   MYSTERY (1), SSR ¥30 (1), SR ¥0.91 (4), R ¥0.08 (6), N 滚木 (8)
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const DB_KEY = 'maison_noel_gala_db_v6';
  const SESSION_KEY = 'maison_noel_gala_session_v6';

  // Built-in public Supabase config (safe for static frontend with RLS + RPCs)
  // Embedded so every phone/device auto-syncs immediately with zero manual setup.
  const DEFAULT_SUPABASE_URL = 'https://pxlkcegfghcapcvhioth.supabase.co';
  const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_jSKzrKsbLW2EFPs5ZF_GIQ__fbEsunF';

  // Pre-hashed salted SHA-256 of owner admin password (zero plaintext in public source!)
  const LEGACY_OWNER_KEY_HASH = '050a117c909727e448e3fc4add8fe09fc364a66f822222fb291a92bd61a50247';
  const DEFAULT_OWNER_KEY_HASH = '0bab1c5fd261264b4ce04acdc66eb874cfdd996730548384a0a688684fe6533a';

  const TIERS = {
    MYSTERY: {
      code: 'MYSTERY',
      label: 'MYSTERY · 神秘大奖',
      short: 'MYSTERY',
      badgeClass: 'tier-mystery',
      rankTag: '欧皇',
      rankClass: 'rank-emperor-prism',
      accent: '#ff9de8',
      isEmperor: true
    },
    SSR: {
      code: 'SSR',
      label: 'SSR · 30元红包',
      short: 'SSR',
      badgeClass: 'tier-ssr',
      rankTag: '欧皇',
      rankClass: 'rank-emperor',
      accent: '#f7d179',
      isEmperor: true
    },
    SR: {
      code: 'SR',
      label: 'SR · 0.91元红包',
      short: 'SR',
      badgeClass: 'tier-sr',
      rankTag: '',
      rankClass: '',
      accent: '#f2788b',
      isEmperor: false
    },
    R: {
      code: 'R',
      label: 'R · 0.08元红包',
      short: 'R',
      badgeClass: 'tier-r',
      rankTag: '',
      rankClass: '',
      accent: '#6edbb8',
      isEmperor: false
    },
    N: {
      code: 'N',
      label: 'N · 滚木',
      short: 'N',
      badgeClass: 'tier-n',
      rankTag: '非酋',
      rankClass: 'rank-feiqiu',
      accent: '#98c7ea',
      isEmperor: false
    }
  };

  const FORTUNES = [
    '雪落无声，所有温柔与惊喜都在奔赴你的路上。',
    '愿今晚壁炉的暖光与最珍贵的人，将你温柔环抱。',
    '圣诞钟声敲响之时，一整年的期盼都将迎来灿烂回响。',
    '极光划破长夜，你心底的小愿望正在悄然发芽。',
    '愿热红酒的香气与初雪的清冽，陪你奔赴滚烫的新一年。',
    '此刻飘落的每一片雪晶，都是冬夜写给你的限定情书。',
    '愿你眼底常有星辰，手边常有热茶，心底永远住着童话。',
    '平安夜风雪正好，宜许愿、宜重逢、宜满载星光而归。'
  ];

  // Exact 20-Prize Finite Christmas Pool:
  // MYSTERY: 1, SSR (¥30): 1, SR (¥0.91): 4, R (¥0.08): 6, N (滚木): 8
  const DEFAULT_PRIZES = [
    {
      id: 'mystery_1',
      name: 'MYSTERY GIFT · 神秘大奖',
      shortName: 'MYSTERY GIFT',
      tier: 'MYSTERY',
      kind: 'mystery',
      amount: 0,
      weight: 1,
      stock: 1,
      maxStock: 1,
      image: './assets/prize-ssr.jpg',
      desc: '全场仅 1 份 · 炫彩终极神秘惊喜，抽中后向我本人联系领取',
      claimNote: '全场唯一神秘大奖！请截图此卡包凭证，向我本人联系领取专属惊喜'
    },
    {
      id: 'ssr_30',
      name: '30 RMB 圣诞红包',
      shortName: '30元红包',
      tier: 'SSR',
      kind: 'redpacket',
      amount: 30,
      weight: 1,
      stock: 1,
      maxStock: 1,
      image: './assets/prize-redpacket-ssr.jpg',
      desc: '全场仅 1 份 · 鎏金头等圣诞现金红包，已自动存入个人卡包',
      claimNote: '请凭此卡包凭证截图，向我本人联系领取 ¥30.00 圣诞红包'
    },
    {
      id: 'sr_091',
      name: '0.91 RMB 圣诞红包',
      shortName: '0.91元红包',
      tier: 'SR',
      kind: 'redpacket',
      amount: 0.91,
      weight: 4,
      stock: 4,
      maxStock: 4,
      image: './assets/gift-box-red.jpg',
      desc: '限量 4 份 · 冬日暖心圣诞红包，已自动存入个人卡包',
      claimNote: '请凭此卡包凭证截图，向我本人联系领取 ¥0.91 圣诞红包'
    },
    {
      id: 'r_008',
      name: '0.08 RMB 圣诞红包',
      shortName: '0.08元红包',
      tier: 'R',
      kind: 'redpacket',
      amount: 0.08,
      weight: 6,
      stock: 6,
      maxStock: 6,
      image: './assets/gift-box-emerald.jpg',
      desc: '限量 6 份 · 初雪幸运小红包，已自动存入个人卡包',
      claimNote: '请凭此卡包凭证截图，向我本人联系领取 ¥0.08 圣诞红包'
    },
    {
      id: 'n_log',
      name: '滚木',
      shortName: '滚木',
      tier: 'N',
      kind: 'log',
      amount: 0,
      weight: 8,
      stock: 8,
      maxStock: 8,
      image: './assets/prize-log.svg',
      desc: '限量 8 份 · 一根戴着圣诞帽滚过雪地的松木，喜提非酋认证',
      claimNote: '平安夜非酋纪念认证 · 愿来年欧气爆棚！'
    }
  ];

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function normalizeNameKey(raw) { return String(raw || '').trim().toLowerCase().replace(/\s+/g, ''); }

  function formatTime(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function pickFortune() { return FORTUNES[Math.floor(Math.random() * FORTUNES.length)]; }

  function normalizeSupabaseUrl(url) {
    return String(url || '').trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  }

  // Support both modern Supabase Publishable Keys (sb_publishable_...) AND legacy JWT anon keys (eyJ...)
  function buildSupabaseHeaders(apiKey) {
    const key = String(apiKey || '').trim();
    const headers = {
      'Content-Type': 'application/json',
      apikey: key
    };
    if (key.startsWith('eyJ') && key.split('.').length === 3) {
      headers.Authorization = `Bearer ${key}`;
    }
    return headers;
  }

  async function hashKey(secret) {
    const normalized = `NOEL_SENTINEL::${String(secret || '').trim()}`;
    if (global.crypto && global.crypto.subtle) {
      const buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < normalized.length; i++) {
      h ^= normalized.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  function createDefaultDB() {
    return {
      ownerKeyHash: DEFAULT_OWNER_KEY_HASH,
      consumeStock: true,
      ipLockEnabled: true,
      sfxEnabled: true,
      supabaseUrl: DEFAULT_SUPABASE_URL,
      supabaseAnonKey: DEFAULT_SUPABASE_ANON_KEY,
      cloudDisabledManually: false,
      prizes: deepClone(DEFAULT_PRIZES),
      users: {},
      draws: [],
      claimedIps: {},
      claimedDevices: {},
      events: [],
      blockedAttempts: 0,
      ipBlockedAttempts: 0,
      cardDownloads: 0
    };
  }

  function normalizePrize(p) {
    const def = DEFAULT_PRIZES.find((d) => d.id === p.id) || DEFAULT_PRIZES[DEFAULT_PRIZES.length - 1];
    return {
      id: p.id || def.id,
      name: p.name || def.name,
      shortName: p.shortName || p.short_name || def.shortName,
      tier: p.tier || def.tier,
      kind: p.kind || def.kind,
      amount: Number(p.amount !== undefined ? p.amount : def.amount) || 0,
      weight: Math.max(0, Number(p.weight !== undefined ? p.weight : def.weight) || 0),
      stock: Number(p.stock !== undefined ? p.stock : def.stock),
      maxStock: Number(p.maxStock !== undefined ? p.maxStock : (p.max_stock !== undefined ? p.max_stock : def.maxStock)),
      image: p.image || def.image,
      desc: p.desc !== undefined ? p.desc : (p.description !== undefined ? p.description : def.desc),
      claimNote: p.claimNote || p.claim_note || def.claimNote
    };
  }

  function normalizeCloudDraw(cd, prizesList) {
    if (!cd) return null;
    const ts = new Date(cd.createdAt || cd.created_at || Date.now()).getTime() || Date.now();
    const list = Array.isArray(prizesList) && prizesList.length > 0 ? prizesList : DEFAULT_PRIZES;
    const prizeId = cd.prizeId || cd.prize_id;
    const matchPrize = list.find((p) => p.id === prizeId) || DEFAULT_PRIZES.find((p) => p.id === prizeId) || list[list.length - 1];
    return {
      id: cd.id,
      serial: cd.serial || '#NOEL-0001',
      account: cd.account || '',
      displayName: cd.displayName || cd.display_name || '贵宾',
      ip: cd.ip || cd.ipMasked || cd.ip_masked || '',
      ipMasked: cd.ipMasked || cd.ip_masked || '',
      ipHash: cd.ipHash || cd.ip_hash || '',
      ipLocation: cd.ipLocation || cd.ip_location || '',
      deviceId: cd.deviceId || cd.device_id || '',
      ipLockActive: cd.ipLockActive !== undefined ? Boolean(cd.ipLockActive) : true,
      deviceLockActive: cd.deviceLockActive !== undefined ? Boolean(cd.deviceLockActive) : true,
      prizeId: prizeId || matchPrize.id,
      prizeName: cd.prizeName || cd.prize_name || matchPrize.name,
      shortName: cd.shortName || cd.short_name || matchPrize.shortName || cd.prizeName || matchPrize.name,
      prizeImage: cd.prizeImage || cd.prize_image || matchPrize.image,
      tier: cd.tier || matchPrize.tier,
      kind: cd.kind || matchPrize.kind || 'redpacket',
      amount: Number(cd.amount !== undefined ? cd.amount : matchPrize.amount) || 0,
      desc: cd.desc || cd.prize_desc || matchPrize.desc || '',
      claimNote: cd.claimNote || cd.claim_note || matchPrize.claimNote || '请截图此卡包凭证，向我本人联系领取',
      fortune: cd.fortune || pickFortune(),
      timestamp: ts,
      timeStr: formatTime(new Date(ts))
    };
  }

  class NoelStore {
    constructor() {
      this.db = this.loadDB();
      this.session = this.loadSession();
      this.listeners = [];
      this.failedAdminTries = 0;
      this.adminLockUntil = 0;
      this.cloudState = {
        synced: false,
        lastSyncedAt: 0,
        error: '',
        myDraw: null,
        exhausted: false
      };
      this._publicSyncInFlight = null;
      this._adminSyncInFlight = null;

      global.addEventListener('storage', (e) => {
        if (e.key === DB_KEY || e.key === SESSION_KEY) {
          this.db = this.loadDB();
          this.session = this.loadSession();
          this.emit();
        }
      });
    }

    subscribe(fn) { this.listeners.push(fn); }

    emit() {
      this.listeners.forEach((fn) => {
        try { fn(this.db, this.session); } catch (e) {}
      });
    }

    loadDB() {
      try {
        const raw = localStorage.getItem(DB_KEY);
        if (!raw) return createDefaultDB();
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.prizes) || parsed.prizes.length === 0) {
          return createDefaultDB();
        }
        const merged = Object.assign(createDefaultDB(), parsed);
        if (!merged.ownerKeyHash || merged.ownerKeyHash === LEGACY_OWNER_KEY_HASH) {
          merged.ownerKeyHash = DEFAULT_OWNER_KEY_HASH;
        }
        // Always inherit built-in Supabase credentials if browser had empty strings from older versions
        if (!merged.cloudDisabledManually) {
          if (!merged.supabaseUrl && DEFAULT_SUPABASE_URL) merged.supabaseUrl = DEFAULT_SUPABASE_URL;
          if (!merged.supabaseAnonKey && DEFAULT_SUPABASE_ANON_KEY) merged.supabaseAnonKey = DEFAULT_SUPABASE_ANON_KEY;
        }
        return merged;
      } catch (err) {
        return createDefaultDB();
      }
    }

    saveDB(shouldEmit = true) {
      try { localStorage.setItem(DB_KEY, JSON.stringify(this.db)); } catch (err) {}
      if (shouldEmit) this.emit();
    }

    loadSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        return null;
      }
    }

    saveSession(session) {
      this.session = session;
      if (!session || session.role !== 'guest') {
        this.cloudState.myDraw = null;
        this.cloudState.exhausted = false;
      }
      try {
        if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        else localStorage.removeItem(SESSION_KEY);
      } catch (err) {}
      this.emit();
    }

    pushEvent(type, message, meta = {}) {
      const now = Date.now();
      this.db.events.unshift({
        id: `ev_${now}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        message,
        meta,
        timestamp: now,
        timeStr: formatTime(new Date(now))
      });
      if (this.db.events.length > 200) this.db.events.length = 200;
    }

    // =========================================================================
    // Supabase Cloud REST RPC Layer
    // =========================================================================
    hasSupabaseConfig() {
      return Boolean(this.db.supabaseUrl && this.db.supabaseAnonKey);
    }

    async callSupabaseRpc(fnName, payload, overrideUrl, overrideKey) {
      const url = normalizeSupabaseUrl(overrideUrl !== undefined ? overrideUrl : this.db.supabaseUrl);
      const key = String(overrideKey !== undefined ? overrideKey : this.db.supabaseAnonKey || '').trim();
      if (!url || !key) return null;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const res = await fetch(`${url}/rest/v1/rpc/${fnName}`, {
          method: 'POST',
          headers: buildSupabaseHeaders(key),
          body: JSON.stringify(payload || {}),
          signal: controller.signal,
          cache: 'no-store'
        });
        if (!res.ok) {
          let detail = `HTTP ${res.status}`;
          try {
            const errJson = await res.json();
            if (errJson && errJson.message) detail = `${detail}: ${errJson.message}`;
          } catch (e) {}
          throw new Error(detail);
        }
        return await res.json();
      } finally {
        clearTimeout(timer);
      }
    }

    async testSupabaseConnection(url, anonKey) {
      const base = normalizeSupabaseUrl(url);
      const key = String(anonKey || '').trim();
      if (!base || !key) return { ok: false, error: '请填写 Project URL 与 Publishable / Anon Key' };
      try {
        const data = await this.callSupabaseRpc('noel_get_public_state', {
          p_account: '',
          p_client_ip: '',
          p_device_id: ''
        }, base, key);
        if (!data || !data.ok) return { ok: false, error: '云端函数返回异常，请确认已执行最新版 supabase-schema.sql' };
        return { ok: true };
      } catch (err) {
        return { ok: false, error: `连接失败 (${err.message || '网络异常'})，请确认已执行最新版 supabase-schema.sql` };
      }
    }

    async saveSupabaseConfig(url, anonKey) {
      this.db = this.loadDB();
      const cleanUrl = normalizeSupabaseUrl(url);
      const cleanKey = String(anonKey || '').trim();
      this.db.supabaseUrl = cleanUrl;
      this.db.supabaseAnonKey = cleanKey;
      this.db.cloudDisabledManually = !(cleanUrl && cleanKey);
      this.cloudState.synced = false;
      this.cloudState.error = '';
      this.pushEvent('admin', cleanUrl ? '主理人已连接 Supabase 云端数据库' : '主理人已切换回本地模式');
      this.saveDB();
    }

    applyPublicState(pub, shouldEmit = true) {
      if (!pub || !pub.ok) return;
      this.db = this.loadDB();
      if (typeof pub.consumeStock === 'boolean') this.db.consumeStock = pub.consumeStock;
      if (typeof pub.ipLockEnabled === 'boolean') this.db.ipLockEnabled = pub.ipLockEnabled;
      if (Array.isArray(pub.prizes) && pub.prizes.length > 0) {
        this.db.prizes = pub.prizes.map(normalizePrize);
      }
      if (Array.isArray(pub.leaderboard)) {
        this.db.draws = pub.leaderboard.map((d) => normalizeCloudDraw(d, this.db.prizes));
      }

      const myDraw = pub.myDraw ? normalizeCloudDraw(pub.myDraw, this.db.prizes) : null;
      this.cloudState.synced = true;
      this.cloudState.lastSyncedAt = Date.now();
      this.cloudState.error = '';
      this.cloudState.myDraw = myDraw;
      this.cloudState.exhausted = Boolean(pub.exhausted);

      if (this.session && this.session.role === 'guest') {
        const acc = this.session.account;
        if (!this.db.users[acc]) {
          const now = Date.now();
          this.db.users[acc] = {
            account: acc,
            displayName: this.session.displayName,
            ip: '',
            ipMasked: '',
            ipHash: '',
            ipLocation: '',
            deviceId: '',
            firstLoginAt: now,
            firstLoginStr: formatTime(new Date(now)),
            lastLoginAt: now,
            lastLoginStr: formatTime(new Date(now)),
            hasDrawn: false,
            drawId: null,
            blockedHits: 0
          };
        }
        const u = this.db.users[acc];
        if (myDraw && myDraw.account === acc) {
          u.hasDrawn = true;
          u.drawId = myDraw.id;
          u.drawnAt = myDraw.timestamp;
        } else if (!pub.exhausted) {
          u.hasDrawn = false;
          u.drawId = null;
          delete u.drawnAt;
        }
      }

      this.saveDB(shouldEmit);
    }

    async syncPublicState() {
      if (!this.hasSupabaseConfig()) return { ok: false, local: true };
      if (this._publicSyncInFlight) return this._publicSyncInFlight;

      this._publicSyncInFlight = (async () => {
        try {
          const net = Noel.ipGuard ? Noel.ipGuard.info : {};
          const acc = this.session && this.session.role === 'guest' ? this.session.account : '';
          const pub = await this.callSupabaseRpc('noel_get_public_state', {
            p_account: acc,
            p_client_ip: net && net.ip && net.ip !== 'unknown' ? net.ip : '',
            p_device_id: net && net.deviceId ? net.deviceId : ''
          });
          if (pub && pub.ok) {
            this.applyPublicState(pub, true);
            return { ok: true };
          }
          return { ok: false, error: '云端公开状态同步失败' };
        } catch (err) {
          this.cloudState.error = err.message || '网络异常';
          return { ok: false, error: this.cloudState.error };
        } finally {
          this._publicSyncInFlight = null;
        }
      })();

      return this._publicSyncInFlight;
    }

    applyAdminSnapshot(snap, shouldEmit = true) {
      if (!snap || !snap.ok) return;
      this.db = this.loadDB();
      const cfg = snap.config || {};
      if (typeof cfg.consumeStock === 'boolean') this.db.consumeStock = cfg.consumeStock;
      if (typeof cfg.ipLockEnabled === 'boolean') this.db.ipLockEnabled = cfg.ipLockEnabled;
      this.db.blockedAttempts = Number(cfg.blockedAttempts) || 0;
      this.db.ipBlockedAttempts = Number(cfg.ipBlockedAttempts) || 0;
      this.db.cardDownloads = Number(cfg.cardDownloads) || 0;

      if (Array.isArray(snap.prizes) && snap.prizes.length > 0) {
        this.db.prizes = snap.prizes.map(normalizePrize);
      }

      const draws = (snap.draws || []).map((cd) => normalizeCloudDraw(cd, this.db.prizes));
      draws.sort((a, b) => b.timestamp - a.timestamp);
      this.db.draws = draws;

      const users = {};
      (snap.guests || []).forEach((g) => {
        const firstTs = new Date(g.firstLoginAt || g.first_login_at || Date.now()).getTime() || Date.now();
        const lastTs = new Date(g.lastLoginAt || g.last_login_at || firstTs).getTime() || firstTs;
        const drawnTs = g.drawnAt || g.drawn_at ? new Date(g.drawnAt || g.drawn_at).getTime() : undefined;
        users[g.account] = {
          account: g.account,
          displayName: g.displayName || g.display_name || g.account,
          ip: g.ip || g.ipMasked || '',
          ipMasked: g.ipMasked || g.ip_masked || '',
          ipHash: g.ipHash || g.ip_hash || '',
          ipLocation: g.ipLocation || g.ip_location || '',
          deviceId: g.deviceId || g.device_id || '',
          firstLoginAt: firstTs,
          firstLoginStr: formatTime(new Date(firstTs)),
          lastLoginAt: lastTs,
          lastLoginStr: formatTime(new Date(lastTs)),
          hasDrawn: Boolean(g.hasDrawn),
          drawId: g.drawId || null,
          drawnAt: drawnTs,
          blockedHits: Number(g.blockedHits) || 0
        };
      });

      // Synthesize guest entries for any legacy v1 draws missing from noel_guests
      const claimedIps = {};
      const claimedDevices = {};
      draws.forEach((d) => {
        if (d.account && !users[d.account]) {
          users[d.account] = {
            account: d.account,
            displayName: d.displayName,
            ip: d.ip,
            ipMasked: d.ipMasked,
            ipHash: d.ipHash,
            ipLocation: d.ipLocation,
            deviceId: d.deviceId,
            firstLoginAt: d.timestamp,
            firstLoginStr: d.timeStr,
            lastLoginAt: d.timestamp,
            lastLoginStr: d.timeStr,
            hasDrawn: true,
            drawId: d.id,
            drawnAt: d.timestamp,
            blockedHits: 0
          };
        } else if (d.account && users[d.account]) {
          users[d.account].hasDrawn = true;
          users[d.account].drawId = d.id;
        }

        if (d.ipLockActive !== false && d.ipHash) {
          claimedIps[d.ipHash] = {
            ip: d.ip,
            ipMasked: d.ipMasked,
            account: d.account,
            displayName: d.displayName,
            drawId: d.id,
            claimedAt: d.timestamp
          };
        }
        if (d.deviceLockActive !== false && d.deviceId) {
          claimedDevices[d.deviceId] = {
            account: d.account,
            displayName: d.displayName,
            drawId: d.id,
            claimedAt: d.timestamp
          };
        }
      });

      this.db.users = users;
      this.db.claimedIps = claimedIps;
      this.db.claimedDevices = claimedDevices;

      this.db.events = (snap.events || []).map((ev) => {
        const ts = new Date(ev.createdAt || ev.created_at || Date.now()).getTime() || Date.now();
        return {
          id: ev.id,
          type: ev.type || ev.event_type || 'login',
          message: ev.message || '',
          meta: ev.meta || {},
          timestamp: ts,
          timeStr: formatTime(new Date(ts))
        };
      });
      this.db.events.sort((a, b) => b.timestamp - a.timestamp);

      this.cloudState.synced = true;
      this.cloudState.lastSyncedAt = Date.now();
      this.cloudState.error = '';

      this.saveDB(shouldEmit);
    }

    async pullSupabaseSnapshotToLocal() {
      if (!this.hasSupabaseConfig()) return { ok: false, error: '尚未配置 Supabase' };
      if (this._adminSyncInFlight) return this._adminSyncInFlight;

      this._adminSyncInFlight = (async () => {
        try {
          const snap = await this.callSupabaseRpc('noel_admin_snapshot', {
            p_owner_key_hash: this.db.ownerKeyHash
          });
          if (!snap || !snap.ok) {
            const msg = snap && snap.error === 'UNAUTHORIZED'
              ? '云端主理人密钥不匹配'
              : (snap && snap.error) || '云端鉴权未通过或函数未部署';
            this.cloudState.error = msg;
            return { ok: false, error: msg };
          }
          this.applyAdminSnapshot(snap, true);
          return { ok: true, count: (snap.draws || []).length };
        } catch (err) {
          this.cloudState.error = err.message || '同步失败';
          this.emit();
          return { ok: false, error: this.cloudState.error };
        } finally {
          this._adminSyncInFlight = null;
        }
      })();

      return this._adminSyncInFlight;
    }

    async runCloudAdminAction(action, payload = {}) {
      if (!this.hasSupabaseConfig()) return { ok: false, local: true };
      try {
        const res = await this.callSupabaseRpc('noel_admin_action', {
          p_owner_key_hash: this.db.ownerKeyHash,
          p_action: action,
          p_payload: payload
        });
        if (!res || !res.ok) {
          return { ok: false, error: (res && res.error) || '云端操作失败' };
        }
        if (res.snapshot) this.applyAdminSnapshot(res.snapshot, true);
        return { ok: true, added: res.added || 0 };
      } catch (err) {
        return { ok: false, error: err.message || '云端网络异常' };
      }
    }

    // =========================================================================
    // Guest Auth & Silent Collision
    // =========================================================================
    checkSilentCollision(accountKey, netInfo) {
      if (!this.db.ipLockEnabled || !netInfo) return null;
      if (netInfo.ipHash && this.db.claimedIps[netInfo.ipHash]) {
        const lock = this.db.claimedIps[netInfo.ipHash];
        if (lock.account !== accountKey) return { type: 'IP', lock };
      }
      if (netInfo.deviceId && this.db.claimedDevices[netInfo.deviceId]) {
        const lock = this.db.claimedDevices[netInfo.deviceId];
        if (lock.account !== accountKey) return { type: 'DEVICE', lock };
      }
      return null;
    }

    async loginGuest(rawName) {
      const net = await Noel.ipGuard.ensureReady();
      this.db = this.loadDB();
      const name = String(rawName || '').trim();
      const accountKey = normalizeNameKey(name);
      if (name.length < 1) return { ok: false, error: '请写下你的名字' };

      if (this.hasSupabaseConfig()) {
        try {
          const res = await this.callSupabaseRpc('noel_guest_login', {
            p_display_name: name,
            p_client_ip: net.ip && net.ip !== 'unknown' ? net.ip : '',
            p_client_location: net.location || '',
            p_device_id: net.deviceId || ''
          });
          if (!res || !res.ok) {
            return { ok: false, error: (res && res.error) || '入场登记失败，请重试' };
          }

          const now = Date.now();
          const acc = res.user.account;
          const displayName = res.user.displayName || name;
          this.saveSession({
            role: 'guest',
            account: acc,
            displayName,
            loginAt: now
          });
          if (res.state) this.applyPublicState(res.state, true);

          const user = this.db.users[acc] || {
            account: acc,
            displayName,
            hasDrawn: Boolean(res.user.hasDrawn),
            drawId: res.user.drawId || null
          };
          return {
            ok: true,
            user,
            existingDraw: this.getEffectiveDrawForCurrentUser(),
            silentCollision: Boolean(res.silentCollision)
          };
        } catch (err) {
          return { ok: false, error: '无法连接云端活动服务，请检查网络后重试' };
        }
      }

      // Local-only fallback when Supabase is not configured
      const now = Date.now();
      const nowStr = formatTime(new Date(now));
      let user = this.db.users[accountKey];

      if (!user) {
        user = {
          account: accountKey,
          displayName: name,
          ip: net.ip,
          ipMasked: net.ipMasked,
          ipHash: net.ipHash,
          ipLocation: net.location || '',
          deviceId: net.deviceId,
          firstLoginAt: now,
          firstLoginStr: nowStr,
          lastLoginAt: now,
          lastLoginStr: nowStr,
          hasDrawn: false,
          drawId: null,
          blockedHits: 0
        };
        this.db.users[accountKey] = user;
        this.pushEvent('login', `新宾客「${name}」入场 · IP ${net.ip}${net.location ? ' (' + net.location + ')' : ''}`, { account: accountKey, ip: net.ip });
      } else {
        user.displayName = name;
        user.ip = net.ip;
        user.ipMasked = net.ipMasked;
        user.ipHash = net.ipHash;
        if (net.location) user.ipLocation = net.location;
        user.deviceId = net.deviceId;
        user.lastLoginAt = now;
        user.lastLoginStr = nowStr;
        this.pushEvent('login', `宾客「${name}」再次入场 · IP ${net.ip}${net.location ? ' (' + net.location + ')' : ''}`, { account: accountKey, ip: net.ip });
      }

      const silentCollision = !user.hasDrawn ? this.checkSilentCollision(accountKey, net) : null;
      if (silentCollision) {
        user.blockedHits = (user.blockedHits || 0) + 1;
        this.db.blockedAttempts = (this.db.blockedAttempts || 0) + 1;
        this.db.ipBlockedAttempts = (this.db.ipBlockedAttempts || 0) + 1;
        this.pushEvent(
          'ip_block',
          `静默拦截小号：「${name}」与已抽宾客「${silentCollision.lock.displayName}」同源 · IP ${net.ip}${net.location ? ' (' + net.location + ')' : ''}`,
          { account: accountKey, ip: net.ip, originalAccount: silentCollision.lock.account }
        );
      }

      this.saveDB();
      this.saveSession({
        role: 'guest',
        account: accountKey,
        displayName: user.displayName,
        loginAt: now
      });

      const existingDraw = this.getEffectiveDrawForCurrentUser();
      return { ok: true, user, existingDraw, silentCollision };
    }

    // =========================================================================
    // Owner Auth
    // =========================================================================
    async matchesOwnerKey(passphrase) {
      const trimmed = String(passphrase || '');
      if (!trimmed) return false;
      this.db = this.loadDB();
      const candidateHash = await hashKey(trimmed);
      return candidateHash === (this.db.ownerKeyHash || DEFAULT_OWNER_KEY_HASH);
    }

    async loginOwner(passphrase) {
      this.db = this.loadDB();
      const now = Date.now();
      if (now < this.adminLockUntil) {
        const waitSec = Math.ceil((this.adminLockUntil - now) / 1000);
        return { ok: false, error: `密钥连续错误过多，请 ${waitSec} 秒后再试` };
      }

      const candidateHash = await hashKey(passphrase);

      if (this.hasSupabaseConfig()) {
        try {
          const check = await this.callSupabaseRpc('noel_verify_owner', {
            p_owner_key_hash: candidateHash
          });
          if (!check || !check.ok) {
            this.failedAdminTries += 1;
            if (this.failedAdminTries >= 5) {
              this.adminLockUntil = Date.now() + 30000;
              this.failedAdminTries = 0;
            }
            return { ok: false, error: (check && check.error) || '主理人专属密钥验证未通过' };
          }
          this.failedAdminTries = 0;
          this.db.ownerKeyHash = candidateHash;
          this.saveDB(false);
          this.saveSession({ role: 'owner', account: 'owner', displayName: '活动主理人', loginAt: now });
          await this.pullSupabaseSnapshotToLocal();
          return { ok: true, cloud: true };
        } catch (err) {
          // If cloud is temporarily unreachable, fall back to local hash verification so owner isn't locked out
          if (candidateHash !== (this.db.ownerKeyHash || DEFAULT_OWNER_KEY_HASH)) {
            return { ok: false, error: '主理人专属密钥验证未通过（云端连接异常）' };
          }
          this.cloudState.error = err.message || '云端连接异常';
          this.saveSession({ role: 'owner', account: 'owner', displayName: '活动主理人', loginAt: now });
          return { ok: true, cloud: false };
        }
      }

      if (candidateHash !== (this.db.ownerKeyHash || DEFAULT_OWNER_KEY_HASH)) {
        this.failedAdminTries += 1;
        this.db.blockedAttempts = (this.db.blockedAttempts || 0) + 1;
        this.pushEvent('blocked', `拦截未授权监控台鉴权尝试（第 ${this.failedAdminTries} 次失败）`);
        if (this.failedAdminTries >= 5) {
          this.adminLockUntil = Date.now() + 30000;
          this.failedAdminTries = 0;
        }
        this.saveDB();
        return { ok: false, error: '主理人专属密钥验证未通过' };
      }

      this.failedAdminTries = 0;
      this.pushEvent('admin', '主理人已进入 NOËL SENTINEL 实时监控台');
      this.saveDB();
      this.saveSession({ role: 'owner', account: 'owner', displayName: '活动主理人', loginAt: now });
      return { ok: true };
    }

    async rotateOwnerKey(newSecret) {
      const trimmed = String(newSecret || '').trim();
      if (trimmed.length < 6) return { ok: false, error: '新主理人密钥至少需 6 位字符' };
      const newHash = await hashKey(trimmed);

      if (this.hasSupabaseConfig()) {
        const res = await this.runCloudAdminAction('rotate_key', { newKeyHash: newHash });
        if (!res.ok) return res;
        this.db = this.loadDB();
        this.db.ownerKeyHash = newHash;
        this.saveDB();
        return { ok: true };
      }

      this.db = this.loadDB();
      this.db.ownerKeyHash = newHash;
      this.pushEvent('admin', '主理人已更新 SHA-256 加密密钥');
      this.saveDB();
      return { ok: true };
    }

    logout() { this.saveSession(null); }

    // =========================================================================
    // Guest Getters & Stock Calculations
    // =========================================================================
    getCurrentUser() {
      if (!this.session || this.session.role !== 'guest') return null;
      return this.db.users[this.session.account] || {
        account: this.session.account,
        displayName: this.session.displayName,
        hasDrawn: this.cloudState.exhausted,
        drawId: this.cloudState.myDraw ? this.cloudState.myDraw.id : null
      };
    }

    getUserDraw(account) {
      if (this.hasSupabaseConfig() && this.cloudState.myDraw && this.cloudState.myDraw.account === account) {
        return this.cloudState.myDraw;
      }
      const user = this.db.users[account];
      if (!user || !user.drawId) return null;
      return this.db.draws.find((d) => d.id === user.drawId) || null;
    }

    getEffectiveDrawForCurrentUser() {
      if (!this.session || this.session.role !== 'guest') return null;
      if (this.hasSupabaseConfig() && this.cloudState.synced) {
        return this.cloudState.myDraw;
      }
      const user = this.getCurrentUser();
      if (!user) return null;
      const own = this.getUserDraw(user.account);
      if (own) return own;
      const col = this.checkSilentCollision(user.account, Noel.ipGuard.info);
      if (col && col.lock && col.lock.drawId) {
        return this.db.draws.find((d) => d.id === col.lock.drawId) || null;
      }
      return null;
    }

    hasGuestExhaustedChance() {
      if (!this.session || this.session.role !== 'guest') return false;
      if (this.hasSupabaseConfig() && this.cloudState.synced) {
        return Boolean(this.cloudState.exhausted);
      }
      const user = this.getCurrentUser();
      if (!user) return false;
      if (user.hasDrawn) return true;
      return Boolean(this.checkSilentCollision(user.account, Noel.ipGuard.info));
    }

    getEligiblePrizes() {
      return this.db.prizes.filter((p) => {
        const w = Math.max(0, Number(p.weight) || 0);
        if (w <= 0) return false;
        if (this.db.consumeStock && p.stock === 0) return false;
        return true;
      });
    }

    getStockTotals() {
      const hasUnlimited = !this.db.consumeStock || this.db.prizes.some((p) => p.stock < 0);
      const remaining = this.db.prizes.reduce((s, p) => s + (p.stock > 0 ? Number(p.stock) : 0), 0);
      const totalMax = this.db.prizes.reduce((s, p) => s + (p.maxStock > 0 ? Number(p.maxStock) : 0), 0);
      const isSoldOut = this.getEligiblePrizes().length === 0;
      return { hasUnlimited, remaining, totalMax, isSoldOut };
    }

    recordCardDownload(record) {
      this.db = this.loadDB();
      this.db.cardDownloads = (this.db.cardDownloads || 0) + 1;
      this.pushEvent('download', `宾客「${record.displayName}」保存了「${record.prizeName}」卡券海报 (${record.serial})`);
      this.saveDB();

      if (this.hasSupabaseConfig()) {
        this.callSupabaseRpc('noel_record_card_download', {
          p_display_name: record.displayName || '',
          p_prize_name: record.prizeName || '',
          p_serial: record.serial || ''
        }).catch(() => {});
      }
    }

    // =========================================================================
    // Atomic Draw Execution (Server-Authoritative in Cloud Mode)
    // =========================================================================
    async executeDrawForCurrentUser() {
      const net = await Noel.ipGuard.ensureReady();
      this.db = this.loadDB();

      if (!this.session || this.session.role !== 'guest') {
        return { ok: false, reason: 'NOT_LOGGED_IN', error: '请先输入名字入场' };
      }

      if (this.hasSupabaseConfig()) {
        try {
          const res = await this.callSupabaseRpc('noel_execute_draw', {
            p_account: this.session.account,
            p_display_name: this.session.displayName,
            p_client_ip: net.ip && net.ip !== 'unknown' ? net.ip : '',
            p_client_location: net.location || '',
            p_device_id: net.deviceId || ''
          });
          if (!res) {
            return { ok: false, reason: 'NETWORK_ERROR', error: '云端抽奖服务未响应，请稍后重试' };
          }

          // Apply authoritative state silently (app.js holds isAnimating=true so UI updates smoothly after wheel stops)
          if (res.state) this.applyPublicState(res.state, false);

          if (!res.ok) {
            const existingDraw = res.existingDraw
              ? normalizeCloudDraw(res.existingDraw, this.db.prizes)
              : this.getEffectiveDrawForCurrentUser();
            this.emit();
            return {
              ok: false,
              reason: res.reason || 'ALREADY_PARTICIPATED',
              error: res.error || '今夜的圣诞礼遇已为你开启，每位贵宾仅限参与一次',
              existingDraw
            };
          }

          const record = normalizeCloudDraw(res.record, this.db.prizes);
          const chosen = this.db.prizes.find((p) => p.id === record.prizeId) || this.db.prizes[this.db.prizes.length - 1];
          this.cloudState.myDraw = record;
          this.cloudState.exhausted = true;
          return { ok: true, chosen, record };
        } catch (err) {
          return { ok: false, reason: 'NETWORK_ERROR', error: '连接云端抽奖服务失败，请检查网络后重试' };
        }
      }

      // Local-only fallback when Supabase is not configured
      const user = this.db.users[this.session.account];
      if (!user) return { ok: false, reason: 'USER_MISSING', error: '会话已刷新，请重新输入名字' };

      const eligible = this.getEligiblePrizes();
      if (eligible.length === 0) {
        return {
          ok: false,
          reason: 'OUT_OF_STOCK',
          error: '今夜全部 20 份圣诞礼遇已抽完，感谢你的到来！'
        };
      }

      const collision = !user.hasDrawn ? this.checkSilentCollision(user.account, net) : null;
      if (user.hasDrawn || collision) {
        user.blockedHits = (user.blockedHits || 0) + 1;
        this.db.blockedAttempts = (this.db.blockedAttempts || 0) + 1;
        if (collision) {
          this.db.ipBlockedAttempts = (this.db.ipBlockedAttempts || 0) + 1;
          this.pushEvent(
            'ip_block',
            `静默拦截多号抽奖：「${user.displayName}」与「${collision.lock.displayName}」同源 · IP ${net.ip}${net.location ? ' (' + net.location + ')' : ''}`
          );
        } else {
          this.pushEvent('blocked', `拦截重复点击：「${user.displayName}」已用完本次机会 · IP ${net.ip}`);
        }
        this.saveDB();
        return {
          ok: false,
          reason: 'ALREADY_PARTICIPATED',
          error: '今夜的圣诞礼遇已为你开启，每位贵宾仅限参与一次，可在「我的卡包」重温凭证',
          existingDraw: this.getEffectiveDrawForCurrentUser()
        };
      }

      const getEffectiveWeight = (p) => {
        if (this.db.consumeStock && p.stock > 0 && p.weight === p.maxStock) return p.stock;
        return Math.max(0, Number(p.weight) || 0);
      };
      const totalWeight = eligible.reduce((s, p) => s + getEffectiveWeight(p), 0);
      let roll = Math.random() * totalWeight;
      let chosen = eligible[eligible.length - 1];
      for (let i = 0; i < eligible.length; i++) {
        roll -= getEffectiveWeight(eligible[i]);
        if (roll <= 0) { chosen = eligible[i]; break; }
      }

      if (this.db.consumeStock && chosen.stock > 0) chosen.stock -= 1;

      const now = Date.now();
      const serial = `#NOEL-${String(this.db.draws.length + 1).padStart(4, '0')}`;
      const record = {
        id: `draw_${now}_${Math.random().toString(36).slice(2, 6)}`,
        serial,
        account: user.account,
        displayName: user.displayName,
        ip: net.ip,
        ipMasked: net.ipMasked,
        ipHash: net.ipHash,
        ipLocation: net.location || '',
        deviceId: net.deviceId,
        prizeId: chosen.id,
        prizeName: chosen.name,
        shortName: chosen.shortName || chosen.name,
        prizeImage: chosen.image,
        tier: chosen.tier,
        kind: chosen.kind || 'redpacket',
        amount: Number(chosen.amount) || 0,
        desc: chosen.desc || '',
        claimNote: chosen.claimNote || '请截图凭此卡券向我本人联系领取',
        fortune: pickFortune(),
        timestamp: now,
        timeStr: formatTime(new Date(now))
      };

      user.hasDrawn = true;
      user.drawId = record.id;
      user.drawnAt = now;
      user.ip = net.ip;
      user.ipMasked = net.ipMasked;
      user.ipHash = net.ipHash;
      if (net.location) user.ipLocation = net.location;
      user.deviceId = net.deviceId;

      if (net.ipHash) {
        this.db.claimedIps[net.ipHash] = {
          ip: net.ip,
          ipMasked: net.ipMasked,
          account: user.account,
          displayName: user.displayName,
          drawId: record.id,
          claimedAt: now
        };
      }
      if (net.deviceId) {
        this.db.claimedDevices[net.deviceId] = {
          account: user.account,
          displayName: user.displayName,
          drawId: record.id,
          claimedAt: now
        };
      }

      this.db.draws.unshift(record);
      const evType = (chosen.tier === 'MYSTERY' || chosen.tier === 'SSR') ? 'rare' : 'draw';
      this.pushEvent(
        evType,
        `宾客「${user.displayName}」抽中 [${chosen.tier}] ${chosen.name} · IP ${net.ip}${net.location ? ' (' + net.location + ')' : ''}`,
        { account: user.account, tier: chosen.tier, ip: net.ip }
      );
      this.saveDB();

      return { ok: true, chosen, record };
    }

    // =========================================================================
    // Admin Mutations (Cloud-First with Local Fallback)
    // =========================================================================
    async resetUserChance(account) {
      if (this.hasSupabaseConfig()) {
        return await this.runCloudAdminAction('reset_user', { account });
      }
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return { ok: false, error: '未找到该宾客' };
      if (user.drawId) {
        const idx = this.db.draws.findIndex((d) => d.id === user.drawId);
        if (idx !== -1) {
          const old = this.db.draws[idx];
          const prize = this.db.prizes.find((p) => p.id === old.prizeId);
          if (prize && prize.stock >= 0 && prize.maxStock > 0 && prize.stock < prize.maxStock) prize.stock += 1;
          this.db.draws.splice(idx, 1);
        }
      }
      if (user.ipHash && this.db.claimedIps[user.ipHash]?.account === account) delete this.db.claimedIps[user.ipHash];
      if (user.deviceId && this.db.claimedDevices[user.deviceId]?.account === account) delete this.db.claimedDevices[user.deviceId];
      user.hasDrawn = false;
      user.drawId = null;
      delete user.drawnAt;
      this.pushEvent('admin', `主理人为「${user.displayName}」重赋资格并释放其 IP 绑定`);
      this.saveDB();
      return { ok: true };
    }

    async unblockIpForUser(account) {
      if (this.hasSupabaseConfig()) {
        return await this.runCloudAdminAction('unblock_ip', { account });
      }
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return { ok: false, error: '未找到该宾客' };
      if (user.ipHash && this.db.claimedIps[user.ipHash]) delete this.db.claimedIps[user.ipHash];
      if (user.deviceId && this.db.claimedDevices[user.deviceId]) delete this.db.claimedDevices[user.deviceId];
      this.pushEvent('admin', `主理人已释放 IP ${user.ip || ''} 的限制`);
      this.saveDB();
      return { ok: true };
    }

    async deleteUser(account) {
      if (this.hasSupabaseConfig()) {
        return await this.runCloudAdminAction('delete_user', { account });
      }
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return { ok: false, error: '未找到该宾客' };
      if (user.drawId) this.db.draws = this.db.draws.filter((d) => d.id !== user.drawId);
      if (user.ipHash && this.db.claimedIps[user.ipHash]?.account === account) delete this.db.claimedIps[user.ipHash];
      if (user.deviceId && this.db.claimedDevices[user.deviceId]?.account === account) delete this.db.claimedDevices[user.deviceId];
      delete this.db.users[account];
      this.pushEvent('admin', `主理人移除了「${user.displayName}」档案`);
      this.saveDB();
      return { ok: true };
    }

    // Manual verification delete: releases won prize stock back to pool + unblocks IP/device + deletes record
    async verifiedDeleteUser(account, options = {}) {
      const releasePrize = options.releasePrize !== false;
      const reason = String(options.reason || '').trim();
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return { ok: false, error: '未找到该宾客记录' };

      const existingDraw = user.drawId
        ? this.db.draws.find((d) => d.id === user.drawId)
        : this.db.draws.find((d) => d.account === account);
      const prizeObj = existingDraw ? this.db.prizes.find((p) => p.id === existingDraw.prizeId) : null;
      const beforeStock = prizeObj ? prizeObj.stock : null;
      const prizeName = existingDraw ? existingDraw.prizeName : '';

      if (this.hasSupabaseConfig()) {
        // Step 1: If guest won a prize and releasePrize is enabled, call reset_user first
        // so live Supabase atomically restores +1 prize stock & releases IP/device lock (zero SQL migration needed!)
        if (releasePrize && (user.hasDrawn || existingDraw)) {
          const resetRes = await this.runCloudAdminAction('reset_user', { account });
          if (!resetRes || !resetRes.ok) {
            return { ok: false, error: (resetRes && resetRes.error) || '释放奖品库存失败，已中止删除' };
          }
        }
        // Step 2: Delete guest archive from cloud
        const delRes = await this.runCloudAdminAction('delete_user', { account, releasePrize: false, reason });
        if (!delRes || !delRes.ok) {
          return { ok: false, error: (delRes && delRes.error) || '删除宾客档案失败' };
        }
        const updatedPrize = existingDraw ? this.db.prizes.find((p) => p.id === existingDraw.prizeId) : null;
        return {
          ok: true,
          releasedPrize: Boolean(releasePrize && existingDraw),
          prizeName,
          beforeStock,
          afterStock: updatedPrize ? updatedPrize.stock : beforeStock
        };
      }

      // Local-only fallback
      let released = false;
      let afterStock = beforeStock;
      if (existingDraw) {
        if (releasePrize && prizeObj && prizeObj.stock >= 0 && prizeObj.maxStock > 0 && prizeObj.stock < prizeObj.maxStock) {
          prizeObj.stock += 1;
          released = true;
          afterStock = prizeObj.stock;
        }
        this.db.draws = this.db.draws.filter((d) => d.id !== existingDraw.id && d.account !== account);
      }
      if (user.ipHash && this.db.claimedIps[user.ipHash]?.account === account) delete this.db.claimedIps[user.ipHash];
      if (user.deviceId && this.db.claimedDevices[user.deviceId]?.account === account) delete this.db.claimedDevices[user.deviceId];
      delete this.db.users[account];
      const reasonSuffix = reason ? `（核验备注：${reason}）` : '';
      this.pushEvent(
        'admin',
        released
          ? `主理人人工核验删除「${user.displayName}」记录，已释放 1 份「${prizeName}」回奖池${reasonSuffix}`
          : `主理人人工核验删除「${user.displayName}」档案${reasonSuffix}`
      );
      this.saveDB();
      return { ok: true, releasedPrize: released, prizeName, beforeStock, afterStock };
    }

    async updateSettings({ prizes, consumeStock, ipLockEnabled }) {
      if (this.hasSupabaseConfig()) {
        return await this.runCloudAdminAction('update_settings', { prizes, consumeStock, ipLockEnabled });
      }
      this.db = this.loadDB();
      if (Array.isArray(prizes) && prizes.length >= 2) this.db.prizes = deepClone(prizes);
      if (typeof consumeStock === 'boolean') this.db.consumeStock = consumeStock;
      if (typeof ipLockEnabled === 'boolean') this.db.ipLockEnabled = ipLockEnabled;
      this.pushEvent('admin', '主理人更新了奖池配置与静默防重策略');
      this.saveDB();
      return { ok: true };
    }

    async restoreAllStock() {
      if (this.hasSupabaseConfig()) {
        return await this.runCloudAdminAction('restore_stock');
      }
      this.db = this.loadDB();
      this.db.prizes.forEach((p) => {
        const def = DEFAULT_PRIZES.find((d) => d.id === p.id);
        const target = p.maxStock > 0 ? p.maxStock : (def ? def.maxStock : p.stock);
        if (target > 0) {
          p.maxStock = target;
          p.stock = target;
        }
      });
      this.pushEvent('admin', '主理人补满了全部 20 份奖品库存');
      this.saveDB();
      return { ok: true };
    }

    async clearAllRecords() {
      if (this.hasSupabaseConfig()) {
        return await this.runCloudAdminAction('clear_all');
      }
      this.db = this.loadDB();
      this.db.users = {};
      this.db.draws = [];
      this.db.claimedIps = {};
      this.db.claimedDevices = {};
      this.db.events = [];
      this.db.blockedAttempts = 0;
      this.db.ipBlockedAttempts = 0;
      this.db.cardDownloads = 0;
      this.db.prizes.forEach((p) => {
        const def = DEFAULT_PRIZES.find((d) => d.id === p.id);
        const target = p.maxStock > 0 ? p.maxStock : (def ? def.maxStock : p.stock);
        if (target > 0) {
          p.maxStock = target;
          p.stock = target;
        }
      });
      this.pushEvent('admin', '主理人已清空全部监控档案并恢复 20 份库存');
      this.saveDB();
      return { ok: true };
    }

    async seedDemoAnalyticsData() {
      if (this.hasSupabaseConfig()) {
        const res = await this.runCloudAdminAction('seed_demo');
        if (!res.ok) return res;
        return { ok: true, added: res.added || 0 };
      }
      this.db = this.loadDB();
      const samples = [
        ['林星河', '114.242.18.41', '中国 · 北京', 'SSR'],
        ['苏晚晴', '183.192.64.22', '中国 · 上海', 'SR'],
        ['陈屿白', '113.88.210.17', '中国 · 深圳', 'N'],
        ['温知夏', '125.118.42.93', '中国 · 杭州', 'R'],
        ['陆景明', '118.114.91.55', '中国 · 成都', 'N'],
        ['沈清欢', '112.97.45.108', '中国 · 广州', 'MYSTERY'],
        ['顾时安', '221.226.19.77', '中国 · 南京', 'N'],
        ['周子瑜', '117.136.38.64', '中国 · 武汉', 'R'],
        ['许嘉言', '123.151.72.14', '中国 · 天津', 'SR'],
        ['宋南乔', '223.104.51.88', '中国 · 苏州', 'N'],
        ['江逾白', '111.196.24.39', '中国 · 北京', 'R'],
        ['夏听风', '101.81.142.66', '中国 · 上海', 'N']
      ];

      const now = Date.now();
      let added = 0;
      samples.forEach(([name, ip, loc, tier], idx) => {
        const key = normalizeNameKey(name);
        if (this.db.users[key]) return;
        const prize = this.db.prizes.find((p) => p.tier === tier);
        if (!prize || (this.db.consumeStock && prize.stock === 0)) return;
        if (this.db.consumeStock && prize.stock > 0) prize.stock -= 1;

        const ts = now - (samples.length - idx) * 16 * 60 * 1000;
        const timeStr = formatTime(new Date(ts));
        const ipHash = 'demo_ip_' + idx;
        const serial = `#NOEL-${String(this.db.draws.length + 1).padStart(4, '0')}`;
        const rec = {
          id: `draw_${ts}_${idx}`,
          serial,
          account: key,
          displayName: name,
          ip,
          ipMasked: Noel.maskIp(ip),
          ipHash,
          ipLocation: loc,
          deviceId: 'demo_dev_' + idx,
          prizeId: prize.id,
          prizeName: prize.name,
          shortName: prize.shortName || prize.name,
          prizeImage: prize.image,
          tier: prize.tier,
          kind: prize.kind,
          amount: Number(prize.amount) || 0,
          desc: prize.desc,
          claimNote: prize.claimNote,
          fortune: pickFortune(),
          timestamp: ts,
          timeStr
        };

        this.db.users[key] = {
          account: key,
          displayName: name,
          ip,
          ipMasked: Noel.maskIp(ip),
          ipHash,
          ipLocation: loc,
          deviceId: rec.deviceId,
          firstLoginAt: ts - 30000,
          firstLoginStr: formatTime(new Date(ts - 30000)),
          lastLoginAt: ts,
          lastLoginStr: timeStr,
          hasDrawn: true,
          drawId: rec.id,
          drawnAt: ts,
          blockedHits: idx === 2 ? 1 : 0
        };
        this.db.claimedIps[ipHash] = { ip, ipMasked: rec.ipMasked, account: key, displayName: name, drawId: rec.id, claimedAt: ts };
        this.db.draws.unshift(rec);
        this.db.events.push({
          id: `ev_demo_${idx}`,
          type: (tier === 'MYSTERY' || tier === 'SSR') ? 'rare' : 'draw',
          message: `宾客「${name}」抽中 [${tier}] ${prize.name} · IP ${ip} (${loc})`,
          meta: { account: key, ip },
          timestamp: ts,
          timeStr
        });

        if (idx === 2) {
          this.db.blockedAttempts += 1;
          this.db.ipBlockedAttempts += 1;
          this.db.events.push({
            id: `ev_demo_blk`,
            type: 'ip_block',
            message: `静默拦截小号：同 IP ${ip} (${loc}) 试图换名重抽，原已由「${name}」参与`,
            meta: { ip },
            timestamp: ts + 90000,
            timeStr: formatTime(new Date(ts + 90000))
          });
        }
        added++;
      });

      this.db.draws.sort((a, b) => b.timestamp - a.timestamp);
      this.db.events.sort((a, b) => b.timestamp - a.timestamp);
      this.saveDB();
      return { ok: true, added };
    }

    exportBackupJson() { return JSON.stringify(this.db, null, 2); }

    importBackupJson(rawText) {
      const parsed = JSON.parse(rawText);
      if (!parsed || !Array.isArray(parsed.prizes) || typeof parsed.users !== 'object' || !Array.isArray(parsed.draws)) {
        throw new Error('备份文件格式不正确');
      }
      const currentHash = this.db.ownerKeyHash;
      const currentUrl = this.db.supabaseUrl;
      const currentKey = this.db.supabaseAnonKey;
      this.db = Object.assign(createDefaultDB(), parsed);
      if (!this.db.ownerKeyHash) this.db.ownerKeyHash = currentHash;
      if (!this.db.supabaseUrl) this.db.supabaseUrl = currentUrl;
      if (!this.db.supabaseAnonKey) this.db.supabaseAnonKey = currentKey;
      this.pushEvent('admin', '主理人已导入历史 JSON 监控备份');
      this.saveDB();
    }

    getAnalytics() {
      const usersList = Object.values(this.db.users).sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0));
      const draws = this.db.draws;
      const totalUsers = usersList.length;
      const drawnUsers = usersList.filter((u) => u.hasDrawn).length;
      const participationRate = totalUsers > 0 ? Math.round((drawnUsers / totalUsers) * 100) : 0;

      const tierCounts = { MYSTERY: 0, SSR: 0, SR: 0, R: 0, N: 0 };
      const prizeWinMap = {};
      const uniqueIpSet = new Set();
      let totalPayoutRmb = 0;
      let mysteryWinner = null;

      draws.forEach((d) => {
        if (tierCounts[d.tier] !== undefined) tierCounts[d.tier] += 1;
        prizeWinMap[d.prizeId] = (prizeWinMap[d.prizeId] || 0) + 1;
        if (d.ipHash) uniqueIpSet.add(d.ipHash);
        if (d.amount > 0) totalPayoutRmb += Number(d.amount);
        if (d.tier === 'MYSTERY' && !mysteryWinner) mysteryWinner = d.displayName;
      });

      const eligible = this.getEligiblePrizes();
      const getW = (p) => (this.db.consumeStock && p.stock > 0 && p.weight === p.maxStock ? p.stock : Math.max(0, Number(p.weight) || 0));
      const totalWeight = eligible.reduce((s, p) => s + getW(p), 0);

      const prizeStats = this.db.prizes.map((p) => {
        const wonCount = prizeWinMap[p.id] || 0;
        const active = !(this.db.consumeStock && p.stock === 0);
        const theoreticalPct = active && totalWeight > 0 ? (getW(p) / totalWeight) * 100 : 0;
        const actualPct = draws.length > 0 ? (wonCount / draws.length) * 100 : 0;
        return { ...p, wonCount, theoreticalPct, actualPct };
      });

      const now = new Date();
      const hourlyBuckets = [];
      for (let i = 7; i >= 0; i--) {
        const dt = new Date(now.getTime() - i * 3600000);
        const h = dt.getHours();
        const label = `${String(h).padStart(2, '0')}:00`;
        const dayKey = `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}-${h}`;
        hourlyBuckets.push({ dayKey, label, count: 0 });
      }
      const bucketMap = {};
      hourlyBuckets.forEach((b) => { bucketMap[b.dayKey] = b; });
      draws.forEach((d) => {
        const dt = new Date(d.timestamp);
        const key = `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}-${dt.getHours()}`;
        if (bucketMap[key]) bucketMap[key].count += 1;
      });

      const stockTotals = this.getStockTotals();

      return {
        totalUsers,
        drawnUsers,
        participationRate,
        totalDraws: draws.length,
        uniqueIpsCount: uniqueIpSet.size,
        emperorHits: tierCounts.MYSTERY + tierCounts.SSR,
        feiqiuHits: tierCounts.N,
        totalPayoutRmb: Math.round(totalPayoutRmb * 100) / 100,
        mysteryWinner,
        blockedAttempts: this.db.blockedAttempts || 0,
        ipBlockedAttempts: this.db.ipBlockedAttempts || 0,
        cardDownloads: this.db.cardDownloads || 0,
        tierCounts,
        prizeStats,
        hourlyBuckets,
        usersList,
        draws,
        events: this.db.events || [],
        stockTotals,
        cloudConnected: this.hasSupabaseConfig(),
        cloudLastSyncedAt: this.cloudState.lastSyncedAt,
        cloudError: this.cloudState.error
      };
    }
  }

  Noel.TIERS = TIERS;
  Noel.FORTUNES = FORTUNES;
  Noel.DEFAULT_PRIZES = DEFAULT_PRIZES;
  Noel.deepClone = deepClone;
  Noel.formatTime = formatTime;
  Noel.pickFortune = pickFortune;
  Noel.store = new NoelStore();
})(window);
