/* ==========================================================================
   NOËL ATELIER · Enchanted 9-Box Christmas Gift Wall
   Bespoke SVG ribbon boxes, spotlight tour, and tactile unboxing reveal
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const BOX_THEMES = [
    { name: '星夜丝绒礼盒', body: '#9f1c2e', dark: '#6d0f1d', ribbon: '#f5cf7a', ribbonDark: '#c48d2d' },
    { name: '松林翡翠礼盒', body: '#1a6146', dark: '#0e3c2a', ribbon: '#ffe6a3', ribbonDark: '#c99335' },
    { name: '午夜极光礼盒', body: '#1a4061', dark: '#0e253b', ribbon: '#f5cf7a', ribbonDark: '#bd8528' },
    { name: '香槟鎏金礼盒', body: '#a97425', dark: '#6c4710', ribbon: '#d93549', ribbonDark: '#8f1726' },
    { name: '冬莓红丝礼盒', body: '#7c1a3c', dark: '#4d0d24', ribbon: '#ffe59c', ribbonDark: '#c18a2b' },
    { name: '霜雪云杉礼盒', body: '#235957', dark: '#123635', ribbon: '#ff8ea1', ribbonDark: '#ba3a51' },
    { name: '壁炉琥珀礼盒', body: '#8f441f', dark: '#59270e', ribbon: '#fff0be', ribbonDark: '#c89235' },
    { name: '皇家蓝绒礼盒', body: '#22335e', dark: '#121d3b', ribbon: '#f5cf7a', ribbonDark: '#bd872b' },
    { name: '圣诞槲寄礼盒', body: '#a62634', dark: '#6e131e', ribbon: '#74e3bc', ribbonDark: '#26916b' }
  ];

  function createGiftBoxSvg(theme, idx) {
    const uid = `gb_${idx}_${Math.floor(Math.random() * 10000)}`;
    return `
      <svg viewBox="0 0 100 100" width="76" height="76" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}_body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${theme.body}"/>
            <stop offset="100%" stop-color="${theme.dark}"/>
          </linearGradient>
          <linearGradient id="${uid}_rib" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${theme.ribbon}"/>
            <stop offset="100%" stop-color="${theme.ribbonDark}"/>
          </linearGradient>
        </defs>
        <!-- Soft Ground Shadow -->
        <ellipse cx="50" cy="89" rx="34" ry="6" fill="rgba(0,0,0,0.42)"/>
        <!-- Box Base -->
        <rect x="18" y="42" width="64" height="44" rx="7" fill="url(#${uid}_body)" stroke="rgba(255,240,196,0.34)" stroke-width="1.4"/>
        <!-- Base Vertical Ribbon -->
        <rect x="44" y="42" width="12" height="44" fill="url(#${uid}_rib)"/>
        <!-- Subtle Polka Shimmer -->
        <circle cx="29" cy="57" r="2.2" fill="rgba(255,255,255,0.18)"/>
        <circle cx="71" cy="72" r="2.5" fill="rgba(255,255,255,0.18)"/>
        <circle cx="31" cy="75" r="1.8" fill="rgba(255,255,255,0.15)"/>
        <!-- Animated Lid + Bow Group -->
        <g class="gift-lid">
          <rect x="14" y="30" width="72" height="15" rx="5" fill="url(#${uid}_body)" stroke="rgba(255,244,208,0.45)" stroke-width="1.4"/>
          <rect x="44" y="30" width="12" height="15" fill="url(#${uid}_rib)"/>
          <!-- Silk Bow Loops -->
          <path d="M50 30 C38 14, 22 18, 28 29 C33 34, 44 31, 50 30 Z" fill="url(#${uid}_rib)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
          <path d="M50 30 C62 14, 78 18, 72 29 C67 34, 56 31, 50 30 Z" fill="url(#${uid}_rib)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
          <circle cx="50" cy="29" r="5" fill="${theme.ribbon}" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>
        </g>
      </svg>
    `;
  }

  class GiftBoxWall {
    constructor(containerEl, onBoxClicked) {
      this.container = containerEl;
      this.onBoxClicked = onBoxClicked;
      this.busy = false;
      this.tiles = [];
      this.order = BOX_THEMES.map((_, i) => i);
      this.renderFreshBoxes();
    }

    renderFreshBoxes() {
      this.container.innerHTML = '';
      this.tiles = [];

      this.order.forEach((themeIdx, slotIdx) => {
        const theme = BOX_THEMES[themeIdx];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gift-tile';
        btn.dataset.slot = String(slotIdx);
        btn.innerHTML = `
          <span class="gift-num">NO.0${slotIdx + 1}</span>
          <div class="gift-svg-wrap">${createGiftBoxSvg(theme, slotIdx)}</div>
          <span class="gift-caption">${theme.name}</span>
        `;

        btn.addEventListener('click', () => {
          if (this.busy || btn.classList.contains('opened')) return;
          if (typeof this.onBoxClicked === 'function') {
            this.onBoxClicked(slotIdx);
          }
        });

        this.container.appendChild(btn);
        this.tiles.push(btn);
      });
    }

    reshuffle() {
      if (this.busy) return;
      for (let i = this.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = this.order[i];
        this.order[i] = this.order[j];
        this.order[j] = tmp;
      }
      this.renderFreshBoxes();
      this.tiles.forEach((tile, idx) => {
        tile.classList.add('shaking');
        setTimeout(() => tile.classList.remove('shaking'), 360 + idx * 35);
      });
      if (Noel.audio) Noel.audio.playSleighBells(0.5);
    }

    getAvailableSlots() {
      const slots = [];
      this.tiles.forEach((t, i) => {
        if (!t.classList.contains('opened')) slots.push(i);
      });
      return slots;
    }

    // Open a specific gift box directly with wiggle -> pop -> reveal
    openSlot(slotIdx, prize, onComplete) {
      if (this.busy) return;
      this.busy = true;
      const tile = this.tiles[slotIdx];
      if (!tile) {
        this.busy = false;
        return;
      }

      tile.classList.add('spotlight', 'shaking');
      if (Noel.audio) Noel.audio.playSpotlightPing(slotIdx);

      setTimeout(() => {
        tile.classList.remove('shaking');
        tile.classList.add('opened');
        tile.disabled = true;
        if (Noel.audio) Noel.audio.playBoxPop();

        setTimeout(() => {
          tile.classList.remove('spotlight');
          tile.innerHTML = `
            <span class="gift-num">NO.0${slotIdx + 1}</span>
            <div class="gift-opened-reveal">
              <div class="gift-opened-emoji">${prize.emoji || '🎁'}</div>
              <div class="gift-opened-name">${this.escapeHtml(prize.name)}</div>
            </div>
          `;
          this.busy = false;
          if (typeof onComplete === 'function') onComplete();
        }, 380);
      }, 620);
    }

    // Random spotlight tour across unopened boxes before landing on one
    runSpotlightDraw(prize, onComplete) {
      if (this.busy) return;
      let available = this.getAvailableSlots();
      if (available.length === 0) {
        this.renderFreshBoxes();
        available = this.getAvailableSlots();
      }

      this.busy = true;
      const targetSlot = available[Math.floor(Math.random() * available.length)];
      const totalHops = Math.min(20, Math.max(11, available.length * 2 + 4));
      let hop = 0;

      const clearSpotlights = () => {
        this.tiles.forEach((t) => t.classList.remove('spotlight'));
      };

      const nextHop = () => {
        clearSpotlights();
        const isLast = hop >= totalHops;
        const currentSlot = isLast
          ? targetSlot
          : available[hop % available.length];

        const tile = this.tiles[currentSlot];
        tile.classList.add('spotlight');
        if (Noel.audio) Noel.audio.playSpotlightPing(hop);

        if (isLast) {
          this.busy = false;
          this.openSlot(targetSlot, prize, onComplete);
          return;
        }

        hop++;
        // Smoothly decelerate spotlight interval for suspense
        const delay = 70 + Math.pow(hop / totalHops, 2.2) * 230;
        setTimeout(nextHop, delay);
      };

      nextHop();
    }

    escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
  }

  Noel.GiftBoxWall = GiftBoxWall;
})(window);
