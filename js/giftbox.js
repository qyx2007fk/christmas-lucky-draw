/* ==========================================================================
   MAISON NOËL · Enchanted Velvet Gift Vault (Powered by Nano Banana Artwork)
   6 Opulent Crimson Velvet & Emerald Silk Luxury Gift Boxes
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const VAULT_BOXES = [
    { code: 'NO.01', title: '绯红丝绒秘匣', img: './assets/gift-box-red.jpg' },
    { code: 'NO.02', title: '翡翠鎏金礼匣', img: './assets/gift-box-emerald.jpg' },
    { code: 'NO.03', title: '星夜蜡封秘匣', img: './assets/gift-box-red.jpg' },
    { code: 'NO.04', title: '松林雪晶礼匣', img: './assets/gift-box-emerald.jpg' },
    { code: 'NO.05', title: '皇家丝缎秘匣', img: './assets/gift-box-red.jpg' },
    { code: 'NO.06', title: '极光冬韵礼匣', img: './assets/gift-box-emerald.jpg' }
  ];

  class GiftBoxWall {
    constructor(containerEl, onBoxClicked) {
      this.container = containerEl;
      this.onBoxClicked = onBoxClicked;
      this.busy = false;
      this.locked = false;
      this.tiles = [];
      this.order = VAULT_BOXES.map((_, i) => i);
      this.renderFreshBoxes();
    }

    setLocked(locked, existingDraw = null) {
      this.locked = !!locked;
      this.tiles.forEach((tile) => {
        if (this.locked) {
          tile.classList.add('vault-locked');
          tile.disabled = true;
        } else if (!tile.classList.contains('opened')) {
          tile.classList.remove('vault-locked');
          tile.disabled = false;
        }
      });
      if (this.locked && existingDraw && !this.tiles.some((t) => t.classList.contains('opened'))) {
        // Highlight slot 0 softly with their already-won artwork
        const tile = this.tiles[0];
        if (tile) {
          this.showOpenedVisual(tile, 0, existingDraw);
        }
      }
    }

    renderFreshBoxes() {
      this.container.innerHTML = '';
      this.tiles = [];

      this.order.forEach((boxIdx, slotIdx) => {
        const box = VAULT_BOXES[boxIdx];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vault-box-card';
        btn.dataset.slot = String(slotIdx);
        btn.innerHTML = `
          <span class="vault-box-num">${box.code}</span>
          <div class="vault-img-frame">
            <img src="${box.img}" alt="${box.title}" loading="eager" />
            <div class="vault-glow" aria-hidden="true"></div>
          </div>
          <span class="vault-box-title">${box.title}</span>
          <span class="vault-box-sub">轻触解开丝带</span>
        `;

        btn.addEventListener('click', () => {
          if (this.busy || this.locked || btn.classList.contains('opened')) return;
          if (typeof this.onBoxClicked === 'function') {
            this.onBoxClicked(slotIdx);
          }
        });

        this.container.appendChild(btn);
        this.tiles.push(btn);
      });
    }

    showOpenedVisual(tile, slotIdx, prizeOrDraw) {
      const imgSrc = prizeOrDraw.prizeImage || prizeOrDraw.image || './assets/prize-ssr.jpg';
      const title = prizeOrDraw.prizeName || prizeOrDraw.name || '圣诞臻礼';
      tile.classList.add('opened');
      tile.disabled = true;
      tile.innerHTML = `
        <span class="vault-box-num">NO.0${slotIdx + 1} · 已启封</span>
        <div class="vault-img-frame vault-revealed-frame">
          <img src="${imgSrc}" alt="${this.escapeHtml(title)}" />
        </div>
        <span class="vault-box-title vault-won-title">${this.escapeHtml(title)}</span>
        <span class="vault-box-sub">专属圣夜礼遇</span>
      `;
    }

    openSlot(slotIdx, record, onComplete) {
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
        if (Noel.audio) Noel.audio.playBoxPop();
        setTimeout(() => {
          tile.classList.remove('spotlight');
          this.showOpenedVisual(tile, slotIdx, record);
          this.busy = false;
          if (typeof onComplete === 'function') onComplete();
        }, 320);
      }, 720);
    }

    runSpotlightDraw(record, onComplete) {
      if (this.busy) return;
      this.busy = true;
      const targetSlot = Math.floor(Math.random() * this.tiles.length);
      const totalHops = 14;
      let hop = 0;

      const clearSpotlights = () => {
        this.tiles.forEach((t) => t.classList.remove('spotlight'));
      };

      const nextHop = () => {
        clearSpotlights();
        const isLast = hop >= totalHops;
        const currentSlot = isLast ? targetSlot : hop % this.tiles.length;
        const tile = this.tiles[currentSlot];
        tile.classList.add('spotlight');
        if (Noel.audio) Noel.audio.playSpotlightPing(hop);

        if (isLast) {
          this.busy = false;
          this.openSlot(targetSlot, record, onComplete);
          return;
        }
        hop++;
        const delay = 85 + Math.pow(hop / totalHops, 2.1) * 210;
        setTimeout(nextHop, delay);
      };

      nextHop();
    }

    escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
  }

  Noel.GiftBoxWall = GiftBoxWall;
})(window);
