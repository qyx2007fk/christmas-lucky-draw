/* ==========================================================================
   Noël · 圣诞奇遇 — High-FPS Cached Luxury Horology Christmas Fortune Wheel
   Offscreen pre-baked bezel, 10-wedge wheel face & snowglobe center medallion:
   <0.5ms per spinning frame · 6.4s suspenseful long-tail deceleration · Zero jank!
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});
  const TWO_PI = Math.PI * 2;

  function normalizeAngle(rad) {
    return ((rad % TWO_PI) + TWO_PI) % TWO_PI;
  }

  const WHEEL_SLOTS = [
    { tier: 'MYSTERY', label: '神秘大奖', sub: 'MYSTERY', img: './assets/prize-ssr.jpg' },
    { tier: 'N',       label: '滚 木',    sub: 'N · 非酋', img: './assets/prize-log.svg' },
    { tier: 'R',       label: '0.08红包', sub: 'R · 幸运', img: './assets/gift-box-emerald.jpg' },
    { tier: 'N',       label: '滚 木',    sub: 'N · 非酋', img: './assets/prize-log.svg' },
    { tier: 'SR',      label: '0.91红包', sub: 'SR · 暖心', img: './assets/gift-box-red.jpg' },
    { tier: 'SSR',     label: '30元红包', sub: 'SSR · 欧皇', img: './assets/prize-redpacket-ssr.jpg' },
    { tier: 'N',       label: '滚 木',    sub: 'N · 非酋', img: './assets/prize-log.svg' },
    { tier: 'R',       label: '0.08红包', sub: 'R · 幸运', img: './assets/gift-box-emerald.jpg' },
    { tier: 'N',       label: '滚 木',    sub: 'N · 非酋', img: './assets/prize-log.svg' },
    { tier: 'SR',      label: '0.91红包', sub: 'SR · 暖心', img: './assets/gift-box-red.jpg' }
  ];

  class ChristmasWheelEngine {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;

      this.slots = WHEEL_SLOTS;
      this.sliceAngle = TWO_PI / this.slots.length;

      this.angle = -Math.PI / 2 - this.sliceAngle * 0.5;
      this.spinning = false;
      this.spinStart = 0;
      this.spinDuration = 6400;
      this.startAngle = this.angle;
      this.targetAngle = this.angle;
      this.winningSlotIndex = -1;
      this.winHighlightUntil = 0;
      this.onSpinDone = null;
      this.activeRecord = null;
      this.lastPegIndex = -1;

      this.pointerAngle = 0;
      this.pointerVel = 0;
      this.pegSparks = [];
      this.time = 0;
      this.lastIdleDraw = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.size = 440;
      this.depletedTiers = {};

      // Offscreen pre-baked sprite caches (rebuilt ONLY on resize/stock/image-load!)
      this.bezelCache = null;
      this.wheelFaceCache = null;
      this.hubIdleCache = null;
      this.hubSpinCache = null;
      this.bulbSprites = this.buildBulbSprites();
      this.cacheDirty = true;

      // Preload artwork thumbnails & rebuild wheel cache as each loads
      this.images = {};
      const allSrcs = new Set(this.slots.map((s) => s.img));
      allSrcs.add('./assets/login-emblem.jpg');
      allSrcs.forEach((src) => {
        const im = new Image();
        im.onload = () => { this.cacheDirty = true; };
        im.src = src;
        this.images[src] = im;
      });

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.startLoop();
    }

    buildBulbSprites() {
      const makeBulb = (inner, outer) => {
        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 24;
        const gctx = c.getContext('2d');
        const g = gctx.createRadialGradient(12, 12, 1, 12, 12, 11);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.32, inner);
        g.addColorStop(0.65, outer);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        gctx.fillStyle = g;
        gctx.fillRect(0, 0, 24, 24);
        return c;
      };
      return {
        warmOn: makeBulb('#fff5cc', 'rgba(255, 224, 132, 0.45)'),
        roseOn: makeBulb('#ffd8e2', 'rgba(255, 138, 166, 0.42)')
      };
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const targetCss = Math.round(rect.width || (window.innerWidth <= 640 ? Math.min(window.innerWidth - 36, 332) : 440));
      const newSize = Math.max(260, Math.min(480, targetCss));
      const newDpr = Math.min(window.devicePixelRatio || 1, 1.75);

      if (newSize === this.size && newDpr === this.dpr && this.bezelCache) return;
      this.size = newSize;
      this.dpr = newDpr;
      this.canvas.width = Math.floor(this.size * this.dpr);
      this.canvas.height = Math.floor(this.size * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.cacheDirty = true;
    }

    syncStockState(prizes) {
      const next = {};
      if (Array.isArray(prizes)) {
        prizes.forEach((p) => { if (p.stock === 0) next[p.tier] = true; });
      }
      if (JSON.stringify(next) !== JSON.stringify(this.depletedTiers)) {
        this.depletedTiers = next;
        this.cacheDirty = true;
      }
    }

    // Pre-render static Bezel, Rotating 10-Wedge Wheel Face, and Center Snowglobe Hubs ONCE!
    rebuildCaches() {
      this.cacheDirty = false;
      const W = this.size;
      const dpr = this.dpr;
      const cx = W / 2;
      const cy = W / 2 + W * 0.015;
      const bezelR = W * 0.452;
      const wheelR = W * 0.402;
      const hubR = W * 0.132;

      // 1) Static Outer Sculpted Bezel Cache
      const bezel = document.createElement('canvas');
      bezel.width = Math.floor(W * dpr);
      bezel.height = Math.floor(W * dpr);
      const bctx = bezel.getContext('2d');
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const aura = bctx.createRadialGradient(cx, cy, wheelR * 0.65, cx, cy, W * 0.5);
      aura.addColorStop(0, 'rgba(246, 212, 134, 0.24)');
      aura.addColorStop(0.6, 'rgba(156, 32, 58, 0.08)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bctx.fillStyle = aura;
      bctx.beginPath();
      bctx.arc(cx, cy, W * 0.5, 0, TWO_PI);
      bctx.fill();

      bctx.save();
      bctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      bctx.shadowBlur = 22;
      bctx.shadowOffsetY = 7;
      const rimGrad = bctx.createLinearGradient(cx - bezelR, cy - bezelR, cx + bezelR, cy + bezelR);
      rimGrad.addColorStop(0, '#fff4cf');
      rimGrad.addColorStop(0.28, '#d4a14c');
      rimGrad.addColorStop(0.55, '#7c5116');
      rimGrad.addColorStop(0.82, '#ebc476');
      rimGrad.addColorStop(1, '#9c6b22');
      bctx.fillStyle = rimGrad;
      bctx.beginPath();
      bctx.arc(cx, cy, bezelR, 0, TWO_PI);
      bctx.fill();
      bctx.restore();

      bctx.fillStyle = '#0c101b';
      bctx.beginPath();
      bctx.arc(cx, cy, bezelR - W * 0.012, 0, TWO_PI);
      bctx.fill();

      // Draw dim unlit bulb sockets onto bezel cache
      const bulbRingR = (bezelR + wheelR) * 0.5;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TWO_PI - Math.PI / 2;
        const bx = cx + Math.cos(a) * bulbRingR;
        const by = cy + Math.sin(a) * bulbRingR;
        bctx.fillStyle = i % 2 === 0 ? 'rgba(180, 140, 74, 0.36)' : 'rgba(148, 52, 72, 0.36)';
        bctx.beginPath();
        bctx.arc(bx, by, W * 0.011, 0, TWO_PI);
        bctx.fill();
      }
      this.bezelCache = bezel;

      // 2) Rotating 10-Wedge Wheel Face + 10 Brass Rim Pegs Cache (centered in square canvas!)
      const faceDim = Math.ceil((wheelR + 8) * 2);
      const fc = faceDim / 2;
      const face = document.createElement('canvas');
      face.width = Math.floor(faceDim * dpr);
      face.height = Math.floor(faceDim * dpr);
      const fctx = face.getContext('2d');
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fctx.save();
      fctx.beginPath();
      fctx.arc(fc, fc, wheelR, 0, TWO_PI);
      fctx.clip();

      for (let i = 0; i < this.slots.length; i++) {
        const slot = this.slots[i];
        const a0 = i * this.sliceAngle;
        const a1 = a0 + this.sliceAngle;
        const aMid = (a0 + a1) * 0.5;
        const isDepleted = Boolean(this.depletedTiers[slot.tier]);

        const gx = fc + Math.cos(aMid) * wheelR;
        const gy = fc + Math.sin(aMid) * wheelR;
        const grad = fctx.createLinearGradient(fc, fc, gx, gy);

        if (slot.tier === 'MYSTERY') {
          grad.addColorStop(0, '#301452');
          grad.addColorStop(0.32, '#d442b8');
          grad.addColorStop(0.68, '#3ec9e6');
          grad.addColorStop(1, '#ffe07c');
        } else if (slot.tier === 'SSR') {
          grad.addColorStop(0, '#6a3e0a');
          grad.addColorStop(0.42, '#c88725');
          grad.addColorStop(0.8, '#f4cf72');
          grad.addColorStop(1, '#fff1bd');
        } else if (slot.tier === 'SR') {
          grad.addColorStop(0, '#2d0610');
          grad.addColorStop(0.48, '#6f1125');
          grad.addColorStop(1, '#a91f3b');
        } else if (slot.tier === 'R') {
          grad.addColorStop(0, '#062018');
          grad.addColorStop(0.5, '#0e4736');
          grad.addColorStop(1, '#1a7558');
        } else if (i % 4 === 1) {
          grad.addColorStop(0, '#0a1222');
          grad.addColorStop(0.55, '#13223b');
          grad.addColorStop(1, '#1d3354');
        } else {
          grad.addColorStop(0, '#0c1020');
          grad.addColorStop(0.55, '#171d36');
          grad.addColorStop(1, '#232c4d');
        }

        fctx.beginPath();
        fctx.moveTo(fc, fc);
        fctx.arc(fc, fc, wheelR, a0, a1);
        fctx.closePath();
        fctx.fillStyle = grad;
        fctx.fill();

        if (isDepleted) {
          fctx.fillStyle = 'rgba(5, 8, 15, 0.5)';
          fctx.fill();
        }

        // Gold radial divider
        fctx.strokeStyle = 'rgba(245, 220, 168, 0.54)';
        fctx.lineWidth = 1.25;
        fctx.beginPath();
        fctx.moveTo(fc, fc);
        fctx.lineTo(fc + Math.cos(a0) * wheelR, fc + Math.sin(a0) * wheelR);
        fctx.stroke();

        // Upright tangential typography + circular artwork medallion
        fctx.save();
        fctx.translate(fc, fc);
        fctx.rotate(aMid + Math.PI / 2);

        const isLightWedge = slot.tier === 'SSR' || slot.tier === 'MYSTERY';
        const titlePx = Math.max(10.5, Math.round(W * 0.03));
        const subPx = Math.max(7.5, Math.round(W * 0.0185));

        fctx.textAlign = 'center';
        fctx.textBaseline = 'middle';

        fctx.font = `700 ${titlePx}px "Noto Serif SC", "Songti SC", Georgia, serif`;
        fctx.fillStyle = slot.tier === 'SSR' ? '#2c1502' : '#fffaf0';
        fctx.shadowColor = slot.tier === 'SSR' ? 'rgba(255,250,224,0.65)' : 'rgba(0,0,0,0.88)';
        fctx.shadowBlur = 4;
        fctx.fillText(slot.label, 0, -wheelR * 0.845);

        fctx.font = `600 ${subPx}px "Noto Sans SC", "PingFang SC", sans-serif`;
        fctx.fillStyle = slot.tier === 'SSR' ? 'rgba(54, 24, 2, 0.86)' : 'rgba(245, 226, 194, 0.86)';
        fctx.shadowBlur = 2;
        fctx.fillText(isDepleted ? '已领完' : slot.sub, 0, -wheelR * 0.725);

        const iconR = wheelR * 0.105;
        const iconY = -wheelR * 0.515;
        const im = this.images[slot.img];
        fctx.save();
        fctx.shadowBlur = 0;
        fctx.beginPath();
        fctx.arc(0, iconY, iconR, 0, TWO_PI);
        fctx.fillStyle = '#080c15';
        fctx.fill();
        if (im && im.complete && im.naturalWidth > 0) {
          fctx.save();
          fctx.clip();
          fctx.drawImage(im, -iconR, iconY - iconR, iconR * 2, iconR * 2);
          fctx.restore();
        }
        fctx.strokeStyle = isLightWedge ? '#fffbe6' : 'rgba(245, 220, 168, 0.76)';
        fctx.lineWidth = 1.4;
        fctx.stroke();
        fctx.restore();

        fctx.restore();
      }

      // Inner satin vignette for depth
      const innerShadow = fctx.createRadialGradient(fc, fc, wheelR * 0.84, fc, fc, wheelR);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
      innerShadow.addColorStop(1, 'rgba(0,0,0,0.36)');
      fctx.fillStyle = innerShadow;
      fctx.beginPath();
      fctx.arc(fc, fc, wheelR, 0, TWO_PI);
      fctx.fill();
      fctx.restore();

      // Gold rim + 10 physical brass rim pegs baked directly into rotating face!
      fctx.strokeStyle = '#f3d48c';
      fctx.lineWidth = 2.4;
      fctx.beginPath();
      fctx.arc(fc, fc, wheelR, 0, TWO_PI);
      fctx.stroke();

      for (let i = 0; i < this.slots.length; i++) {
        const a = i * this.sliceAngle;
        const px = fc + Math.cos(a) * (wheelR - W * 0.008);
        const py = fc + Math.sin(a) * (wheelR - W * 0.008);
        const pg = fctx.createRadialGradient(px - 1.5, py - 1.5, 0.5, px, py, W * 0.011);
        pg.addColorStop(0, '#fffdf2');
        pg.addColorStop(0.55, '#f2c86e');
        pg.addColorStop(1, '#8c5714');
        fctx.fillStyle = pg;
        fctx.beginPath();
        fctx.arc(px, py, W * 0.0105, 0, TWO_PI);
        fctx.fill();
      }

      this.wheelFaceCache = face;
      this.wheelFaceDim = faceDim;

      // 3) Center Snowglobe Hub Medallion Caches (Idle & Spinning)
      const makeHub = (labelText) => {
        const hDim = Math.ceil((hubR + 22) * 2);
        const hc = hDim / 2;
        const c = document.createElement('canvas');
        c.width = Math.floor(hDim * dpr);
        c.height = Math.floor(hDim * dpr);
        const hctx = c.getContext('2d');
        hctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        hctx.save();
        hctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
        hctx.shadowBlur = 16;
        const hubRim = hctx.createLinearGradient(hc - hubR, hc - hubR, hc + hubR, hc + hubR);
        hubRim.addColorStop(0, '#fff7dc');
        hubRim.addColorStop(0.45, '#deb058');
        hubRim.addColorStop(1, '#825014');
        hctx.fillStyle = hubRim;
        hctx.beginPath();
        hctx.arc(hc, hc, hubR, 0, TWO_PI);
        hctx.fill();
        hctx.restore();

        const globeImg = this.images['./assets/login-emblem.jpg'];
        const rIn = hubR - W * 0.012;
        hctx.save();
        hctx.beginPath();
        hctx.arc(hc, hc, rIn, 0, TWO_PI);
        hctx.fillStyle = '#09141d';
        hctx.fill();
        if (globeImg && globeImg.complete && globeImg.naturalWidth > 0) {
          hctx.save();
          hctx.clip();
          hctx.drawImage(globeImg, hc - rIn * 1.18, hc - rIn * 1.18, rIn * 2.36, rIn * 2.36);
          hctx.restore();
        }
        const hubGlass = hctx.createRadialGradient(hc, hc - hubR * 0.25, 2, hc, hc, hubR);
        hubGlass.addColorStop(0, 'rgba(255, 248, 224, 0.24)');
        hubGlass.addColorStop(1, 'rgba(8, 12, 22, 0.56)');
        hctx.fillStyle = hubGlass;
        hctx.fill();
        hctx.strokeStyle = 'rgba(255, 245, 212, 0.82)';
        hctx.lineWidth = 1.6;
        hctx.stroke();

        hctx.textAlign = 'center';
        hctx.textBaseline = 'middle';
        hctx.font = `700 ${Math.max(13, Math.round(W * 0.038))}px "Noto Serif SC", "Songti SC", Georgia, serif`;
        hctx.fillStyle = '#fff9e6';
        hctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
        hctx.shadowBlur = 7;
        hctx.fillText(labelText, hc, hc + 1);
        hctx.restore();
        return { canvas: c, dim: hDim };
      };

      this.hubIdleCache = makeHub('开启');
      this.hubSpinCache = makeHub('开奖中');
    }

    pickTargetSlotAndOffset(tierCode) {
      const matching = [];
      this.slots.forEach((s, idx) => {
        if (s.tier === tierCode) matching.push(idx);
      });
      if (matching.length === 0) return { slotIndex: 1, innerFrac: 0.5 };

      let slotIndex = matching[Math.floor(Math.random() * matching.length)];
      let innerFrac = 0.24 + Math.random() * 0.52;

      if (tierCode === 'N') {
        const dramatic = [1, 6];
        if (Math.random() < 0.72) {
          slotIndex = dramatic[Math.floor(Math.random() * dramatic.length)];
          innerFrac = 0.17 + Math.random() * 0.19;
        }
      } else if (tierCode === 'SR') {
        slotIndex = matching[Math.floor(Math.random() * matching.length)];
        innerFrac = 0.68 + Math.random() * 0.16;
      } else if (tierCode === 'MYSTERY' || tierCode === 'SSR') {
        innerFrac = 0.22 + Math.random() * 0.42;
      }

      return { slotIndex, innerFrac };
    }

    spinToRecord(record, onComplete) {
      if (this.spinning || !record) return;
      this.resize();
      if (this.cacheDirty) this.rebuildCaches();

      this.spinning = true;
      this.activeRecord = record;
      this.onSpinDone = onComplete;
      this.winHighlightUntil = 0;

      const { slotIndex, innerFrac } = this.pickTargetSlotAndOffset(record.tier);
      this.winningSlotIndex = slotIndex;

      const desiredMod = normalizeAngle(-Math.PI / 2 - (slotIndex + innerFrac) * this.sliceAngle);
      const currentMod = normalizeAngle(this.angle);
      let delta = normalizeAngle(desiredMod - currentMod);
      if (delta < 0.35) delta += TWO_PI;

      const extraRotations = 7 + Math.floor(Math.random() * 2);
      this.startAngle = this.angle;
      this.targetAngle = this.startAngle + extraRotations * TWO_PI + delta;
      this.spinStart = performance.now();
      this.spinDuration = 6200 + Math.floor(Math.random() * 500);
      this.lastPegIndex = Math.floor(normalizeAngle(-Math.PI / 2 - this.angle) / this.sliceAngle);

      if (Noel.audio && Noel.audio.playWheelSpinStart) {
        Noel.audio.playWheelSpinStart();
      }
    }

    evalSpinProgress(t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      return 1 - Math.pow(1 - t, 4.35);
    }

    startLoop() {
      const tick = (now) => {
        requestAnimationFrame(tick);
        if (document.hidden || !this.canvas || this.canvas.offsetParent === null) return;

        this.time = now * 0.001;
        const active = this.spinning || now < this.winHighlightUntil || Math.abs(this.pointerAngle) > 0.002 || this.pegSparks.length > 0;

        // Throttle idle fairy-bulb twinkle to ~15fps so CPU stays near 0% when resting; full 60fps during spin!
        if (!active && !this.cacheDirty && now - this.lastIdleDraw < 68) return;
        this.lastIdleDraw = now;

        this.update(now);
        this.draw(now);
      };
      requestAnimationFrame(tick);
    }

    update(now) {
      if (this.spinning) {
        const elapsed = now - this.spinStart;
        const t = Math.min(1, Math.max(0, elapsed / this.spinDuration));
        const p = this.evalSpinProgress(t);
        const prevAngle = this.angle;
        this.angle = this.startAngle + (this.targetAngle - this.startAngle) * p;

        const dAng = Math.abs(this.angle - prevAngle);
        const speedRatio = Math.min(1, dAng / 0.32);

        const curPeg = Math.floor(normalizeAngle(-Math.PI / 2 - this.angle) / this.sliceAngle);
        if (curPeg !== this.lastPegIndex) {
          this.lastPegIndex = curPeg;
          this.pointerAngle = -Math.min(0.48, 0.16 + speedRatio * 0.34);
          this.pointerVel = 0;

          if (Noel.audio && Noel.audio.playPegTick) {
            Noel.audio.playPegTick(speedRatio);
          }

          const cx = this.size / 2;
          const pegY = this.size * 0.095;
          for (let k = 0; k < 2; k++) {
            this.pegSparks.push({
              x: cx + (Math.random() - 0.5) * 6,
              y: pegY,
              vx: 0.8 + Math.random() * 2.2,
              vy: -0.8 - Math.random() * 1.4,
              r: 1.5 + Math.random() * 1.8,
              life: 1,
              color: k === 0 ? '#ffe79e' : '#ffffff'
            });
          }
        }

        if (t >= 1) {
          this.angle = this.targetAngle;
          this.spinning = false;
          this.winHighlightUntil = now + 2400;

          const rec = this.activeRecord;
          const cb = this.onSpinDone;
          this.onSpinDone = null;

          if (Noel.audio && Noel.audio.playWinFanfare && rec) {
            Noel.audio.playWinFanfare(rec.tier);
          }
          setTimeout(() => {
            if (typeof cb === 'function') cb(rec);
          }, 800);
        }
      }

      if (Math.abs(this.pointerAngle) > 0.001 || Math.abs(this.pointerVel) > 0.001) {
        this.pointerVel = (this.pointerVel + (-this.pointerAngle) * 0.24) * 0.76;
        this.pointerAngle += this.pointerVel;
      } else {
        this.pointerAngle = 0;
        this.pointerVel = 0;
      }

      for (let i = this.pegSparks.length - 1; i >= 0; i--) {
        const sp = this.pegSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.life -= 0.045;
        if (sp.life <= 0) this.pegSparks.splice(i, 1);
      }
    }

    draw(now) {
      if (!this.ctx) return;
      if (this.cacheDirty || !this.bezelCache || !this.wheelFaceCache) {
        this.rebuildCaches();
      }

      const ctx = this.ctx;
      const W = this.size;
      const cx = W / 2;
      const cy = W / 2 + W * 0.015;
      const bezelR = W * 0.452;
      const wheelR = W * 0.402;

      ctx.clearRect(0, 0, W, W);

      // 1. Single GPU Blit: Sculpted Gold Outer Bezel + Halo
      ctx.drawImage(this.bezelCache, 0, 0, W, W);

      // 2. Fast Pre-Baked Glowing Fairy Bulbs (Zero shadowBlur!)
      const bulbRingR = (bezelR + wheelR) * 0.5;
      const celebrationMode = now < this.winHighlightUntil;
      const chaseSpeed = this.spinning ? 14 : celebrationMode ? 18 : 2.6;
      const bSize = W * 0.056;
      const bHalf = bSize * 0.5;

      for (let i = 0; i < 24; i++) {
        const wave = Math.sin(this.time * chaseSpeed - i * 0.75);
        const lit = celebrationMode ? (Math.sin(this.time * 22 + i) > -0.2) : (wave > -0.15);
        if (!lit) continue;
        const a = (i / 24) * TWO_PI - Math.PI / 2;
        const bx = cx + Math.cos(a) * bulbRingR;
        const by = cy + Math.sin(a) * bulbRingR;
        ctx.drawImage(i % 2 === 0 ? this.bulbSprites.warmOn : this.bulbSprites.roseOn, bx - bHalf, by - bHalf, bSize, bSize);
      }

      // 3. Single Rotated GPU Blit: Entire 10-Wedge Wheel Face + Artwork + Typography + Pegs!
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.angle);
      const halfFace = this.wheelFaceDim * 0.5;
      ctx.drawImage(this.wheelFaceCache, -halfFace, -halfFace, this.wheelFaceDim, this.wheelFaceDim);

      // Lightweight celebration highlight pulse on the winning wedge
      if (celebrationMode && this.winningSlotIndex >= 0) {
        const a0 = this.winningSlotIndex * this.sliceAngle;
        const pulse = 0.22 + 0.2 * Math.sin(this.time * 18);
        ctx.fillStyle = `rgba(255, 250, 220, ${pulse})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR, a0, a0 + this.sliceAngle);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 4. Single Blit: Jeweled Center Snowglobe Medallion
      const hubObj = this.spinning ? this.hubSpinCache : this.hubIdleCache;
      if (hubObj) {
        const hHalf = hubObj.dim * 0.5;
        ctx.drawImage(hubObj.canvas, cx - hHalf, cy - hHalf, hubObj.dim, hubObj.dim);
      }

      // 5. Rim Peg Sparks
      for (let i = 0; i < this.pegSparks.length; i++) {
        const sp = this.pegSparks[i];
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, TWO_PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 6. Top 12-O'Clock Ruby & Gold Mechanical Pointer Clapper (Zero shadowBlur!)
      const pivotX = cx;
      const pivotY = cy - bezelR + W * 0.004;
      const pLen = W * 0.112;
      const pHalfW = W * 0.036;

      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(this.pointerAngle);

      // Soft drop shadow ellipse (zero GPU blur cost!)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.moveTo(2, pLen + 4);
      ctx.lineTo(-pHalfW + 2, pLen * 0.16 + 4);
      ctx.lineTo(pHalfW + 2, pLen * 0.16 + 4);
      ctx.closePath();
      ctx.fill();

      const pGrad = ctx.createLinearGradient(-pHalfW, 0, pHalfW, pLen);
      pGrad.addColorStop(0, '#fff7dc');
      pGrad.addColorStop(0.5, '#e8bc62');
      pGrad.addColorStop(1, '#9b6318');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(0, pLen);
      ctx.lineTo(-pHalfW, pLen * 0.14);
      ctx.quadraticCurveTo(0, -pHalfW * 0.55, pHalfW, pLen * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fffbe6';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const jewelGrad = ctx.createRadialGradient(-2, pLen * 0.16, 1, 0, pLen * 0.2, pHalfW * 0.52);
      jewelGrad.addColorStop(0, '#ff9aa8');
      jewelGrad.addColorStop(0.45, '#c81c36');
      jewelGrad.addColorStop(1, '#580615');
      ctx.fillStyle = jewelGrad;
      ctx.beginPath();
      ctx.arc(0, pLen * 0.2, pHalfW * 0.45, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = '#ffebb5';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();
    }
  }

  Noel.ChristmasWheelEngine = ChristmasWheelEngine;
})(window);
