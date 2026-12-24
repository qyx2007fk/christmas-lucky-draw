/* ==========================================================================
   MAISON NOËL · Persistent Auth Ledger, Strict 1-Chance Engine & Analytics
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const DB_KEY = 'maison_noel_db_v2';
  const SESSION_KEY = 'maison_noel_session_v2';

  const TIERS = {
    SSR: {
      code: 'SSR',
      label: 'SSR · 圣夜奇迹',
      short: 'SSR',
      badgeClass: 'tier-ssr',
      wheelBg: ['#6e4612', '#3f2506'],
      accent: '#f7d179'
    },
    SR: {
      code: 'SR',
      label: 'SR · 鎏金臻礼',
      short: 'SR',
      badgeClass: 'tier-sr',
      wheelBg: ['#751627', '#450a16'],
      accent: '#f2788b'
    },
    R: {
      code: 'R',
      label: 'R · 暖冬珍藏',
      short: 'R',
      badgeClass: 'tier-r',
      wheelBg: ['#144c3c', '#0b2d24'],
      accent: '#6edbb8'
    },
    N: {
      code: 'N',
      label: 'N · 平安礼遇',
      short: 'N',
      badgeClass: 'tier-n',
      wheelBg: ['#18354c', '#0e2030'],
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

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeAccount(raw) {
    return String(raw || '').trim().toLowerCase().replace(/\s+/g, '');
  }

  function formatTime(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function pickFortune() {
    return FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  }

  function createDefaultDB() {
    return {
      adminPassword: 'noel2026',
      consumeStock: true,
      sfxEnabled: true,
      poolName: 'MAISON NOËL · 圣夜典藏礼遇',
      prizes: deepClone(DEFAULT_PRIZES),
      users: {},
      draws: []
    };
  }

  class NoelStore {
    constructor() {
      this.db = this.loadDB();
      this.session = this.loadSession();
      this.listeners = [];

      // Keep multi-tab state strictly synchronized so 1-draw-per-person cannot be bypassed
      global.addEventListener('storage', (e) => {
        if (e.key === DB_KEY || e.key === SESSION_KEY) {
          this.db = this.loadDB();
          this.session = this.loadSession();
          this.emit();
        }
      });
    }

    subscribe(fn) {
      this.listeners.push(fn);
    }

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

    saveDB() {
      try {
        localStorage.setItem(DB_KEY, JSON.stringify(this.db));
      } catch (err) {}
      this.emit();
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

    // Guest login: creates or retrieves user keyed by normalized account ID
    loginGuest(displayName, rawAccount) {
      this.db = this.loadDB();
      const name = String(displayName || '').trim();
      const accountKey = normalizeAccount(rawAccount);
      if (!name) return { ok: false, error: '请输入您的尊称或昵称' };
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
          firstLoginAt: now,
          firstLoginStr: nowStr,
          lastLoginAt: now,
          lastLoginStr: nowStr,
          hasDrawn: false,
          drawId: null
        };
        this.db.users[accountKey] = user;
      } else {
        // Keep existing draw record strictly bound to this account
        user.displayName = name;
        user.lastLoginAt = now;
        user.lastLoginStr = nowStr;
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

      return { ok: true, isNew, user, existingDraw };
    }

    loginAdmin(password) {
      this.db = this.loadDB();
      const input = String(password || '').trim();
      if (input !== String(this.db.adminPassword || 'noel2026')) {
        return { ok: false, error: '管理通行密钥不正确（默认密钥：noel2026）' };
      }
      this.saveSession({
        role: 'admin',
        account: 'admin',
        displayName: '圣夜殿堂主理人',
        loginAt: Date.now()
      });
      return { ok: true };
    }

    logout() {
      this.saveSession(null);
    }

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

    // Strict atomic 1-chance-per-person draw execution
    executeDrawForCurrentUser(mode = 'wheel') {
      // Refresh from localStorage first to stop cross-tab double draw
      this.db = this.loadDB();
      if (!this.session || this.session.role !== 'guest') {
        return { ok: false, reason: 'NOT_LOGGED_IN', error: '请先使用宾客通行码登录' };
      }

      const user = this.db.users[this.session.account];
      if (!user) {
        return { ok: false, reason: 'USER_MISSING', error: '账号信息已失效，请重新登录' };
      }

      if (user.hasDrawn) {
        const existingDraw = this.getUserDraw(user.account);
        return {
          ok: false,
          reason: 'ALREADY_DRAWN',
          error: '您已使用过本次圣诞专属抽奖机会，每人仅限抽取一次',
          existingDraw
        };
      }

      const eligible = this.getEligiblePrizes();
      if (eligible.length === 0) {
        return {
          ok: false,
          reason: 'OUT_OF_STOCK',
          error: '奖池所有库存已全部发完，请联系活动管理员补充库存'
        };
      }

      // Snapshot eligible prizes for wheel alignment before stock mutates
      const wheelSnapshot = deepClone(eligible);

      const totalWeight = eligible.reduce((s, p) => s + Math.max(0, Number(p.weight) || 0), 0);
      let roll = Math.random() * totalWeight;
      let chosen = eligible[eligible.length - 1];
      for (let i = 0; i < eligible.length; i++) {
        roll -= Math.max(0, Number(eligible[i].weight) || 0);
        if (roll <= 0) {
          chosen = eligible[i];
          break;
        }
      }

      // Commit stock deduction and user lock immediately
      if (this.db.consumeStock && chosen.stock > 0) {
        chosen.stock -= 1;
      }

      const now = Date.now();
      const serial = `#NOEL-${String(this.db.draws.length + 1).padStart(4, '0')}`;
      const record = {
        id: `draw_${now}_${Math.random().toString(36).slice(2, 6)}`,
        serial,
        account: user.account,
        rawAccount: user.rawAccount || user.account,
        displayName: user.displayName,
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

      user.hasDrawn = true;
      user.drawId = record.id;
      user.drawnAt = now;
      this.db.draws.unshift(record);
      this.saveDB();

      return { ok: true, chosen, record, wheelSnapshot };
    }

    // Admin Operations
    resetUserChance(account) {
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return false;
      if (user.drawId) {
        const oldIdx = this.db.draws.findIndex((d) => d.id === user.drawId);
        if (oldIdx !== -1) {
          const oldDraw = this.db.draws[oldIdx];
          // Restore finite stock if stock consumption is enabled
          const prize = this.db.prizes.find((p) => p.id === oldDraw.prizeId);
          if (prize && prize.stock >= 0 && prize.maxStock > 0 && prize.stock < prize.maxStock) {
            prize.stock += 1;
          }
          this.db.draws.splice(oldIdx, 1);
        }
      }
      user.hasDrawn = false;
      user.drawId = null;
      delete user.drawnAt;
      this.saveDB();
      return true;
    }

    deleteUser(account) {
      this.db = this.loadDB();
      const user = this.db.users[account];
      if (!user) return false;
      if (user.drawId) {
        this.db.draws = this.db.draws.filter((d) => d.id !== user.drawId);
      }
      delete this.db.users[account];
      this.saveDB();
      return true;
    }

    updateSettings({ prizes, consumeStock, adminPassword, poolName }) {
      this.db = this.loadDB();
      if (Array.isArray(prizes) && prizes.length >= 2) {
        this.db.prizes = deepClone(prizes);
      }
      if (typeof consumeStock === 'boolean') {
        this.db.consumeStock = consumeStock;
      }
      if (typeof adminPassword === 'string' && adminPassword.trim().length >= 4) {
        this.db.adminPassword = adminPassword.trim();
      }
      if (typeof poolName === 'string' && poolName.trim()) {
        this.db.poolName = poolName.trim();
      }
      this.saveDB();
    }

    restoreAllStock() {
      this.db = this.loadDB();
      this.db.prizes.forEach((p) => {
        if (p.maxStock > 0) p.stock = p.maxStock;
      });
      this.saveDB();
    }

    clearAllRecords() {
      this.db = this.loadDB();
      this.db.users = {};
      this.db.draws = [];
      this.db.prizes.forEach((p) => {
        if (p.maxStock > 0) p.stock = p.maxStock;
      });
      this.saveDB();
    }

    // Seed realistic Christmas Eve party demo records so host can preview charts instantly
    seedDemoAnalyticsData() {
      this.db = this.loadDB();
      const sampleGuests = [
        ['林星河', 'NOEL-1001'], ['苏晚晴', 'NOEL-1002'], ['陈屿白', 'NOEL-1003'],
        ['温知夏', 'NOEL-1004'], ['陆景明', 'NOEL-1005'], ['沈清欢', 'NOEL-1006'],
        ['顾时安', 'NOEL-1007'], ['周子瑜', 'NOEL-1008'], ['许嘉言', 'NOEL-1009'],
        ['宋南乔', 'NOEL-1010'], ['江逾白', 'NOEL-1011'], ['夏听风', 'NOEL-1012'],
        ['程知远', 'NOEL-1013'], ['白露晞', 'NOEL-1014'], ['叶清弦', 'NOEL-1015'],
        ['唐颂年', 'NOEL-1016'], ['秦岁安', 'NOEL-1017'], ['贺星澜', 'NOEL-1018']
      ];

      const now = Date.now();
      let added = 0;
      sampleGuests.forEach(([name, code], idx) => {
        const key = normalizeAccount(code);
        if (this.db.users[key]) return;
        const ts = now - (sampleGuests.length - idx) * 14 * 60 * 1000 - Math.floor(Math.random() * 4 * 60 * 1000);
        const loginStr = formatTime(new Date(ts));
        const willDraw = idx < 15; // Leave 3 guests as logged-in but pending draw!

        const user = {
          account: key,
          rawAccount: code,
          displayName: name,
          firstLoginAt: ts,
          firstLoginStr: loginStr,
          lastLoginAt: ts,
          lastLoginStr: loginStr,
          hasDrawn: false,
          drawId: null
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
            prizeId: chosen.id,
            prizeName: chosen.name,
            prizeImage: chosen.image,
            tier: chosen.tier,
            desc: chosen.desc,
            fortune: pickFortune(),
            mode: idx % 3 === 0 ? 'giftbox' : 'wheel',
            timestamp: drawTs,
            timeStr: formatTime(new Date(drawTs))
          };
          user.hasDrawn = true;
          user.drawId = rec.id;
          user.drawnAt = drawTs;
          this.db.draws.unshift(rec);
        }
      });

      this.db.draws.sort((a, b) => b.timestamp - a.timestamp);
      this.saveDB();
      return added;
    }

    exportBackupJson() {
      return JSON.stringify(this.db, null, 2);
    }

    importBackupJson(rawText) {
      const parsed = JSON.parse(rawText);
      if (!parsed || !Array.isArray(parsed.prizes) || typeof parsed.users !== 'object' || !Array.isArray(parsed.draws)) {
        throw new Error('无效的备份文件格式');
      }
      this.db = Object.assign(createDefaultDB(), parsed);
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
      draws.forEach((d) => {
        if (tierCounts[d.tier] !== undefined) tierCounts[d.tier] += 1;
        prizeWinMap[d.prizeId] = (prizeWinMap[d.prizeId] || 0) + 1;
      });

      const totalWeight = this.db.prizes.reduce((s, p) => s + Math.max(0, Number(p.weight) || 0), 0);
      const prizeStats = this.db.prizes.map((p) => {
        const wonCount = prizeWinMap[p.id] || 0;
        const theoreticalPct = totalWeight > 0 ? (Math.max(0, Number(p.weight) || 0) / totalWeight) * 100 : 0;
        const actualPct = draws.length > 0 ? (wonCount / draws.length) * 100 : 0;
        return {
          ...p,
          wonCount,
          theoreticalPct,
          actualPct
        };
      });

      // Hourly buckets (last 8 hours leading up to current hour)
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

      // Remaining stock summary
      const hasUnlimited = this.db.prizes.some((p) => p.stock < 0);
      const finiteRemaining = this.db.prizes.reduce((s, p) => s + (p.stock > 0 ? p.stock : 0), 0);

      return {
        totalUsers,
        drawnUsers,
        pendingUsers,
        participationRate,
        totalDraws: draws.length,
        highTierHits: tierCounts.SSR + tierCounts.SR,
        tierCounts,
        prizeStats,
        hourlyBuckets,
        usersList,
        draws,
        hasUnlimited,
        finiteRemaining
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
