/* ==========================================================================
   MAISON NOËL · 3D Perspective Velvet Gift Vault (Nano Banana Artworks)
   Dynamic 3D cursor tilt, specular glare, magnetic glow & spotlight tour
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const VAULT_BOXES = [
    { code: 'I', title: '绯红丝绒秘匣', img: './assets/gift-box-red.jpg' },
    { code: 'II', title: '翡翠鎏金礼匣', img: './assets/gift-box-emerald.jpg' },
    { code: 'III', title: '星夜蜡封秘匣', img: './assets/gift-box-red.jpg' },
    { code: 'IV', title: '松林雪晶礼匣', img: './assets/gift-box-emerald.jpg' },
    { code: 'V', title: '皇家丝缎秘匣', img: './assets/gift-box-red.jpg' },
    { code: 'VI', title: '极光冬韵礼匣', img: './assets/gift-box-emerald.jpg' }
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
        if (this.tiles[0]) this.showOpenedVisual(this.tiles[0], 0, existingDraw);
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
        btn.style.setProperty('--float-delay', `${slotIdx * 0.45}s`);
        btn.dataset.slot = String(slotIdx);
        btn.innerHTML = `
          <div class="vault-glare" aria-hidden="true"></div>
          <span class="vault-roman">${box.code}</span>
          <div class="vault-img-orb">
            <img src="${box.img}" alt="${box.title}" loading="eager" />
          </div>
          <span class="vault-box-title">${box.title}</span>
          <span class="vault-box-sub">轻触启封</span>
        `;

        // 3D magnetic tilt + specular glare following pointer
        btn.addEventListener('pointermove', (e) => {
          if (btn.disabled || this.busy) return;
          const rect = btn.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width;
          const y = (e.clientY - rect.top) / rect.height;
          const rx = ((0.5 - y) * 16).toFixed(2);
          const ry = ((x - 0.5) * 16).toFixed(2);
          btn.style.transform = `perspective(700px) translateY(-8px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`;
          const glare = btn.querySelector('.vault-glare');
          if (glare) {
            glare.style.background = `radial-gradient(circle at ${(x * 100).toFixed(0)}% ${(y * 100).toFixed(0)}%, rgba(255,244,206,0.34), transparent 62%)`;
          }
        });
        btn.addEventListener('pointerleave', () => {
          btn.style.transform = '';
          const glare = btn.querySelector('.vault-glare');
          if (glare) glare.style.background = '';
        });

        btn.addEventListener('click', () => {
          if (this.busy || this.locked || btn.classList.contains('opened')) return;
          if (typeof this.onBoxClicked === 'function') this.onBoxClicked(slotIdx);
        });

        this.container.appendChild(btn);
        this.tiles.push(btn);
      });
    }

    showOpenedVisual(tile, slotIdx, prizeOrDraw) {
      const imgSrc = prizeOrDraw.prizeImage || prizeOrDraw.image || './assets/prize-ssr.jpg';
      const title = prizeOrDraw.prizeName || prizeOrDraw.name || '圣诞臻礼';
      tile.style.transform = '';
      tile.classList.add('opened');
      tile.disabled = true;
      tile.innerHTML = `
        <span class="vault-roman">${VAULT_BOXES[slotIdx]?.code || 'I'} · 已启封</span>
        <div class="vault-img-orb vault-orb-won">
          <img src="${imgSrc}" alt="${this.escapeHtml(title)}" />
        </div>
        <span class="vault-box-title vault-won-title">${this.escapeHtml(title)}</span>
        <span class="vault-box-sub">专属圣夜典藏</span>
      `;
    }

    openSlot(slotIdx, record, onComplete) {
      if (this.busy) return;
      this.busy = true;
      const tile = this.tiles[slotIdx];
      if (!tile) { this.busy = false; return; }

      tile.style.transform = '';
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
      }, 760);
    }

    runSpotlightDraw(record, onComplete) {
      if (this.busy) return;
      this.busy = true;
      const targetSlot = Math.floor(Math.random() * this.tiles.length);
      const totalHops = 14;
      let hop = 0;

      const clearSpotlights = () => this.tiles.forEach((t) => t.classList.remove('spotlight'));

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
        const delay = 80 + Math.pow(hop / totalHops, 2.1) * 215;
        setTimeout(nextHop, delay);
      };

      nextHop();
    }

    escapeHtml(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  }

  Noel.GiftBoxWall = GiftBoxWall;
})(window);
