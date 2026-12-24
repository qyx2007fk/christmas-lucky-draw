/* ==========================================================================
   NOËL ATELIER · Presets, Rarity Metadata, Holiday Fortunes & Persistence
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const STORAGE_KEY = 'noel_atelier_state_v1';

  const TIERS = {
    SSR: {
      code: 'SSR',
      label: 'SSR · 圣诞奇迹',
      short: 'SSR',
      badgeClass: 'tier-ssr',
      wheelBg: ['#7e5213', '#5c390b'],
      accent: '#ffcf5c'
    },
    SR: {
      code: 'SR',
      label: 'SR · 鎏金挚礼',
      short: 'SR',
      badgeClass: 'tier-sr',
      wheelBg: ['#8e1a2b', '#6d1220'],
      accent: '#ff6b81'
    },
    R: {
      code: 'R',
      label: 'R · 暖冬心意',
      short: 'R',
      badgeClass: 'tier-r',
      wheelBg: ['#195d46', '#104433'],
      accent: '#5fd6b0'
    },
    N: {
      code: 'N',
      label: 'N · 平安小确幸',
      short: 'N',
      badgeClass: 'tier-n',
      wheelBg: ['#173652', '#10273e'],
      accent: '#8fc5eb'
    }
  };

  const FORTUNES = [
    '雪落无声，所有温柔与惊喜都在奔赴你的路上。',
    '愿你在这个冬夜，被壁炉的暖光与最爱的人紧紧环抱。',
    '铃儿响叮当，今年所有的未完待续都将迎来圆满回响。',
    '把一整年的小确幸折进圣诞袜，明天醒来满是星光。',
    '极光划破长夜之时，你许下的心愿正在悄然发芽。',
    '圣诞老人偷偷记下了你的善良，所以派这份好运先一步到达。',
    '愿热红酒的香气与初雪的清冽，陪你奔赴滚烫的新一年。',
    '平安夜的钟声敲响，烦恼清零，快乐与好运翻倍续费。',
    '此刻飘落的每一片雪花，都是宇宙写给你的限定情书。',
    '无论山海多远，星光终会指引你遇见最闪耀的奇迹。',
    '愿你眼底常有星辰，手边常有热茶，心底永远住着圣诞节的童话。',
    '今夜风雪正好，宜许愿、宜重逢、宜把最珍贵的礼物收入囊中。'
  ];

  const PRESETS = [
    {
      id: 'christmas-party',
      name: '圣诞派对标准奖池',
      desc: '经典四阶稀有度礼遇，仪式感拉满',
      isRosterMode: false,
      prizes: [
        { id: 'p1', emoji: '🌌', name: '圣诞终极神秘大奖', tier: 'SSR', weight: 3, stock: 1, maxStock: 1, desc: '今夜最璀璨的星雪奇迹 · 头等尊享礼遇' },
        { id: 'p2', emoji: '📸', name: '复古拍立得套装', tier: 'SR', weight: 7, stock: 2, maxStock: 2, desc: '定格冬日暖光与挚友笑颜的胶片礼盒' },
        { id: 'p3', emoji: '🎧', name: '静谧冬日降噪耳机', tier: 'SR', weight: 8, stock: 2, maxStock: 2, desc: '隔绝喧嚣，独享平安夜八音盒乐章' },
        { id: 'p4', emoji: '🍷', name: '北欧香料热红酒礼盒', tier: 'R', weight: 14, stock: 5, maxStock: 5, desc: '肉桂、甜橙与丁香交织的圣诞微醺仪式' },
        { id: 'p5', emoji: '🕯️', name: '雪松壁炉香薰蜡烛', tier: 'R', weight: 16, stock: 6, maxStock: 6, desc: '点亮一室松针与焦糖苹果的冬日暖意' },
        { id: 'p6', emoji: '🦌', name: '圣诞围巾麋鹿玩偶', tier: 'R', weight: 16, stock: 8, maxStock: 8, desc: '软绒绒的驯鹿伙伴，守护你的每一个冬夜' },
        { id: 'p7', emoji: '☕', name: '暖心热可可兑换券', tier: 'N', weight: 18, stock: -1, maxStock: -1, desc: '漂浮着棉花糖的浓郁热可可一杯' },
        { id: 'p8', emoji: '🍪', name: '手作圣诞姜饼礼袋', tier: 'N', weight: 18, stock: -1, maxStock: -1, desc: '带着蜂蜜与黄油香气的星形姜饼曲奇' }
      ]
    },
    {
      id: 'annual-gala',
      name: '公司年会 · 狂欢盛典',
      desc: '数码大奖、带薪年假与红包雨',
      isRosterMode: false,
      prizes: [
        { id: 'g1', emoji: '📱', name: '旗舰智能手机 / 平板', tier: 'SSR', weight: 2, stock: 1, maxStock: 1, desc: '年会特等奖 · 全场瞩目的幸运锦鲤' },
        { id: 'g2', emoji: '🎮', name: '次世代掌机礼盒', tier: 'SR', weight: 6, stock: 2, maxStock: 2, desc: '假期宅家必备快乐源泉' },
        { id: 'g3', emoji: '🏖️', name: '额外带薪年假 2 天', tier: 'SR', weight: 8, stock: 3, maxStock: 3, desc: '打工人最梦寐以求的自由通行证' },
        { id: 'g4', emoji: '🧧', name: '888 元圣诞现金红包', tier: 'R', weight: 14, stock: 5, maxStock: 5, desc: '实实在在的冬日财运加持' },
        { id: 'g5', emoji: '⌨️', name: '定制客制化机械键盘', tier: 'R', weight: 16, stock: 5, maxStock: 5, desc: '敲击自带雪落般清脆手感的生产力神器' },
        { id: 'g6', emoji: '🎟️', name: '双人 IMAX 电影套票', tier: 'R', weight: 18, stock: 10, maxStock: 10, desc: '贺岁档大片任选，附赠焦糖爆米花' },
        { id: 'g7', emoji: '🧋', name: '团队下午茶霸王券', tier: 'N', weight: 18, stock: -1, maxStock: -1, desc: '全场任选冬日限定热饮一杯' },
        { id: 'g8', emoji: '🍎', name: '平安果能量补给包', tier: 'N', weight: 18, stock: -1, maxStock: -1, desc: '愿来年零 Bug、准点下班、事事平安' }
      ]
    },
    {
      id: 'couple-sweet',
      name: '情侣 / 挚友暖心盲盒',
      desc: '浪漫约会、许愿特权与甜蜜小互动',
      isRosterMode: false,
      prizes: [
        { id: 'c1', emoji: '🌟', name: '无条件实现一个心愿', tier: 'SSR', weight: 5, stock: 1, maxStock: 1, desc: '圣诞限定超级特权卡，随时生效' },
        { id: 'c2', emoji: '🍽️', name: '烛光圣诞大餐全额买单', tier: 'SR', weight: 12, stock: 2, maxStock: 2, desc: '任选心仪餐厅，仪式感由我承包' },
        { id: 'c3', emoji: '🎡', name: '周末双人短途微旅行', tier: 'SR', weight: 10, stock: 1, maxStock: 1, desc: '挑个晴朗冬日一起去看雪或看海' },
        { id: 'c4', emoji: '💆', name: '30 分钟专属肩颈按摩', tier: 'R', weight: 18, stock: 5, maxStock: 5, desc: '不许偷懒、自带轻音乐的星级手法' },
        { id: 'c5', emoji: '🧹', name: '承包一周洗碗与家务', tier: 'R', weight: 16, stock: 3, maxStock: 3, desc: '躺平追剧免打扰特权体验卡' },
        { id: 'c6', emoji: '🎬', name: '窝在沙发通宵电影夜', tier: 'N', weight: 19, stock: -1, maxStock: -1, desc: '备齐热红酒、毛毯与你的专属片单' },
        { id: 'c7', emoji: '💌', name: '手写一封圣诞情书/长信', tier: 'N', weight: 20, stock: -1, maxStock: -1, desc: '把平日不好意思说的话认真写给你' }
      ]
    },
    {
      id: 'lucky-roster',
      name: '派对抽人 · 幸运星名单',
      desc: '等概率抽取现场幸运嘉宾（支持自定义粘贴名单）',
      isRosterMode: true,
      prizes: [
        { id: 'r1', emoji: '🎅', name: '林星河', tier: 'SR', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' },
        { id: 'r2', emoji: '🦌', name: '苏晚晴', tier: 'SR', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' },
        { id: 'r3', emoji: '⛄', name: '陈屿白', tier: 'R', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' },
        { id: 'r4', emoji: '🎄', name: '温知夏', tier: 'R', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' },
        { id: 'r5', emoji: '🔔', name: '陆景明', tier: 'R', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' },
        { id: 'r6', emoji: '❄️', name: '沈清欢', tier: 'R', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' },
        { id: 'r7', emoji: '🎁', name: '顾时安', tier: 'N', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' },
        { id: 'r8', emoji: '🌟', name: '周子瑜', tier: 'N', weight: 10, stock: 1, maxStock: 1, desc: '今晚的圣诞幸运之星！' }
      ]
    }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultState() {
    const preset = PRESETS[0];
    return {
      activePresetId: preset.id,
      poolName: preset.name,
      isRosterMode: preset.isRosterMode,
      mode: 'wheel', // 'wheel' | 'giftbox'
      prizes: deepClone(preset.prizes),
      pityEnabled: true,
      pityCounter: 0,
      pityThreshold: 10,
      consumeStock: false,
      sfxEnabled: true,
      history: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.prizes) || parsed.prizes.length === 0) {
        return createDefaultState();
      }
      return Object.assign(createDefaultState(), parsed);
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors cleanly
    }
  }

  function pickFortune() {
    return FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  }

  Noel.TIERS = TIERS;
  Noel.PRESETS = PRESETS;
  Noel.FORTUNES = FORTUNES;
  Noel.deepClone = deepClone;
  Noel.createDefaultState = createDefaultState;
  Noel.loadState = loadState;
  Noel.saveState = saveState;
  Noel.pickFortune = pickFortune;
})(window);
