/* ==========================================================================
   NOËL SENTINEL · Owner-Only Real-Time Telemetry & Monitoring Command Center
   Live Event Stream, Anti-Cheat Radar, SVG Spline Chart, Stock Alerts & Auth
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
      this.activeTab = 'telemetry'; // 'telemetry' | 'users' | 'prizes'
      this.userFilter = 'all';
      this.searchQuery = '';
      this.draftPrizes = [];
      this.clockTimer = null;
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
      if (this.clockTimer) {
        clearInterval(this.clockTimer);
        this.clockTimer = null;
      }
    }

    render() {
      const store = Noel.store;
      const stats = store.getAnalytics();
      this.startClock();

      // Low Stock Alert Ribbon
      const alertBar = this.root.querySelector('#sentinelAlertBanner');
      if (alertBar) {
        if (stats.lowStockAlerts.length > 0) {
          const names = stats.lowStockAlerts.map((p) => `${p.name}(余${p.stock})`).join('、');
          alertBar.innerHTML = `<span class="alert-pulse"></span> <strong>库存预警：</strong>${escapeHtml(names)}`;
          alertBar.hidden = false;
        } else {
          alertBar.hidden = true;
        }
      }

      // 6 Live Executive KPI Telemetry Cards
      const kpiEl = this.root.querySelector('#adminKpiGrid');
      if (kpiEl) {
        kpiEl.innerHTML = `
          <div class="sentinel-kpi">
            <span class="kpi-kicker">REGISTERED GUESTS</span>
            <span class="kpi-label">累计入场贵宾</span>
            <strong class="kpi-value">${stats.totalUsers}</strong>
            <span class="kpi-sub">独立通行凭证账号</span>
          </div>
          <div class="sentinel-kpi kpi-gold">
            <span class="kpi-kicker">COMPLETED DRAWS</span>
            <span class="kpi-label">已完成抽奖</span>
            <strong class="kpi-value">${stats.drawnUsers}</strong>
            <span class="kpi-sub">转化率 ${stats.participationRate}% · 待抽 ${stats.pendingUsers} 人</span>
          </div>
          <div class="sentinel-kpi kpi-crimson">
            <span class="kpi-kicker">RARE DROPS</span>
            <span class="kpi-label">SSR / SR 大奖中出</span>
            <strong class="kpi-value">${stats.highTierHits}</strong>
            <span class="kpi-sub">SSR ${stats.tierCounts.SSR} · SR ${stats.tierCounts.SR}</span>
          </div>
          <div class="sentinel-kpi">
            <span class="kpi-kicker">VAULT INVENTORY</span>
            <span class="kpi-label">有限珍品总余量</span>
            <strong class="kpi-value">${stats.finiteRemaining}</strong>
            <span class="kpi-sub">${store.db.consumeStock ? '库存实时扣减保护中' : '不限量派发模式'}</span>
          </div>
          <div class="sentinel-kpi kpi-shield">
            <span class="kpi-kicker">ANTI-CHEAT SHIELD</span>
            <span class="kpi-label">防刷拦截次数</span>
            <strong class="kpi-value">${stats.blockedAttempts}</strong>
            <span class="kpi-sub">重复抽奖 / 非法鉴权拦截</span>
          </div>
          <div class="sentinel-kpi">
            <span class="kpi-kicker">CEREMONY SHARES</span>
            <span class="kpi-label">鎏金贺卡下载</span>
            <strong class="kpi-value">${stats.cardDownloads}</strong>
            <span class="kpi-sub">轮盘 ${stats.modeCounts.wheel} · 礼匣 ${stats.modeCounts.giftbox}</span>
          </div>
        `;
      }

      this.renderSplineChart(stats);
      this.renderDonutChart(stats);
      this.renderEventStream(stats);
      this.renderPrizeDistribution(stats);
      this.renderUsersTable(stats);
      if (this.activeTab === 'prizes') {
        this.renderPrizeConfig();
      }
    }

    setTab(tabName) {
      this.activeTab = tabName;
      this.root.querySelectorAll('.admin-tab-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.adminTab === tabName);
      });
      this.root.querySelectorAll('.admin-tab-pane').forEach((pane) => {
        pane.hidden = pane.dataset.adminPane !== tabName;
      });
      if (tabName === 'prizes') {
        this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
        this.renderPrizeConfig();
      } else {
        this.render();
      }
    }

    // Glowing Smooth SVG Area Spline Chart (Hourly Activity Velocity)
    renderSplineChart(stats) {
      const wrap = this.root.querySelector('#adminHourlyWrap');
      if (!wrap) return;
      const buckets = stats.hourlyBuckets;
      const W = 520;
      const H = 190;
      const padX = 28;
      const padTop = 22;
      const padBottom = 30;
      const plotW = W - padX * 2;
      const plotH = H - padTop - padBottom;
      const maxVal = Math.max(2, ...buckets.map((b) => b.count));

      const pts = buckets.map((b, i) => {
        const x = padX + (i / (buckets.length - 1)) * plotW;
        const y = padTop + plotH - (b.count / maxVal) * plotH;
        return { x, y, count: b.count, label: b.label };
      });

      // Build smooth cubic Bezier curve
      let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        lineD += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

      const gridLines = [0, 0.5, 1].map((frac) => {
        const y = (padTop + plotH * (1 - frac)).toFixed(1);
        return `<line x1="${padX}" y1="${y}" x2="${W - padX}" y2="${y}" stroke="rgba(244,214,140,0.1)" stroke-dasharray="3 4"/>`;
      }).join('');

      const dots = pts.map((p) => `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#fff5d4" stroke="#d8a74e" stroke-width="2"/>
          ${p.count > 0 ? `<text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" fill="#f7d179" font-size="11" font-weight="700">${p.count}</text>` : ''}
          <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="rgba(250,243,228,0.52)" font-size="10.5">${p.label.slice(0, 2)}h</text>
        </g>
      `).join('');

      wrap.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="spline-svg" aria-label="实时抽奖活跃曲线">
          <defs>
            <linearGradient id="splineAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f7d179" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#f7d179" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          ${gridLines}
          <path d="${areaD}" fill="url(#splineAreaGrad)"/>
          <path d="${lineD}" fill="none" stroke="#f7d179" stroke-width="2.6" stroke-linecap="round"/>
          ${dots}
        </svg>
      `;
    }

    renderDonutChart(stats) {
      const wrap = this.root.querySelector('#adminDonutWrap');
      if (!wrap) return;
      const total = stats.totalDraws;
      const tiers = [
        { code: 'SSR', name: 'SSR 圣夜奇迹', color: '#f7d179', count: stats.tierCounts.SSR },
        { code: 'SR', name: 'SR 鎏金臻礼', color: '#f2788b', count: stats.tierCounts.SR },
        { code: 'R', name: 'R 暖冬珍藏', color: '#6edbb8', count: stats.tierCounts.R },
        { code: 'N', name: 'N 平安礼遇', color: '#98c7ea', count: stats.tierCounts.N }
      ];

      const radius = 62;
      const circ = 2 * Math.PI * radius;
      let offset = 0;

      const segments = total > 0
        ? tiers.map((t) => {
            const len = (t.count / total) * circ;
            const seg = `<circle cx="84" cy="84" r="${radius}" fill="none" stroke="${t.color}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 84 84)"/>`;
            offset += len;
            return seg;
          }).join('')
        : `<circle cx="84" cy="84" r="${radius}" fill="none" stroke="rgba(244,214,140,0.14)" stroke-width="16"/>`;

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
            <circle cx="84" cy="84" r="${radius}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="16"/>
            ${segments}
            <text x="84" y="79" text-anchor="middle" fill="#fff5d8" font-size="25" font-weight="700" font-family="Georgia, serif">${total}</text>
            <text x="84" y="99" text-anchor="middle" fill="rgba(250,243,228,0.5)" font-size="10.5">累计中出</text>
          </svg>
          <div class="donut-legend">${legendHtml}</div>
        </div>
      `;
    }

    renderEventStream(stats) {
      const wrap = this.root.querySelector('#sentinelEventFeed');
      if (!wrap) return;
      if (stats.events.length === 0) {
        wrap.innerHTML = `<div class="feed-empty">监控流已就绪 · 等待贵宾入场或抽奖事件上报…</div>`;
        return;
      }

      const tagMap = {
        login: { cls: 'ev-login', text: '入场' },
        draw: { cls: 'ev-draw', text: '开奖' },
        rare: { cls: 'ev-rare', text: '大奖' },
        blocked: { cls: 'ev-blocked', text: '拦截' },
        download: { cls: 'ev-dl', text: '贺卡' },
        admin: { cls: 'ev-admin', text: '主理' }
      };

      wrap.innerHTML = stats.events.slice(0, 28).map((ev) => {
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
          <div class="dist-row${p.lowStock ? ' dist-low-stock' : ''}">
            <img class="dist-thumb" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
            <div class="dist-info">
              <div class="dist-top">
                <span class="tier-badge ${tier.badgeClass}">${tier.short}</span>
                <strong class="dist-name">${escapeHtml(p.name)}</strong>
                ${p.lowStock ? '<span class="low-stock-tag">库存紧缺</span>' : ''}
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
        if (this.userFilter === 'pending' && u.hasDrawn) return false;
        if (this.userFilter === 'rare' && (!draw || (draw.tier !== 'SSR' && draw.tier !== 'SR'))) return false;
        if (this.userFilter === 'blocked' && !(u.blockedHits > 0)) return false;

        if (q) {
          const hay = `${u.displayName} ${u.rawAccount || u.account} ${draw ? draw.prizeName : ''} ${draw ? draw.serial : ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (countLabel) countLabel.textContent = `共 ${filtered.length} 位贵宾`;

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="table-empty">暂无匹配的贵宾记录。可点击右上角「注入演示数据」即时预览全套监控图表与日志流。</td></tr>`;
        return;
      }

      tbody.innerHTML = '';
      filtered.forEach((u) => {
        const draw = u.drawId ? drawMap[u.drawId] : null;
        const tier = draw ? (Noel.TIERS[draw.tier] || Noel.TIERS.N) : null;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div class="user-cell-name">${escapeHtml(u.displayName)} ${u.blockedHits > 0 ? `<span class="blk-mini-pill">拦截×${u.blockedHits}</span>` : ''}</div>
            <div class="user-cell-id">${escapeHtml(u.rawAccount || u.account)}</div>
          </td>
          <td>
            ${u.hasDrawn
              ? '<span class="status-chip status-done">已抽奖 (1/1)</span>'
              : '<span class="status-chip status-wait">待抽奖 (0/1)</span>'}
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
              : '<span class="muted-dash">尚未启封</span>'}
          </td>
          <td class="mono-cell">${draw ? escapeHtml(draw.serial) : '—'}</td>
          <td class="mono-cell">${escapeHtml(draw ? draw.timeStr : u.firstLoginStr)}</td>
          <td>
            <div class="table-actions">
              ${draw ? `<button type="button" class="mini-ghost-btn" data-act="card">贺卡</button>` : ''}
              ${u.hasDrawn ? `<button type="button" class="mini-ghost-btn" data-act="reset">重赋机会</button>` : ''}
              <button type="button" class="mini-danger-inline" data-act="delete">移除</button>
            </div>
          </td>
        `;

        const btnCard = tr.querySelector('[data-act="card"]');
        if (btnCard && draw) {
          btnCard.addEventListener('click', () => {
            Noel.exportWinnerCardPng(draw);
            if (this.hooks.toast) this.hooks.toast(`已为「${u.displayName}」重印鎏金中奖贺卡`);
          });
        }
        const btnReset = tr.querySelector('[data-act="reset"]');
        if (btnReset) {
          btnReset.addEventListener('click', () => {
            Noel.store.resetUserChance(u.account);
            if (this.hooks.toast) this.hooks.toast(`已为「${u.displayName}」重赋 1 次抽奖机会`);
          });
        }
        const btnDel = tr.querySelector('[data-act="delete"]');
        if (btnDel) {
          btnDel.addEventListener('click', () => {
            Noel.store.deleteUser(u.account);
            if (this.hooks.toast) this.hooks.toast(`已移除贵宾「${u.displayName}」档案`);
          });
        }
        tbody.appendChild(tr);
      });
    }

    renderPrizeConfig() {
      const listEl = this.root.querySelector('#adminPrizeEditorList');
      const chkStock = this.root.querySelector('#adminToggleConsumeStock');
      if (!listEl) return;

      if (chkStock) chkStock.checked = Noel.store.db.consumeStock;

      listEl.innerHTML = '';
      this.draftPrizes.forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = 'admin-prize-row';
        row.innerHTML = `
          <img class="admin-prize-thumb" src="${escapeHtml(p.image)}" alt="" />
          <div class="admin-prize-fields">
            <div class="admin-prize-top">
              <input class="lux-input-sm" data-field="name" value="${escapeHtml(p.name)}" maxlength="28" />
              <select class="lux-select-sm" data-field="tier">
                <option value="SSR" ${p.tier === 'SSR' ? 'selected' : ''}>SSR 奇迹</option>
                <option value="SR" ${p.tier === 'SR' ? 'selected' : ''}>SR 臻礼</option>
                <option value="R" ${p.tier === 'R' ? 'selected' : ''}>R 珍藏</option>
                <option value="N" ${p.tier === 'N' ? 'selected' : ''}>N 礼遇</option>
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
            <input class="lux-input-sm desc-in" data-field="desc" value="${escapeHtml(p.desc || '')}" maxlength="60" />
          </div>
        `;

        row.querySelectorAll('[data-field]').forEach((inp) => {
          inp.addEventListener('input', () => {
            const f = inp.dataset.field;
            if (f === 'weight') this.draftPrizes[idx].weight = Math.max(1, parseInt(inp.value, 10) || 1);
            else if (f === 'stock') {
              const v = parseInt(inp.value, 10);
              this.draftPrizes[idx].stock = isNaN(v) ? -1 : v;
              this.draftPrizes[idx].maxStock = this.draftPrizes[idx].stock;
            } else {
              this.draftPrizes[idx][f] = inp.value;
            }
          });
        });

        listEl.appendChild(row);
      });
    }

    bindEvents() {
      this.root.querySelectorAll('.admin-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => this.setTab(btn.dataset.adminTab));
      });

      this.root.querySelectorAll('.filter-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          this.userFilter = pill.dataset.filter;
          this.root.querySelectorAll('.filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
          this.render();
        });
      });

      const searchInput = this.root.querySelector('#adminUserSearch');
      if (searchInput) {
        searchInput.addEventListener('input', () => {
          this.searchQuery = searchInput.value;
          this.render();
        });
      }

      this.root.querySelector('#btnSeedDemoData')?.addEventListener('click', () => {
        const added = Noel.store.seedDemoAnalyticsData();
        if (this.hooks.toast) {
          this.hooks.toast(added > 0 ? `已注入 ${added} 位贵宾实时监控演示数据` : '演示数据集已加载');
        }
      });

      this.root.querySelector('#btnAdminExportCsv')?.addEventListener('click', () => this.exportCsv());

      this.root.querySelector('#btnAdminExportJson')?.addEventListener('click', () => {
        const blob = new Blob([Noel.store.exportBackupJson()], { type: 'application/json;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `NoelSentinel_监控备份_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        if (this.hooks.toast) this.hooks.toast('已导出监控中心 JSON 备份');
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
            if (this.hooks.toast) this.hooks.toast('已成功恢复历史 JSON 监控数据');
          } catch (err) {
            if (this.hooks.toast) this.hooks.toast(err.message || '导入失败');
          }
          fileImport.value = '';
        };
        reader.readAsText(file);
      });

      this.root.querySelector('#btnAdminClearRecords')?.addEventListener('click', () => {
        Noel.store.clearAllRecords();
        if (this.hooks.toast) this.hooks.toast('已清空全部监控档案并补满奖池库存');
      });

      this.root.querySelector('#btnAdminRestoreStock')?.addEventListener('click', () => {
        Noel.store.restoreAllStock();
        this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
        this.renderPrizeConfig();
        if (this.hooks.toast) this.hooks.toast('已补满全部有限奖品库存');
      });

      this.root.querySelector('#btnRotateOwnerKey')?.addEventListener('click', async () => {
        const inp = this.root.querySelector('#newOwnerKeyInput');
        if (!inp) return;
        const res = await Noel.store.rotateOwnerKey(inp.value);
        if (!res.ok) {
          if (this.hooks.toast) this.hooks.toast(res.error);
          return;
        }
        inp.value = '';
        if (this.hooks.toast) this.hooks.toast('主理人专属密钥已通过 SHA-256 加密更新');
      });

      this.root.querySelector('#btnAdminSaveConfig')?.addEventListener('click', () => {
        const chkStock = this.root.querySelector('#adminToggleConsumeStock');
        Noel.store.updateSettings({
          prizes: this.draftPrizes,
          consumeStock: chkStock ? chkStock.checked : true
        });
        if (this.hooks.toast) this.hooks.toast('奖池权重与库存配置已实时同步到殿堂');
      });
    }

    exportCsv() {
      const stats = Noel.store.getAnalytics();
      if (stats.usersList.length === 0) {
        if (this.hooks.toast) this.hooks.toast('暂无贵宾监控数据可导出');
        return;
      }
      const drawMap = {};
      stats.draws.forEach((d) => { drawMap[d.id] = d; });
      const header = ['贵宾姓名', '通行账号', '抽奖状态', '拦截次数', '中奖编号', '稀有度', '所获礼遇', '抽奖/登录时间', '好运签'];
      const rows = stats.usersList.map((u) => {
        const d = u.drawId ? drawMap[u.drawId] : null;
        return [
          u.displayName,
          u.rawAccount || u.account,
          u.hasDrawn ? '已抽奖' : '待抽奖',
          u.blockedHits || 0,
          d ? d.serial : '',
          d ? d.tier : '',
          d ? d.prizeName : '',
          d ? d.timeStr : u.firstLoginStr,
          d ? d.fortune : ''
        ];
      });
      const csv = '\uFEFF' + [header, ...rows]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
        .join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NoelSentinel_圣夜监控报表_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (this.hooks.toast) this.hooks.toast('已导出 Excel 兼容的 CSV 监控报表');
    }
  }

  Noel.SentinelMonitor = SentinelMonitor;
})(window);
