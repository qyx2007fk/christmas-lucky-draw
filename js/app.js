/* ==========================================================================
   MAISON NOËL · Application Controller
   Cinematic Curtain Intro, Frameless Draw Hall, 3D Lookbook & Stealth Sentinel
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  document.addEventListener('DOMContentLoaded', () => {
    const store = Noel.store;
    let currentMode = 'wheel';
    let isAnimating = false;
    let activeRevealRecord = null;
    let lastGuestSessionBackup = null;

    // Secret Owner Trigger State (5 rapid clicks on North Star)
    let starClickTimes = [];

    const el = {
      introOverlay: document.getElementById('introOverlay'),
      btnSkipIntro: document.getElementById('btnSkipIntro'),
      palaceImg: document.getElementById('palaceImg'),
      northStarTrigger: document.getElementById('northStarTrigger'),

      viewLogin: document.getElementById('viewLogin'),
      viewHall: document.getElementById('viewHall'),
      viewAdmin: document.getElementById('viewAdmin'),

      loginCountdownLabel: document.getElementById('loginCountdownLabel'),
      loginCountdownTime: document.getElementById('loginCountdownTime'),
      guestLoginForm: document.getElementById('guestLoginForm'),
      inputGuestName: document.getElementById('inputGuestName'),
      inputGuestAccount: document.getElementById('inputGuestAccount'),
      guestLoginError: document.getElementById('guestLoginError'),

      guestTicketPill: document.getElementById('guestTicketPill'),
      ticketDot: document.getElementById('ticketDot'),
      ticketGuestName: document.getElementById('ticketGuestName'),
      ticketChanceStatus: document.getElementById('ticketChanceStatus'),
      btnMusic: document.getElementById('btnMusic'),
      musicLabel: document.getElementById('musicLabel'),
      btnSfx: document.getElementById('btnSfx'),
      btnSwitchAccount: document.getElementById('btnSwitchAccount'),

      hallCountdownLine: document.getElementById('hallCountdownLine'),
      tabWheel: document.getElementById('tabWheel'),
      tabGiftbox: document.getElementById('tabGiftbox'),
      panelWheel: document.getElementById('panelWheel'),
      panelGiftbox: document.getElementById('panelGiftbox'),
      celestialWheelStage: document.getElementById('celestialWheelStage'),
      wheelCanvas: document.getElementById('wheelCanvas'),
      wheelCenterBtn: document.getElementById('wheelCenterBtn'),
      wheelCenterLabel: document.getElementById('wheelCenterLabel'),
      giftboxGrid: document.getElementById('giftboxGrid'),
      vaultGuideText: document.getElementById('vaultGuideText'),

      ctaReadyBox: document.getElementById('ctaReadyBox'),
      btnDrawPrimary: document.getElementById('btnDrawPrimary'),
      ctaClaimedBox: document.getElementById('ctaClaimedBox'),
      claimedPrizeThumb: document.getElementById('claimedPrizeThumb'),
      claimedTierBadge: document.getElementById('claimedTierBadge'),
      claimedPrizeName: document.getElementById('claimedPrizeName'),
      claimedSerial: document.getElementById('claimedSerial'),
      btnViewMyCert: document.getElementById('btnViewMyCert'),
      btnDownloadMyCert: document.getElementById('btnDownloadMyCert'),

      lookbookSummaryMeta: document.getElementById('lookbookSummaryMeta'),
      lookbookGrid: document.getElementById('lookbookGrid'),

      btnBackToHall: document.getElementById('btnBackToHall'),
      btnAdminLogout: document.getElementById('btnAdminLogout'),

      revealModal: document.getElementById('revealModal'),
      btnCloseReveal: document.getElementById('btnCloseReveal'),
      btnDoneReveal: document.getElementById('btnDoneReveal'),
      foilCard: document.getElementById('foilCard'),
      revealTierPill: document.getElementById('revealTierPill'),
      revealSerial: document.getElementById('revealSerial'),
      revealPrizeImg: document.getElementById('revealPrizeImg'),
      revealWinnerLine: document.getElementById('revealWinnerLine'),
      revealTitle: document.getElementById('revealTitle'),
      revealDesc: document.getElementById('revealDesc'),
      revealFortune: document.getElementById('revealFortune'),
      btnDownloadCard: document.getElementById('btnDownloadCard'),
      btnCopyResult: document.getElementById('btnCopyResult'),

      sentinelGateModal: document.getElementById('sentinelGateModal'),
      btnCloseSentinelGate: document.getElementById('btnCloseSentinelGate'),
      sentinelGateForm: document.getElementById('sentinelGateForm'),
      sentinelMasterKeyInput: document.getElementById('sentinelMasterKeyInput'),
      sentinelGateError: document.getElementById('sentinelGateError'),

      toastStack: document.getElementById('toastStack')
    };

    // Instantiate Engines
    const atmosphere = new Noel.AtmosphereEngine(
      document.getElementById('atmosphereCanvas'),
      document.getElementById('celebrationCanvas'),
      el.palaceImg
    );
    const wheel = new Noel.GildedWheel(el.wheelCanvas);
    const giftWall = new Noel.GiftBoxWall(el.giftboxGrid, (slotIdx) => {
      if (isAnimating) return;
      executeCeremonyDraw({ giftSlot: slotIdx });
    });

    const sentinelMonitor = new Noel.SentinelMonitor(el.viewAdmin, { toast: showToast });
    sentinelMonitor.bindEvents();

    Noel.audio.setSfxEnabled(store.db.sfxEnabled !== false);

    // -----------------------------------------------------------------------
    // 1. Cinematic Opening Curtain Animation Sequence
    // -----------------------------------------------------------------------
    let introFinished = false;
    function finishIntro(instant = false) {
      if (introFinished) return;
      introFinished = true;
      if (instant) {
        el.introOverlay.classList.add('is-parting', 'is-done');
        setTimeout(() => { el.introOverlay.hidden = true; }, 350);
      } else {
        el.introOverlay.classList.add('is-parting');
        atmosphere.spawnShockwave(window.innerWidth / 2, window.innerHeight / 2, '#f7d179', 520);
        setTimeout(() => {
          el.introOverlay.classList.add('is-done');
          setTimeout(() => { el.introOverlay.hidden = true; }, 850);
        }, 1250);
      }
      // Summon Santa's sleigh shortly after curtains part!
      setTimeout(() => atmosphere.summonSleigh(false), 3200);
    }

    function runOpeningIntro() {
      // If entering directly via #sentinel secret route, skip curtain quickly
      if (isSentinelHash()) {
        finishIntro(true);
        return;
      }
      setTimeout(() => finishIntro(false), 1850);
    }

    el.btnSkipIntro.addEventListener('click', () => finishIntro(true));

    // -----------------------------------------------------------------------
    // Helpers
    // -----------------------------------------------------------------------
    function showToast(msg) {
      const item = document.createElement('div');
      item.className = 'toast-item';
      item.textContent = msg;
      el.toastStack.appendChild(item);
      setTimeout(() => {
        item.style.opacity = '0';
        item.style.transition = 'opacity 0.25s';
        setTimeout(() => item.remove(), 260);
      }, 2600);
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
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
      try { document.execCommand('copy'); showToast(okMsg); } catch (e) {}
      ta.remove();
    }

    // -----------------------------------------------------------------------
    // Stealth Owner Sentinel Trigger (#sentinel / ?console=owner / 5x Star / Ctrl+Shift+M)
    // -----------------------------------------------------------------------
    function isSentinelHash() {
      const h = (window.location.hash || '').toLowerCase();
      const q = new URLSearchParams(window.location.search);
      return h === '#sentinel' || h === '#monitor' || q.get('console') === 'owner';
    }

    function openSentinelGate() {
      if (store.session && store.session.role === 'owner') {
        syncView();
        return;
      }
      el.sentinelMasterKeyInput.value = '';
      el.sentinelGateError.hidden = true;
      el.sentinelGateModal.hidden = false;
      setTimeout(() => el.sentinelMasterKeyInput.focus(), 80);
    }

    function closeSentinelGate() {
      el.sentinelGateModal.hidden = true;
      if (isSentinelHash() && (!store.session || store.session.role !== 'owner')) {
        history.replaceState(null, '', window.location.pathname);
      }
    }

    window.addEventListener('hashchange', () => {
      if (isSentinelHash()) {
        finishIntro(true);
        openSentinelGate();
      }
    });

    // -----------------------------------------------------------------------
    // Live Christmas Eve Countdown
    // -----------------------------------------------------------------------
    function updateCountdown() {
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth();
      const d = now.getDate();

      let label = '平安夜 · 距圣诞钟声';
      let timeStr = '';

      if (m === 11 && d === 25) {
        label = '圣诞快乐 · Merry Christmas';
        timeStr = '奇迹盛典进行中';
      } else {
        let target = new Date(y, 11, 25, 0, 0, 0);
        if (now >= target) target = new Date(y + 1, 11, 25, 0, 0, 0);
        const diff = Math.max(0, target - now);
        const days = Math.floor(diff / 86400000);
        const hrs = Math.floor((diff % 86400000) / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        const pad = (n) => String(n).padStart(2, '0');
        if (days === 0) {
          timeStr = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
        } else {
          label = '距下个圣诞节';
          timeStr = `${days}天 ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
        }
      }

      el.loginCountdownLabel.textContent = label;
      el.loginCountdownTime.textContent = timeStr;
      el.hallCountdownLine.textContent = `${label} ${timeStr} · 每位贵宾尊享唯一一次启封`;
    }

    // -----------------------------------------------------------------------
    // View Router
    // -----------------------------------------------------------------------
    function syncView() {
      const session = store.session;

      if (!session) {
        sentinelMonitor.stopClock();
        el.viewLogin.hidden = false;
        el.viewHall.hidden = true;
        el.viewAdmin.hidden = true;
        return;
      }

      if (session.role === 'owner') {
        el.viewLogin.hidden = true;
        el.viewHall.hidden = true;
        el.viewAdmin.hidden = false;
        sentinelMonitor.render();
        return;
      }

      const user = store.getCurrentUser();
      if (!user) {
        store.logout();
        return;
      }

      sentinelMonitor.stopClock();
      el.viewLogin.hidden = true;
      el.viewAdmin.hidden = true;
      el.viewHall.hidden = false;
      renderHallState(user);
    }

    function syncAudioUI() {
      const sfxOn = store.db.sfxEnabled !== false;
      el.btnSfx.classList.toggle('active-on', sfxOn);
      const musicOn = Noel.audio.musicPlaying;
      el.btnMusic.classList.toggle('active-on', musicOn);
      el.musicLabel.textContent = musicOn ? '演奏中' : '八音盒';
    }

    function syncStageMode() {
      const isWheel = currentMode === 'wheel';
      el.tabWheel.classList.toggle('active', isWheel);
      el.tabWheel.setAttribute('aria-selected', String(isWheel));
      el.tabGiftbox.classList.toggle('active', !isWheel);
      el.tabGiftbox.setAttribute('aria-selected', String(!isWheel));
      el.panelWheel.classList.toggle('active', isWheel);
      el.panelGiftbox.classList.toggle('active', !isWheel);
    }

    function renderHallState(user) {
      const existingDraw = store.getUserDraw(user.account);
      const hasDrawn = !!user.hasDrawn;

      el.ticketGuestName.textContent = user.displayName;
      el.ticketDot.classList.toggle('used', hasDrawn);
      el.ticketChanceStatus.textContent = hasDrawn ? '已启封 · 查看我的凭证' : '剩余 1 次启封机会';

      const eligible = store.getEligiblePrizes();
      if (!isAnimating) {
        wheel.setPrizes(eligible.length > 0 ? eligible : store.db.prizes);
      }

      el.wheelCenterBtn.disabled = isAnimating || hasDrawn;
      el.wheelCenterLabel.textContent = hasDrawn ? '已启' : '启封';
      el.btnDrawPrimary.disabled = isAnimating || hasDrawn;

      if (!isAnimating) {
        giftWall.renderFreshBoxes();
        giftWall.setLocked(hasDrawn, existingDraw);
      }

      el.vaultGuideText.textContent = hasDrawn
        ? '您已完成本次圣夜专属礼匣启封，下方可随时重温及保存高清鎏金凭证。'
        : '六尊圣夜丝绒秘匣悬浮待启：请轻触其一亲手解开丝带，或点击下方按钮由星芒为您择定。';

      el.ctaReadyBox.hidden = hasDrawn;
      el.ctaClaimedBox.hidden = !hasDrawn;

      if (hasDrawn && existingDraw) {
        const tier = Noel.TIERS[existingDraw.tier] || Noel.TIERS.N;
        el.claimedPrizeThumb.src = existingDraw.prizeImage;
        el.claimedTierBadge.className = `tier-badge ${tier.badgeClass}`;
        el.claimedTierBadge.textContent = tier.short;
        el.claimedPrizeName.textContent = existingDraw.prizeName;
        el.claimedSerial.textContent = existingDraw.serial;
      }

      renderLookbookGallery();
      syncAudioUI();
      syncStageMode();
    }

    function renderLookbookGallery() {
      const prizes = store.db.prizes;
      const eligible = store.getEligiblePrizes();
      const totalWeight = eligible.reduce((s, p) => s + Math.max(0, Number(p.weight) || 0), 0);

      el.lookbookSummaryMeta.textContent = `八款高定圣夜典藏臻礼 · 实时概率与库存透明公示`;

      el.lookbookGrid.innerHTML = '';
      prizes.forEach((p) => {
        const tier = Noel.TIERS[p.tier] || Noel.TIERS.N;
        const depleted = store.db.consumeStock && p.stock === 0;
        const prob = !depleted && totalWeight > 0
          ? ((Math.max(0, Number(p.weight) || 0) / totalWeight) * 100).toFixed(1)
          : '0.0';
        const stockStr = store.db.consumeStock
          ? (p.stock < 0 ? '礼遇不限量' : p.stock === 0 ? '已全部派发' : `珍藏余 ${p.stock} 份`)
          : '礼遇不限量';

        const card = document.createElement('article');
        card.className = `exhibit-card${p.tier === 'SSR' ? ' is-ssr' : ''}${depleted ? ' depleted' : ''}`;
        card.innerHTML = `
          <div class="exhibit-art">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            <span class="tier-badge ${tier.badgeClass} exhibit-badge">${tier.short}</span>
            <span class="exhibit-prob">${prob}%</span>
          </div>
          <div class="exhibit-body">
            <div class="exhibit-name">${escapeHtml(p.name)}</div>
            <div class="exhibit-desc">${escapeHtml(p.desc || '')}</div>
            <div class="exhibit-foot">
              <span>${tier.label.split('·')[1] || tier.short}</span>
              <span>${stockStr}</span>
            </div>
          </div>
        `;

        // Silky 3D perspective hover tilt on each lookbook exhibition piece
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(800px) translateY(-6px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
        });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });

        el.lookbookGrid.appendChild(card);
      });
    }

    // -----------------------------------------------------------------------
    // Strict 1-Chance Draw Ceremony + Vortex Energy FX
    // -----------------------------------------------------------------------
    function executeCeremonyDraw(options = {}) {
      if (isAnimating) return;

      const result = store.executeDrawForCurrentUser(currentMode);
      if (!result.ok) {
        showToast(result.error || '无法执行抽奖');
        if (result.existingDraw) openRevealModal(result.existingDraw, false);
        syncView();
        return;
      }

      isAnimating = true;
      el.wheelCenterBtn.disabled = true;
      el.btnDrawPrimary.disabled = true;

      // Activate swirling golden ember vortex + accelerating astrolabe rings!
      const stageRect = el.celestialWheelStage.getBoundingClientRect();
      atmosphere.setVortex(
        true,
        stageRect.width > 0 ? stageRect.left + stageRect.width / 2 : window.innerWidth / 2,
        stageRect.height > 0 ? stageRect.top + stageRect.height / 2 : window.innerHeight * 0.45
      );
      el.celestialWheelStage.classList.add('is-charging');

      const { chosen, record, wheelSnapshot } = result;

      const onAnimationComplete = () => {
        isAnimating = false;
        atmosphere.setVortex(false);
        el.celestialWheelStage.classList.remove('is-charging');
        syncView();
        openRevealModal(record, true);
      };

      if (currentMode === 'wheel') {
        wheel.setPrizes(wheelSnapshot);
        const idx = Math.max(0, wheelSnapshot.findIndex((p) => p.id === chosen.id));
        wheel.spinTo(idx, () => setTimeout(onAnimationComplete, 300));
      } else if (typeof options.giftSlot === 'number') {
        giftWall.openSlot(options.giftSlot, record, () => setTimeout(onAnimationComplete, 300));
      } else {
        giftWall.runSpotlightDraw(record, () => setTimeout(onAnimationComplete, 300));
      }
    }

    // -----------------------------------------------------------------------
    // Grand Reveal Ceremony Modal
    // -----------------------------------------------------------------------
    function openRevealModal(record, withFireworks = true) {
      activeRevealRecord = record;
      const tier = Noel.TIERS[record.tier] || Noel.TIERS.N;

      el.foilCard.classList.remove('is-ssr', 'is-sr');
      if (record.tier === 'SSR') el.foilCard.classList.add('is-ssr');
      if (record.tier === 'SR') el.foilCard.classList.add('is-sr');
      el.foilCard.style.transform = '';

      el.revealTierPill.className = `tier-pill ${tier.badgeClass}`;
      el.revealTierPill.textContent = tier.label;
      el.revealSerial.textContent = record.serial;
      el.revealPrizeImg.src = record.prizeImage || './assets/prize-ssr.jpg';
      el.revealPrizeImg.alt = record.prizeName;
      el.revealWinnerLine.textContent = `谨呈贵宾 · ${record.displayName}`;
      el.revealTitle.textContent = record.prizeName;
      el.revealDesc.textContent = record.desc || '愿这份圣诞典藏礼遇伴你度过璀璨冬夜';
      el.revealFortune.textContent = `「${record.fortune}」`;

      el.revealModal.hidden = false;

      if (withFireworks) {
        atmosphere.burstCelebration(record.tier);
        Noel.audio.playWinFanfare(record.tier);
        if (record.tier === 'SSR') atmosphere.summonSleigh(false);
      }
    }

    function closeRevealModal() { el.revealModal.hidden = true; }

    el.foilCard.addEventListener('pointermove', (e) => {
      const rect = el.foilCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.foilCard.style.transform = `perspective(950px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
    });
    el.foilCard.addEventListener('pointerleave', () => { el.foilCard.style.transform = ''; });

    // -----------------------------------------------------------------------
    // Event Listeners
    // -----------------------------------------------------------------------
    el.guestLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.loginGuest(el.inputGuestName.value, el.inputGuestAccount.value);
      if (!res.ok) {
        el.guestLoginError.textContent = res.error;
        el.guestLoginError.hidden = false;
        return;
      }
      el.guestLoginError.hidden = true;
      Noel.audio.playSleighBells(0.65);
      atmosphere.spawnShockwave(window.innerWidth / 2, window.innerHeight / 2, '#f7d179', 420);
      if (res.user.hasDrawn) {
        showToast(`欢迎归来，${res.user.displayName}！您的 1 次抽奖机会已使用，可随时查阅凭证`);
      } else {
        showToast(`欢迎莅临圣夜殿堂，${res.user.displayName}！已为您签发 1 次专属启封机会`);
      }
      syncView();
    });

    // North Star: Single click summons Santa Sleigh; 5 rapid clicks opens Owner Sentinel Gate!
    el.northStarTrigger.addEventListener('click', () => {
      const now = Date.now();
      starClickTimes = starClickTimes.filter((t) => now - t < 2400);
      starClickTimes.push(now);

      if (starClickTimes.length >= 5) {
        starClickTimes = [];
        openSentinelGate();
        return;
      }

      if (starClickTimes.length === 1) {
        atmosphere.summonSleigh(true);
        showToast('圣夜驯鹿雪橇正携星尘飞越极光穹顶');
      }
    });

    // Stealth Owner Gate Form
    el.btnCloseSentinelGate.addEventListener('click', closeSentinelGate);
    el.sentinelGateModal.addEventListener('click', (e) => {
      if (e.target === el.sentinelGateModal) closeSentinelGate();
    });

    el.sentinelGateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (store.session && store.session.role === 'guest') {
        lastGuestSessionBackup = Noel.deepClone(store.session);
      }
      const res = await store.loginOwner(el.sentinelMasterKeyInput.value);
      if (!res.ok) {
        el.sentinelGateError.textContent = res.error;
        el.sentinelGateError.hidden = false;
        return;
      }
      el.sentinelGateError.hidden = true;
      el.sentinelMasterKeyInput.value = '';
      el.sentinelGateModal.hidden = true;
      showToast('主理人鉴权通过 · NOËL SENTINEL 实时监控台已上线');
      syncView();
    });

    // Hall Controls
    el.btnMusic.addEventListener('click', () => {
      const playing = Noel.audio.toggleMusic();
      syncAudioUI();
      showToast(playing ? '圣诞八音盒已开启' : '圣诞八音盒已暂停');
    });

    el.btnSfx.addEventListener('click', () => {
      store.db.sfxEnabled = store.db.sfxEnabled === false;
      Noel.audio.setSfxEnabled(store.db.sfxEnabled);
      store.saveDB();
      syncAudioUI();
      showToast(store.db.sfxEnabled ? '交互音效已开启' : '交互音效已静音');
    });

    el.tabWheel.addEventListener('click', () => {
      if (isAnimating) return;
      currentMode = 'wheel';
      syncStageMode();
    });

    el.tabGiftbox.addEventListener('click', () => {
      if (isAnimating) return;
      currentMode = 'giftbox';
      syncStageMode();
    });

    el.wheelCenterBtn.addEventListener('click', () => executeCeremonyDraw());
    el.btnDrawPrimary.addEventListener('click', () => executeCeremonyDraw());

    el.guestTicketPill.addEventListener('click', () => {
      const u = store.getCurrentUser();
      if (!u) return;
      const draw = store.getUserDraw(u.account);
      if (draw) openRevealModal(draw, false);
      else showToast(`${u.displayName} 尚余 1 次圣夜启封机会`);
    });

    el.btnViewMyCert.addEventListener('click', () => {
      const u = store.getCurrentUser();
      const draw = u ? store.getUserDraw(u.account) : null;
      if (draw) openRevealModal(draw, false);
    });

    el.btnDownloadMyCert.addEventListener('click', () => {
      const u = store.getCurrentUser();
      const draw = u ? store.getUserDraw(u.account) : null;
      if (draw) {
        store.recordCardDownload(draw);
        Noel.exportWinnerCardPng(draw);
        showToast('正在生成 1080P 鎏金圣诞中奖贺卡…');
      }
    });

    el.btnSwitchAccount.addEventListener('click', () => {
      if (isAnimating) return;
      store.logout();
      el.inputGuestName.value = '';
      el.inputGuestAccount.value = '';
      showToast('已退出当前贵宾请柬会话');
    });

    // Owner Console Return / Logout
    el.btnBackToHall.addEventListener('click', () => {
      if (isSentinelHash()) history.replaceState(null, '', window.location.pathname);
      if (lastGuestSessionBackup && lastGuestSessionBackup.role === 'guest' && store.db.users[lastGuestSessionBackup.account]) {
        store.saveSession(lastGuestSessionBackup);
      } else {
        store.logout();
      }
    });

    el.btnAdminLogout.addEventListener('click', () => {
      lastGuestSessionBackup = null;
      if (isSentinelHash()) history.replaceState(null, '', window.location.pathname);
      store.logout();
      showToast('已安全锁定并退出监控台');
    });

    // Reveal Modal Actions
    el.btnCloseReveal.addEventListener('click', closeRevealModal);
    el.btnDoneReveal.addEventListener('click', closeRevealModal);
    el.revealModal.addEventListener('click', (e) => {
      if (e.target === el.revealModal) closeRevealModal();
    });

    el.btnDownloadCard.addEventListener('click', () => {
      if (!activeRevealRecord) return;
      store.recordCardDownload(activeRevealRecord);
      Noel.exportWinnerCardPng(activeRevealRecord);
      showToast('已生成并下载 1080×1440 鎏金中奖贺卡');
    });

    el.btnCopyResult.addEventListener('click', () => {
      if (!activeRevealRecord) return;
      const r = activeRevealRecord;
      const text = `✦ MAISON NOËL 圣夜鎏金奇迹殿堂 ✦\n贵宾【${r.displayName}】启封了 [${r.tier}] ${r.prizeName}！\n平安夜好运签：「${r.fortune}」\n典藏编号 ${r.serial} · ${r.timeStr}`;
      copyText(text, '中奖喜报已复制到剪贴板');
    });

    // Global Hotkeys (Esc, M for Music, Ctrl+Shift+M for Stealth Owner Sentinel)
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'M' || e.key === 'm')) {
        e.preventDefault();
        finishIntro(true);
        openSentinelGate();
        return;
      }

      if (e.key === 'Escape') {
        closeRevealModal();
        closeSentinelGate();
        return;
      }

      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'm' || e.key === 'M') {
        const playing = Noel.audio.toggleMusic();
        syncAudioUI();
        showToast(playing ? '圣诞八音盒已开启' : '圣诞八音盒已暂停');
      }
    });

    store.subscribe(() => {
      if (!isAnimating) syncView();
    });

    // Boot Sequence
    updateCountdown();
    setInterval(updateCountdown, 1000);
    syncView();
    runOpeningIntro();

    if (isSentinelHash()) {
      openSentinelGate();
    }
  });
})(window);
