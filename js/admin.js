/* ==========================================================================
   NOËL SENTINEL · Stealth Owner-Only Telemetry, Real IP/Geo Radar & Cloud Sync
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  class SentinelMonitor {
    constructor(rootEl, hooks) {
      this.root = rootEl;
      this.hooks = hooks || {};
      this.activeTab = 'telemetry';
      this.userFilter = 'all';
      this.searchQuery = '';
      this.draftPrizes = [];
      this.clockTimer = null;
      this.pollTimer = null;
      this.prizesEditorDirty = false;
      this.pendingVerifyDelete = null;
    }

    startClock() {
      if (this.clockTimer) return;
      const tick = () => {
        const clockEl = this.root.querySelector('#sentinelLiveClock');
        if (clockEl) clockEl.textContent = Noel.formatTime(new Date());
      };
      tick();
      this.clockTimer = setInterval(tick, 1000);
    }

    stopClock() {
      if (this.clockTimer) { clearInterval(this.clockTimer); this.clockTimer = null; }
    }

    startPolling() {
      if (!Noel.store.hasSupabaseConfig()) return;
      // Pull immediately when opening Admin Console if not synced in the last 2s
      if (Date.now() - (Noel.store.cloudState.lastSyncedAt || 0) > 2000) {
        Noel.store.pullSupabaseSnapshotToLocal();
      }
      if (this.pollTimer) return;
      this.pollTimer = setInterval(() => {
        if (document.hidden) return;
        if (!Noel.store.session || Noel.store.session.role !== 'owner') return;
        if (!Noel.store.hasSupabaseConfig()) return;
        Noel.store.pullSupabaseSnapshotToLocal();
      }, 5000);
    }

    stopPolling() {
      if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    }

    render() {
      const store = Noel.store;
      const stats = store.getAnalytics();
      this.startClock();

      const cloudBadge = this.root.querySelector('#sentinelCloudBadge');
      if (cloudBadge) {
        if (stats.cloudConnected) {
          if (stats.cloudError) {
            cloudBadge.textContent = 'CLOUD SYNC ERROR';
          } else if (stats.cloudLastSyncedAt) {
            const t = Noel.formatTime(new Date(stats.cloudLastSyncedAt)).slice(11);
            cloudBadge.textContent = `SUPABASE LIVE · ${t}`;
          } else {
            cloudBadge.textContent = 'SUPABASE CLOUD';
          }
        } else {
          cloudBadge.textContent = 'LOCAL ONLY';
        }
        cloudBadge.classList.toggle('is-cloud', stats.cloudConnected && !stats.cloudError);
      }

      const kpiEl = this.root.querySelector('#adminKpiGrid');
      if (kpiEl) {
        kpiEl.innerHTML = `
          <div class="sentinel-kpi">
            <span class="kpi-kicker">GUESTS</span>
            <span class="kpi-label">入场宾客 / 已抽</span>
            <strong class="kpi-value">${stats.totalUsers} <small>/ ${stats.drawnUsers}</small></strong>
            <span class="kpi-sub">参与率 ${stats.participationRate}% · 独立 IP ${stats.uniqueIpsCount}</span>
          </div>
          <div class="sentinel-kpi kpi-gold">
            <span class="kpi-kicker">RED PACKET PAYOUT</span>
            <span class="kpi-label">待发红包总额</span>
            <strong class="kpi-value">¥${stats.totalPayoutRmb.toFixed(2)}</strong>
            <span class="kpi-sub">SSR×${stats.tierCounts.SSR} · SR×${stats.tierCounts.SR} · R×${stats.tierCounts.R}</span>
          </div>
          <div class="sentinel-kpi kpi-prism">
            <span class="kpi-kicker">MYSTERY GIFT</span>
            <span class="kpi-label">唯一神秘大奖</span>
            <strong class="kpi-value">${stats.mysteryWinner ? '已出' : '待出'}</strong>
            <span class="kpi-sub">${stats.mysteryWinner ? '欧皇：' + escapeHtml(stats.mysteryWinner) : '奖池尚余 1 份'}</span>
          </div>
          <div class="sentinel-kpi kpi-crimson">
            <span class="kpi-kicker">EMPEROR VS LOG</span>
            <span class="kpi-label">欧皇 / 非酋(滚木)</span>
            <strong class="kpi-value">${stats.emperorHits} <small>/ ${stats.feiqiuHits}</small></strong>
            <span class="kpi-sub">SSR+神秘 为欧皇 · N 为非酋</span>
          </div>
          <div class="sentinel-kpi kpi-shield">
            <span class="kpi-kicker">SILENT IP GUARD</span>
            <span class="kpi-label">静默同 IP 拦截</span>
            <strong class="kpi-value">${stats.ipBlockedAttempts}</strong>
            <span class="kpi-sub">总防重拦截 ${stats.blockedAttempts} 次（对宾客隐身）</span>
          </div>
          <div class="sentinel-kpi${stats.stockTotals.isSoldOut ? ' kpi-crimson' : ''}">
            <span class="kpi-kicker">POOL INVENTORY</span>
            <span class="kpi-label">奖池剩余库存</span>
            <strong class="kpi-value">${stats.stockTotals.isSoldOut ? '已售罄' : `${stats.stockTotals.remaining} <small>/ ${stats.stockTotals.totalMax}</small>`}</strong>
            <span class="kpi-sub">卡券下载 ${stats.cardDownloads} 次 · ${store.db.ipLockEnabled ? '静默 IP 锁开启' : 'IP 锁关闭'}</span>
          </div>
        `;
      }

      this.renderSplineChart(stats);
      this.renderDonutChart(stats);
      this.renderEventStream(stats);
      this.renderPrizeDistribution(stats);
      this.renderUsersTable(stats);
      // Avoid clobbering unsaved edits in the Prizes tab during 5-second cloud polling
      if (this.activeTab === 'prizes' && !this.prizesEditorDirty) {
        this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
        this.renderPrizeConfig();
      }
    }

    setTab(tabName) {
      this.activeTab = tabName;
      this.root.querySelectorAll('.admin-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.adminTab === tabName));
      this.root.querySelectorAll('.admin-tab-pane').forEach((p) => { p.hidden = p.dataset.adminPane !== tabName; });
      if (tabName === 'prizes') {
        this.prizesEditorDirty = false;
        this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
        this.renderPrizeConfig();
      } else {
        this.render();
      }
    }

    renderSplineChart(stats) {
      const wrap = this.root.querySelector('#adminHourlyWrap');
      if (!wrap) return;
      const buckets = stats.hourlyBuckets;
      const W = 520, H = 190, padX = 28, padTop = 22, padBottom = 30;
      const plotW = W - padX * 2, plotH = H - padTop - padBottom;
      const maxVal = Math.max(2, ...buckets.map((b) => b.count));

      const pts = buckets.map((b, i) => ({
        x: padX + (i / (buckets.length - 1)) * plotW,
        y: padTop + plotH - (b.count / maxVal) * plotH,
        count: b.count,
        label: b.label
      }));

      let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        lineD += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

      const dots = pts.map((p) => `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#fff5d4" stroke="#d8b377" stroke-width="2"/>
          ${p.count > 0 ? `<text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" fill="#f3dfc1" font-size="11" font-weight="600">${p.count}</text>` : ''}
          <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="rgba(251,246,238,0.5)" font-size="10.5">${p.label.slice(0, 2)}h</text>
        </g>
      `).join('');

      wrap.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="spline-svg">
          <defs>
            <linearGradient id="splineAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e5c185" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#e5c185" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          <path d="${areaD}" fill="url(#splineAreaGrad)"/>
          <path d="${lineD}" fill="none" stroke="#e5c185" stroke-width="2.2" stroke-linecap="round"/>
          ${dots}
        </svg>
      `;
    }

    renderDonutChart(stats) {
      const wrap = this.root.querySelector('#adminDonutWrap');
      if (!wrap) return;
      const total = stats.totalDraws;
      const tiers = [
        { name: '神秘大奖 (欧皇)', color: '#ff9de8', count: stats.tierCounts.MYSTERY },
        { name: 'SSR ¥30 (欧皇)', color: '#f7d179', count: stats.tierCounts.SSR },
        { name: 'SR ¥0.91 红包', color: '#f2788b', count: stats.tierCounts.SR },
        { name: 'R ¥0.08 红包', color: '#6edbb8', count: stats.tierCounts.R },
        { name: 'N 滚木 (非酋)', color: '#98c7ea', count: stats.tierCounts.N }
      ];

      const radius = 62, circ = 2 * Math.PI * radius;
      let offset = 0;
      const segments = total > 0
        ? tiers.map((t) => {
            const len = (t.count / total) * circ;
            const seg = `<circle cx="84" cy="84" r="${radius}" fill="none" stroke="${t.color}" stroke-width="15" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 84 84)"/>`;
            offset += len;
            return seg;
          }).join('')
        : `<circle cx="84" cy="84" r="${radius}" fill="none" stroke="rgba(229,193,133,0.14)" stroke-width="15"/>`;

      const legendHtml = tiers.map((t) => {
        const pct = total > 0 ? ((t.count / total) * 100).toFixed(1) : '0.0';
        return `
          <div class="donut-legend-row">
            <span class="legend-dot" style="background:${t.color}"></span>
            <span class="legend-name">${t.name}</span>
            <strong class="legend-val">${t.count} 份</strong>
            <span class="legend-pct">${pct}%</span>
          </div>
        `;
      }).join('');

      wrap.innerHTML = `
        <div class="donut-layout">
          <svg viewBox="0 0 168 168" class="donut-svg">
            <circle cx="84" cy="84" r="${radius}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="15"/>
            ${segments}
            <text x="84" y="79" text-anchor="middle" fill="#fbf6ee" font-size="24" font-weight="600" font-family="Georgia, serif">${total}</text>
            <text x="84" y="99" text-anchor="middle" fill="rgba(251,246,238,0.5)" font-size="10.5">总计开出</text>
          </svg>
          <div class="donut-legend">${legendHtml}</div>
        </div>
      `;
    }

    renderEventStream(stats) {
      const wrap = this.root.querySelector('#sentinelEventFeed');
      if (!wrap) return;
      if (stats.events.length === 0) {
        wrap.innerHTML = `<div class="feed-empty">后台 IP 与地理位置监控流已就绪，等待宾客入场…</div>`;
        return;
      }
      const tagMap = {
        login: { cls: 'ev-login', text: '入场' },
        draw: { cls: 'ev-draw', text: '开奖' },
        rare: { cls: 'ev-rare', text: '欧皇' },
        blocked: { cls: 'ev-blocked', text: '拦截' },
        ip_block: { cls: 'ev-blocked', text: 'IP锁' },
        download: { cls: 'ev-dl', text: '卡券' },
        admin: { cls: 'ev-admin', text: '主理' }
      };
      wrap.innerHTML = stats.events.slice(0, 36).map((ev) => {
        const tag = tagMap[ev.type] || tagMap.login;
        return `
          <div class="feed-item">
            <span class="feed-tag ${tag.cls}">${tag.text}</span>
            <span class="feed-msg">${escapeHtml(ev.message)}</span>
            <span class="feed-time">${escapeHtml(ev.timeStr.slice(11))}</span>
          </div>
        `;
      }).join('');
    }

    renderPrizeDistribution(stats) {
      const wrap = this.root.querySelector('#adminPrizeDistWrap');
      if (!wrap) return;
      wrap.innerHTML = stats.prizeStats.map((p) => {
        const tier = Noel.TIERS[p.tier] || Noel.TIERS.N;
        const stockText = p.stock < 0 ? '不限量' : `余 ${p.stock} / ${p.maxStock}`;
        return `
          <div class="dist-row">
            <img class="dist-thumb" src="${escapeHtml(p.image)}" alt="" />
            <div class="dist-info">
              <div class="dist-top">
                <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
                <strong class="dist-name">${escapeHtml(p.name)}</strong>
                <span class="dist-stock">${stockText}</span>
              </div>
              <div class="dist-bar-track">
                <div class="dist-bar-fill" style="width:${Math.min(100, Math.max(p.wonCount > 0 ? 4 : 0, p.actualPct)).toFixed(1)}%; background:${tier.accent}"></div>
              </div>
            </div>
            <div class="dist-metrics">
              <strong>${p.wonCount} 次</strong>
              <span>实占 ${p.actualPct.toFixed(1)}% · 设 ${p.theoreticalPct.toFixed(1)}%</span>
            </div>
          </div>
        `;
      }).join('');
    }

    renderUsersTable(stats) {
      const tbody = this.root.querySelector('#adminUsersTbody');
      const countLabel = this.root.querySelector('#adminUsersCount');
      if (!tbody) return;

      const drawMap = {};
      stats.draws.forEach((d) => { drawMap[d.id] = d; });
      const q = this.searchQuery.trim().toLowerCase();

      const filtered = stats.usersList.filter((u) => {
        const draw = u.drawId ? drawMap[u.drawId] : null;
        if (this.userFilter === 'drawn' && !u.hasDrawn) return false;
        if (this.userFilter === 'emperor' && (!draw || (draw.tier !== 'MYSTERY' && draw.tier !== 'SSR'))) return false;
        if (this.userFilter === 'feiqiu' && (!draw || draw.tier !== 'N')) return false;
        if (this.userFilter === 'blocked' && !(u.blockedHits > 0)) return false;

        if (q) {
          const hay = `${u.displayName} ${u.ip || ''} ${u.ipLocation || ''} ${draw ? draw.prizeName : ''} ${draw ? draw.serial : ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (countLabel) countLabel.textContent = `共 ${filtered.length} 位宾客`;

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty">暂无符合条件的宾客记录（可点击右上角「注入演示数据」预览完整 IP 与报表效果）</td></tr>`;
        return;
      }

      tbody.innerHTML = '';
      filtered.forEach((u) => {
        const draw = u.drawId ? drawMap[u.drawId] : null;
        const tier = draw ? (Noel.TIERS[draw.tier] || Noel.TIERS.N) : null;
        const ipLocked = Boolean(
          (u.ipHash && Noel.store.db.claimedIps[u.ipHash]) ||
          (u.deviceId && Noel.store.db.claimedDevices[u.deviceId])
        );
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div class="user-cell-name">${escapeHtml(u.displayName)} ${u.blockedHits > 0 ? `<span class="blk-mini-pill">静默拦截×${u.blockedHits}</span>` : ''}</div>
            <div class="user-cell-id">${draw ? escapeHtml(draw.serial) : '待参与'}</div>
          </td>
          <td>
            <div class="mono-cell">${escapeHtml(u.ip || u.ipMasked || '未知')}</div>
            <div class="user-cell-id">${escapeHtml(u.ipLocation || '位置解析中')}</div>
          </td>
          <td>
            ${u.hasDrawn
              ? '<span class="status-chip status-done">已抽奖</span>'
              : '<span class="status-chip status-wait">未抽奖</span>'}
          </td>
          <td>
            ${draw
              ? `<div class="table-prize-cell">
                  <img src="${escapeHtml(draw.prizeImage)}" alt="" class="table-prize-img" />
                  <div>
                    <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
                    <strong>${escapeHtml(draw.prizeName)}</strong>
                  </div>
                </div>`
              : '<span class="muted-dash">—</span>'}
          </td>
          <td>
            ${tier && tier.rankTag ? `<span class="rank-pill ${tier.rankClass}">${tier.rankTag}</span>` : '<span class="muted-dash">—</span>'}
          </td>
          <td class="mono-cell">${escapeHtml(draw ? draw.timeStr : u.firstLoginStr)}</td>
          <td>
            <div class="table-actions">
              ${draw ? `<button type="button" class="mini-ghost-btn" data-act="card">卡券</button>` : ''}
              ${ipLocked ? `<button type="button" class="mini-ghost-btn" data-act="unblock-ip">解封IP</button>` : ''}
              ${u.hasDrawn ? `<button type="button" class="mini-ghost-btn" data-act="reset">重赋</button>` : ''}
              <button type="button" class="mini-danger-inline" data-act="verify-delete">核验删除</button>
            </div>
          </td>
        `;

        tr.querySelector('[data-act="card"]')?.addEventListener('click', () => {
          Noel.exportWinnerCardPng(draw);
          if (this.hooks.toast) this.hooks.toast(`已为「${u.displayName}」生成领奖凭证`);
        });
        tr.querySelector('[data-act="unblock-ip"]')?.addEventListener('click', async () => {
          const res = await Noel.store.unblockIpForUser(u.account);
          if (this.hooks.toast) this.hooks.toast(res && res.ok ? `已释放 IP ${u.ip || ''} 的限制` : (res && res.error) || '解封失败');
        });
        tr.querySelector('[data-act="reset"]')?.addEventListener('click', async () => {
          const res = await Noel.store.resetUserChance(u.account);
          if (this.hooks.toast) this.hooks.toast(res && res.ok ? `已为「${u.displayName}」重赋资格` : (res && res.error) || '操作失败');
        });
        tr.querySelector('[data-act="verify-delete"]')?.addEventListener('click', () => {
          this.openVerifyDeleteModal(u, draw);
        });
        tbody.appendChild(tr);
      });
    }

    openVerifyDeleteModal(user, draw) {
      const modal = document.getElementById('verifyDeleteModal');
      const summaryEl = document.getElementById('verifyDeleteSummary');
      const checkEl = document.getElementById('verifyDeleteConfirmCheck');
      const reasonEl = document.getElementById('verifyDeleteReason');
      const confirmBtn = document.getElementById('btnConfirmVerifyDelete');
      if (!modal || !summaryEl || !checkEl || !confirmBtn) return;

      this.pendingVerifyDelete = { account: user.account, displayName: user.displayName, hasDraw: Boolean(draw) };

      const tier = draw ? (Noel.TIERS[draw.tier] || Noel.TIERS.N) : null;
      const prizeObj = draw ? Noel.store.db.prizes.find((p) => p.id === draw.prizeId) : null;
      const canRelease = Boolean(draw && prizeObj && prizeObj.stock >= 0 && prizeObj.maxStock > 0 && prizeObj.stock < prizeObj.maxStock);
      const stockPreview = canRelease
        ? `当前库存 ${prizeObj.stock}/${prizeObj.maxStock} → 释放后 ${prizeObj.stock + 1}/${prizeObj.maxStock}`
        : draw
          ? '将删除中奖记录并解除 IP / 设备绑定'
          : '该宾客尚未抽奖，不影响奖池库存';

      summaryEl.innerHTML = `
        <div class="verify-meta-grid">
          <div class="verify-meta-item">
            <span>宾客姓名</span>
            <strong>${escapeHtml(user.displayName)}</strong>
          </div>
          <div class="verify-meta-item">
            <span>中奖编号</span>
            <strong class="mono-cell">${draw ? escapeHtml(draw.serial) : '未抽奖'}</strong>
          </div>
          <div class="verify-meta-item">
            <span>真实 IP / 地区</span>
            <strong class="mono-cell">${escapeHtml(user.ip || user.ipMasked || '未知')}${user.ipLocation ? ' · ' + escapeHtml(user.ipLocation) : ''}</strong>
          </div>
          <div class="verify-meta-item">
            <span>记录时间</span>
            <strong class="mono-cell">${escapeHtml(draw ? draw.timeStr : user.firstLoginStr)}</strong>
          </div>
        </div>
        ${draw
          ? `<div class="verify-prize-box">
              <img src="${escapeHtml(draw.prizeImage)}" alt="" class="verify-prize-img" />
              <div class="verify-prize-info">
                <div class="verify-prize-tags">
                  <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
                  ${tier.rankTag ? `<span class="rank-pill ${tier.rankClass}">${tier.rankTag}</span>` : ''}
                </div>
                <strong>${escapeHtml(draw.prizeName)}</strong>
                <small>${draw.amount > 0 ? '红包金额 ¥' + Number(draw.amount).toFixed(2) : escapeHtml(draw.desc || '')}</small>
              </div>
            </div>`
          : ''}
        <div class="verify-release-banner${draw ? ' has-release' : ''}">
          <strong>${draw ? '✦ 释放奖品预览：' : '提示：'}</strong>${draw ? `删除后将自动释放 +1 份「${escapeHtml(draw.prizeName)}」回奖池（${stockPreview}），并解除该宾客 IP/设备限制。` : stockPreview}
        </div>
      `;

      checkEl.checked = false;
      if (reasonEl) reasonEl.value = '';
      modal.querySelectorAll('.verify-reason-chip').forEach((c) => c.classList.remove('active'));
      confirmBtn.disabled = true;
      confirmBtn.textContent = draw ? '确认核验删除并释放奖品' : '确认核验删除记录';
      modal.hidden = false;
    }

    closeVerifyDeleteModal() {
      const modal = document.getElementById('verifyDeleteModal');
      if (modal) modal.hidden = true;
      this.pendingVerifyDelete = null;
    }

    renderPrizeConfig() {
      const listEl = this.root.querySelector('#adminPrizeEditorList');
      const chkStock = this.root.querySelector('#adminToggleConsumeStock');
      const chkIp = this.root.querySelector('#adminToggleIpLock');
      const sbUrl = this.root.querySelector('#supabaseUrlInput');
      const sbKey = this.root.querySelector('#supabaseKeyInput');
      if (!listEl) return;

      if (chkStock) chkStock.checked = Noel.store.db.consumeStock;
      if (chkIp) chkIp.checked = Noel.store.db.ipLockEnabled !== false;
      if (sbUrl && document.activeElement !== sbUrl) sbUrl.value = Noel.store.db.supabaseUrl || '';
      if (sbKey && document.activeElement !== sbKey) sbKey.value = Noel.store.db.supabaseAnonKey || '';

      listEl.innerHTML = '';
      this.draftPrizes.forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = 'admin-prize-row';
        row.innerHTML = `
          <img class="admin-prize-thumb" src="${escapeHtml(p.image)}" alt="" />
          <div class="admin-prize-fields">
            <div class="admin-prize-top">
              <input class="lux-input-sm" data-field="name" value="${escapeHtml(p.name)}" maxlength="30" />
              <select class="lux-select-sm" data-field="tier">
                <option value="MYSTERY" ${p.tier === 'MYSTERY' ? 'selected' : ''}>MYSTERY 神秘</option>
                <option value="SSR" ${p.tier === 'SSR' ? 'selected' : ''}>SSR 欧皇</option>
                <option value="SR" ${p.tier === 'SR' ? 'selected' : ''}>SR 红包</option>
                <option value="R" ${p.tier === 'R' ? 'selected' : ''}>R 红包</option>
                <option value="N" ${p.tier === 'N' ? 'selected' : ''}>N 非酋</option>
              </select>
              <label class="inline-num-field">
                <span>权重</span>
                <input class="lux-input-sm num-in" type="number" min="1" max="999" data-field="weight" value="${Number(p.weight) || 10}" />
              </label>
              <label class="inline-num-field">
                <span>库存(-1无限)</span>
                <input class="lux-input-sm num-in" type="number" min="-1" max="9999" data-field="stock" value="${p.stock}" />
              </label>
            </div>
            <input class="lux-input-sm desc-in" data-field="desc" value="${escapeHtml(p.desc || '')}" maxlength="64" />
          </div>
        `;
        row.querySelectorAll('[data-field]').forEach((inp) => {
          inp.addEventListener('input', () => {
            this.prizesEditorDirty = true;
            const f = inp.dataset.field;
            if (f === 'weight') this.draftPrizes[idx].weight = Math.max(1, parseInt(inp.value, 10) || 1);
            else if (f === 'stock') {
              const v = parseInt(inp.value, 10);
              this.draftPrizes[idx].stock = isNaN(v) ? -1 : v;
              if (!isNaN(v) && v > 0) this.draftPrizes[idx].maxStock = v;
            } else {
              this.draftPrizes[idx][f] = inp.value;
            }
          });
        });
        listEl.appendChild(row);
      });
    }

    bindEvents() {
      this.root.querySelectorAll('.admin-tab-btn').forEach((b) => b.addEventListener('click', () => this.setTab(b.dataset.adminTab)));
      this.root.querySelectorAll('.filter-pill').forEach((p) => {
        p.addEventListener('click', () => {
          this.userFilter = p.dataset.filter;
          this.root.querySelectorAll('.filter-pill').forEach((x) => x.classList.toggle('active', x === p));
          this.render();
        });
      });
      this.root.querySelector('#adminUserSearch')?.addEventListener('input', (e) => { this.searchQuery = e.target.value; this.render(); });
      this.root.querySelector('#adminToggleConsumeStock')?.addEventListener('change', () => { this.prizesEditorDirty = true; });
      this.root.querySelector('#adminToggleIpLock')?.addEventListener('change', () => { this.prizesEditorDirty = true; });

      this.root.querySelector('#btnSeedDemoData')?.addEventListener('click', async () => {
        const res = await Noel.store.seedDemoAnalyticsData();
        if (!res || !res.ok) {
          if (this.hooks.toast) this.hooks.toast((res && res.error) || '注入演示数据失败');
          return;
        }
        const n = res.added || 0;
        if (this.hooks.toast) this.hooks.toast(n > 0 ? `已注入 ${n} 条含 IP/位置的实时榜单与监控演示数据` : '演示数据已存在');
      });
      this.root.querySelector('#btnAdminExportCsv')?.addEventListener('click', () => this.exportCsv());
      this.root.querySelector('#btnAdminExportJson')?.addEventListener('click', () => {
        const blob = new Blob([Noel.store.exportBackupJson()], { type: 'application/json;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `NoelSentinel_监控备份_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
        if (this.hooks.toast) this.hooks.toast('已导出监控 JSON 备份');
      });
      const fileImport = this.root.querySelector('#adminImportJsonInput');
      this.root.querySelector('#btnAdminImportJson')?.addEventListener('click', () => fileImport?.click());
      fileImport?.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            Noel.store.importBackupJson(String(reader.result || ''));
            if (this.hooks.toast) this.hooks.toast('已导入 JSON 监控备份');
          } catch (err) {
            if (this.hooks.toast) this.hooks.toast(err.message || '导入失败');
          }
          fileImport.value = '';
        };
        reader.readAsText(file);
      });
      this.root.querySelector('#btnAdminClearRecords')?.addEventListener('click', async () => {
        if (!window.confirm('高危操作：确定要清空全部云端抽奖与宾客记录，并恢复全部库存吗？已有真实中奖记录将被永久清除！')) return;
        const res = await Noel.store.clearAllRecords();
        if (!res || !res.ok) {
          if (this.hooks.toast) this.hooks.toast((res && res.error) || '清空失败');
          return;
        }
        this.prizesEditorDirty = false;
        this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
        if (this.activeTab === 'prizes') this.renderPrizeConfig();
        if (this.hooks.toast) this.hooks.toast('已清空全部监控档案与 IP 绑定，并恢复奖池库存');
      });

      // Manual verification delete modal bindings
      const vdModal = document.getElementById('verifyDeleteModal');
      const vdCheck = document.getElementById('verifyDeleteConfirmCheck');
      const vdReason = document.getElementById('verifyDeleteReason');
      const vdConfirm = document.getElementById('btnConfirmVerifyDelete');
      document.getElementById('btnCloseVerifyDelete')?.addEventListener('click', () => this.closeVerifyDeleteModal());
      document.getElementById('btnCancelVerifyDelete')?.addEventListener('click', () => this.closeVerifyDeleteModal());
      vdModal?.addEventListener('click', (e) => { if (e.target === vdModal) this.closeVerifyDeleteModal(); });
      vdModal?.querySelectorAll('.verify-reason-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          vdModal.querySelectorAll('.verify-reason-chip').forEach((c) => c.classList.toggle('active', c === chip));
          if (vdReason) vdReason.value = chip.dataset.reason || chip.textContent.trim();
        });
      });
      vdCheck?.addEventListener('change', () => {
        if (vdConfirm) vdConfirm.disabled = !vdCheck.checked;
      });
      vdConfirm?.addEventListener('click', async () => {
        if (!this.pendingVerifyDelete || !vdCheck || !vdCheck.checked) return;
        const target = this.pendingVerifyDelete;
        const reason = vdReason ? vdReason.value.trim() : '';
        vdConfirm.disabled = true;
        vdConfirm.textContent = '核验执行中…';
        const res = await Noel.store.verifiedDeleteUser(target.account, { releasePrize: true, reason });
        if (!res || !res.ok) {
          vdConfirm.disabled = false;
          vdConfirm.textContent = target.hasDraw ? '确认核验删除并释放奖品' : '确认核验删除记录';
          if (this.hooks.toast) this.hooks.toast((res && res.error) || '核验删除失败');
          return;
        }
        this.closeVerifyDeleteModal();
        if (this.hooks.toast) {
          if (res.releasedPrize) {
            const stockNote = res.beforeStock !== null && res.afterStock !== null ? `（库存 ${res.beforeStock} → ${res.afterStock}）` : '';
            this.hooks.toast(`已核验删除「${target.displayName}」，并释放 1 份「${res.prizeName}」回奖池${stockNote}`);
          } else {
            this.hooks.toast(`已核验删除「${target.displayName}」的档案记录`);
          }
        }
      });
      this.root.querySelector('#btnAdminRestoreStock')?.addEventListener('click', async () => {
        const res = await Noel.store.restoreAllStock();
        if (!res || !res.ok) {
          if (this.hooks.toast) this.hooks.toast((res && res.error) || '补满库存失败');
          return;
        }
        this.prizesEditorDirty = false;
        this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
        this.renderPrizeConfig();
        if (this.hooks.toast) this.hooks.toast('已补满全部限量奖品库存');
      });
      this.root.querySelector('#btnRotateOwnerKey')?.addEventListener('click', async () => {
        const inp = this.root.querySelector('#newOwnerKeyInput');
        if (!inp) return;
        const res = await Noel.store.rotateOwnerKey(inp.value);
        if (!res.ok) { if (this.hooks.toast) this.hooks.toast(res.error); return; }
        inp.value = '';
        if (this.hooks.toast) this.hooks.toast('主理人密钥已通过 SHA-256 加密更新（已同步云端）');
      });
      this.root.querySelector('#btnSaveSupabase')?.addEventListener('click', async () => {
        const url = this.root.querySelector('#supabaseUrlInput')?.value || '';
        const key = this.root.querySelector('#supabaseKeyInput')?.value || '';
        if (url && key) {
          const check = await Noel.store.testSupabaseConnection(url, key);
          if (!check.ok) { if (this.hooks.toast) this.hooks.toast(check.error); return; }
        }
        await Noel.store.saveSupabaseConfig(url, key);
        if (url && key) {
          const synced = await Noel.store.pullSupabaseSnapshotToLocal();
          this.startPolling();
          if (this.hooks.toast) this.hooks.toast(synced.ok ? `Supabase 云端已连通！同步 ${synced.count} 条记录` : (synced.error || 'Supabase 配置已保存'));
        } else {
          this.stopPolling();
          if (this.hooks.toast) this.hooks.toast('已切换回本地模式');
        }
      });
      this.root.querySelector('#btnSyncSupabaseNow')?.addEventListener('click', async () => {
        const res = await Noel.store.pullSupabaseSnapshotToLocal();
        if (this.hooks.toast) this.hooks.toast(res.ok ? `云端同步完成，当前共 ${res.count} 条中奖记录` : res.error);
      });
      this.root.querySelector('#btnAdminSaveConfig')?.addEventListener('click', async () => {
        const chkStock = this.root.querySelector('#adminToggleConsumeStock');
        const chkIp = this.root.querySelector('#adminToggleIpLock');
        const res = await Noel.store.updateSettings({
          prizes: this.draftPrizes,
          consumeStock: chkStock ? chkStock.checked : true,
          ipLockEnabled: chkIp ? chkIp.checked : true
        });
        if (!res || !res.ok) {
          if (this.hooks.toast) this.hooks.toast((res && res.error) || '保存配置失败');
          return;
        }
        this.prizesEditorDirty = false;
        this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
        this.renderPrizeConfig();
        if (this.hooks.toast) this.hooks.toast('奖池与静默防重策略已保存并同步全网');
      });
    }

    exportCsv() {
      const stats = Noel.store.getAnalytics();
      if (stats.usersList.length === 0) { if (this.hooks.toast) this.hooks.toast('暂无数据可导出'); return; }
      const drawMap = {};
      stats.draws.forEach((d) => { drawMap[d.id] = d; });
      const header = ['宾客姓名', '真实IP', '大概位置', '状态', '中奖编号', '稀有度', '欧皇/非酋', '奖品名称', '红包金额(RMB)', '时间'];
      const rows = stats.usersList.map((u) => {
        const d = u.drawId ? drawMap[u.drawId] : null;
        const tier = d ? (Noel.TIERS[d.tier] || {}) : {};
        return [
          u.displayName,
          u.ip || u.ipMasked || '',
          u.ipLocation || '',
          u.hasDrawn ? '已抽奖' : '未抽奖',
          d ? d.serial : '',
          d ? d.tier : '',
          tier.rankTag || '',
          d ? d.prizeName : '',
          d ? (d.amount || 0) : 0,
          d ? d.timeStr : u.firstLoginStr
        ];
      });
      const csv = '\uFEFF' + [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NoelSentinel_圣诞中奖与IP台账_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      if (this.hooks.toast) this.hooks.toast('已导出含 IP、位置与红包金额的 CSV 报表');
    }
  }

  Noel.SentinelMonitor = SentinelMonitor;
})(window);
