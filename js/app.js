/* ==========================================================================
   NOËL ATELIER · Main Application Controller
   Draw Engine (Weights, Pity, Stock), UI Rendering, Studio Drawer & Shortcuts
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  document.addEventListener('DOMContentLoaded', () => {
    const state = Noel.loadState();
    let isDrawing = false;
    let currentRecord = null;
    let currentMultiRecords = [];
    let draftPrizes = [];
    let draftPresetId = state.activePresetId;
    let draftPoolName = state.poolName;
    let draftIsRosterMode = state.isRosterMode;

    // DOM Elements
    const el = {
      fairyLights: document.getElementById('fairyLights'),
      northStarTrigger: document.getElementById('northStarTrigger'),
      countdownLabel: document.getElementById('countdownLabel'),
      countdownTime: document.getElementById('countdownTime'),

      btnMusic: document.getElementById('btnMusic'),
      musicIcon: document.getElementById('musicIcon'),
      musicText: document.getElementById('musicText'),
      btnSfx: document.getElementById('btnSfx'),
      sfxIcon: document.getElementById('sfxIcon'),
      btnHistory: document.getElementById('btnHistory'),
      historyBadge: document.getElementById('historyBadge'),
      btnSettings: document.getElementById('btnSettings'),

      tabWheel: document.getElementById('tabWheel'),
      tabGiftbox: document.getElementById('tabGiftbox'),
      panelWheel: document.getElementById('panelWheel'),
      panelGiftbox: document.getElementById('panelGiftbox'),
      activePoolPill: document.getElementById('activePoolPill'),
      activePoolName: document.getElementById('activePoolName'),
      poolModeSubtitle: document.getElementById('poolModeSubtitle'),

      wheelCanvas: document.getElementById('wheelCanvas'),
      wheelCenterBtn: document.getElementById('wheelCenterBtn'),
      giftboxGrid: document.getElementById('giftboxGrid'),
      btnReshuffleBoxes: document.getElementById('btnReshuffleBoxes'),

      pityBarWrap: document.getElementById('pityBarWrap'),
      pityCountText: document.getElementById('pityCountText'),
      pityProgress: document.getElementById('pityProgress'),
      pityFill: document.getElementById('pityFill'),

      playerNameInput: document.getElementById('playerNameInput'),
      btnDrawSingle: document.getElementById('btnDrawSingle'),
      btnDrawFive: document.getElementById('btnDrawFive'),

      statTotalDraws: document.getElementById('statTotalDraws'),
      statRareHits: document.getElementById('statRareHits'),
      statRemainingStock: document.getElementById('statRemainingStock'),
      prizeShowcaseList: document.getElementById('prizeShowcaseList'),
      recentWinnersList: document.getElementById('recentWinnersList'),
      btnQuickEditPool: document.getElementById('btnQuickEditPool'),
      btnOpenHistoryLink: document.getElementById('btnOpenHistoryLink'),

      revealModal: document.getElementById('revealModal'),
      revealDialog: document.getElementById('revealDialog'),
      btnCloseReveal: document.getElementById('btnCloseReveal'),
      singleRevealView: document.getElementById('singleRevealView'),
      multiRevealView: document.getElementById('multiRevealView'),
      foilCard: document.getElementById('foilCard'),
      revealTierPill: document.getElementById('revealTierPill'),
      revealSerial: document.getElementById('revealSerial'),
      revealEmoji: document.getElementById('revealEmoji'),
      revealWinnerLine: document.getElementById('revealWinnerLine'),
      revealTitle: document.getElementById('revealTitle'),
      revealDesc: document.getElementById('revealDesc'),
      revealFortune: document.getElementById('revealFortune'),
      btnDrawAgain: document.getElementById('btnDrawAgain'),
      btnDownloadCard: document.getElementById('btnDownloadCard'),
      btnCopyResult: document.getElementById('btnCopyResult'),
      multiCardsGrid: document.getElementById('multiCardsGrid'),
      multiTitle: document.getElementById('multiTitle'),
      btnMultiAgain: document.getElementById('btnMultiAgain'),
      btnCopyMulti: document.getElementById('btnCopyMulti'),
      btnCloseMulti: document.getElementById('btnCloseMulti'),

      settingsDrawer: document.getElementById('settingsDrawer'),
      btnCloseSettings: document.getElementById('btnCloseSettings'),
      presetGrid: document.getElementById('presetGrid'),
      togglePity: document.getElementById('togglePity'),
      toggleConsumeStock: document.getElementById('toggleConsumeStock'),
      btnToggleBatchBox: document.getElementById('btnToggleBatchBox'),
      batchBox: document.getElementById('batchBox'),
      batchTextarea: document.getElementById('batchTextarea'),
      btnImportAsRoster: document.getElementById('btnImportAsRoster'),
      btnImportAsPrizes: document.getElementById('btnImportAsPrizes'),
      btnRestoreStock: document.getElementById('btnRestoreStock'),
      btnAddPrize: document.getElementById('btnAddPrize'),
      prizeEditorList: document.getElementById('prizeEditorList'),
      btnResetAll: document.getElementById('btnResetAll'),
      btnSaveSettings: document.getElementById('btnSaveSettings'),

      historyDrawer: document.getElementById('historyDrawer'),
      btnCloseHistory: document.getElementById('btnCloseHistory'),
      historySummaryBar: document.getElementById('historySummaryBar'),
      fullHistoryList: document.getElementById('fullHistoryList'),
      btnClearHistory: document.getElementById('btnClearHistory'),
      btnExportCsv: document.getElementById('btnExportCsv'),
      btnCopyAllHistory: document.getElementById('btnCopyAllHistory'),

      toastStack: document.getElementById('toastStack')
    };

    // Initialize Engines
    const atmosphere = new Noel.AtmosphereEngine(
      document.getElementById('atmosphereCanvas'),
      document.getElementById('celebrationCanvas')
    );
    const wheel = new Noel.GildedWheel(el.wheelCanvas);
    const giftWall = new Noel.GiftBoxWall(el.giftboxGrid, (slotIdx) => {
      if (isDrawing) return;
      triggerSingleDraw({ giftSlot: slotIdx });
    });

    Noel.audio.setSfxEnabled(state.sfxEnabled);

    // -----------------------------------------------------------------------
    // Helper Utilities
    // -----------------------------------------------------------------------
    function showToast(msg) {
      const item = document.createElement('div');
      item.className = 'toast-item';
      item.textContent = msg;
      el.toastStack.appendChild(item);
      setTimeout(() => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(-6px)';
        item.style.transition = 'opacity 0.25s, transform 0.25s';
        setTimeout(() => item.remove(), 260);
      }, 2400);
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatTime(date = new Date()) {
      const pad = (n) => String(n).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }

    function copyText(text, okMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
      } else {
        fallbackCopy(text, okMsg);
      }
    }

    function fallbackCopy(text, okMsg) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(okMsg);
      } catch (e) {
        showToast('复制失败，请手动选中复制');
      }
      ta.remove();
    }

    // -----------------------------------------------------------------------
    // Overhead Fairy String Lights & Christmas Eve Live Countdown
    // -----------------------------------------------------------------------
    function buildFairyLights() {
      const count = Math.max(14, Math.min(34, Math.floor(window.innerWidth / 48)));
      const classes = ['warm', 'crimson', 'warm', 'emerald'];
      el.fairyLights.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const bulb = document.createElement('span');
        bulb.className = `fairy-bulb ${classes[i % classes.length]}`;
        bulb.style.setProperty('--dur', `${2.2 + (i % 4) * 0.65}s`);
        bulb.style.setProperty('--delay', `${(i * 0.23) % 2.4}s`);
        el.fairyLights.appendChild(bulb);
      }
    }

    function updateChristmasCountdown() {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth(); // 11 = Dec
      const day = now.getDate();

      if (month === 11 && day === 25) {
        el.countdownLabel.textContent = '🎄 圣诞快乐 · Merry Christmas!';
        el.countdownTime.textContent = '奇迹进行中';
        return;
      }

      let target = new Date(year, 11, 25, 0, 0, 0);
      if (now >= target) {
        target = new Date(year + 1, 11, 25, 0, 0, 0);
      }

      const diff = Math.max(0, target - now);
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const pad = (n) => String(n).padStart(2, '0');

      if (days === 0) {
        el.countdownLabel.textContent = '✨ 平安夜 · 距圣诞钟声';
        el.countdownTime.textContent = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
      } else {
        el.countdownLabel.textContent = '❄️ 距下个圣诞节';
        el.countdownTime.textContent = `${days}天 ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
      }
    }

    // -----------------------------------------------------------------------
    // Core Probability, Inventory & Pity Draw Engine
    // -----------------------------------------------------------------------
    function getEligiblePrizes() {
      return state.prizes.filter((p) => {
        const w = Math.max(0, Number(p.weight) || 0);
        if (w <= 0) return false;
        if (state.consumeStock && p.stock === 0) return false;
        return true;
      });
    }

    function pickOnePrize() {
      const eligible = getEligiblePrizes();
      if (eligible.length === 0) return null;

      let pool = eligible;
      let triggeredPity = false;

      // Apply 10-draw SR+ pity guarantee if enabled and SR/SSR prizes exist
      if (state.pityEnabled && !state.isRosterMode && state.pityCounter >= state.pityThreshold - 1) {
        const highTier = eligible.filter((p) => p.tier === 'SSR' || p.tier === 'SR');
        if (highTier.length > 0) {
          pool = highTier;
          triggeredPity = true;
        }
      }

      const totalWeight = pool.reduce((sum, p) => sum + Math.max(0, Number(p.weight) || 0), 0);
      let roll = Math.random() * totalWeight;
      let chosen = pool[pool.length - 1];

      for (let i = 0; i < pool.length; i++) {
        roll -= Math.max(0, Number(pool[i].weight) || 0);
        if (roll <= 0) {
          chosen = pool[i];
          break;
        }
      }

      // Consume stock if rule enabled and finite stock
      if (state.consumeStock && chosen.stock > 0) {
        chosen.stock -= 1;
      }

      // Update pity counter
      if (state.pityEnabled && !state.isRosterMode) {
        if (chosen.tier === 'SSR' || chosen.tier === 'SR') {
          state.pityCounter = 0;
        } else {
          state.pityCounter += 1;
        }
      }

      const serialNum = String(state.history.length + 1).padStart(3, '0');
      const playerName = el.playerNameInput.value.trim();
      const record = {
        id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        serial: `#NOEL-${serialNum}`,
        prizeId: chosen.id,
        prizeName: chosen.name,
        emoji: chosen.emoji || '🎁',
        tier: chosen.tier || 'N',
        desc: chosen.desc || '',
        fortune: Noel.pickFortune(),
        playerName,
        triggeredPity,
        timeStr: formatTime(new Date())
      };

      state.history.unshift(record);
      Noel.saveState(state);

      return { chosen, record };
    }

    // -----------------------------------------------------------------------
    // UI Sync & Rendering
    // -----------------------------------------------------------------------
    function setControlsLocked(locked) {
      isDrawing = locked;
      el.wheelCenterBtn.disabled = locked;
      el.btnDrawSingle.disabled = locked;
      el.btnDrawFive.disabled = locked;
    }

    function syncAudioButtons() {
      el.btnSfx.classList.toggle('active-on', state.sfxEnabled);
      el.sfxIcon.textContent = state.sfxEnabled ? '🔔' : '🔕';

      const playing = Noel.audio.musicPlaying;
      el.btnMusic.classList.toggle('active-on', playing);
      el.musicIcon.textContent = playing ? '🎶' : '🎵';
      el.musicText.textContent = playing ? '演奏中' : '八音盒';
    }

    function syncModeUI() {
      const isWheel = state.mode === 'wheel';
      el.tabWheel.classList.toggle('active', isWheel);
      el.tabWheel.setAttribute('aria-selected', String(isWheel));
      el.tabGiftbox.classList.toggle('active', !isWheel);
      el.tabGiftbox.setAttribute('aria-selected', String(!isWheel));
      el.panelWheel.classList.toggle('active', isWheel);
      el.panelGiftbox.classList.toggle('active', !isWheel);
    }

    function renderStatsAndPity() {
      const total = state.history.length;
      const rareHits = state.history.filter((h) => h.tier === 'SSR' || h.tier === 'SR').length;

      el.statTotalDraws.textContent = String(total);
      el.statRareHits.textContent = String(rareHits);
      el.historyBadge.textContent = String(total);

      // Remaining stock calculation
      if (!state.consumeStock) {
        el.statRemainingStock.textContent = '∞';
      } else {
        const hasUnlimited = state.prizes.some((p) => p.stock < 0);
        if (hasUnlimited) {
          el.statRemainingStock.textContent = '∞';
        } else {
          const sum = state.prizes.reduce((acc, p) => acc + Math.max(0, Number(p.stock) || 0), 0);
          el.statRemainingStock.textContent = String(sum);
        }
      }

      // Pity meter
      const showPity = state.pityEnabled && !state.isRosterMode;
      el.pityBarWrap.classList.toggle('hidden-bar', !showPity);
      if (showPity) {
        const pct = Math.min(100, (state.pityCounter / state.pityThreshold) * 100);
        el.pityCountText.textContent = `${state.pityCounter} / ${state.pityThreshold}`;
        el.pityFill.style.width = `${pct}%`;
        el.pityProgress.setAttribute('aria-valuenow', String(state.pityCounter));
      }
    }

    function renderPrizeShowcase() {
      el.activePoolName.textContent = state.poolName;
      el.poolModeSubtitle.textContent = state.isRosterMode
        ? '名单抽人模式 · 等概率随机抽取'
        : state.consumeStock
          ? '有限库存模式 · 抽完自动移出奖池'
          : '实时公示概率 · 可在奖池工坊自由定制';

      const eligible = getEligiblePrizes();
      const totalWeight = eligible.reduce((sum, p) => sum + Math.max(0, Number(p.weight) || 0), 0);

      // Update wheel with eligible prizes (or full list if depleted so wheel still looks rich)
      wheel.setPrizes(eligible.length > 0 ? eligible : state.prizes);

      el.prizeShowcaseList.innerHTML = '';
      state.prizes.forEach((p) => {
        const tier = Noel.TIERS[p.tier] || Noel.TIERS.N;
        const depleted = state.consumeStock && p.stock === 0;
        const w = Math.max(0, Number(p.weight) || 0);
        const prob = !depleted && totalWeight > 0 ? ((w / totalWeight) * 100).toFixed(1) : '0.0';
        const stockStr = state.consumeStock
          ? (p.stock < 0 ? '余量 ∞' : `余 ${p.stock} 份`)
          : '不限量';

        const row = document.createElement('div');
        row.className = `prize-row${depleted ? ' depleted' : ''}`;
        row.innerHTML = `
          <div class="prize-row-icon">${escapeHtml(p.emoji || '🎁')}</div>
          <div class="prize-row-info">
            <div class="prize-row-top">
              <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
              <span class="prize-row-name">${escapeHtml(p.name)}</span>
            </div>
            <div class="prize-row-meta">
              <span>${stockStr}</span>
              <span>·</span>
              <span>${escapeHtml(p.desc || '圣诞特别礼遇')}</span>
            </div>
          </div>
          <div class="prize-row-prob">${prob}%</div>
        `;
        el.prizeShowcaseList.appendChild(row);
      });
    }

    function renderRecentWinners() {
      if (state.history.length === 0) {
        el.recentWinnersList.innerHTML = `<div class="empty-note">夜雪初降，按下抽奖按钮开启今晚第一份圣诞奇迹 ❄️</div>`;
        return;
      }

      el.recentWinnersList.innerHTML = '';
      state.history.slice(0, 6).forEach((rec) => {
        const tier = Noel.TIERS[rec.tier] || Noel.TIERS.N;
        const item = document.createElement('div');
        item.className = 'recent-item';
        item.title = '点击重温贺卡与祝福';
        const who = rec.playerName ? `${escapeHtml(rec.playerName)} 抽中 ` : '';
        item.innerHTML = `
          <span class="recent-emoji">${escapeHtml(rec.emoji)}</span>
          <div class="recent-body">
            <div class="recent-main">${who}<strong>${escapeHtml(rec.prizeName)}</strong></div>
            <div class="recent-time">${rec.serial} · ${rec.timeStr.slice(11)}</div>
          </div>
          <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
        `;
        item.addEventListener('click', () => openSingleReveal(rec, false));
        el.recentWinnersList.appendChild(item);
      });
    }

    function renderAll() {
      syncModeUI();
      syncAudioButtons();
      renderStatsAndPity();
      renderPrizeShowcase();
      renderRecentWinners();
    }

    // -----------------------------------------------------------------------
    // Draw Flows (Single & 5x Multi-Draw)
    // -----------------------------------------------------------------------
    function triggerSingleDraw(options = {}) {
      if (isDrawing) return;
      const eligible = getEligiblePrizes();
      if (eligible.length === 0) {
        showToast('🎁 当前奖池库存已全部抽完！请在「奖池工坊」补满库存或切换奖池');
        openSettingsDrawer();
        return;
      }

      setControlsLocked(true);

      // Snapshot wheel sector list BEFORE pickOnePrize mutates stock
      const wheelItems = eligible.slice();
      wheel.setPrizes(wheelItems);

      const outcome = pickOnePrize();
      if (!outcome) {
        setControlsLocked(false);
        return;
      }

      const { chosen, record } = outcome;
      const finishReveal = () => {
        setControlsLocked(false);
        renderStatsAndPity();
        renderPrizeShowcase();
        renderRecentWinners();
        openSingleReveal(record, true);
      };

      if (state.mode === 'wheel') {
        const idx = Math.max(0, wheelItems.findIndex((p) => p.id === chosen.id));
        wheel.spinTo(idx, () => {
          setTimeout(finishReveal, 280);
        });
      } else if (typeof options.giftSlot === 'number') {
        giftWall.openSlot(options.giftSlot, chosen, () => {
          setTimeout(finishReveal, 260);
        });
      } else {
        giftWall.runSpotlightDraw(chosen, () => {
          setTimeout(finishReveal, 260);
        });
      }
    }

    function triggerFiveDraw() {
      if (isDrawing) return;
      const eligible = getEligiblePrizes();
      if (eligible.length === 0) {
        showToast('🎁 当前奖池库存已抽完，请补满库存后再试');
        openSettingsDrawer();
        return;
      }

      setControlsLocked(true);
      const records = [];
      for (let i = 0; i < 5; i++) {
        const outcome = pickOnePrize();
        if (!outcome) break;
        records.push(outcome.record);
      }

      if (records.length === 0) {
        setControlsLocked(false);
        return;
      }

      // Quick festive musical shimmer anticipation before revealing all 5 cards
      Noel.audio.playSleighBells(0.8);
      if (state.mode === 'giftbox') {
        giftWall.reshuffle();
      }

      setTimeout(() => {
        setControlsLocked(false);
        renderStatsAndPity();
        renderPrizeShowcase();
        renderRecentWinners();
        openMultiReveal(records);
      }, 650);
    }

    // -----------------------------------------------------------------------
    // Grand Reveal Modal (Single + 5x Multi + 3D Foil Card Tilt)
    // -----------------------------------------------------------------------
    function openSingleReveal(record, withCelebration = true) {
      currentRecord = record;
      const tier = Noel.TIERS[record.tier] || Noel.TIERS.N;

      el.revealDialog.classList.remove('multi-mode');
      el.singleRevealView.hidden = false;
      el.multiRevealView.hidden = true;

      el.foilCard.classList.remove('is-ssr', 'is-sr');
      if (record.tier === 'SSR') el.foilCard.classList.add('is-ssr');
      if (record.tier === 'SR') el.foilCard.classList.add('is-sr');
      el.foilCard.style.transform = '';

      el.revealTierPill.className = `tier-pill ${tier.badgeClass}`;
      el.revealTierPill.textContent = record.triggeredPity ? `${tier.label} · 星光保底` : tier.label;
      el.revealSerial.textContent = record.serial;
      el.revealEmoji.textContent = record.emoji || '🎁';
      el.revealWinnerLine.textContent = record.playerName
        ? `致 亲爱的 ${record.playerName}`
        : '致 今夜的圣诞幸运旅人';
      el.revealTitle.textContent = record.prizeName;
      el.revealDesc.textContent = record.desc || '愿这份圣诞惊喜温暖你的整个冬夜';
      el.revealFortune.textContent = `「${record.fortune}」`;

      el.revealModal.hidden = false;

      if (withCelebration) {
        atmosphere.burstCelebration(record.tier);
        Noel.audio.playWinFanfare(record.tier);
        if (record.tier === 'SSR') {
          atmosphere.summonSleigh(false);
        }
      }
    }

    function openMultiReveal(records) {
      currentMultiRecords = records;
      el.revealDialog.classList.add('multi-mode');
      el.singleRevealView.hidden = true;
      el.multiRevealView.hidden = false;

      const bestTier = records.some((r) => r.tier === 'SSR')
        ? 'SSR'
        : records.some((r) => r.tier === 'SR')
          ? 'SR'
          : 'R';

      el.multiTitle.textContent = bestTier === 'SSR'
        ? '🌌 奇迹降临！五连抽惊现 SSR 圣诞终极大奖！'
        : bestTier === 'SR'
          ? '✨ 星光眷顾！五连收获鎏金挚礼！'
          : `🎄 星光满载 · ${records.length} 份冬日礼遇已送达`;

      el.multiCardsGrid.innerHTML = '';
      records.forEach((rec, idx) => {
        const tier = Noel.TIERS[rec.tier] || Noel.TIERS.N;
        const card = document.createElement('div');
        card.className = `multi-card${rec.tier === 'SSR' ? ' is-ssr' : rec.tier === 'SR' ? ' is-sr' : ''}`;
        card.style.setProperty('--d', `${idx * 0.09}s`);
        card.innerHTML = `
          <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
          <div class="multi-card-emoji">${escapeHtml(rec.emoji)}</div>
          <div class="multi-card-name">${escapeHtml(rec.prizeName)}</div>
          <div class="multi-card-action">点击查看 / 导出贺卡</div>
        `;
        card.addEventListener('click', () => openSingleReveal(rec, false));
        el.multiCardsGrid.appendChild(card);
      });

      el.revealModal.hidden = false;
      atmosphere.burstCelebration(bestTier);
      Noel.audio.playWinFanfare(bestTier);
      if (bestTier === 'SSR') atmosphere.summonSleigh(false);
    }

    function closeRevealModal() {
      el.revealModal.hidden = true;
    }

    // Subtle 3D interactive card tilt on hover
    el.foilCard.addEventListener('pointermove', (e) => {
      const rect = el.foilCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.foilCard.style.transform = `perspective(900px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
    });
    el.foilCard.addEventListener('pointerleave', () => {
      el.foilCard.style.transform = '';
    });

    // -----------------------------------------------------------------------
    // Settings & Prize Pool Studio Drawer
    // -----------------------------------------------------------------------
    function openSettingsDrawer() {
      draftPrizes = Noel.deepClone(state.prizes);
      draftPresetId = state.activePresetId;
      draftPoolName = state.poolName;
      draftIsRosterMode = state.isRosterMode;
      el.togglePity.checked = state.pityEnabled;
      el.toggleConsumeStock.checked = state.consumeStock;
      renderPresetCards();
      renderPrizeEditor();
      el.settingsDrawer.hidden = false;
    }

    function closeSettingsDrawer() {
      el.settingsDrawer.hidden = true;
    }

    function renderPresetCards() {
      el.presetGrid.innerHTML = '';
      Noel.PRESETS.forEach((preset) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `preset-card${draftPresetId === preset.id ? ' active' : ''}`;
        card.innerHTML = `
          <span class="preset-card-title">${escapeHtml(preset.name)}</span>
          <span class="preset-card-desc">${escapeHtml(preset.desc)}</span>
        `;
        card.addEventListener('click', () => {
          draftPresetId = preset.id;
          draftPoolName = preset.name;
          draftIsRosterMode = preset.isRosterMode;
          draftPrizes = Noel.deepClone(preset.prizes);
          if (preset.isRosterMode) {
            el.toggleConsumeStock.checked = true;
          }
          renderPresetCards();
          renderPrizeEditor();
          showToast(`已载入预设「${preset.name}」，点击底部保存生效`);
        });
        el.presetGrid.appendChild(card);
      });
    }

    function renderPrizeEditor() {
      el.prizeEditorList.innerHTML = '';
      draftPrizes.forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = 'editor-card';
        card.innerHTML = `
          <div class="editor-row-main">
            <input class="editor-input editor-input-emoji" data-field="emoji" value="${escapeHtml(p.emoji || '🎁')}" maxlength="4" title="图标 Emoji" />
            <input class="editor-input" data-field="name" value="${escapeHtml(p.name)}" placeholder="奖项或姓名" maxlength="28" />
            <select class="editor-select" data-field="tier" title="稀有度等级">
              <option value="SSR" ${p.tier === 'SSR' ? 'selected' : ''}>SSR 奇迹</option>
              <option value="SR" ${p.tier === 'SR' ? 'selected' : ''}>SR 挚礼</option>
              <option value="R" ${p.tier === 'R' ? 'selected' : ''}>R 心意</option>
              <option value="N" ${p.tier === 'N' ? 'selected' : ''}>N 确幸</option>
            </select>
            <button type="button" class="editor-del-btn" title="删除此项">✕</button>
          </div>
          <div class="editor-row-sub">
            <label class="editor-field-label">
              <span>奖项寄语</span>
              <input class="editor-input" data-field="desc" value="${escapeHtml(p.desc || '')}" placeholder="一句话描述这份礼遇" maxlength="48" />
            </label>
            <label class="editor-field-label">
              <span>权重</span>
              <input class="editor-input" type="number" min="1" max="999" data-field="weight" value="${Number(p.weight) || 10}" />
            </label>
            <label class="editor-field-label">
              <span>库存(-1无限)</span>
              <input class="editor-input" type="number" min="-1" max="9999" data-field="stock" value="${p.stock}" />
            </label>
          </div>
        `;

        card.querySelectorAll('[data-field]').forEach((input) => {
          input.addEventListener('input', () => {
            const field = input.dataset.field;
            if (field === 'weight') {
              draftPrizes[idx].weight = Math.max(1, parseInt(input.value, 10) || 1);
            } else if (field === 'stock') {
              const val = parseInt(input.value, 10);
              draftPrizes[idx].stock = isNaN(val) ? -1 : val;
              draftPrizes[idx].maxStock = draftPrizes[idx].stock;
            } else {
              draftPrizes[idx][field] = input.value;
            }
          });
        });

        card.querySelector('.editor-del-btn').addEventListener('click', () => {
          if (draftPrizes.length <= 2) {
            showToast('至少保留 2 个奖项哦 🎄');
            return;
          }
          draftPrizes.splice(idx, 1);
          renderPrizeEditor();
        });

        el.prizeEditorList.appendChild(card);
      });
    }

    // -----------------------------------------------------------------------
    // History Archive Drawer
    // -----------------------------------------------------------------------
    function openHistoryDrawer() {
      const counts = { SSR: 0, SR: 0, R: 0, N: 0 };
      state.history.forEach((h) => {
        if (counts[h.tier] !== undefined) counts[h.tier] += 1;
      });

      el.historySummaryBar.innerHTML = `
        <div class="hist-chip"><strong>${counts.SSR}</strong><span>SSR 奇迹</span></div>
        <div class="hist-chip"><strong>${counts.SR}</strong><span>SR 挚礼</span></div>
        <div class="hist-chip"><strong>${counts.R}</strong><span>R 心意</span></div>
        <div class="hist-chip"><strong>${counts.N}</strong><span>N 确幸</span></div>
      `;

      if (state.history.length === 0) {
        el.fullHistoryList.innerHTML = `<div class="empty-note">还没有中奖档案，快去开启你的第一份圣诞奇迹吧 ✨</div>`;
      } else {
        el.fullHistoryList.innerHTML = '';
        state.history.forEach((rec) => {
          const tier = Noel.TIERS[rec.tier] || Noel.TIERS.N;
          const row = document.createElement('div');
          row.className = 'history-row';
          row.innerHTML = `
            <div class="history-row-emoji">${escapeHtml(rec.emoji)}</div>
            <div class="history-row-body">
              <div class="history-row-title">
                <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
                <span>${escapeHtml(rec.prizeName)}</span>
              </div>
              <div class="history-row-meta">
                ${rec.playerName ? `参与者：${escapeHtml(rec.playerName)} · ` : ''}${rec.serial} · ${rec.timeStr}
              </div>
            </div>
            <button type="button" class="mini-ghost-btn">🖼️ 贺卡</button>
          `;
          row.querySelector('button').addEventListener('click', () => {
            Noel.exportWinnerCardPng(rec);
            showToast('已生成并开始下载专属圣诞中奖贺卡 🖼️');
          });
          el.fullHistoryList.appendChild(row);
        });
      }

      el.historyDrawer.hidden = false;
    }

    function closeHistoryDrawer() {
      el.historyDrawer.hidden = true;
    }

    // -----------------------------------------------------------------------
    // Event Listeners
    // -----------------------------------------------------------------------
    el.northStarTrigger.addEventListener('click', () => {
      atmosphere.summonSleigh(true);
      showToast('🦌 叮叮当！圣诞老人的驯鹿雪橇正划过极光夜空！');
    });

    el.btnMusic.addEventListener('click', () => {
      const playing = Noel.audio.toggleMusic();
      syncAudioButtons();
      showToast(playing ? '🎶 圣诞八音盒已开启' : '🎵 圣诞八音盒已暂停');
    });

    el.btnSfx.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      Noel.audio.setSfxEnabled(state.sfxEnabled);
      Noel.saveState(state);
      syncAudioButtons();
      showToast(state.sfxEnabled ? '🔔 交互音效已开启' : '🔕 交互音效已静音');
    });

    el.tabWheel.addEventListener('click', () => {
      if (isDrawing) return;
      state.mode = 'wheel';
      Noel.saveState(state);
      syncModeUI();
    });

    el.tabGiftbox.addEventListener('click', () => {
      if (isDrawing) return;
      state.mode = 'giftbox';
      Noel.saveState(state);
      syncModeUI();
    });

    el.btnReshuffleBoxes.addEventListener('click', () => {
      giftWall.reshuffle();
      showToast('🎁 九宫格圣诞礼盒已重新洗牌摆放！');
    });

    el.wheelCenterBtn.addEventListener('click', () => triggerSingleDraw());
    el.btnDrawSingle.addEventListener('click', () => triggerSingleDraw());
    el.btnDrawFive.addEventListener('click', () => triggerFiveDraw());

    // Reveal modal actions
    el.btnCloseReveal.addEventListener('click', closeRevealModal);
    el.btnCloseMulti.addEventListener('click', closeRevealModal);
    el.revealModal.addEventListener('click', (e) => {
      if (e.target === el.revealModal) closeRevealModal();
    });

    el.btnDrawAgain.addEventListener('click', () => {
      closeRevealModal();
      setTimeout(() => triggerSingleDraw(), 120);
    });

    el.btnMultiAgain.addEventListener('click', () => {
      closeRevealModal();
      setTimeout(() => triggerFiveDraw(), 120);
    });

    el.btnDownloadCard.addEventListener('click', () => {
      if (!currentRecord) return;
      Noel.exportWinnerCardPng(currentRecord);
      showToast('🖼️ 专属鎏金圣诞中奖贺卡已开始下载！');
    });

    el.btnCopyResult.addEventListener('click', () => {
      if (!currentRecord) return;
      const who = currentRecord.playerName ? `【${currentRecord.playerName}】` : '我';
      const msg = `🎄 星雪圣诞·奇迹抽奖屋喜报 🎄\n${who}刚刚抽中了 [${currentRecord.tier}] ${currentRecord.emoji} ${currentRecord.prizeName}！\n✨ 平安夜好运签：「${currentRecord.fortune}」\n(${currentRecord.serial} · ${currentRecord.timeStr})`;
      copyText(msg, '📋 圣诞喜报已复制到剪贴板！');
    });

    el.btnCopyMulti.addEventListener('click', () => {
      if (currentMultiRecords.length === 0) return;
      const lines = currentMultiRecords.map((r, i) => `${i + 1}. [${r.tier}] ${r.emoji} ${r.prizeName}`);
      const msg = `🎄 星雪圣诞·五连惊喜战报 🎄\n${lines.join('\n')}\n祝圣诞快乐，好运常伴！`;
      copyText(msg, '📋 五连战报已复制到剪贴板！');
    });

    // Settings drawer actions
    el.btnSettings.addEventListener('click', openSettingsDrawer);
    el.btnQuickEditPool.addEventListener('click', openSettingsDrawer);
    el.activePoolPill.addEventListener('click', openSettingsDrawer);
    el.btnCloseSettings.addEventListener('click', closeSettingsDrawer);
    el.settingsDrawer.addEventListener('click', (e) => {
      if (e.target === el.settingsDrawer) closeSettingsDrawer();
    });

    el.btnToggleBatchBox.addEventListener('click', () => {
      el.batchBox.hidden = !el.batchBox.hidden;
      el.btnToggleBatchBox.textContent = el.batchBox.hidden ? '展开批量粘贴' : '收起批量粘贴';
    });

    function parseBatchLines() {
      return el.batchTextarea.value
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
    }

    el.btnImportAsRoster.addEventListener('click', () => {
      const names = parseBatchLines();
      if (names.length < 2) {
        showToast('请至少粘贴 2 行名单哦');
        return;
      }
      const emojis = ['🎅', '🦌', '⛄', '🎄', '🔔', '❄️', '🎁', '🌟'];
      draftPrizes = names.map((name, i) => ({
        id: `ros_${Date.now()}_${i}`,
        emoji: emojis[i % emojis.length],
        name,
        tier: i === 0 ? 'SSR' : i < 3 ? 'SR' : 'R',
        weight: 10,
        stock: 1,
        maxStock: 1,
        desc: '今晚的圣诞幸运嘉宾！'
      }));
      draftPresetId = 'custom-roster';
      draftPoolName = `自定义抽人名单 (${names.length}人)`;
      draftIsRosterMode = true;
      el.toggleConsumeStock.checked = true;
      renderPresetCards();
      renderPrizeEditor();
      el.batchTextarea.value = '';
      showToast(`已生成 ${names.length} 人抽签名单，点击「保存并应用」生效！`);
    });

    el.btnImportAsPrizes.addEventListener('click', () => {
      const items = parseBatchLines();
      if (items.length === 0) {
        showToast('请先输入至少一行奖品名称');
        return;
      }
      items.forEach((name, i) => {
        draftPrizes.push({
          id: `add_${Date.now()}_${i}`,
          emoji: '🎁',
          name,
          tier: 'R',
          weight: 12,
          stock: -1,
          maxStock: -1,
          desc: '自定义圣诞惊喜礼遇'
        });
      });
      renderPrizeEditor();
      el.batchTextarea.value = '';
      showToast(`已追加 ${items.length} 个新奖项！`);
    });

    el.btnRestoreStock.addEventListener('click', () => {
      draftPrizes.forEach((p) => {
        if (p.stock === 0) {
          p.stock = p.maxStock > 0 ? p.maxStock : 1;
        }
      });
      renderPrizeEditor();
      showToast('🔄 已补满所有已耗尽奖项的库存！');
    });

    el.btnAddPrize.addEventListener('click', () => {
      draftPrizes.push({
        id: `custom_${Date.now()}`,
        emoji: '🎄',
        name: '新圣诞惊喜奖品',
        tier: 'R',
        weight: 12,
        stock: -1,
        maxStock: -1,
        desc: '自由编辑你的节日祝福与礼遇'
      });
      renderPrizeEditor();
    });

    el.btnSaveSettings.addEventListener('click', () => {
      const cleaned = draftPrizes
        .map((p) => ({
          ...p,
          name: (p.name || '').trim() || '神秘圣诞礼遇',
          emoji: (p.emoji || '').trim() || '🎁',
          weight: Math.max(1, Number(p.weight) || 1)
        }));
      if (cleaned.length < 2) {
        showToast('请至少保留 2 个奖项');
        return;
      }
      state.activePresetId = draftPresetId;
      state.poolName = draftPoolName;
      state.isRosterMode = draftIsRosterMode;
      state.prizes = cleaned;
      state.pityEnabled = el.togglePity.checked;
      state.consumeStock = el.toggleConsumeStock.checked;
      Noel.saveState(state);
      closeSettingsDrawer();
      giftWall.renderFreshBoxes();
      renderAll();
      showToast('✨ 奖池配置已应用到圣诞舞台！');
    });

    el.btnResetAll.addEventListener('click', () => {
      const fresh = Noel.createDefaultState();
      Object.assign(state, fresh);
      Noel.saveState(state);
      Noel.audio.setSfxEnabled(state.sfxEnabled);
      closeSettingsDrawer();
      giftWall.renderFreshBoxes();
      renderAll();
      showToast('已恢复默认圣诞派对奖池与初始状态 🎄');
    });

    // History drawer actions
    el.btnHistory.addEventListener('click', openHistoryDrawer);
    el.btnOpenHistoryLink.addEventListener('click', openHistoryDrawer);
    el.btnCloseHistory.addEventListener('click', closeHistoryDrawer);
    el.historyDrawer.addEventListener('click', (e) => {
      if (e.target === el.historyDrawer) closeHistoryDrawer();
    });

    el.btnClearHistory.addEventListener('click', () => {
      state.history = [];
      state.pityCounter = 0;
      Noel.saveState(state);
      renderAll();
      openHistoryDrawer();
      showToast('已清空中奖记录');
    });

    el.btnCopyAllHistory.addEventListener('click', () => {
      if (state.history.length === 0) {
        showToast('暂无中奖记录可复制');
        return;
      }
      const lines = state.history.map((h) => {
        const who = h.playerName ? `${h.playerName} - ` : '';
        return `${h.serial} | ${h.timeStr} | [${h.tier}] ${who}${h.emoji} ${h.prizeName}`;
      });
      copyText(`🎄 星雪圣诞·中奖档案 (${state.history.length}条) 🎄\n${lines.join('\n')}`, '📋 全部中奖记录已复制！');
    });

    el.btnExportCsv.addEventListener('click', () => {
      if (state.history.length === 0) {
        showToast('暂无中奖记录可导出');
        return;
      }
      const header = ['编号', '时间', '参与者', '稀有度', '奖项名称', '好运签'];
      const rows = state.history.map((h) => [
        h.serial,
        h.timeStr,
        h.playerName || '幸运旅人',
        h.tier,
        h.prizeName,
        h.fortune
      ]);
      const csv = '\uFEFF' + [header, ...rows]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
        .join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `星雪圣诞中奖档案_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('📥 CSV 中奖名单已开始下载！');
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        closeRevealModal();
        closeSettingsDrawer();
        closeHistoryDrawer();
        return;
      }

      if (typing) return;

      if (e.code === 'Space') {
        if (el.revealModal.hidden && el.settingsDrawer.hidden && el.historyDrawer.hidden) {
          e.preventDefault();
          triggerSingleDraw();
        }
      } else if (e.key === 'm' || e.key === 'M') {
        const playing = Noel.audio.toggleMusic();
        syncAudioButtons();
        showToast(playing ? '🎶 圣诞八音盒已开启' : '🎵 圣诞八音盒已暂停');
      } else if (e.key === 's' || e.key === 'S') {
        if (el.settingsDrawer.hidden) openSettingsDrawer();
        else closeSettingsDrawer();
      } else if (e.key === 'h' || e.key === 'H') {
        if (el.historyDrawer.hidden) openHistoryDrawer();
        else closeHistoryDrawer();
      }
    });

    // Boot!
    buildFairyLights();
    window.addEventListener('resize', buildFairyLights);
    updateChristmasCountdown();
    setInterval(updateChristmasCountdown, 1000);
    renderAll();
  });
})(window);
