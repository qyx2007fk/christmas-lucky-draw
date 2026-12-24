/* ==========================================================================
   MAISON NOËL · Application Controller
   Login Gate, Strictly 1-Draw-Per-Person Hall, Admin Analytics & Ceremonies
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  document.addEventListener('DOMContentLoaded', () => {
    const store = Noel.store;
    let currentMode = 'wheel'; // 'wheel' | 'giftbox'
    let isAnimating = false;
    let activeRevealRecord = null;
    let lastGuestSessionBackup = null;

    const el = {
      northStarTrigger: document.getElementById('northStarTrigger'),

      // Views
      viewLogin: document.getElementById('viewLogin'),
      viewHall: document.getElementById('viewHall'),
      viewAdmin: document.getElementById('viewAdmin'),

      // Login Gate
      loginCountdownLabel: document.getElementById('loginCountdownLabel'),
      loginCountdownTime: document.getElementById('loginCountdownTime'),
      roleTabGuest: document.getElementById('roleTabGuest'),
      roleTabAdmin: document.getElementById('roleTabAdmin'),
      guestLoginForm: document.getElementById('guestLoginForm'),
      adminLoginForm: document.getElementById('adminLoginForm'),
      inputGuestName: document.getElementById('inputGuestName'),
      inputGuestAccount: document.getElementById('inputGuestAccount'),
      guestLoginError: document.getElementById('guestLoginError'),
      inputAdminPassword: document.getElementById('inputAdminPassword'),
      adminLoginError: document.getElementById('adminLoginError'),

      // Hall Header & Stage
      guestTicketPill: document.getElementById('guestTicketPill'),
      ticketDot: document.getElementById('ticketDot'),
      ticketGuestName: document.getElementById('ticketGuestName'),
      ticketChanceStatus: document.getElementById('ticketChanceStatus'),
      btnMusic: document.getElementById('btnMusic'),
      musicLabel: document.getElementById('musicLabel'),
      btnSfx: document.getElementById('btnSfx'),
      btnOpenAdminFromHall: document.getElementById('btnOpenAdminFromHall'),
      btnSwitchAccount: document.getElementById('btnSwitchAccount'),

      hallCountdownLine: document.getElementById('hallCountdownLine'),
      tabWheel: document.getElementById('tabWheel'),
      tabGiftbox: document.getElementById('tabGiftbox'),
      panelWheel: document.getElementById('panelWheel'),
      panelGiftbox: document.getElementById('panelGiftbox'),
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

      // Admin Console Navigation
      btnBackToHall: document.getElementById('btnBackToHall'),
      btnAdminLogout: document.getElementById('btnAdminLogout'),

      // Reveal Modal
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

      // Quick Admin Auth Modal
      adminAuthModal: document.getElementById('adminAuthModal'),
      btnCloseAdminAuth: document.getElementById('btnCloseAdminAuth'),
      quickAdminForm: document.getElementById('quickAdminForm'),
      quickAdminPwd: document.getElementById('quickAdminPwd'),
      quickAdminError: document.getElementById('quickAdminError'),

      toastStack: document.getElementById('toastStack')
    };

    // Instantiate Engines
    const atmosphere = new Noel.AtmosphereEngine(
      document.getElementById('atmosphereCanvas'),
      document.getElementById('celebrationCanvas')
    );
    const wheel = new Noel.GildedWheel(el.wheelCanvas);
    const giftWall = new Noel.GiftBoxWall(el.giftboxGrid, (slotIdx) => {
      if (isAnimating) return;
      executeCeremonyDraw({ giftSlot: slotIdx });
    });

    const adminConsole = new Noel.AdminConsole(el.viewAdmin, {
      toast: showToast
    });
    adminConsole.bindEvents();

    Noel.audio.setSfxEnabled(store.db.sfxEnabled !== false);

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
      try {
        document.execCommand('copy');
        showToast(okMsg);
      } catch (e) {
        showToast('复制失败，请手动复制');
      }
      ta.remove();
    }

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
      el.hallCountdownLine.textContent = `${label} ${timeStr} · 每位受邀贵宾尊享唯一一次启封机会`;
    }

    // -----------------------------------------------------------------------
    // View Router (Login / Guest Draw Hall / Admin Analytics Console)
    // -----------------------------------------------------------------------
    function syncView() {
      const session = store.session;

      if (!session) {
        el.viewLogin.hidden = false;
        el.viewHall.hidden = true;
        el.viewAdmin.hidden = true;
        return;
      }

      if (session.role === 'admin') {
        el.viewLogin.hidden = true;
        el.viewHall.hidden = true;
        el.viewAdmin.hidden = false;
        adminConsole.render();
        return;
      }

      // Guest Hall
      const user = store.getCurrentUser();
      if (!user) {
        store.logout();
        return;
      }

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

      // Update Header Ticket Pill
      el.ticketGuestName.textContent = `${user.displayName}`;
      el.ticketDot.classList.toggle('used', hasDrawn);
      el.ticketChanceStatus.textContent = hasDrawn
        ? '已启封专属礼遇 · 查看凭证'
        : '剩余抽奖机会：1 / 1';

      // Update Wheel & Gift Vault Lock State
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
        ? '您已完成本次圣诞专属礼匣启封，下方可随时重温及下载高清鎏金中奖凭证。'
        : '六尊圣夜丝绒礼匣静候开启：请凭直觉轻触其一亲手解开丝带，或点击下方主按钮由星光为您择定。';

      // Toggle Primary CTA vs Personal Claimed Trophy Strip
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

      const stats = store.getAnalytics();
      el.lookbookSummaryMeta.textContent = `共 ${prizes.length} 款高定圣夜臻礼 · 已诞生 ${stats.totalDraws} 位幸运贵宾`;

      el.lookbookGrid.innerHTML = prizes.map((p) => {
        const tier = Noel.TIERS[p.tier] || Noel.TIERS.N;
        const depleted = store.db.consumeStock && p.stock === 0;
        const prob = !depleted && totalWeight > 0
          ? ((Math.max(0, Number(p.weight) || 0) / totalWeight) * 100).toFixed(1)
          : '0.0';
        const stockStr = store.db.consumeStock
          ? (p.stock < 0 ? '礼遇不限量' : p.stock === 0 ? '已全部派发' : `仅余 ${p.stock} 份`)
          : '礼遇不限量';

        return `
          <article class="lookbook-card${p.tier === 'SSR' ? ' is-ssr' : ''}${depleted ? ' depleted' : ''}">
            <div class="lookbook-art">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
              <span class="tier-badge ${tier.badgeClass} lookbook-art-badge">${tier.short}</span>
              <span class="lookbook-prob-pill">${prob}%</span>
            </div>
            <div class="lookbook-body">
              <div class="lookbook-name">${escapeHtml(p.name)}</div>
              <div class="lookbook-desc">${escapeHtml(p.desc || '')}</div>
              <div class="lookbook-foot">
                <span>${tier.label.split('·')[1] || tier.short}</span>
                <span>${stockStr}</span>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    // -----------------------------------------------------------------------
    // Strict 1-Chance Draw Ceremony
    // -----------------------------------------------------------------------
    function executeCeremonyDraw(options = {}) {
      if (isAnimating) return;

      const result = store.executeDrawForCurrentUser(currentMode);
      if (!result.ok) {
        showToast(result.error || '无法执行抽奖');
        if (result.existingDraw) {
          openRevealModal(result.existingDraw, false);
        }
        syncView();
        return;
      }

      isAnimating = true;
      el.wheelCenterBtn.disabled = true;
      el.btnDrawPrimary.disabled = true;

      const { chosen, record, wheelSnapshot } = result;

      const onAnimationComplete = () => {
        isAnimating = false;
        syncView();
        openRevealModal(record, true);
      };

      if (currentMode === 'wheel') {
        wheel.setPrizes(wheelSnapshot);
        const idx = Math.max(0, wheelSnapshot.findIndex((p) => p.id === chosen.id));
        wheel.spinTo(idx, () => setTimeout(onAnimationComplete, 320));
      } else if (typeof options.giftSlot === 'number') {
        giftWall.openSlot(options.giftSlot, record, () => setTimeout(onAnimationComplete, 320));
      } else {
        giftWall.runSpotlightDraw(record, () => setTimeout(onAnimationComplete, 320));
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
        if (record.tier === 'SSR') {
          atmosphere.summonSleigh(false);
        }
      }
    }

    function closeRevealModal() {
      el.revealModal.hidden = true;
    }

    // 3D Foil Card Tilt
    el.foilCard.addEventListener('pointermove', (e) => {
      const rect = el.foilCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.foilCard.style.transform = `perspective(950px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`;
    });
    el.foilCard.addEventListener('pointerleave', () => {
      el.foilCard.style.transform = '';
    });

    // -----------------------------------------------------------------------
    // Event Listeners
    // -----------------------------------------------------------------------
    // Login Role Tabs
    [el.roleTabGuest, el.roleTabAdmin].forEach((tab) => {
      tab.addEventListener('click', () => {
        const isGuest = tab.dataset.role === 'guest';
        el.roleTabGuest.classList.toggle('active', isGuest);
        el.roleTabGuest.setAttribute('aria-selected', String(isGuest));
        el.roleTabAdmin.classList.toggle('active', !isGuest);
        el.roleTabAdmin.setAttribute('aria-selected', String(!isGuest));
        el.guestLoginForm.hidden = !isGuest;
        el.adminLoginForm.hidden = isGuest;
        el.guestLoginError.hidden = true;
        el.adminLoginError.hidden = true;
      });
    });

    // Guest Login Submit
    el.guestLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.loginGuest(el.inputGuestName.value, el.inputGuestAccount.value);
      if (!res.ok) {
        el.guestLoginError.textContent = res.error;
        el.guestLoginError.hidden = false;
        return;
      }
      el.guestLoginError.hidden = true;
      Noel.audio.playSleighBells(0.6);
      if (res.user.hasDrawn) {
        showToast(`欢迎归来，${res.user.displayName}！您的 1 次抽奖机会已使用，可随时重温专属凭证`);
      } else {
        showToast(`欢迎莅临圣夜殿堂，${res.user.displayName}！已为您签发 1 次专属抽奖机会`);
      }
      syncView();
    });

    // Admin Login Submit
    el.adminLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.loginAdmin(el.inputAdminPassword.value);
      if (!res.ok) {
        el.adminLoginError.textContent = res.error;
        el.adminLoginError.hidden = false;
        return;
      }
      el.adminLoginError.hidden = true;
      el.inputAdminPassword.value = '';
      showToast('已进入圣夜数据星盘 · 后台统计中心');
      syncView();
    });

    // Hall Controls
    el.northStarTrigger.addEventListener('click', () => {
      atmosphere.summonSleigh(true);
      showToast('圣夜驯鹿雪橇正携星尘飞越极光穹顶');
    });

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
      if (draw) {
        openRevealModal(draw, false);
      } else {
        showToast(`${u.displayName}（${u.rawAccount || u.account}）尚余 1 次专属圣诞抽奖机会`);
      }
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
        Noel.exportWinnerCardPng(draw);
        showToast('正在生成 1080P 鎏金圣诞中奖凭证…');
      }
    });

    el.btnSwitchAccount.addEventListener('click', () => {
      if (isAnimating) return;
      store.logout();
      el.inputGuestName.value = '';
      el.inputGuestAccount.value = '';
      showToast('已退出当前宾客通行证');
    });

    // Quick Admin Auth from Hall
    el.btnOpenAdminFromHall.addEventListener('click', () => {
      el.quickAdminPwd.value = '';
      el.quickAdminError.hidden = true;
      el.adminAuthModal.hidden = false;
      setTimeout(() => el.quickAdminPwd.focus(), 80);
    });

    el.btnCloseAdminAuth.addEventListener('click', () => { el.adminAuthModal.hidden = true; });
    el.adminAuthModal.addEventListener('click', (e) => {
      if (e.target === el.adminAuthModal) el.adminAuthModal.hidden = true;
    });

    el.quickAdminForm.addEventListener('submit', (e) => {
      e.preventDefault();
      lastGuestSessionBackup = store.session ? Noel.deepClone(store.session) : null;
      const res = store.loginAdmin(el.quickAdminPwd.value);
      if (!res.ok) {
        el.quickAdminError.textContent = res.error;
        el.quickAdminError.hidden = false;
        return;
      }
      el.adminAuthModal.hidden = true;
      showToast('验证通过 · 欢迎主理人进入后台统计中心');
      syncView();
    });

    // Admin Return / Logout
    el.btnBackToHall.addEventListener('click', () => {
      if (lastGuestSessionBackup && lastGuestSessionBackup.role === 'guest' && store.db.users[lastGuestSessionBackup.account]) {
        store.saveSession(lastGuestSessionBackup);
      } else {
        store.logout();
      }
    });

    el.btnAdminLogout.addEventListener('click', () => {
      lastGuestSessionBackup = null;
      store.logout();
      showToast('已退出后台管理');
    });

    // Reveal Modal Actions
    el.btnCloseReveal.addEventListener('click', closeRevealModal);
    el.btnDoneReveal.addEventListener('click', closeRevealModal);
    el.revealModal.addEventListener('click', (e) => {
      if (e.target === el.revealModal) closeRevealModal();
    });

    el.btnDownloadCard.addEventListener('click', () => {
      if (!activeRevealRecord) return;
      Noel.exportWinnerCardPng(activeRevealRecord);
      showToast('已生成并下载 1080×1440 鎏金中奖贺卡');
    });

    el.btnCopyResult.addEventListener('click', () => {
      if (!activeRevealRecord) return;
      const r = activeRevealRecord;
      const text = `✦ MAISON NOËL 圣夜鎏金奇迹殿堂 ✦\n贵宾【${r.displayName}】启封了 [${r.tier}] ${r.prizeName}！\n平安夜好运签：「${r.fortune}」\n典藏编号 ${r.serial} · ${r.timeStr}`;
      copyText(text, '中奖喜报已复制到剪贴板');
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        closeRevealModal();
        el.adminAuthModal.hidden = true;
        return;
      }
      if (typing) return;

      if (e.key === 'm' || e.key === 'M') {
        const playing = Noel.audio.toggleMusic();
        syncAudioUI();
        showToast(playing ? '圣诞八音盒已开启' : '圣诞八音盒已暂停');
      }
    });

    // Live Store Subscription (syncs multi-tab draws & admin actions instantly)
    store.subscribe(() => {
      if (!isAnimating) syncView();
    });

    // Boot!
    updateCountdown();
    setInterval(updateCountdown, 1000);
    syncView();
  });
})(window);
