/* ==========================================================================
   MAISON NOËL · Painterly Luxury Cinema Reveal Sequence (v2)
   Driven by Real Nano Banana Photography + Soft Optical Silk-Light Choreography
   Zero crude geometric lines, zero hard triangles, pure Parisian cinema polish
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const CINEMA_MOODS = {
    MYSTERY: {
      tint: 'rgba(186, 118, 255, 0.28)',
      haloA: 'rgba(255, 166, 238, 0.92)',
      haloB: 'rgba(118, 232, 255, 0.78)',
      haloC: 'rgba(255, 224, 134, 0.85)',
      ribbon: ['#fff8ff', '#ff9ae5', '#7ae8ff', '#ffe285'],
      title: '全 场 唯 一 · 神 秘 奇 迹 降 临',
      prism: true
    },
    SSR: {
      tint: 'rgba(218, 152, 42, 0.3)',
      haloA: 'rgba(255, 245, 204, 0.96)',
      haloB: 'rgba(247, 198, 86, 0.85)',
      haloC: 'rgba(212, 128, 32, 0.5)',
      ribbon: ['#fffdf0', '#ffe28a', '#e8a638'],
      title: '鎏 金 盛 放 · 欧 皇 礼 遇 降 临',
      prism: false
    },
    SR: {
      tint: 'rgba(176, 44, 92, 0.28)',
      haloA: 'rgba(255, 222, 232, 0.92)',
      haloB: 'rgba(242, 116, 156, 0.8)',
      haloC: 'rgba(178, 56, 118, 0.45)',
      ribbon: ['#fff5f8', '#ff99ba', '#e5b869'],
      title: '绯 红 丝 绒 · 圣 夜 暖 礼 落 降',
      prism: false
    },
    R: {
      tint: 'rgba(42, 146, 124, 0.24)',
      haloA: 'rgba(232, 255, 246, 0.9)',
      haloB: 'rgba(110, 219, 184, 0.75)',
      haloC: 'rgba(238, 196, 118, 0.4)',
      ribbon: ['#f4fffb', '#8ce8ca', '#f2cf84'],
      title: '初 雪 幸 运 · 圣 诞 礼 遇 送 达',
      prism: false
    },
    N: {
      tint: 'rgba(72, 112, 156, 0.22)',
      haloA: 'rgba(240, 248, 255, 0.88)',
      haloB: 'rgba(156, 202, 240, 0.68)',
      haloC: 'rgba(196, 220, 240, 0.32)',
      ribbon: ['#ffffff', '#c5e2fa', '#e8d8b8'],
      title: '月 白 初 雪 · 冬 夜 小 确 幸',
      prism: false
    }
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

  class WishCinemaEngine {
    constructor(overlayEl, canvasEl, skipBtnEl) {
      this.overlay = overlayEl;
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext('2d');
      this.skipBtn = skipBtnEl;

      this.running = false;
      this.rafId = null;
      this.onFinish = null;
      this.record = null;
      this.tier = 'N';
      this.startTime = 0;
      this.duration = 4200;
      this.ignitedSound = false;
      this.impactSound = false;

      // Preload real Nano Banana Parisian Conservatory plate for cinematic background zoom!
      this.palaceBg = new Image();
      this.palaceBg.src = './assets/bg-palace.jpg';

      this.prizeImg = null;
      this.bokehOrbs = [];
      this.silkMotes = [];
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.skipBtn.addEventListener('click', () => this.finish());
      window.addEventListener('resize', () => { if (this.running) this.resize(); });
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedSoftParticles() {
      this.bokehOrbs = [];
      for (let i = 0; i < 42; i++) {
        this.bokehOrbs.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 14 + Math.random() * 54,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -0.25 - Math.random() * 0.65,
          alpha: 0.05 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
          warm: Math.random() > 0.3
        });
      }
      this.silkMotes = [];
    }

    play(record, onComplete) {
      if (this.running) return;
      this.running = true;
      this.record = record;
      this.tier = (record && record.tier) || 'N';
      this.onFinish = onComplete;
      this.ignitedSound = false;
      this.impactSound = false;

      this.prizeImg = new Image();
      this.prizeImg.src = (record && record.prizeImage) || './assets/prize-ssr.jpg';

      this.resize();
      this.seedSoftParticles();

      this.overlay.hidden = false;
      this.overlay.classList.add('is-active');
      this.startTime = performance.now();

      if (Noel.audio && Noel.audio.playWishWarpStart) Noel.audio.playWishWarpStart();

      const loop = (now) => {
        if (!this.running) return;
        const elapsed = now - this.startTime;
        this.renderFrame(elapsed);
        if (elapsed >= this.duration) this.finish();
        else this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    finish() {
      if (!this.running) return;
      this.running = false;
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
      this.overlay.classList.remove('is-active');
      this.overlay.hidden = true;
      const cb = this.onFinish;
      this.onFinish = null;
      if (typeof cb === 'function') cb();
    }

    // Smooth calligraphic S-curve sweeping across the glowing Parisian glass dome
    getCometPos(u) {
      const w = this.width;
      const h = this.height;
      const p0 = { x: w * 0.06, y: h * 0.14 };
      const p1 = { x: w * 0.46, y: h * 0.06 };
      const p2 = { x: w * 0.72, y: h * 0.52 };
      const p3 = { x: w * 0.5, y: h * 0.47 };
      const inv = 1 - u;
      return {
        x: inv*inv*inv*p0.x + 3*inv*inv*u*p1.x + 3*inv*u*u*p2.x + u*u*u*p3.x,
        y: inv*inv*inv*p0.y + 3*inv*inv*u*p1.y + 3*inv*u*u*p2.y + u*u*u*p3.y
      };
    }

    drawSoftFlare(ctx, x, y, r, colorA, colorB, alpha = 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorA);
      g.addColorStop(0.35, colorB);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    renderFrame(elapsed) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = w / 2;
      const cy = h / 2;
      const mood = CINEMA_MOODS[this.tier] || CINEMA_MOODS.N;
      const calmMood = CINEMA_MOODS.N;

      // 1. Real Nano Banana Parisian Palace Backdrop with Slow Luxury Camera Glide!
      ctx.fillStyle = '#050810';
      ctx.fillRect(0, 0, w, h);

      if (this.palaceBg.complete && this.palaceBg.naturalWidth > 0) {
        const camT = clamp(elapsed / this.duration, 0, 1);
        const scale = 1.06 + easeInOutSine(camT) * 0.16;
        const imgAspect = this.palaceBg.naturalWidth / this.palaceBg.naturalHeight;
        const viewAspect = w / h;
        let dw = w * scale;
        let dh = h * scale;
        if (viewAspect > imgAspect) dh = dw / imgAspect;
        else dw = dh * imgAspect;

        const panY = (0.04 - camT * 0.06) * h;
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.drawImage(this.palaceBg, (w - dw) / 2, (h - dh) / 2 + panY, dw, dh);
        ctx.restore();
      }

      // Deep velvety color grade & dynamic rarity atmosphere wash
      const washProgress = clamp((elapsed - 1450) / 900, 0, 1);
      const vig = ctx.createRadialGradient(cx, cy * 0.85, 60, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, washProgress > 0 ? mood.tint : 'rgba(14, 24, 46, 0.25)');
      vig.addColorStop(1, 'rgba(3, 6, 12, 0.88)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // 2. Soft Out-of-Focus Candlelight Bokeh Orbs (Pure Photographic Depth!)
      for (let i = 0; i < this.bokehOrbs.length; i++) {
        const b = this.bokehOrbs[i];
        b.x += b.vx;
        b.y += b.vy;
        b.phase += 0.025;
        if (b.y < -b.r) b.y = h + b.r;
        const flick = 0.6 + Math.sin(b.phase) * 0.4;
        this.drawSoftFlare(
          ctx, b.x, b.y, b.r,
          b.warm ? 'rgba(255, 238, 196, 0.26)' : 'rgba(204, 232, 255, 0.22)',
          b.warm ? 'rgba(232, 182, 92, 0.08)' : 'rgba(128, 182, 235, 0.06)',
          b.alpha * flick * 2.2
        );
      }

      // 3. ACT 1 & 2 (200ms..2650ms): Silky Painterly Starlight Ribbon Descent!
      if (elapsed >= 180 && elapsed <= 2850) {
        const u = clamp((elapsed - 180) / 2350, 0, 1);
        const smoothU = easeInOutSine(u);
        const pos = this.getCometPos(smoothU);
        const ignited = elapsed >= 1450;
        const activeMood = ignited ? mood : calmMood;

        if (ignited && !this.ignitedSound) {
          this.ignitedSound = true;
          const sndTier = this.tier === 'MYSTERY' ? 'SSR' : this.tier;
          if (Noel.audio && Noel.audio.playWishIgnition) Noel.audio.playWishIgnition(sndTier);
          // Bloom soft floating silk sparkles around ignition point
          for (let k = 0; k < 38; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.2 + Math.random() * 5.2;
            this.silkMotes.push({
              x: pos.x, y: pos.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 1,
              decay: 0.014 + Math.random() * 0.012,
              r: 3 + Math.random() * 14,
              color: mood.ribbon[k % mood.ribbon.length]
            });
          }
        }

        // Emit soft velvety dust motes along the comet ribbon
        for (let k = 0; k < 5; k++) {
          this.silkMotes.push({
            x: pos.x + (Math.random() - 0.5) * 26,
            y: pos.y + (Math.random() - 0.5) * 26,
            vx: (Math.random() - 0.5) * 0.8 - 0.4,
            vy: (Math.random() - 0.5) * 0.8 - 0.3,
            life: 1,
            decay: 0.018 + Math.random() * 0.016,
            r: 4 + Math.random() * 16,
            color: activeMood.ribbon[Math.floor(Math.random() * activeMood.ribbon.length)]
          });
        }

        // Overlapping feathered velvet light clouds along the path (NO crude hard stroke!)
        for (let s = 24; s >= 0; s--) {
          const tu = clamp(smoothU - s * 0.014, 0, 1);
          const pt = this.getCometPos(tu);
          const frac = 1 - s / 24;
          const rad = (ignited && (this.tier === 'MYSTERY' || this.tier === 'SSR') ? 64 : 44) * frac + 8;
          const colA = mood.prism && ignited
            ? `hsla(${(elapsed * 0.25 + s * 14) % 360}, 95%, 80%, ${frac * 0.42})`
            : activeMood.haloB;
          this.drawSoftFlare(ctx, pt.x, pt.y, rad, activeMood.haloA, colA, frac * 0.38);
        }

        // Luminous Pearlescent Head + Soft Horizontal Anamorphic Optical Streak
        const headR = ignited && (this.tier === 'MYSTERY' || this.tier === 'SSR') ? 145 : 96;
        this.drawSoftFlare(ctx, pos.x, pos.y, headR, '#ffffff', activeMood.haloB, 0.92);

        // Ultra-soft optical lens streak (feathered vertically too!)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const streakW = ignited && (this.tier === 'MYSTERY' || this.tier === 'SSR') ? w * 0.58 : w * 0.32;
        const lg = ctx.createLinearGradient(pos.x - streakW / 2, pos.y, pos.x + streakW / 2, pos.y);
        lg.addColorStop(0, 'rgba(255,255,255,0)');
        lg.addColorStop(0.5, activeMood.haloA);
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = lg;
        ctx.filter = 'blur(3px)';
        ctx.fillRect(pos.x - streakW / 2, pos.y - 3, streakW, 6);
        ctx.restore();
      }

      // Render soft silk motes
      for (let i = this.silkMotes.length - 1; i >= 0; i--) {
        const m = this.silkMotes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.vx *= 0.985;
        m.vy *= 0.985;
        m.life -= m.decay;
        if (m.life <= 0) { this.silkMotes.splice(i, 1); continue; }
        this.drawSoftFlare(ctx, m.x, m.y, m.r * m.life, '#ffffff', m.color, m.life * 0.55);
      }

      // 4. ACT 3 (2480ms..4200ms): Soft Champagne Optical Bloom → Luxury Artwork Unveiling!
      if (elapsed >= 2480) {
        if (!this.impactSound) {
          this.impactSound = true;
          const sndTier = this.tier === 'MYSTERY' ? 'SSR' : this.tier;
          if (Noel.audio && Noel.audio.playWishImpact) Noel.audio.playWishImpact(sndTier);
        }

        const pBloom = clamp((elapsed - 2480) / 620, 0, 1);
        const bloomAlpha = elapsed < 2760
          ? clamp((elapsed - 2480) / 280, 0, 1) * 0.78
          : clamp(1 - (elapsed - 2760) / 680, 0, 1) * 0.78;

        // Soft diffused silk glow behind emerging prize (ZERO harsh strobe!)
        this.drawSoftFlare(ctx, cx, cy, Math.max(w, h) * 0.62, mood.haloA, mood.haloB, bloomAlpha);

        // Emerging Museum-Framed Prize Artwork with Gentle Float & Subtle Vignette
        if (elapsed >= 2740) {
          const pReveal = clamp((elapsed - 2740) / 760, 0, 1);
          const eased = easeOutCubic(pReveal);
          const cardSize = Math.min(w, h) * 0.36 * (0.82 + eased * 0.18);
          const imgX = cx - cardSize / 2;
          const imgY = cy - cardSize / 2 - 26 + (1 - eased) * 24;

          // Soft ambient prismatic / golden halo behind artwork
          if (mood.prism) {
            const hue = (elapsed * 0.14) % 360;
            this.drawSoftFlare(ctx, cx, cy - 26, cardSize * 0.95, `hsla(${hue}, 95%, 82%, 0.6)`, `hsla(${(hue + 95) % 360}, 90%, 68%, 0.25)`, eased);
          } else {
            this.drawSoftFlare(ctx, cx, cy - 26, cardSize * 0.9, mood.haloA, mood.haloB, eased * 0.62);
          }

          ctx.save();
          ctx.globalAlpha = eased;
          const r = 24;
          ctx.beginPath();
          ctx.moveTo(imgX + r, imgY);
          ctx.arcTo(imgX + cardSize, imgY, imgX + cardSize, imgY + cardSize, r);
          ctx.arcTo(imgX + cardSize, imgY + cardSize, imgX, imgY + cardSize, r);
          ctx.arcTo(imgX, imgY + cardSize, imgX, imgY, r);
          ctx.arcTo(imgX, imgY, imgX + cardSize, imgY, r);
          ctx.closePath();

          if (this.prizeImg && this.prizeImg.complete && this.prizeImg.naturalWidth > 0) {
            ctx.save();
            ctx.clip();
            ctx.drawImage(this.prizeImg, imgX, imgY, cardSize, cardSize);
            ctx.restore();
          }

          // Fine silk border
          ctx.strokeStyle = mood.prism
            ? `hsla(${(elapsed * 0.18) % 360}, 92%, 78%, 0.9)`
            : mood.haloA;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();

          // Refined Editorial Caption below emerging artwork
          const textAlpha = clamp((elapsed - 3020) / 420, 0, 1);
          ctx.save();
          ctx.globalAlpha = textAlpha;
          ctx.textAlign = 'center';
          ctx.fillStyle = mood.haloA;
          ctx.font = '500 15px "Noto Serif SC", "Songti SC", Georgia, serif';
          ctx.fillText(mood.title, cx, imgY + cardSize + 36);

          ctx.fillStyle = '#fff9ee';
          ctx.shadowColor = 'rgba(0,0,0,0.8)';
          ctx.shadowBlur = 16;
          ctx.font = '600 32px "Noto Serif SC", "Songti SC", Georgia, serif';
          ctx.fillText((this.record && this.record.prizeName) || '', cx, imgY + cardSize + 82);
          ctx.restore();
        }
      }
    }
  }

  Noel.WishCinemaEngine = WishCinemaEngine;
})(window);
