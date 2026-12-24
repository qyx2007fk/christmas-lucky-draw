/* ==========================================================================
   MAISON NOËL · Stealth Auth (SHA-256), Strict Same-IP Lock & Supabase Sync
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const DB_KEY = 'maison_noel_sentinel_db_v4';
  const SESSION_KEY = 'maison_noel_sentinel_session_v4';

  // Pre-hashed SHA-256 digest of owner key (zero plaintext secret in repo!)
  const DEFAULT_OWNER_KEY_HASH = '050a117c909727e448e3fc4add8fe09fc364a66f822222fb291a92bd61a50247';

  const TIERS = {
    SSR: {
      code: 'SSR',
      label: 'SSR · 圣夜奇迹',
      short: 'SSR',
      badgeClass: 'tier-ssr',
      wheelBg: ['#6d4512', '#3a2105'],
      accent: '#f7d179'
    },
    SR: {
      code: 'SR',
      label: 'SR · 鎏金臻礼',
      short: 'SR',
      badgeClass: 'tier-sr',
      wheelBg: ['#761527', '#420814'],
      accent: '#f2788b'
    },
    R: {
      code: 'R',
      label: 'R · 暖冬珍藏',
      short: 'R',
      badgeClass: 'tier-r',
      wheelBg: ['#134a3a', '#092a21'],
      accent: '#6edbb8'
    },
    N: {
      code: 'N',
      label: 'N · 平安礼遇',
      short: 'N',
      badgeClass: 'tier-n',
      wheelBg: ['#16344a', '#0c1e2d'],
      accent: '#98c7ea'
    }
  };

  const FORTUNES = [
    '雪落无声，所有温柔与惊喜都在奔赴你的路上。',
    '愿你在这个冬夜，被壁炉的暖光与最爱的人紧紧环抱。',
    '圣夜钟声敲响之时，这一年的每一份期盼都将迎来华丽回响。',
    '把整年的星光折进丝绒礼匣，愿你的新年光芒万丈、喜乐安宁。',
    '极光划破长夜，你许下的心愿正在雪色深处悄然绽放。',
    '圣诞老人偷偷记下了你的温柔与坚持，所以派这份好运先一步到达。',
    '愿香料热红酒的醇暖与初雪的清冽，陪你赴约滚烫的新岁。',
    '此刻飘落的每一片六角雪晶，都是冬夜写给你的限定情书。',
    '愿你眼底常有星辰，手边常有暖茶，心底永远住着圣诞的童话。',
    '今夜风雪正好，宜许愿、宜相逢、宜把最珍贵的奇迹收入囊中。'
  ];

  const DEFAULT_PRIZES = [
    {
      id: 'p1',
      name: '极光圣诞皇冠礼匣',
      tier: 'SSR',
      weight: 3,
      stock: 1,
      maxStock: 1,
      image: './assets/prize-ssr.jpg',
      desc: '今夜最璀璨的星雪奇迹 · 殿堂级神秘圣诞终极大奖'
    },
    {
      id: 'p2',
      name: '鎏金复古拍立得礼盒',
      tier: 'SR',
      weight: 7,
      stock: 3,
      maxStock: 3,
      image: './assets/prize-camera.jpg',
      desc: '象牙皮纹与香槟黄铜，定格冬夜暖光与挚友笑颜'
    },
    {
      id: 'p3',
      name: '星夜殿堂降噪耳机',
      tier: 'SR',
      weight: 8,
      stock: 3,
      maxStock: 3,
      image: './assets/prize-headphones.jpg',
      desc: '祖母绿小牛皮与拉丝鎏金，隔绝喧嚣独享圣夜乐章'
    },
    {
      id: 'p4',
      name: '北欧香料热红酒晶杯组',
      tier: 'R',
      weight: 14,
      stock: 8,
      maxStock: 8,
      image: './assets/prize-wine.jpg',
      desc: '手工切割水晶醒酒器与金边高脚杯，肉桂甜橙微醺之夜'
    },
    {
      id: 'p5',
      name: '雪松浮雕香薰蜡烛',
      tier: 'R',
      weight: 15,
      stock: 10,
      maxStock: 10,
      image: './assets/prize-candle.jpg',
      desc: '翡翠玻璃配古铜雕花盖，点亮松针与壁炉琥珀暖香'
    },
    {
      id: 'p6',
      name: '皇家绒羽麋鹿公仔',
      tier: 'R',
      weight: 15,
      stock: 12,
      maxStock: 12,
      image: './assets/prize-deer.jpg',
      desc: '焦糖丝绒与绯红手工围巾，伴你度过每一个温暖冬夜'
    },
    {
      id: 'p7',
      name: '法式骨瓷热可可礼遇',
      tier: 'N',
      weight: 19,
      stock: -1,
      maxStock: -1,
      image: './assets/prize-cocoa.jpg',
      desc: '描金骨瓷杯盛满丝滑热可可与焦糖烤棉花糖'
    },
    {
      id: 'p8',
      name: '工坊手作鎏金姜饼屋',
      tier: 'N',
      weight: 19,
      stock: -1,
      maxStock: -1,
      image: './assets/prize-gingerbread.jpg',
      desc: '糖霜蕾丝与金箔星点，封存平安夜最甜蜜的童话气息'
    }
  ];

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function normalizeAccount(raw) { return String(raw || '').trim().toLowerCase().replace(/\s+/g, ''); }

  function formatTime(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function pickFortune() { return FORTUNES[Math.floor(Math.random() * FORTUNES.length)]; }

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
      ipLockEnabled: true, // Strictly 1 draw per public IP + device fingerprint!
      sfxEnabled: true,
      supabaseUrl: '',
      supabaseAnonKey: '',
      prizes: deepClone(DEFAULT_PRIZES),
      users: {},
      draws: [],
      claimedIps: {}, // ipHash -> { ip, ipMasked, account, displayName, drawId, claimedAt }
      claimedDevices: {}, // deviceId -> { account, displayName, drawId }
      events: [],
      blockedAttempts: 0,
      ipBlockedAttempts: 0,
      cardDownloads: 0
    };
  }

  class NoelStore {
    constructor() {
      this.db = this.loadDB();
      this.session = this.loadSession();
      this.listeners = [];
      this.failedAdminTries = 0;
      this.adminLockUntil = 0;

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
        return Object.assign(createDefaultDB(), parsed);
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
        type, // 'login' | 'draw' | 'rare' | 'blocked' | 'ip_block' | 'download' | 'admin'
        message,
        meta,
        timestamp: now,
        timeStr: formatTime(new Date(now))
      });
      if (this.db.events.length > 180) this.db.events.length = 180;
    }

    // Optional live Supabase RPC call (when owner configures Supabase URL + publishable key)
    hasSupabaseConfig() {
      return Boolean(this.db.supabaseUrl && this.db.supabaseAnonKey);
    }

    async callSupabaseRpc(fnName, payload) {
      if (!this.hasSupabaseConfig()) return null;
      const base = this.db.supabaseUrl.replace(/\/+$/, '');
      const res = await fetch(`${base}/rest/v1/rpc/${fnName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: this.db.supabaseAnonKey,
          Authorization: `Bearer ${this.db.supabaseAnonKey}`
        },
        body: JSON.stringify(payload || {})
      });
      if (!res.ok) throw new Error(`Supabase RPC HTTP ${res.status}`);
      return await res.json();
    }

    async testSupabaseConnection(url, anonKey) {
      const base = String(url || '').trim().replace(/\/+$/, '');
      const key = String(anonKey || '').trim();
      if (!base || !key) return { ok: false, error: '请同时填写 Project URL 和 Publishable / Anon Key' };
      try {
        const res = await fetch(`${base}/rest/v1/rpc/check_draw_eligibility`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: key,
            Authorization: `Bearer ${key}`
          },
          body: JSON.stringify({ p_account: '__healthcheck__', p_ip_hash: '__healthcheck__' })
        });
        if (!res.ok) {
          return { ok: false, error: `连接返回 HTTP ${res.status}，请确认已执行 supabase-schema.sql` };
        }
        return { ok: true };
      } catch (err) {
        return { ok: false, error: '无法连接 Supabase，请检查 URL 或网络环境' };
      }
    }

    async saveSupabaseConfig(url, anonKey) {
      this.db = this.loadDB();
      this.db.supabaseUrl = String(url || '').trim().replace(/\/+$/, '');
      this.db.supabaseAnonKey = String(anonKey || '').trim();
      this.pushEvent('admin', this.db.supabaseUrl ? '主理人已启用 Supabase 云端同步配置' : '主理人已断开 Supabase 云端配置');
      this.saveDB();
    }

    async pullSupabaseSnapshotToLocal() {
      if (!this.hasSupabaseConfig()) return { ok: false, error: '未配置 Supabase' };
      try {
        const snap = await this.callSupabaseRpc('sentinel_get_snapshot', {
          p_owner_key_hash: this.db.ownerKeyHash
        });
        if (!snap || !snap.ok) return { ok: false, error: '云端鉴权未通过或函数未部署' };

        this.db = this.loadDB();
        const existingIds = new Set(this.db.draws.map((d) => d.serial + d.account));
        (snap.draws || []).forEach((cd) => {
          const sig = cd.serial + cd.account;
          if (!existingIds.has(sig)) {
            const ts = new Date(cd.created_at).getTime() || Date.now();
            const rec = {
              id: cd.id,
              serial: cd.serial,
              account: cd.account,
              rawAccount: cd.raw_account,
              displayName: cd.display_name,
              ip: cd.ip_masked,
              ipMasked: cd.ip_masked,
              ipHash: cd.ip_hash,
              ipLocation: cd.ip_location || '',
              deviceId: cd.device_id || '',
              prizeId: cd.prize_id,
              prizeName: cd.prize_name,
              prizeImage: cd.prize_image,
              tier: cd.tier,
              desc: '',
              fortune: cd.fortune,
              mode: cd.mode || 'wish',
              timestamp: ts,
              timeStr: formatTime(new Date(ts))
            };
            this.db.draws.push(rec);
            if (!this.db.users[cd.account]) {
              this.db.users[cd.account] = {
                account: cd.account,
                rawAccount: cd.raw_account,
                displayName: cd.display_name,
                ip: cd.ip_masked,
                ipMasked: cd.ip_masked,
                ipHash: cd.ip_hash,
                ipLocation: cd.ip_location || '',
                deviceId: cd.device_id || '',
                firstLoginAt: ts,
                firstLoginStr: rec.timeStr,
                lastLoginAt: ts,
                lastLoginStr: rec.timeStr,
                hasDrawn: true,
                drawId: cd.id,
                blockedHits: 0
              };
            }
            if (cd.ip_hash) {
              this.db.claimedIps[cd.ip_hash] = {
                ip: cd.ip_masked,
                ipMasked: cd.ip_masked,
                account: cd.account,
                displayName: cd.display_name,
                drawId: cd.id,
                claimedAt: ts
              };
            }
          }
        });
        this.db.draws.sort((a, b) => b.timestamp - a.timestamp);
        this.saveDB();
        return { ok: true, count: (snap.draws || []).length };
      } catch (err) {
        return { ok: false, error: err.message || '同步失败' };
      }
    }

    // Check if current IP or device already completed a draw under ANY other account
    checkIpCollisionForAccount(accountKey, netInfo) {
      if (!this.db.ipLockEnabled) return null;
      if (!netInfo) return null;

      if (netInfo.ipHash && this.db.claimedIps[netInfo.ipHash]) {
        const lock = this.db.claimedIps[netInfo.ipHash];
        if (lock.account !== accountKey) {
          return { type: 'IP', lock };
        }
      }
      if (netInfo.deviceId && this.db.claimedDevices[netInfo.deviceId]) {
        const lock = this.db.claimedDevices[netInfo.deviceId];
        if (lock.account !== accountKey) {
          return { type: 'DEVICE', lock };
        }
      }
      return null;
    }

    async loginGuest(displayName, rawAccount) {
      const net = await Noel.ipGuard.ensureReady();
      this.db = this.loadDB();
      const name = String(displayName || '').trim();
      const accountKey = normalizeAccount(rawAccount);
      if (!name) return { ok: false, error: '请填写您的尊称或姓名' };
      if (accountKey.length < 2) return { ok: false, error: '请输入有效的手机号、工号或专属通行码（至少 2 位）' };

      const now = Date.now();
      const nowStr = formatTime(new Date(now));
      let user = this.db.users[accountKey];
      let isNew = false;

      if (!user) {
        isNew = true;
        user = {
          account: accountKey,
          rawAccount: String(rawAccount).trim(),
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
        this.pushEvent('login', `新贵宾「${name}」(${user.rawAccount}) 入场 · IP ${net.ipMasked}${net.location ? ' · ' + net.location : ''}`, { account: accountKey, ip: net.ip });
      } else {
        user.displayName = name;
        user.ip = net.ip;
        user.ipMasked = net.ipMasked;
        user.ipHash = net.ipHash;
        if (net.location) user.ipLocation = net.location;
        user.deviceId = net.deviceId;
        user.lastLoginAt = now;
        user.lastLoginStr = nowStr;
        this.pushEvent('login', `贵宾「${name}」(${user.rawAccount}) 再次入场 · IP ${net.ipMasked}`, { account: accountKey, ip: net.ip });
      }

      // Check whether this IP/device is already locked by another account (for immediate UI warning & telemetry)
      const ipCollision = !user.hasDrawn ? this.checkIpCollisionForAccount(accountKey, net) : null;
      if (ipCollision) {
        user.blockedHits = (user.blockedHits || 0) + 1;
        this.db.blockedAttempts = (this.db.blockedAttempts || 0) + 1;
        this.db.ipBlockedAttempts = (this.db.ipBlockedAttempts || 0) + 1;
        const reasonTag = ipCollision.type === 'IP' ? `同 IP (${net.ipMasked})` : '同设备指纹';
        this.pushEvent(
          'ip_block',
          `IP防刷预警：新账号「${name}」(${user.rawAccount}) 命中${reasonTag}限制（已由「${ipCollision.lock.displayName}」抽奖），已自动锁定`,
          { account: accountKey, ip: net.ip, originalAccount: ipCollision.lock.account }
        );
      }

      this.saveDB();
      this.saveSession({
        role: 'guest',
        account: accountKey,
        displayName: user.displayName,
        loginAt: now
      });

      const existingDraw = user.drawId
        ? this.db.draws.find((d) => d.id === user.drawId) || null
        : null;

      return { ok: true, isNew, user, existingDraw, ipCollision, net };
    }

    async loginOwner(passphrase) {
      this.db = this.loadDB();
      const now = Date.now();
      if (now < this.adminLockUntil) {
        const waitSec = Math.ceil((this.adminLockUntil - now) / 1000);
        return { ok: false, error: `密钥连续错误过多，请 ${waitSec} 秒后再试` };
      }

      const candidateHash = await hashKey(passphrase);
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
      this.pushEvent('admin', '主理人已通过 SHA-256 鉴权进入 NOËL SENTINEL 监控台');
      this.saveDB();
      this.saveSession({
        role: 'owner',
        account: 'owner',
        displayName: '殿堂主理人',
        loginAt: now
      });
      return { ok: true };
    }

    async rotateOwnerKey(newSecret) {
      const trimmed = String(newSecret || '').trim();
      if (trimmed.length < 6) return { ok: false, error: '新主理人密钥至少需 6 位字符' };
      this.db = this.loadDB();
      this.db.ownerKeyHash = await hashKey(trimmed);
      this.pushEvent('admin', '主理人已更新 SHA-256 加密密钥');
      this.saveDB();
      return { ok: true };
    }

    logout() { this.saveSession(null); }

    getCurrentUser() {
      if (!this.session || this.session.role !== 'guest') return null;
      return this.db.users[this.session.account] || null;
    }

    getUserDraw(account) {
      const user = this.db.users[account];
      if (!user || !user.drawId) return null;
      return this.db.draws.find((d) => d.id === user.drawId) || null;
    }

    getEligiblePrizes() {
      return this.db.prizes.filter((p) => {
        const w = Math.max(0, Number(p.weight) || 0);
        if (w <= 0) return false;
        if (this.db.consumeStock && p.stock === 0) return false;
        return true;
      });
    }

    recordCardDownload(record) {
      this.db = this.loadDB();
      this.db.cardDownloads = (this.db.cardDownloads || 0) + 1;
      this.pushEvent('download', `贵宾「${record.displayName}」下载了「${record.prizeName}」鎏金凭证 (${record.serial})`);
      this.saveDB();
    }

    // Strict 3-layer Anti-Multi-Account Atomic Draw Execution (Account + Real Public IP + Device Fingerprint + Optional Supabase Cloud)
    async executeDrawForCurrentUser(mode = 'wish') {
      const net = await Noel.ipGuard.ensureReady();
      this.db = this.loadDB();

      if (!this.session || this.session.role !== 'guest') {
        return { ok: false, reason: 'NOT_LOGGED_IN', error: '请先凭请柬通行码登录' };
      }

      const user = this.db.users[this.session.account];
      if (!user) {
        return { ok: false, reason: 'USER_MISSING', error: '会话已失效，请重新登录' };
      }

      // Layer 1: Same Account Check
      if (user.hasDrawn) {
        user.blockedHits = (user.blockedHits || 0) + 1;
        this.db.blockedAttempts = (this.db.blockedAttempts || 0) + 1;
        this.pushEvent('blocked', `拦截重复抽奖：账号「${user.displayName}」(${user.rawAccount}) 已用完 1 次机会 · IP ${net.ipMasked}`);
        this.saveDB();
        return {
          ok: false,
          reason: 'ALREADY_DRAWN',
          error: '您已使用过本次圣夜专属祈愿机会，每人严格限抽 1 次',
          existingDraw: this.getUserDraw(user.account)
        };
      }

      // Layer 2: Same Public IP & Same Device Fingerprint Anti-Multi-Account Check!
      const collision = this.checkIpCollisionForAccount(user.account, net);
      if (collision) {
        user.blockedHits = (user.blockedHits || 0) + 1;
        this.db.blockedAttempts = (this.db.blockedAttempts || 0) + 1;
        this.db.ipBlockedAttempts = (this.db.ipBlockedAttempts || 0) + 1;
        const reasonTag = collision.type === 'IP' ? `同 IP (${net.ipMasked})` : '同设备指纹';
        this.pushEvent(
          'ip_block',
          `IP防刷拦截：「${user.displayName}」(${user.rawAccount}) 试图换号重抽，检测到${reasonTag}已由「${collision.lock.displayName}」使用`,
          { account: user.account, ip: net.ip, originalAccount: collision.lock.account }
        );
        this.saveDB();
        return {
          ok: false,
          reason: 'IP_ALREADY_DRAWN',
          error: `防刷保护已拦截：当前网络 IP (${net.ipMasked}) 已由账号「${collision.lock.displayName}」完成过抽奖，同一 IP 严格仅限抽取 1 次！`,
          collision
        };
      }

      // Optional Layer 3: Global Cloud Check via Supabase RPC (when configured)
      if (this.hasSupabaseConfig() && this.db.ipLockEnabled) {
        try {
          const cloudCheck = await this.callSupabaseRpc('check_draw_eligibility', {
            p_account: user.account,
            p_ip_hash: net.ipHash
          });
          if (cloudCheck && cloudCheck.eligible === false) {
            user.blockedHits = (user.blockedHits || 0) + 1;
            this.db.blockedAttempts = (this.db.blockedAttempts || 0) + 1;
            this.db.ipBlockedAttempts = (this.db.ipBlockedAttempts || 0) + 1;
            this.pushEvent('ip_block', `云端防刷拦截：「${user.displayName}」在全网 Supabase 库中命中同 IP / 同账号限制 (${net.ipMasked})`);
            this.saveDB();
            return {
              ok: false,
              reason: cloudCheck.reason || 'IP_ALREADY_DRAWN',
              error: `云端防刷拦截：当前 IP (${net.ipMasked}) 已参与过本次全网抽奖，同一 IP 严格限抽 1 次！`
            };
          }
        } catch (err) {
          // Graceful fallback to local guard if network hiccups
        }
      }

      const eligible = this.getEligiblePrizes();
      if (eligible.length === 0) {
        return { ok: false, reason: 'OUT_OF_STOCK', error: '奖池所有典藏礼遇已全部派发完毕' };
      }

      const wheelSnapshot = deepClone(eligible);
      const totalWeight = eligible.reduce((s, p) => s + Math.max(0, Number(p.weight) || 0), 0);
      let roll = Math.random() * totalWeight;
      let chosen = eligible[eligible.length - 1];
      for (let i = 0; i < eligible.length; i++) {
        roll -= Math.max(0, Number(eligible[i].weight) || 0);
        if (roll <= 0) { chosen = eligible[i]; break; }
      }

      if (this.db.consumeStock && chosen.stock > 0) chosen.stock -= 1;

      const now = Date.now();
      const serial = `#NOEL-${String(this.db.draws.length + 1).padStart(4, '0')}`;
      const record = {
        id: `draw_${now}_${Math.random().toString(36).slice(2, 6)}`,
        serial,
        account: user.account,
        rawAccount: user.rawAccount || user.account,
        displayName: user.displayName,
        ip: net.ip,
        ipMasked: net.ipMasked,
        ipHash: net.ipHash,
        ipLocation: net.location || '',
        deviceId: net.deviceId,
        prizeId: chosen.id,
        prizeName: chosen.name,
        prizeImage: chosen.image || './assets/prize-ssr.jpg',
        tier: chosen.tier || 'N',
        desc: chosen.desc || '',
        fortune: pickFortune(),
        mode,
        timestamp: now,
        timeStr: formatTime(new Date(now))
      };

      // Atomically commit account lock + IP lock + device lock BEFORE animation starts!
      user.hasDrawn = true;
      user.drawId = record.id;
      user.drawnAt = now;
      user.ip = net.ip;
      user.ipMasked = net.ipMasked;
      user.ipHash = net.ipHash;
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
      const evType = (chosen.tier === 'SSR' || chosen.tier === 'SR') ? 'rare' : 'draw';
      const modeName = mode === 'giftbox' ? '丝绒秘匣' : mode === 'wheel' ? '鎏金星盘' : '星穹流星祈愿';
      this.pushEvent(
        evType,
        `贵宾「${user.displayName}」(${net.ipMasked}) 经${modeName}抽中 [${chosen.tier}] ${chosen.name} (${serial})`,
        { account: user.account, tier: chosen.tier, ip: net.ip }
      );
      this.saveDB();

      // Fire-and-forget cloud sync to Supabase if configured
      if (this.hasSupabaseConfig()) {
        this.callSupabaseRpc('record_christmas_draw', {
          p_serial: record.serial,
          p_account: record.account,
          p_raw_account: record.rawAccount,
          p_display_name: record.displayName,
          p_ip_hash: record.ipHash,
          p_ip_masked: record.ipMasked,
          p_ip_location: record.ipLocation,
          p_device_id: record.deviceId,
          p_prize_id: record.prizeId,
          p_prize_name: record.prizeName,
          p_prize_image: record.prizeImage,
          p_tier: record.tier,
          p_fortune: record.fortune,
          p_mode: record.mode
        }).catch(() => {});
      }

      return { ok: true, chosen, record, wheelSnapshot };
    }

    // Owner Console Operations
    resetUserChance(account) {
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return false;
      if (user.drawId) {
        const oldIdx = this.db.draws.findIndex((d) => d.id === user.drawId);
        if (oldIdx !== -1) {
          const oldDraw = this.db.draws[oldIdx];
          const prize = this.db.prizes.find((p) => p.id === oldDraw.prizeId);
          if (prize && prize.stock >= 0 && prize.maxStock > 0 && prize.stock < prize.maxStock) {
            prize.stock += 1;
          }
          this.db.draws.splice(oldIdx, 1);
        }
      }
      if (user.ipHash && this.db.claimedIps[user.ipHash]?.account === account) {
        delete this.db.claimedIps[user.ipHash];
      }
      if (user.deviceId && this.db.claimedDevices[user.deviceId]?.account === account) {
        delete this.db.claimedDevices[user.deviceId];
      }
      user.hasDrawn = false;
      user.drawId = null;
      delete user.drawnAt;
      this.pushEvent('admin', `主理人为贵宾「${user.displayName}」重赋资格并释放其 IP 绑定`);
      this.saveDB();
      return true;
    }

    unblockIpForUser(account) {
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return false;
      if (user.ipHash && this.db.claimedIps[user.ipHash]) {
        delete this.db.claimedIps[user.ipHash];
      }
      if (user.deviceId && this.db.claimedDevices[user.deviceId]) {
        delete this.db.claimedDevices[user.deviceId];
      }
      this.pushEvent('admin', `主理人已解封 IP ${user.ipMasked || ''}，该网络下其他新账号可参与抽奖`);
      this.saveDB();
      return true;
    }

    deleteUser(account) {
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return false;
      if (user.drawId) this.db.draws = this.db.draws.filter((d) => d.id !== user.drawId);
      if (user.ipHash && this.db.claimedIps[user.ipHash]?.account === account) delete this.db.claimedIps[user.ipHash];
      if (user.deviceId && this.db.claimedDevices[user.deviceId]?.account === account) delete this.db.claimedDevices[user.deviceId];
      delete this.db.users[account];
      this.pushEvent('admin', `主理人移除了贵宾「${user.displayName}」档案`);
      this.saveDB();
      return true;
    }

    updateSettings({ prizes, consumeStock, ipLockEnabled }) {
      this.db = this.loadDB();
      if (Array.isArray(prizes) && prizes.length >= 2) this.db.prizes = deepClone(prizes);
      if (typeof consumeStock === 'boolean') this.db.consumeStock = consumeStock;
      if (typeof ipLockEnabled === 'boolean') this.db.ipLockEnabled = ipLockEnabled;
      this.pushEvent('admin', `主理人更新了配置（同IP限抽：${this.db.ipLockEnabled ? '开启' : '关闭'}）`);
      this.saveDB();
    }

    restoreAllStock() {
      this.db = this.loadDB();
      this.db.prizes.forEach((p) => { if (p.maxStock > 0) p.stock = p.maxStock; });
      this.pushEvent('admin', '主理人补满了所有有限珍品库存');
      this.saveDB();
    }

    clearAllRecords() {
      this.db = this.loadDB();
      this.db.users = {};
      this.db.draws = [];
      this.db.claimedIps = {};
      this.db.claimedDevices = {};
      this.db.events = [];
      this.db.blockedAttempts = 0;
      this.db.ipBlockedAttempts = 0;
      this.db.cardDownloads = 0;
      this.db.prizes.forEach((p) => { if (p.maxStock > 0) p.stock = p.maxStock; });
      this.pushEvent('admin', '主理人已清空全部监控档案、IP锁并重置库存');
      this.saveDB();
    }

    seedDemoAnalyticsData() {
      this.db = this.loadDB();
      const sampleGuests = [
        ['林星河', 'VIP-1001', '114.242.18.41', '北京'], ['苏晚晴', 'VIP-1002', '183.192.64.22', '上海'],
        ['陈屿白', 'VIP-1003', '113.88.210.17', '深圳'], ['温知夏', 'VIP-1004', '125.118.42.93', '杭州'],
        ['陆景明', 'VIP-1005', '118.114.91.55', '成都'], ['沈清欢', 'VIP-1006', '112.97.45.108', '广州'],
        ['顾时安', 'VIP-1007', '221.226.19.77', '南京'], ['周子瑜', 'VIP-1008', '117.136.38.64', '武汉'],
        ['许嘉言', 'VIP-1009', '123.151.72.14', '天津'], ['宋南乔', 'VIP-1010', '223.104.51.88', '苏州'],
        ['江逾白', 'VIP-1011', '111.196.24.39', '北京'], ['夏听风', 'VIP-1012', '101.81.142.66', '上海'],
        ['程知远', 'VIP-1013', '182.138.90.12', '重庆'], ['白露晞', 'VIP-1014', '116.25.88.104', '深圳'],
        ['叶清弦', 'VIP-1015', '115.204.73.51', '杭州'], ['唐颂年', 'VIP-1016', '218.205.61.99', '西安'],
        ['秦岁安', 'VIP-1017', '120.236.44.83', '广州'], ['贺星澜', 'VIP-1018', '180.168.29.71', '上海']
      ];

      const now = Date.now();
      let added = 0;
      sampleGuests.forEach(([name, code, fakeIp, city], idx) => {
        const key = normalizeAccount(code);
        if (this.db.users[key]) return;
        const ts = now - (sampleGuests.length - idx) * 19 * 60 * 1000 - Math.floor(Math.random() * 5 * 60 * 1000);
        const loginStr = formatTime(new Date(ts));
        const willDraw = idx < 15;
        const ipMasked = Noel.maskIp(fakeIp);
        const ipHash = 'demo_ip_' + idx;

        const user = {
          account: key,
          rawAccount: code,
          displayName: name,
          ip: fakeIp,
          ipMasked,
          ipHash,
          ipLocation: `中国 · ${city}`,
          deviceId: 'demo_dev_' + idx,
          firstLoginAt: ts,
          firstLoginStr: loginStr,
          lastLoginAt: ts,
          lastLoginStr: loginStr,
          hasDrawn: false,
          drawId: null,
          blockedHits: idx === 2 || idx === 6 ? 1 : 0
        };
        this.db.users[key] = user;
        added++;

        if (willDraw) {
          const eligible = this.getEligiblePrizes();
          if (eligible.length === 0) return;
          const totalW = eligible.reduce((s, p) => s + Math.max(0, Number(p.weight) || 0), 0);
          let r = Math.random() * totalW;
          let chosen = eligible[eligible.length - 1];
          for (let i = 0; i < eligible.length; i++) {
            r -= Math.max(0, Number(eligible[i].weight) || 0);
            if (r <= 0) { chosen = eligible[i]; break; }
          }
          if (this.db.consumeStock && chosen.stock > 0) chosen.stock -= 1;

          const drawTs = ts + 45 * 1000;
          const serial = `#NOEL-${String(this.db.draws.length + 1).padStart(4, '0')}`;
          const rec = {
            id: `draw_${drawTs}_${idx}`,
            serial,
            account: key,
            rawAccount: code,
            displayName: name,
            ip: fakeIp,
            ipMasked,
            ipHash,
            ipLocation: `中国 · ${city}`,
            deviceId: user.deviceId,
            prizeId: chosen.id,
            prizeName: chosen.name,
            prizeImage: chosen.image,
            tier: chosen.tier,
            desc: chosen.desc,
            fortune: pickFortune(),
            mode: idx % 3 === 0 ? 'giftbox' : idx % 3 === 1 ? 'wheel' : 'wish',
            timestamp: drawTs,
            timeStr: formatTime(new Date(drawTs))
          };
          user.hasDrawn = true;
          user.drawId = rec.id;
          user.drawnAt = drawTs;
          this.db.claimedIps[ipHash] = { ip: fakeIp, ipMasked, account: key, displayName: name, drawId: rec.id, claimedAt: drawTs };
          this.db.draws.unshift(rec);

          this.db.events.push({
            id: `ev_demo_${idx}`,
            type: (chosen.tier === 'SSR' || chosen.tier === 'SR') ? 'rare' : 'draw',
            message: `贵宾「${name}」(${ipMasked} · ${city}) 抽中 [${chosen.tier}] ${chosen.name} (${serial})`,
            meta: { account: key, tier: chosen.tier, ip: fakeIp },
            timestamp: drawTs,
            timeStr: rec.timeStr
          });

          if (user.blockedHits > 0) {
            this.db.blockedAttempts += 1;
            this.db.ipBlockedAttempts += 1;
            this.db.events.push({
              id: `ev_ipblk_${idx}`,
              type: 'ip_block',
              message: `IP防刷拦截：同 IP (${ipMasked} · ${city}) 试图换小号重抽，原已由「${name}」使用`,
              meta: { account: key, ip: fakeIp },
              timestamp: drawTs + 140000,
              timeStr: formatTime(new Date(drawTs + 140000))
            });
          }
        }
      });

      this.db.draws.sort((a, b) => b.timestamp - a.timestamp);
      this.db.events.sort((a, b) => b.timestamp - a.timestamp);
      this.saveDB();
      return added;
    }

    exportBackupJson() { return JSON.stringify(this.db, null, 2); }

    importBackupJson(rawText) {
      const parsed = JSON.parse(rawText);
      if (!parsed || !Array.isArray(parsed.prizes) || typeof parsed.users !== 'object' || !Array.isArray(parsed.draws)) {
        throw new Error('备份文件格式不正确');
      }
      const currentHash = this.db.ownerKeyHash;
      this.db = Object.assign(createDefaultDB(), parsed);
      if (!this.db.ownerKeyHash) this.db.ownerKeyHash = currentHash;
      this.pushEvent('admin', '主理人成功导入 JSON 监控备份');
      this.saveDB();
    }

    getAnalytics() {
      const usersList = Object.values(this.db.users).sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0));
      const draws = this.db.draws;
      const totalUsers = usersList.length;
      const drawnUsers = usersList.filter((u) => u.hasDrawn).length;
      const pendingUsers = totalUsers - drawnUsers;
      const participationRate = totalUsers > 0 ? Math.round((drawnUsers / totalUsers) * 100) : 0;

      const tierCounts = { SSR: 0, SR: 0, R: 0, N: 0 };
      const prizeWinMap = {};
      const uniqueIpSet = new Set();

      draws.forEach((d) => {
        if (tierCounts[d.tier] !== undefined) tierCounts[d.tier] += 1;
        prizeWinMap[d.prizeId] = (prizeWinMap[d.prizeId] || 0) + 1;
        if (d.ipHash) uniqueIpSet.add(d.ipHash);
      });

      const totalWeight = this.db.prizes.reduce((s, p) => s + Math.max(0, Number(p.weight) || 0), 0);
      const prizeStats = this.db.prizes.map((p) => {
        const wonCount = prizeWinMap[p.id] || 0;
        const theoreticalPct = totalWeight > 0 ? (Math.max(0, Number(p.weight) || 0) / totalWeight) * 100 : 0;
        const actualPct = draws.length > 0 ? (wonCount / draws.length) * 100 : 0;
        const lowStock = this.db.consumeStock && p.stock >= 0 && p.stock <= 1;
        return { ...p, wonCount, theoreticalPct, actualPct, lowStock };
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

      const finiteRemaining = this.db.prizes.reduce((s, p) => s + (p.stock > 0 ? p.stock : 0), 0);
      const lowStockAlerts = prizeStats.filter((p) => p.lowStock);

      return {
        totalUsers,
        drawnUsers,
        pendingUsers,
        participationRate,
        totalDraws: draws.length,
        uniqueIpsCount: uniqueIpSet.size,
        highTierHits: tierCounts.SSR + tierCounts.SR,
        blockedAttempts: this.db.blockedAttempts || 0,
        ipBlockedAttempts: this.db.ipBlockedAttempts || 0,
        cardDownloads: this.db.cardDownloads || 0,
        tierCounts,
        prizeStats,
        hourlyBuckets,
        usersList,
        draws,
        events: this.db.events || [],
        finiteRemaining,
        lowStockAlerts,
        cloudConnected: this.hasSupabaseConfig()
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
