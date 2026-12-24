/* ==========================================================================
   Noël · 圣诞奇遇 Application Controller
   Name-Only Login, Alpha-Cutout Snow Globe, 5.3s Prismatic Cinema,
   20-Prize Exhaustion Lock, Personal Wallet & Real-Time Leaderboard
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  document.addEventListener('DOMContentLoaded', () => {
    const store = Noel.store;
    let isAnimating = false;
    let activeRevealRecord = null;
    let lastGuestSessionBackup = null;
    let lbFilter = 'all';
    let starClickTimes = [];

    const el = {
      introOverlay: document.getElementById('introOverlay'),
      introCanvas: document.getElementById('introCanvas'),
      btnSkipIntro: document.getElementById('btnSkipIntro'),
      palaceImg: document.getElementById('palaceImg'),
      northStarTrigger: document.getElementById('northStarTrigger'),

      viewLogin: document.getElementById('viewLogin'),
      viewHall: document.getElementById('viewHall'),
      viewAdmin: document.getElementById('viewAdmin'),

      loginGlobeCanvas: document.getElementById('loginGlobeCanvas'),
      fortuneWheelCanvas: document.getElementById('fortuneWheelCanvas'),
      wheelStageShell: document.getElementById('wheelStageShell'),
      btnDrawPrimaryLabel: document.getElementById('btnDrawPrimaryLabel'),
      loginCountdownLabel: document.getElementById('loginCountdownLabel'),
      loginCountdownTime: document.getElementById('loginCountdownTime'),
      guestLoginForm: document.getElementById('guestLoginForm'),
      inputGuestName: document.getElementById('inputGuestName'),
      guestLoginError: document.getElementById('guestLoginError'),
      btnLoginMusic: document.getElementById('btnLoginMusic'),
      loginMusicLabel: document.getElementById('loginMusicLabel'),
      btnHomeAdminEntry: document.getElementById('btnHomeAdminEntry'),

      navGuestName: document.getElementById('navGuestName'),
      btnOpenWallet: document.getElementById('btnOpenWallet'),
      walletBadgeDot: document.getElementById('walletBadgeDot'),
      btnJumpLeaderboard: document.getElementById('btnJumpLeaderboard'),
      btnMusic: document.getElementById('btnMusic'),
      musicLabel: document.getElementById('musicLabel'),
      btnSwitchAccount: document.getElementById('btnSwitchAccount'),
      btnHallAdminEntry: document.getElementById('btnHallAdminEntry'),

      musicPopoverBackdrop: document.getElementById('musicPopoverBackdrop'),
      musicBoxPopover: document.getElementById('musicBoxPopover'),
      btnCloseMusicPopover: document.getElementById('btnCloseMusicPopover'),
      musicEqBars: document.getElementById('musicEqBars'),
      musicNowTitle: document.getElementById('musicNowTitle'),
      musicNowSub: document.getElementById('musicNowSub'),
      btnMusicPrev: document.getElementById('btnMusicPrev'),
      btnMusicTogglePlay: document.getElementById('btnMusicTogglePlay'),
      btnMusicNext: document.getElementById('btnMusicNext'),
      musicTrackList: document.getElementById('musicTrackList'),

      hallCountdownLine: document.getElementById('hallCountdownLine'),
      stockRemainingBadge: document.getElementById('stockRemainingBadge'),
      wishCoreBtn: document.getElementById('wishCoreBtn'),
      ctaReadyBox: document.getElementById('ctaReadyBox'),
      btnDrawPrimary: document.getElementById('btnDrawPrimary'),
      ctaClaimedBox: document.getElementById('ctaClaimedBox'),
      ctaSoldOutBox: document.getElementById('ctaSoldOutBox'),
      claimedPrizeThumb: document.getElementById('claimedPrizeThumb'),
      claimedPrizeName: document.getElementById('claimedPrizeName'),
      claimedRankTag: document.getElementById('claimedRankTag'),
      btnOpenWalletFromBar: document.getElementById('btnOpenWalletFromBar'),

      lookbookGrid: document.getElementById('lookbookGrid'),
      leaderboardSection: document.getElementById('leaderboardSection'),
      liveLeaderboardList: document.getElementById('liveLeaderboardList'),

      btnBackToHall: document.getElementById('btnBackToHall'),
      btnAdminLogout: document.getElementById('btnAdminLogout'),

      wishCinemaOverlay: document.getElementById('wishCinemaOverlay'),
      wishCinemaCanvas: document.getElementById('wishCinemaCanvas'),
      btnSkipWish: document.getElementById('btnSkipWish'),

      revealModal: document.getElementById('revealModal'),
      btnCloseReveal: document.getElementById('btnCloseReveal'),
      btnDoneReveal: document.getElementById('btnDoneReveal'),
      btnGoToWallet: document.getElementById('btnGoToWallet'),
      btnDownloadCard: document.getElementById('btnDownloadCard'),
      foilCard: document.getElementById('foilCard'),
      revealTierPill: document.getElementById('revealTierPill'),
      revealRankPill: document.getElementById('revealRankPill'),
      revealPrizeImg: document.getElementById('revealPrizeImg'),
      revealWinnerLine: document.getElementById('revealWinnerLine'),
      revealTitle: document.getElementById('revealTitle'),
      revealDesc: document.getElementById('revealDesc'),
      revealClaimNote: document.getElementById('revealClaimNote'),
      revealFortune: document.getElementById('revealFortune'),

      walletModal: document.getElementById('walletModal'),
      btnCloseWallet: document.getElementById('btnCloseWallet'),
      walletOwnerLine: document.getElementById('walletOwnerLine'),
      walletBody: document.getElementById('walletBody'),

      sentinelGateModal: document.getElementById('sentinelGateModal'),
      btnCloseSentinelGate: document.getElementById('btnCloseSentinelGate'),
      sentinelGateForm: document.getElementById('sentinelGateForm'),
      sentinelMasterKeyInput: document.getElementById('sentinelMasterKeyInput'),
      sentinelGateError: document.getElementById('sentinelGateError'),

      toastStack: document.getElementById('toastStack')
    };

    // Instantiate Engines
    const introCinema = new Noel.IntroCinemaEngine(
      el.introOverlay,
      el.introCanvas,
      el.palaceImg,
      el.btnSkipIntro
    );
    const atmosphere = new Noel.AtmosphereEngine(
      document.getElementById('atmosphereCanvas'),
      document.getElementById('celebrationCanvas'),
      el.palaceImg
    );
    const fortuneWheel = new Noel.ChristmasWheelEngine(el.fortuneWheelCanvas);
    const sentinelMonitor = new Noel.SentinelMonitor(el.viewAdmin, { toast: showToast });
    sentinelMonitor.bindEvents();

    Noel.audio.setSfxEnabled(store.db.sfxEnabled !== false);

    // -----------------------------------------------------------------------
    // Render Seamless Alpha-Cutout Crystal Snow Globe (Zero heavy circle frame!)
    // -----------------------------------------------------------------------
    function renderCutoutSnowGlobe() {
      const img = new Image();
      img.onload = () => {
        [el.loginGlobeCanvas].forEach((canvas) => {
          if (!canvas) return;
          const w = canvas.width;
          const h = canvas.height;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          try {
            const imgData = ctx.getImageData(0, 0, w, h);
            const d = imgData.data;
            const cx = w * 0.5;
            const cy = h * 0.5;
            for (let y = 0; y < h; y++) {
              const dy = (y - cy) / (h * 0.48);
              for (let x = 0; x < w; x++) {
                const dx = (x - cx) / (w * 0.48);
                const dist = Math.hypot(dx, dy);
                const idx = (y * w + x) * 4;
                const r = d[idx], g = d[idx + 1], b = d[idx + 2];
                // Key out deep dark midnight-emerald studio backdrop (#071819) cleanly!
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                const isBackdrop = lum < 28 && r < 22 && g < 36 && b < 38;
                let alpha = 255;
                if (isBackdrop) {
                  alpha = 0;
                } else if (lum < 44 && dist > 0.72) {
                  alpha = Math.round(((lum - 24) / 20) * 255);
                }
                if (dist > 0.88) {
                  alpha = Math.round(alpha * Math.max(0, 1 - (dist - 0.88) / 0.12));
                }
                d[idx + 3] = Math.max(0, Math.min(255, alpha));
              }
            }
            ctx.putImageData(imgData, 0, 0);
          } catch (e) {}
        });
      };
      img.src = './assets/login-emblem.jpg';
    }
    renderCutoutSnowGlobe();

    // Refresh silently when geo/IP finishes resolving in background + hydrate cloud state
    Noel.ipGuard.ensureReady().then(() => {
      if (store.hasSupabaseConfig() && (!store.session || store.session.role !== 'owner')) {
        store.syncPublicState();
      } else if (!isAnimating) {
        syncView();
      }
    });

    // -----------------------------------------------------------------------
    // Cinematic Photographic Opening Sequence
    // -----------------------------------------------------------------------
    function finishIntro(instant = false) {
      introCinema.finish(instant);
    }

    function runOpeningIntro() {
      if (isSentinelHash()) {
        introCinema.finish(true);
        return;
      }
      introCinema.play(() => {
        setTimeout(() => atmosphere.summonSleigh(false), 1800);
      });
    }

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
      }, 2800);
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
    // Stealth Owner Sentinel Trigger (#sentinel / 5x North Star / Ctrl+Shift+M)
    // -----------------------------------------------------------------------
    function isSentinelHash() {
      const h = (window.location.hash || '').toLowerCase();
      const q = new URLSearchParams(window.location.search);
      return h === '#sentinel' || h === '#monitor' || q.get('console') === 'owner';
    }

    function openSentinelGate() {
      if (store.session && store.session.role === 'owner') { syncView(); return; }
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
      if (isSentinelHash()) { finishIntro(true); openSentinelGate(); }
    });

    // -----------------------------------------------------------------------
    // Countdown
    // -----------------------------------------------------------------------
    function updateCountdown() {
      const now = new Date();
      const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
      let label = '平安夜 · 距圣诞钟声';
      let timeStr = '';

      if (m === 11 && d === 25) {
        label = '圣诞快乐 · Merry Christmas';
        timeStr = '星夜礼遇进行中';
      } else {
        let target = new Date(y, 11, 25, 0, 0, 0);
        if (now >= target) target = new Date(y + 1, 11, 25, 0, 0, 0);
        const diff = Math.max(0, target - now);
        const days = Math.floor(diff / 86400000);
        const hrs = Math.floor((diff % 86400000) / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        const pad = (n) => String(n).padStart(2, '0');
        if (days === 0) timeStr = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
        else { label = '距圣诞钟声'; timeStr = `${days}天 ${pad(hrs)}:${pad(mins)}:${pad(secs)}`; }
      }

      el.loginCountdownLabel.textContent = label;
      el.loginCountdownTime.textContent = timeStr;
      el.hallCountdownLine.textContent = `${label} ${timeStr}`;
    }

    // -----------------------------------------------------------------------
    // View Router & Rendering
    // -----------------------------------------------------------------------
    function syncView() {
      const session = store.session;

      if (!session) {
        sentinelMonitor.stopClock();
        sentinelMonitor.stopPolling();
        document.body.classList.add('is-login-view');
        document.body.classList.remove('is-hall-view', 'is-admin-view');
        el.viewLogin.hidden = false;
        el.viewHall.hidden = true;
        el.viewAdmin.hidden = true;
        syncAudioUI();
        return;
      }

      if (session.role === 'owner') {
        document.body.classList.add('is-admin-view');
        document.body.classList.remove('is-login-view', 'is-hall-view');
        el.viewLogin.hidden = true;
        el.viewHall.hidden = true;
        el.viewAdmin.hidden = false;
        closeMusicPopover();
        sentinelMonitor.render();
        sentinelMonitor.startPolling();
        return;
      }

      const user = store.getCurrentUser();
      if (!user) { store.logout(); return; }

      sentinelMonitor.stopClock();
      sentinelMonitor.stopPolling();
      document.body.classList.add('is-hall-view');
      document.body.classList.remove('is-login-view', 'is-admin-view');
      el.viewLogin.hidden = true;
      el.viewAdmin.hidden = true;
      el.viewHall.hidden = false;
      renderHallState(user);
    }

    function renderMusicTrackList() {
      if (!el.musicTrackList) return;
      const tracks = Noel.audio.getTracks();
      const active = Noel.audio.getCurrentTrack();
      const playing = Noel.audio.musicPlaying;

      el.musicTrackList.innerHTML = tracks.map((t, idx) => {
        const isCurrent = t.id === active.id;
        return `
          <button type="button" class="music-track-row${isCurrent ? ' is-active' : ''}${isCurrent && playing ? ' is-playing' : ''}" data-track-id="${escapeHtml(t.id)}">
            <span class="track-num">${String(idx + 1).padStart(2, '0')}</span>
            <span class="track-meta">
              <strong>${escapeHtml(t.title)}</strong>
              <small>${escapeHtml(t.subtitle)}</small>
            </span>
            <span class="track-status">${isCurrent && playing ? '演奏中' : isCurrent ? '已选' : '播放'}</span>
          </button>
        `;
      }).join('');

      el.musicTrackList.querySelectorAll('[data-track-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const track = Noel.audio.selectTrack(btn.dataset.trackId, true);
          syncAudioUI();
          showToast(`八音盒正在演奏：${track.title}`);
        });
      });
    }

    function syncAudioUI() {
      const musicOn = Noel.audio.musicPlaying;
      const track = Noel.audio.getCurrentTrack();

      if (el.btnMusic) el.btnMusic.classList.toggle('active-on', musicOn);
      if (el.musicLabel) el.musicLabel.textContent = musicOn ? track.title : '八音盒';

      if (el.btnLoginMusic) el.btnLoginMusic.classList.toggle('active-on', musicOn);
      if (el.loginMusicLabel) el.loginMusicLabel.textContent = musicOn ? `♪ ${track.title}` : '圣诞八音盒';

      if (el.musicEqBars) el.musicEqBars.classList.toggle('is-playing', musicOn);
      if (el.musicNowTitle) el.musicNowTitle.textContent = track.title;
      if (el.musicNowSub) el.musicNowSub.textContent = track.subtitle;
      if (el.btnMusicTogglePlay) el.btnMusicTogglePlay.textContent = musicOn ? '暂停' : '播放';

      renderMusicTrackList();
    }

    function openMusicPopover() {
      syncAudioUI();
      if (el.musicPopoverBackdrop) el.musicPopoverBackdrop.hidden = false;
    }

    function closeMusicPopover() {
      if (el.musicPopoverBackdrop) el.musicPopoverBackdrop.hidden = true;
    }

    function renderHallState(user) {
      const exhausted = store.hasGuestExhaustedChance();
      const effectiveDraw = store.getEffectiveDrawForCurrentUser();
      const stockTotals = store.getStockTotals();
      const soldOut = stockTotals.isSoldOut;

      el.navGuestName.textContent = user.displayName;
      el.walletBadgeDot.hidden = !effectiveDraw;
      el.wishCoreBtn.disabled = isAnimating || exhausted || soldOut;
      el.wishCoreBtn.classList.toggle('is-locked', exhausted || soldOut);
      if (el.wheelStageShell) el.wheelStageShell.classList.toggle('is-spinning', isAnimating);
      el.btnDrawPrimary.disabled = isAnimating || exhausted || soldOut;
      if (el.btnDrawPrimaryLabel) {
        el.btnDrawPrimaryLabel.textContent = isAnimating ? '✦ 命运转盘旋转中… ✦' : '✦ 转动圣诞幸运转盘 ✦';
      }

      fortuneWheel.syncStockState(store.db.prizes);
      requestAnimationFrame(() => fortuneWheel.resize());

      if (el.stockRemainingBadge) {
        el.stockRemainingBadge.classList.toggle('is-sold-out', soldOut);
        if (soldOut) {
          el.stockRemainingBadge.textContent = `今夜 ${stockTotals.totalMax || 20} 份礼遇已全部抽完`;
          const soldTitle = el.ctaSoldOutBox?.querySelector('.sold-out-title');
          if (soldTitle) soldTitle.textContent = `今夜 ${stockTotals.totalMax || 20} 份圣诞礼遇已全部抽完`;
        } else if (!stockTotals.hasUnlimited) {
          el.stockRemainingBadge.textContent = `今夜礼遇余量 ${stockTotals.remaining} / ${stockTotals.totalMax} 份`;
        } else {
          el.stockRemainingBadge.textContent = '圣诞奇遇礼遇开启中';
        }
      }

      el.ctaReadyBox.hidden = exhausted || soldOut;
      el.ctaClaimedBox.hidden = !exhausted;
      if (el.ctaSoldOutBox) el.ctaSoldOutBox.hidden = exhausted || !soldOut;

      if (exhausted && effectiveDraw) {
        const tier = Noel.TIERS[effectiveDraw.tier] || Noel.TIERS.N;
        el.claimedPrizeThumb.src = effectiveDraw.prizeImage;
        el.claimedPrizeName.textContent = effectiveDraw.prizeName;
        if (tier.rankTag) {
          el.claimedRankTag.className = `rank-pill ${tier.rankClass}`;
          el.claimedRankTag.textContent = tier.isEmperor ? `👑 ${tier.rankTag}` : `🪵 ${tier.rankTag}`;
          el.claimedRankTag.hidden = false;
        } else {
          el.claimedRankTag.hidden = true;
        }
      } else if (exhausted) {
        el.claimedPrizeName.textContent = '圣诞礼遇已开启';
        el.claimedRankTag.hidden = true;
      }

      renderPrizeShowcase();
      renderLiveLeaderboard();
      syncAudioUI();
    }

    function renderPrizeShowcase() {
      const prizes = store.db.prizes;
      const eligible = store.getEligiblePrizes();
      const getW = (p) => (store.db.consumeStock && p.stock > 0 && p.weight === p.maxStock ? p.stock : Math.max(0, Number(p.weight) || 0));
      const totalW = eligible.reduce((s, p) => s + getW(p), 0);

      el.lookbookGrid.innerHTML = prizes.map((p) => {
        const tier = Noel.TIERS[p.tier] || Noel.TIERS.N;
        const depleted = store.db.consumeStock && p.stock === 0;
        const prob = !depleted && totalW > 0 ? ((getW(p) / totalW) * 100).toFixed(1) : '0.0';
        const stockText = p.tier === 'MYSTERY'
          ? (depleted ? '已被欧皇领走' : `仅 1 份 · 余 ${p.stock}/${p.maxStock}`)
          : p.tier === 'SSR'
            ? (depleted ? '已被欧皇领走' : `仅 1 份 · 余 ${p.stock}/${p.maxStock}`)
            : store.db.consumeStock
              ? (p.stock < 0 ? '不限量' : p.stock === 0 ? '已全部抽完' : `余 ${p.stock}/${p.maxStock} 份`)
              : '不限量';

        const rankHtml = tier.rankTag
          ? `<span class="rank-pill ${tier.rankClass}">${tier.isEmperor ? '👑 ' + tier.rankTag : '🪵 ' + tier.rankTag}</span>`
          : (p.kind === 'redpacket' ? `<span class="rank-pill" style="background:rgba(245,226,194,0.14);color:#f5e2c2;">🧧 入卡包</span>` : '');

        return `
          <article class="prize-boutique-card${p.tier === 'MYSTERY' ? ' is-mystery' : p.tier === 'SSR' ? ' is-ssr' : ''}${depleted ? ' depleted' : ''}">
            <div class="prize-art-wrap">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
              <div class="prize-top-tags">
                <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
                ${rankHtml}
              </div>
            </div>
            <div class="prize-card-body">
              <div class="prize-card-title">${escapeHtml(p.name)}</div>
              <div class="prize-card-desc">${escapeHtml(p.desc)}</div>
              <div class="prize-card-foot">
                <span>概率 ${prob}%</span>
                <span>${stockText}</span>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    function renderLiveLeaderboard() {
      const draws = store.db.draws || [];
      const filtered = draws.filter((d) => {
        if (lbFilter === 'emperor') return d.tier === 'MYSTERY' || d.tier === 'SSR';
        if (lbFilter === 'feiqiu') return d.tier === 'N';
        return true;
      });

      if (filtered.length === 0) {
        const emptyText = lbFilter === 'emperor'
          ? '欧皇席位虚位以待，谁将摘走唯一神秘大奖或 30 元红包？'
          : lbFilter === 'feiqiu'
            ? '暂时还没有人喜提滚木，欧气满满！'
            : '夜雪初降，静候今晚第一位开启圣诞礼遇的贵宾…';
        el.liveLeaderboardList.innerHTML = `<div class="lb-empty">${emptyText}</div>`;
        return;
      }

      el.liveLeaderboardList.innerHTML = filtered.slice(0, 24).map((d) => {
        const tier = Noel.TIERS[d.tier] || Noel.TIERS.N;
        const rankPill = tier.rankTag
          ? `<span class="rank-pill ${tier.rankClass}">${tier.isEmperor ? '👑 ' + tier.rankTag : '🪵 ' + tier.rankTag}</span>`
          : `<span class="tier-badge ${tier.badgeClass}">${tier.short}</span>`;

        return `
          <div class="lb-item${d.tier === 'MYSTERY' ? ' is-mystery' : d.tier === 'SSR' ? ' is-ssr' : ''}">
            <img src="${escapeHtml(d.prizeImage)}" alt="" class="lb-thumb" />
            <div class="lb-body">
              <div class="lb-top-line">
                <span class="lb-name">${escapeHtml(d.displayName)}</span>
                ${rankPill}
              </div>
              <div class="lb-prize">抽中 <strong>${escapeHtml(d.prizeName)}</strong></div>
            </div>
            <span class="lb-time">${escapeHtml(d.timeStr.slice(11, 16))}</span>
          </div>
        `;
      }).join('');
    }

    // -----------------------------------------------------------------------
    // Personal Card Wallet (个人卡包)
    // -----------------------------------------------------------------------
    function openWalletModal() {
      const user = store.getCurrentUser();
      const draw = store.getEffectiveDrawForCurrentUser();
      el.walletOwnerLine.textContent = user ? `持卡贵宾：${user.displayName}` : '我的圣诞卡包';

      if (!draw) {
        el.walletBody.innerHTML = `
          <div class="wallet-empty">
            卡包暂为空空如也 ✨<br />
            回到圣诞舞台开启你的专属礼遇，抽中的圣诞红包与神秘大奖都会自动存入这里。
          </div>
        `;
      } else {
        const tier = Noel.TIERS[draw.tier] || Noel.TIERS.N;
        const isRedPacket = draw.kind === 'redpacket';
        const isMystery = draw.tier === 'MYSTERY';
        const isLog = draw.tier === 'N';

        const amountHeading = isRedPacket
          ? `¥ ${Number(draw.amount).toFixed(2)}`
          : isMystery
            ? 'MYSTERY GIFT'
            : '滚木一枚';

        const secondaryPill = tier.rankTag
          ? `<span class="rank-pill ${tier.rankClass}">${tier.isEmperor ? '👑 ' + tier.rankTag : '🪵 ' + tier.rankTag}</span>`
          : (isRedPacket ? `<span class="rank-pill rank-redpacket">🧧 圣诞红包</span>` : '');

        el.walletBody.innerHTML = `
          <div class="wallet-voucher${isMystery ? ' is-mystery' : isLog ? ' is-log' : ''}">
            <div class="voucher-top">
              <img src="${escapeHtml(draw.prizeImage)}" alt="${escapeHtml(draw.prizeName)}" class="voucher-img" />
              <div class="voucher-meta">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                  <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
                  ${secondaryPill}
                </div>
                <div class="voucher-amount">${amountHeading}</div>
                <div class="voucher-title">${escapeHtml(draw.prizeName)}</div>
                <div class="voucher-serial">编号 ${escapeHtml(draw.serial)} · ${escapeHtml(draw.timeStr)}</div>
              </div>
            </div>

            <div class="voucher-remark-box">
              <strong>领取备注：</strong>${escapeHtml(draw.claimNote || '请截图此卡包凭证，向我本人联系领取')}
            </div>

            <div class="voucher-actions">
              <button type="button" class="btn-champagne-pill btn-sm" id="btnWalletSavePng">保存高清卡券海报</button>
              <button type="button" class="btn-outline-silk" id="btnWalletCopyCode">复制领奖凭证</button>
            </div>
          </div>
        `;

        el.walletBody.querySelector('#btnWalletSavePng')?.addEventListener('click', () => {
          store.recordCardDownload(draw);
          Noel.exportWinnerCardPng(draw);
          showToast('正在保存你的专属圣诞卡包海报…');
        });
        el.walletBody.querySelector('#btnWalletCopyCode')?.addEventListener('click', () => {
          const msg = `✦ 圣诞奇遇卡包领奖凭证 ✦\n姓名：${draw.displayName}\n礼遇：${draw.prizeName}${draw.amount > 0 ? ' (¥' + Number(draw.amount).toFixed(2) + ')' : ''}\n编号：${draw.serial}\n时间：${draw.timeStr}\n备注：向我本人联系领取`;
          copyText(msg, '领奖凭证已复制，可直接发送给我领取');
        });
      }

      el.walletModal.hidden = false;
    }

    function closeWalletModal() { el.walletModal.hidden = true; }

    // -----------------------------------------------------------------------
    // Draw Flow: Instant Result Determination + Suspenseful Slow-Down Wheel!
    // -----------------------------------------------------------------------
    async function executeCeremonyDraw() {
      if (isAnimating || fortuneWheel.spinning) return;

      // Lock animation state BEFORE store commit so leaderboard/wallet don't spoil the suspense!
      isAnimating = true;
      el.wishCoreBtn.disabled = true;
      el.btnDrawPrimary.disabled = true;

      const result = await store.executeDrawForCurrentUser();
      if (!result.ok) {
        isAnimating = false;
        showToast(result.error || '今夜礼遇已开启');
        if (result.reason !== 'OUT_OF_STOCK' && result.existingDraw) openWalletModal();
        syncView();
        return;
      }

      if (el.wheelStageShell) el.wheelStageShell.classList.add('is-spinning');
      if (el.btnDrawPrimaryLabel) el.btnDrawPrimaryLabel.textContent = '✦ 命运转盘旋转中… ✦';

      const { record } = result;
      fortuneWheel.spinToRecord(record, () => {
        isAnimating = false;
        if (el.wheelStageShell) el.wheelStageShell.classList.remove('is-spinning');
        syncView();
        openRevealModal(record, true);
      });
    }

    function openRevealModal(record, withCelebration = true) {
      activeRevealRecord = record;
      const tier = Noel.TIERS[record.tier] || Noel.TIERS.N;

      el.foilCard.classList.remove('is-mystery', 'is-ssr');
      if (record.tier === 'MYSTERY') el.foilCard.classList.add('is-mystery');
      else if (record.tier === 'SSR') el.foilCard.classList.add('is-ssr');
      el.foilCard.style.transform = '';

      el.revealTierPill.className = `tier-pill ${tier.badgeClass}`;
      el.revealTierPill.textContent = tier.label;

      if (tier.rankTag) {
        el.revealRankPill.className = `rank-pill ${tier.rankClass}`;
        el.revealRankPill.textContent = tier.isEmperor ? `👑 ${tier.rankTag}` : `🪵 ${tier.rankTag}`;
        el.revealRankPill.hidden = false;
      } else {
        el.revealRankPill.hidden = true;
      }

      el.revealPrizeImg.src = record.prizeImage;
      el.revealWinnerLine.textContent = `致 · ${record.displayName}`;
      el.revealTitle.textContent = record.prizeName;
      el.revealDesc.textContent = record.desc;
      el.revealClaimNote.textContent = record.claimNote;
      el.revealFortune.textContent = `「${record.fortune}」`;

      el.revealModal.hidden = false;

      if (withCelebration) {
        atmosphere.burstCelebration(record.tier === 'MYSTERY' ? 'SSR' : record.tier);
        if (record.tier === 'MYSTERY' || record.tier === 'SSR') atmosphere.summonSleigh(false);
      }
    }

    function closeRevealModal() { el.revealModal.hidden = true; }

    el.foilCard.addEventListener('pointermove', (e) => {
      const rect = el.foilCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.foilCard.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
    });
    el.foilCard.addEventListener('pointerleave', () => { el.foilCard.style.transform = ''; });

    // -----------------------------------------------------------------------
    // Event Listeners
    // -----------------------------------------------------------------------
    let guestLoginInFlight = false;
    el.guestLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (guestLoginInFlight) return;
      guestLoginInFlight = true;
      const submitBtn = document.getElementById('btnGuestSubmit');
      if (submitBtn) submitBtn.disabled = true;
      let res;
      try {
        res = await store.loginGuest(el.inputGuestName.value);
      } finally {
        guestLoginInFlight = false;
        if (submitBtn) submitBtn.disabled = false;
      }
      if (!res.ok) {
        el.guestLoginError.textContent = res.error;
        el.guestLoginError.hidden = false;
        return;
      }
      el.guestLoginError.hidden = true;
      Noel.audio.playSleighBells(0.55);
      showToast(`欢迎来到圣诞奇遇，${res.user.displayName}`);
      syncView();
    });

    // North Star: 1x click -> Sleigh; 5x rapid click -> Stealth Owner Sentinel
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
      }
    });

    el.btnCloseSentinelGate.addEventListener('click', closeSentinelGate);
    el.sentinelGateModal.addEventListener('click', (e) => { if (e.target === el.sentinelGateModal) closeSentinelGate(); });

    // Homepage & Hall explicit Admin Portal buttons
    el.btnHomeAdminEntry?.addEventListener('click', () => { finishIntro(true); openSentinelGate(); });
    el.btnHallAdminEntry?.addEventListener('click', () => openSentinelGate());

    // Auto-enter Admin Dashboard the instant the matching password is typed!
    let autoUnlockInFlight = false;
    el.sentinelMasterKeyInput.addEventListener('input', async () => {
      const val = el.sentinelMasterKeyInput.value;
      el.sentinelGateError.hidden = true;
      if (!val || val.length < 6 || autoUnlockInFlight || el.sentinelGateModal.hidden) return;
      const isMatch = await store.matchesOwnerKey(val);
      if (isMatch && !autoUnlockInFlight && !el.sentinelGateModal.hidden) {
        autoUnlockInFlight = true;
        if (store.session && store.session.role === 'guest') lastGuestSessionBackup = Noel.deepClone(store.session);
        const res = await store.loginOwner(val);
        autoUnlockInFlight = false;
        if (res.ok) {
          el.sentinelMasterKeyInput.value = '';
          el.sentinelGateModal.hidden = true;
          showToast('密码验证通过，已自动进入管理后台');
          syncView();
        }
      }
    });

    el.sentinelGateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (autoUnlockInFlight) return;
      if (store.session && store.session.role === 'guest') lastGuestSessionBackup = Noel.deepClone(store.session);
      const res = await store.loginOwner(el.sentinelMasterKeyInput.value);
      if (!res.ok) {
        el.sentinelGateError.textContent = res.error;
        el.sentinelGateError.hidden = false;
        return;
      }
      el.sentinelGateError.hidden = true;
      el.sentinelMasterKeyInput.value = '';
      el.sentinelGateModal.hidden = true;
      showToast('已进入管理后台');
      syncView();
    });

    // Multi-Track Music Box Picker controls
    el.btnMusic.addEventListener('click', () => openMusicPopover());
    el.btnLoginMusic?.addEventListener('click', () => openMusicPopover());
    el.btnCloseMusicPopover?.addEventListener('click', () => closeMusicPopover());
    el.musicPopoverBackdrop?.addEventListener('click', (e) => {
      if (e.target === el.musicPopoverBackdrop) closeMusicPopover();
    });
    el.btnMusicTogglePlay?.addEventListener('click', () => {
      const playing = Noel.audio.toggleMusic();
      const track = Noel.audio.getCurrentTrack();
      syncAudioUI();
      showToast(playing ? `正在演奏：${track.title}` : '圣诞八音盒已暂停');
    });
    el.btnMusicPrev?.addEventListener('click', () => {
      const track = Noel.audio.prevTrack();
      syncAudioUI();
      showToast(`切换曲目：${track.title}`);
    });
    el.btnMusicNext?.addEventListener('click', () => {
      const track = Noel.audio.nextTrack();
      syncAudioUI();
      showToast(`切换曲目：${track.title}`);
    });
    Noel.audio.subscribe(() => syncAudioUI());

    el.btnOpenWallet.addEventListener('click', openWalletModal);
    el.btnOpenWalletFromBar.addEventListener('click', openWalletModal);
    el.btnCloseWallet.addEventListener('click', closeWalletModal);
    el.walletModal.addEventListener('click', (e) => { if (e.target === el.walletModal) closeWalletModal(); });

    el.btnJumpLeaderboard.addEventListener('click', () => {
      el.leaderboardSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.querySelectorAll('[data-lb-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        lbFilter = tab.dataset.lbFilter;
        document.querySelectorAll('[data-lb-filter]').forEach((t) => t.classList.toggle('active', t === tab));
        renderLiveLeaderboard();
      });
    });

    el.wishCoreBtn.addEventListener('click', () => executeCeremonyDraw());
    el.btnDrawPrimary.addEventListener('click', () => executeCeremonyDraw());

    el.btnSwitchAccount.addEventListener('click', () => {
      if (isAnimating) return;
      store.logout();
      el.inputGuestName.value = '';
    });

    el.btnBackToHall.addEventListener('click', () => {
      if (isSentinelHash()) history.replaceState(null, '', window.location.pathname);
      if (lastGuestSessionBackup && lastGuestSessionBackup.role === 'guest' && store.db.users[lastGuestSessionBackup.account]) {
        store.saveSession(lastGuestSessionBackup);
        if (store.hasSupabaseConfig()) store.syncPublicState();
      } else {
        store.logout();
        if (store.hasSupabaseConfig()) store.syncPublicState();
      }
    });

    el.btnAdminLogout.addEventListener('click', () => {
      lastGuestSessionBackup = null;
      if (isSentinelHash()) history.replaceState(null, '', window.location.pathname);
      store.logout();
      showToast('已锁定退出监控台');
    });

    el.btnCloseReveal.addEventListener('click', closeRevealModal);
    el.btnDoneReveal.addEventListener('click', () => {
      closeRevealModal();
      el.leaderboardSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    el.revealModal.addEventListener('click', (e) => { if (e.target === el.revealModal) closeRevealModal(); });
    el.btnGoToWallet.addEventListener('click', () => {
      closeRevealModal();
      openWalletModal();
    });
    el.btnDownloadCard.addEventListener('click', () => {
      if (!activeRevealRecord) return;
      store.recordCardDownload(activeRevealRecord);
      Noel.exportWinnerCardPng(activeRevealRecord);
      showToast('已生成并保存高清卡包凭证海报');
    });

    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'M' || e.key === 'm')) {
        e.preventDefault();
        finishIntro(true);
        openSentinelGate();
        return;
      }
      if (e.key === 'Escape') {
        closeRevealModal();
        closeWalletModal();
        closeSentinelGate();
        closeMusicPopover();
        sentinelMonitor.closeVerifyDeleteModal();
        return;
      }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'm' || e.key === 'M') {
        const playing = Noel.audio.toggleMusic();
        syncAudioUI();
      }
    });

    store.subscribe(() => { if (!isAnimating) syncView(); });

    // Background cross-device sync for guest leaderboard, live 20-item stock & wallet
    if (store.hasSupabaseConfig()) {
      if (store.session && store.session.role === 'owner') {
        store.pullSupabaseSnapshotToLocal();
      } else {
        store.syncPublicState();
      }
    }
    setInterval(() => {
      if (document.hidden || isAnimating) return;
      if (!store.hasSupabaseConfig()) return;
      if (store.session && store.session.role === 'owner') return;
      store.syncPublicState();
    }, 8000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || isAnimating || !store.hasSupabaseConfig()) return;
      if (store.session && store.session.role === 'owner') {
        store.pullSupabaseSnapshotToLocal();
      } else {
        store.syncPublicState();
      }
    });

    updateCountdown();
    setInterval(updateCountdown, 1000);
    syncView();
    runOpeningIntro();

    if (isSentinelHash()) openSentinelGate();
  });
})(window);
