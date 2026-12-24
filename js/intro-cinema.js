/* ==========================================================================
   Noël · 圣诞奇遇 — Cinematic Photographic & Starlight Opening Sequence
   Zero CSS striped curtains: organic bokeh rack-focus, volumetric golden rays,
   twin starlight ribbons, gilded wreath emblem bloom & stardust dissipation
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

  class IntroCinemaEngine {
    constructor(overlayEl, canvasEl, palaceImgEl, skipBtnEl) {
      this.overlay = overlayEl;
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
      this.palaceImg = palaceImgEl;
      this.skipBtn = skipBtnEl;

      this.running = false;
      this.finished = false;
      this.rafId = null;
      this.startTime = 0;
      this.duration = 2850;
      this.onFinish = null;

      this.wreathImg = new Image();
      this.wreathImg.src = './assets/emblem-wreath.svg';

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.bokeh = [];
      this.snowflakes = [];
      this.sparkles = [];

      if (this.skipBtn) {
        this.skipBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.finish(true);
        });
      }
      if (this.overlay) {
        this.overlay.addEventListener('click', () => {
          if (this.running && performance.now() - this.startTime > 500) {
            this.finish(true);
          }
        });
      }
      window.addEventListener('resize', () => { if (this.running) this.resize(); });
    }

    resize() {
      if (!this.canvas) return;
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seed() {
      this.bokeh = [];
      for (let i = 0; i < 42; i++) {
        this.bokeh.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 12 + Math.random() * 52,
          vy: -0.22 - Math.random() * 0.55,
          vx: (Math.random() - 0.5) * 0.3,
          alpha: 0.05 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
          warm: Math.random() > 0.25
        });
      }
      this.snowflakes = [];
      for (let i = 0; i < 28; i++) {
        this.snowflakes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 4 + Math.random() * 8,
          vy: 0.45 + Math.random() * 0.85,
          vx: (Math.random() - 0.5) * 0.45,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.02,
          alpha: 0.28 + Math.random() * 0.48
        });
      }
      this.sparkles = [];
    }

    drawSnowflake(ctx, x, y, r, rot, color, alpha) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.9, r * 0.14);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(-r * 0.28, -r * 0.82);
        ctx.moveTo(0, -r * 0.55);
        ctx.lineTo(r * 0.28, -r * 0.82);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawGlint(ctx, x, y, r, rot, color, alpha) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(x, y);
      ctx.rotate(rot);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.08, -r * 0.08, r, 0);
      ctx.quadraticCurveTo(r * 0.08, r * 0.08, 0, r);
      ctx.quadraticCurveTo(-r * 0.08, r * 0.08, -r, 0);
      ctx.quadraticCurveTo(-r * 0.08, -r * 0.08, 0, -r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    play(onComplete) {
      if (this.finished || this.running) return;
      this.onFinish = onComplete;
      if (!this.overlay || !this.canvas || !this.ctx) {
        this.finish(true);
        return;
      }

      this.running = true;
      this.overlay.hidden = false;
      this.overlay.classList.remove('is-parting', 'is-done');
      if (this.palaceImg) this.palaceImg.classList.add('is-intro-anim', 'is-intro-blur');

      this.resize();
      this.seed();
      this.startTime = performance.now();

      const loop = (now) => {
        if (!this.running) return;
        const elapsed = now - this.startTime;
        this.render(elapsed);
        if (elapsed >= this.duration) {
          this.finish(false);
        } else {
          this.rafId = requestAnimationFrame(loop);
        }
      };
      this.rafId = requestAnimationFrame(loop);
    }

    finish(instant = false) {
      if (this.finished) return;
      this.finished = true;
      this.running = false;
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
      if (this.palaceImg) {
        this.palaceImg.classList.remove('is-intro-blur');
        setTimeout(() => { this.palaceImg && this.palaceImg.classList.remove('is-intro-anim'); }, instant ? 120 : 1700);
      }

      if (this.overlay) {
        this.overlay.classList.add('is-parting', 'is-done');
        setTimeout(() => { this.overlay.hidden = true; }, instant ? 240 : 620);
      }

      const cb = this.onFinish;
      this.onFinish = null;
      if (typeof cb === 'function') cb();
    }

    render(elapsed) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = w / 2;
      const cy = h / 2;
      const t = clamp(elapsed / this.duration, 0, 1);

      // Start smoothly racking focus of the conservatory backdrop around 55%
      if (elapsed >= 1520 && this.palaceImg && this.palaceImg.classList.contains('is-intro-blur')) {
        this.palaceImg.classList.remove('is-intro-blur');
      }

      // Master opacity dissolves smoothly in the last 850ms
      const masterFade = elapsed > 2000 ? clamp(1 - (elapsed - 2000) / 850, 0, 1) : 1;

      ctx.clearRect(0, 0, w, h);

      // 1. Translucent Velvet Midnight Veil (transparent enough for blurred conservatory dome to glow through!)
      const veilAlpha = (elapsed < 1850 ? 0.78 : 0.78 * masterFade);
      const bgGrad = ctx.createRadialGradient(cx, cy * 0.85, 24, cx, cy, Math.max(w, h) * 0.8);
      bgGrad.addColorStop(0, `rgba(22, 17, 28, ${veilAlpha * 0.78})`);
      bgGrad.addColorStop(0.55, `rgba(8, 12, 22, ${veilAlpha * 0.94})`);
      bgGrad.addColorStop(1, `rgba(4, 6, 12, ${veilAlpha})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Soft Volumetric Champagne Light Rays from Upper Dome
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.16 * masterFade * clamp(elapsed / 500, 0, 1);
      ctx.translate(cx, cy * 0.86);
      const rayCount = 14;
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + elapsed * 0.00028;
        const len = Math.max(w, h) * 0.65;
        const rg = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
        rg.addColorStop(0, 'rgba(255, 236, 182, 0.45)');
        rg.addColorStop(0.5, 'rgba(228, 184, 98, 0.1)');
        rg.addColorStop(1, 'rgba(228, 184, 98, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang - 0.045) * len, Math.sin(ang - 0.045) * len);
        ctx.lineTo(Math.cos(ang + 0.045) * len, Math.sin(ang + 0.045) * len);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Floating Photographic Gold Bokeh & Drifting Snow Crystals
      for (let i = 0; i < this.bokeh.length; i++) {
        const b = this.bokeh[i];
        b.x += b.vx;
        b.y += b.vy;
        b.phase += 0.03;
        if (b.y < -b.r) b.y = h + b.r;
        const a = b.alpha * (0.6 + Math.sin(b.phase) * 0.4) * masterFade;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, b.warm ? `rgba(255, 232, 172, ${a})` : `rgba(180, 232, 255, ${a})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < this.snowflakes.length; i++) {
        const s = this.snowflakes[i];
        s.x += s.vx;
        s.y += s.vy;
        s.rot += s.vRot;
        if (s.y > h + 16) s.y = -16;
        this.drawSnowflake(ctx, s.x, s.y, s.r, s.rot, '#fff6df', s.alpha * masterFade);
      }

      // 4. Sweeping Golden Starlight Comet Ribbon Arc (0..1650ms)
      if (elapsed < 1800) {
        const u = clamp(elapsed / 1400, 0, 1);
        const su = easeInOutSine(u);
        const ribbonFade = elapsed > 1300 ? clamp(1 - (elapsed - 1300) / 500, 0, 1) : 1;

        const arcPt = (p) => {
          const x0 = w * 0.88, y0 = h * 0.14;
          const x1 = w * 0.62, y1 = h * 0.34;
          const x2 = w * 0.32, y2 = h * 0.56;
          const x3 = cx, y3 = cy * 0.86;
          const inv = 1 - p;
          return {
            x: inv*inv*inv*x0 + 3*inv*inv*p*x1 + 3*inv*p*p*x2 + p*p*p*x3,
            y: inv*inv*inv*y0 + 3*inv*inv*p*y1 + 3*inv*p*p*y2 + p*p*p*y3
          };
        };

        const head = arcPt(su);
        for (let k = 22; k >= 0; k--) {
          const pu = clamp(su - k * 0.015, 0, 1);
          const pt = arcPt(pu);
          const frac = 1 - k / 22;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const r = 34 * frac + 6;
          const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
          g.addColorStop(0, `rgba(255, 250, 224, ${0.42 * frac * ribbonFade})`);
          g.addColorStop(0.5, `rgba(246, 196, 92, ${0.2 * frac * ribbonFade})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        this.drawGlint(ctx, head.x, head.y, 68 * ribbonFade, elapsed * 0.002, '#ffe494', 0.95 * ribbonFade);

        if (u < 0.96 && Math.random() > 0.3) {
          this.sparkles.push({
            x: head.x + (Math.random() - 0.5) * 20,
            y: head.y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -0.4 + Math.random() * 1.0,
            r: 4 + Math.random() * 7,
            life: 1,
            flake: Math.random() > 0.45
          });
        }
      }

      // Render trailing ribbon sparkles
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.02;
        if (sp.life <= 0) { this.sparkles.splice(i, 1); continue; }
        if (sp.flake) this.drawSnowflake(ctx, sp.x, sp.y, sp.r, sp.life * 3, '#fff1c2', sp.life * masterFade);
        else this.drawGlint(ctx, sp.x, sp.y, sp.r * 2.2, sp.life * 2, '#ffe088', sp.life * masterFade);
      }

      // 5. Gilded Winged Christmas Wreath Crest Bloom in Center
      if (this.wreathImg.complete && this.wreathImg.naturalWidth > 0) {
        const crestIn = easeOutCubic(clamp((elapsed - 280) / 950, 0, 1));
        const crestOut = elapsed > 1850 ? clamp(1 - (elapsed - 1850) / 720, 0, 1) : 1;
        const crestAlpha = crestIn * crestOut;
        if (crestAlpha > 0.01) {
          const isNarrow = w < 640;
          const size = (isNarrow ? 168 : 220) * (0.84 + crestIn * 0.16) * (1 + (1 - crestOut) * 0.12);
          const cyEmblem = cy - (isNarrow ? 64 : 74);

          // Soft warm halo behind emblem
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const hg = ctx.createRadialGradient(cx, cyEmblem, 8, cx, cyEmblem, size * 0.85);
          hg.addColorStop(0, `rgba(255, 240, 192, ${0.42 * crestAlpha})`);
          hg.addColorStop(0.5, `rgba(235, 180, 74, ${0.14 * crestAlpha})`);
          hg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(cx, cyEmblem, size * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = crestAlpha;
          ctx.drawImage(this.wreathImg, cx - size / 2, cyEmblem - size / 2, size, size);
          ctx.restore();
        }
      }

      // 6. Champagne Iris Bloom Hand-off into Homepage (1800..2550ms)
      if (elapsed >= 1750 && elapsed <= 2600) {
        const bp = (elapsed - 1750) / 850;
        const flash = Math.sin(bp * Math.PI) * 0.48;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fg = ctx.createRadialGradient(cx, cy * 0.86, 10, cx, cy * 0.86, Math.max(w, h) * 0.72);
        fg.addColorStop(0, `rgba(255, 248, 224, ${flash})`);
        fg.addColorStop(0.45, `rgba(236, 192, 108, ${flash * 0.4})`);
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
  }

  Noel.IntroCinemaEngine = IntroCinemaEngine;
})(window);
