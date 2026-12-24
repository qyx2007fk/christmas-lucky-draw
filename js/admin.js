/* ==========================================================================
   MAISON NOËL · Luxury Admin Analytics Console & Operations Studio
   KPI Cards, Custom SVG/Canvas Charts, User Ledger, Per-User Reset & Exports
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

  class AdminConsole {
    constructor(rootEl, hooks) {
      this.root = rootEl;
      this.hooks = hooks || {};
      this.activeTab = 'overview'; // 'overview' | 'users' | 'prizes'
      this.userFilter = 'all'; // 'all' | 'drawn' | 'pending' | 'rare'
      this.searchQuery = '';
      this.draftPrizes = [];
    }

    render() {
      const store = Noel.store;
      const stats = store.getAnalytics();

      // KPI Strip
      const kpiEl = this.root.querySelector('#adminKpiGrid');
      if (kpiEl) {
        kpiEl.innerHTML = `
          <div class="admin-kpi-card">
            <span class="kpi-label">累计登录宾客</span>
            <strong class="kpi-value">${stats.totalUsers}</strong>
            <span class="kpi-sub">独立通行账号</span>
          </div>
          <div class="admin-kpi-card kpi-gold">
            <span class="kpi-label">已完成抽奖</span>
            <strong class="kpi-value">${stats.drawnUsers}</strong>
            <span class="kpi-sub">参与转化率 ${stats.participationRate}%</span>
          </div>
          <div class="admin-kpi-card">
            <span class="kpi-label">待抽奖宾客</span>
            <strong class="kpi-value">${stats.pendingUsers}</strong>
            <span class="kpi-sub">尚余 1 次机会</span>
          </div>
          <div class="admin-kpi-card kpi-crimson">
            <span class="kpi-label">SSR / SR 大奖中出</span>
            <strong class="kpi-value">${stats.highTierHits}</strong>
            <span class="kpi-sub">SSR ${stats.tierCounts.SSR} · SR ${stats.tierCounts.SR}</span>
          </div>
          <div class="admin-kpi-card">
            <span class="kpi-label">有限珍品余量</span>
            <strong class="kpi-value">${stats.finiteRemaining}</strong>
            <span class="kpi-sub">${store.db.consumeStock ? '库存自动扣减中' : '无限派发模式'}</span>
          </div>
        `;
      }

      this.renderDonutChart(stats);
      this.renderHourlyChart(stats);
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

      const radius = 64;
      const circ = 2 * Math.PI * radius;
      let offset = 0;

      const segments = total > 0
        ? tiers.map((t) => {
            const frac = t.count / total;
            const len = frac * circ;
            const seg = `<circle cx="88" cy="88" r="${radius}" fill="none" stroke="${t.color}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 88 88)" />`;
            offset += len;
            return seg;
          }).join('')
        : `<circle cx="88" cy="88" r="${radius}" fill="none" stroke="rgba(234,194,112,0.16)" stroke-width="18" />`;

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
          <svg viewBox="0 0 176 176" class="donut-svg" aria-label="稀有度中奖占比环形图">
            <circle cx="88" cy="88" r="${radius}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="18" />
            ${segments}
            <text x="88" y="83" text-anchor="middle" fill="#fff4d6" font-size="26" font-weight="700" font-family="Georgia, serif">${total}</text>
            <text x="88" y="104" text-anchor="middle" fill="rgba(253,246,233,0.56)" font-size="11">总中出份数</text>
          </svg>
          <div class="donut-legend">${legendHtml}</div>
        </div>
      `;
    }

    renderHourlyChart(stats) {
      const wrap = this.root.querySelector('#adminHourlyWrap');
      if (!wrap) return;
      const buckets = stats.hourlyBuckets;
      const maxVal = Math.max(1, ...buckets.map((b) => b.count));

      wrap.innerHTML = `
        <div class="hourly-bars">
          ${buckets.map((b) => {
            const pct = Math.round((b.count / maxVal) * 100);
            return `
              <div class="hourly-col" title="${b.label}：${b.count} 人抽奖">
                <span class="hourly-num">${b.count > 0 ? b.count : ''}</span>
                <div class="hourly-track">
                  <div class="hourly-fill" style="height:${Math.max(b.count > 0 ? 12 : 4, pct)}%"></div>
                </div>
                <span class="hourly-lbl">${b.label.slice(0, 2)}时</span>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    renderPrizeDistribution(stats) {
      const wrap = this.root.querySelector('#adminPrizeDistWrap');
      if (!wrap) return;

      wrap.innerHTML = stats.prizeStats.map((p) => {
        const tier = Noel.TIERS[p.tier] || Noel.TIERS.N;
        const stockText = p.stock < 0 ? '不限量' : `余 ${p.stock} / ${p.maxStock}`;
        return `
          <div class="dist-row">
            <img class="dist-thumb" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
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
        if (this.userFilter === 'pending' && u.hasDrawn) return false;
        if (this.userFilter === 'rare' && (!draw || (draw.tier !== 'SSR' && draw.tier !== 'SR'))) return false;

        if (q) {
          const hay = `${u.displayName} ${u.rawAccount || u.account} ${draw ? draw.prizeName : ''} ${draw ? draw.serial : ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (countLabel) {
        countLabel.textContent = `共 ${filtered.length} 位宾客记录`;
      }

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="table-empty">暂无符合条件的宾客抽奖记录，可点击上方「注入演示数据」即时预览完整统计图表，或使用宾客账号参与抽奖。</td></tr>`;
        return;
      }

      tbody.innerHTML = '';
      filtered.forEach((u) => {
        const draw = u.drawId ? drawMap[u.drawId] : null;
        const tier = draw ? (Noel.TIERS[draw.tier] || Noel.TIERS.N) : null;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div class="user-cell-name">${escapeHtml(u.displayName)}</div>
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
              : '<span class="muted-dash">尚未开启礼遇</span>'}
          </td>
          <td class="mono-cell">${draw ? escapeHtml(draw.serial) : '—'}</td>
          <td class="mono-cell">${escapeHtml(draw ? draw.timeStr : u.firstLoginStr)}</td>
          <td>
            <div class="table-actions">
              ${draw ? `<button type="button" class="mini-ghost-btn" data-act="card">贺卡</button>` : ''}
              ${u.hasDrawn ? `<button type="button" class="mini-ghost-btn" data-act="reset" title="返还该宾客一次抽奖机会">重赋机会</button>` : ''}
              <button type="button" class="mini-danger-inline" data-act="delete" title="删除此宾客记录">删除</button>
            </div>
          </td>
        `;

        const btnCard = tr.querySelector('[data-act="card"]');
        if (btnCard && draw) {
          btnCard.addEventListener('click', () => {
            Noel.exportWinnerCardPng(draw);
            if (this.hooks.toast) this.hooks.toast(`已为 ${u.displayName} 生成鎏金中奖贺卡`);
          });
        }
        const btnReset = tr.querySelector('[data-act="reset"]');
        if (btnReset) {
          btnReset.addEventListener('click', () => {
            Noel.store.resetUserChance(u.account);
            if (this.hooks.toast) this.hooks.toast(`已重置「${u.displayName}」的抽奖资格，现可再次参与 1 次`);
          });
        }
        const btnDel = tr.querySelector('[data-act="delete"]');
        if (btnDel) {
          btnDel.addEventListener('click', () => {
            Noel.store.deleteUser(u.account);
            if (this.hooks.toast) this.hooks.toast(`已移除宾客「${u.displayName}」的记录`);
          });
        }

        tbody.appendChild(tr);
      });
    }

    renderPrizeConfig() {
      const listEl = this.root.querySelector('#adminPrizeEditorList');
      const chkStock = this.root.querySelector('#adminToggleConsumeStock');
      const pwdInput = this.root.querySelector('#adminPasswordInput');
      if (!listEl) return;

      if (chkStock) chkStock.checked = Noel.store.db.consumeStock;
      if (pwdInput) pwdInput.value = Noel.store.db.adminPassword || 'noel2026';

      listEl.innerHTML = '';
      this.draftPrizes.forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = 'admin-prize-row';
        row.innerHTML = `
          <img class="admin-prize-thumb" src="${escapeHtml(p.image)}" alt="" />
          <div class="admin-prize-fields">
            <div class="admin-prize-top">
              <input class="lux-input-sm" data-field="name" value="${escapeHtml(p.name)}" maxlength="28" placeholder="奖品名称" />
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
            <input class="lux-input-sm desc-in" data-field="desc" value="${escapeHtml(p.desc || '')}" maxlength="60" placeholder="奖品典藏寄语" />
          </div>
        `;

        row.querySelectorAll('[data-field]').forEach((inp) => {
          inp.addEventListener('input', () => {
            const f = inp.dataset.field;
            if (f === 'weight') {
              this.draftPrizes[idx].weight = Math.max(1, parseInt(inp.value, 10) || 1);
            } else if (f === 'stock') {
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

      const btnSeed = this.root.querySelector('#btnSeedDemoData');
      if (btnSeed) {
        btnSeed.addEventListener('click', () => {
          const added = Noel.store.seedDemoAnalyticsData();
          if (this.hooks.toast) {
            this.hooks.toast(added > 0 ? `已注入 ${added} 位平安夜示例宾客统计数据` : '示例宾客数据已存在');
          }
        });
      }

      const btnCsv = this.root.querySelector('#btnAdminExportCsv');
      if (btnCsv) {
        btnCsv.addEventListener('click', () => this.exportCsv());
      }

      const btnJson = this.root.querySelector('#btnAdminExportJson');
      if (btnJson) {
        btnJson.addEventListener('click', () => {
          const blob = new Blob([Noel.store.exportBackupJson()], { type: 'application/json;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `MaisonNoel_后台统计备份_${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          if (this.hooks.toast) this.hooks.toast('已导出完整 JSON 备份文件');
        });
      }

      const btnClear = this.root.querySelector('#btnAdminClearRecords');
      if (btnClear) {
        btnClear.addEventListener('click', () => {
          Noel.store.clearAllRecords();
          if (this.hooks.toast) this.hooks.toast('已清空所有宾客抽奖记录并补满库存');
        });
      }

      const btnRestore = this.root.querySelector('#btnAdminRestoreStock');
      if (btnRestore) {
        btnRestore.addEventListener('click', () => {
          Noel.store.restoreAllStock();
          this.draftPrizes = Noel.deepClone(Noel.store.db.prizes);
          this.renderPrizeConfig();
          if (this.hooks.toast) this.hooks.toast('已补满全部有限奖品库存');
        });
      }

      const btnSave = this.root.querySelector('#btnAdminSaveConfig');
      if (btnSave) {
        btnSave.addEventListener('click', () => {
          const chkStock = this.root.querySelector('#adminToggleConsumeStock');
          const pwdInput = this.root.querySelector('#adminPasswordInput');
          Noel.store.updateSettings({
            prizes: this.draftPrizes,
            consumeStock: chkStock ? chkStock.checked : true,
            adminPassword: pwdInput ? pwdInput.value : undefined
          });
          if (this.hooks.toast) this.hooks.toast('奖池与后台系统配置已保存并立即生效');
        });
      }
    }

    exportCsv() {
      const stats = Noel.store.getAnalytics();
      if (stats.usersList.length === 0) {
        if (this.hooks.toast) this.hooks.toast('暂无宾客数据可导出');
        return;
      }
      const drawMap = {};
      stats.draws.forEach((d) => { drawMap[d.id] = d; });

      const header = ['宾客姓名', '通行账号', '抽奖状态', '中奖编号', '稀有度', '中奖礼遇', '抽奖/登录时间', '好运签'];
      const rows = stats.usersList.map((u) => {
        const d = u.drawId ? drawMap[u.drawId] : null;
        return [
          u.displayName,
          u.rawAccount || u.account,
          u.hasDrawn ? '已抽奖' : '未抽奖',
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
      a.download = `MaisonNoel_圣诞抽奖统计报表_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (this.hooks.toast) this.hooks.toast('已导出 Excel 可直接打开的 CSV 统计报表');
    }
  }

  Noel.AdminConsole = AdminConsole;
})(window);
