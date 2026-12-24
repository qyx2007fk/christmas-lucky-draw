/* ==========================================================================
   Noël · 5.3-Second Ultra-Dazzling Iridescent Cinema Reveal Engine (v3)
   Act 1 (0.0-1.4s): Starlight Galaxy Vortex Awakening over Parisian Dome
   Act 2 (1.4-3.4s): Twin-Helix Prismatic Comet Descent + Dramatic Mid-Air Ignition (2.4s)
   Act 3 (3.4-4.2s): Chromatic Prism Shockwaves & Velvet Optical Bloom
   Act 4 (4.2-5.3s): Grand Floating Artwork Unveiling with Iridescent Petals
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const CINEMA_MOODS = {
    MYSTERY: {
      tint: 'rgba(182, 92, 255, 0.34)',
      haloA: 'rgba(255, 232, 255, 0.98)',
      haloB: 'rgba(255, 134, 232, 0.88)',
      haloC: 'rgba(104, 238, 255, 0.84)',
      ribbon: ['#ffffff', '#ff94e8', '#7ceeff', '#ffe480', '#c09bff'],
      title: '全 场 唯 一 · 炫 彩 奇 迹 降 临',
      rankLabel: '👑 唯 一 欧 皇',
      prism: true,
      intensity: 1.35
    },
    SSR: {
      tint: 'rgba(232, 160, 38, 0.36)',
      haloA: 'rgba(255, 250, 222, 0.98)',
      haloB: 'rgba(255, 206, 86, 0.92)',
      haloC: 'rgba(236, 136, 26, 0.65)',
      ribbon: ['#fffef2', '#ffe588', '#ffb938', '#ff92c2'],
      title: '鎏 金 盛 放 · 欧 皇 礼 遇 降 临',
      rankLabel: '👑 欧 皇 降 临',
      prism: false,
      intensity: 1.25
    },
    SR: {
      tint: 'rgba(196, 46, 108, 0.32)',
      haloA: 'rgba(255, 230, 240, 0.96)',
      haloB: 'rgba(255, 118, 174, 0.86)',
      haloC: 'rgba(182, 72, 238, 0.56)',
      ribbon: ['#fff4f9', '#ff94c2', '#d78cff', '#ffe094'],
      title: '绯 红 极 光 · 暖 心 红 包 降 临',
      rankLabel: '🧧 暖 心 红 包',
      prism: false,
      intensity: 1.05
    },
    R: {
      tint: 'rgba(38, 166, 140, 0.28)',
      haloA: 'rgba(236, 255, 248, 0.94)',
      haloB: 'rgba(98, 234, 198, 0.82)',
      haloC: 'rgba(248, 208, 118, 0.5)',
      ribbon: ['#f4fffb', '#7ef0ce', '#98d8ff', '#ffe294'],
      title: '初 雪 极 光 · 幸 运 红 包 降 临',
      rankLabel: '🧧 幸 运 红 包',
      prism: false,
      intensity: 0.95
    },
    N: {
      tint: 'rgba(66, 120, 184, 0.28)',
      haloA: 'rgba(242, 250, 255, 0.92)',
      haloB: 'rgba(138, 204, 255, 0.78)',
      haloC: 'rgba(218, 206, 255, 0.44)',
      ribbon: ['#ffffff', '#a4dcff', '#d6c8ff', '#ffeec2'],
      title: '星 雪 轻 落 · 冬 夜 小 确 幸',
      rankLabel: '🪵 非 酋 认 证',
      prism: false,
      intensity: 0.9
    }
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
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
      this.duration = 5300; // Full 5.3-second dazzling cinema!
      this.ignitedSound = false;
      this.impactSound = false;

      this.palaceBg = new Image();
      this.palaceBg.src = './assets/bg-palace.jpg';
      this.prizeImg = null;

      this.galaxyMotes = [];
      this.bokehOrbs = [];
      this.silkMotes = [];
      this.prismRings = [];
      this.petals = [];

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

    seedEntities() {
      const maxDim = Math.max(this.width, this.height);
      // 180 Iridescent swirling galaxy motes for Act 1 convergence
      this.galaxyMotes = [];
      for (let i = 0; i < 180; i++) {
        this.galaxyMotes.push({
          angle: Math.random() * Math.PI * 2,
          radius: maxDim * (0.14 + Math.random() * 0.65),
          speed: 0.018 + Math.random() * 0.028,
          size: 2.5 + Math.random() * 8,
          hue: (i * 19 + Math.random() * 40) % 360,
          alpha: 0.35 + Math.random() * 0.6
        });
      }

      // Soft warm photographic bokeh bubbles
      this.bokehOrbs = [];
      for (let i = 0; i < 48; i++) {
        this.bokehOrbs.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 14 + Math.random() * 58,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -0.35 - Math.random() * 0.8,
          alpha: 0.06 + Math.random() * 0.16,
          phase: Math.random() * Math.PI * 2,
          hue: Math.random() > 0.5 ? 42 : (280 + Math.random() * 90) % 360
        });
      }

      this.silkMotes = [];
      this.prismRings = [];
      this.petals = [];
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
      this.seedEntities();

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

    // Sweeping dramatic figure-arc across the night sky (works beautifully on BOTH desktop & portrait phone!)
    getCometPos(u) {
      const w = this.width;
      const h = this.height;
      const p0 = { x: w * 0.1, y: h * 0.12 };
      const p1 = { x: w * 0.88, y: h * 0.16 };
      const p2 = { x: w * 0.14, y: h * 0.62 };
      const p3 = { x: w * 0.5, y: h * 0.46 };
      const inv = 1 - u;
      return {
        x: inv*inv*inv*p0.x + 3*inv*inv*u*p1.x + 3*inv*u*u*p2.x + u*u*u*p3.x,
        y: inv*inv*inv*p0.y + 3*inv*inv*u*p1.y + 3*inv*u*u*p2.y + u*u*u*p3.y
      };
    }

    drawSoftFlare(ctx, x, y, r, colorA, colorB, alpha = 1) {
      if (alpha <= 0.004 || r <= 0.5) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorA);
      g.addColorStop(0.36, colorB);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawDiamondGlint(ctx, x, y, r, rot, color, alpha = 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(x, y);
      ctx.rotate(rot);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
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

    renderFrame(elapsed) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = w / 2;
      const cy = h / 2;
      const mood = CINEMA_MOODS[this.tier] || CINEMA_MOODS.N;
      const coolPreMood = CINEMA_MOODS.N;
      const ignited = elapsed >= 2350;

      // 1. Real Nano Banana Parisian Conservatory Slow-Motion Cinema Glide
      ctx.fillStyle = '#04060d';
      ctx.fillRect(0, 0, w, h);

      if (this.palaceBg.complete && this.palaceBg.naturalWidth > 0) {
        const camT = clamp(elapsed / this.duration, 0, 1);
        const scale = 1.08 + easeInOutSine(camT) * 0.22;
        const imgAspect = this.palaceBg.naturalWidth / this.palaceBg.naturalHeight;
        const viewAspect = w / h;
        let dw = w * scale;
        let dh = h * scale;
        if (viewAspect > imgAspect) dh = dw / imgAspect;
        else dw = dh * imgAspect;
        const panY = (0.05 - camT * 0.08) * h;
        ctx.save();
        ctx.globalAlpha = 0.56;
        ctx.drawImage(this.palaceBg, (w - dw) / 2, (h - dh) / 2 + panY, dw, dh);
        ctx.restore();
      }

      // Dynamic Iridescent / Rarity Color-Grading Wash Across the Whole Sky!
      const washAmt = clamp((elapsed - 2350) / 850, 0, 1);
      const skyGrad = ctx.createRadialGradient(cx, cy * 0.8, 30, cx, cy, Math.max(w, h) * 0.8);
      if (ignited && mood.prism) {
        const hue = (elapsed * 0.09) % 360;
        skyGrad.addColorStop(0, `hsla(${hue}, 88%, 62%, ${0.34 * washAmt})`);
        skyGrad.addColorStop(0.45, `hsla(${(hue + 110) % 360}, 76%, 45%, ${0.22 * washAmt})`);
        skyGrad.addColorStop(1, 'rgba(3, 5, 12, 0.88)');
      } else {
        skyGrad.addColorStop(0, ignited ? mood.tint : 'rgba(22, 48, 92, 0.3)');
        skyGrad.addColorStop(1, 'rgba(3, 5, 12, 0.88)');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sweeping Translucent Iridescent Aurora Curtains
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let b = 0; b < 3; b++) {
        const y0 = h * (0.14 + b * 0.11);
        const hue = ignited
          ? (mood.prism ? (elapsed * 0.1 + b * 95) % 360 : (this.tier === 'SSR' ? 40 + b * 8 : this.tier === 'SR' ? 328 + b * 14 : 185 + b * 24))
          : (192 + b * 36);
        const ag = ctx.createLinearGradient(0, y0 - 70, 0, y0 + 130);
        ag.addColorStop(0, 'rgba(0,0,0,0)');
        ag.addColorStop(0.5, `hsla(${hue}, 88%, 68%, ${0.11 + (ignited ? 0.07 : 0)})`);
        ag.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, y0 + 140);
        for (let x = 0; x <= w; x += 56) {
          const wv = Math.sin(x * 0.0036 + elapsed * 0.0014 + b * 2.1) * 44;
          ctx.lineTo(x, y0 + wv);
        }
        ctx.lineTo(w, y0 + 160);
        ctx.lineTo(0, y0 + 160);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Luminous Rising Bokeh Bubbles
      for (let i = 0; i < this.bokehOrbs.length; i++) {
        const b = this.bokehOrbs[i];
        b.x += b.vx;
        b.y += b.vy;
        b.phase += 0.03;
        if (b.y < -b.r) b.y = h + b.r;
        const flick = 0.6 + Math.sin(b.phase) * 0.4;
        const hue = ignited && mood.prism ? (b.hue + elapsed * 0.08) % 360 : b.hue;
        this.drawSoftFlare(
          ctx, b.x, b.y, b.r,
          `hsla(${hue}, 90%, 84%, 0.28)`,
          `hsla(${hue}, 85%, 64%, 0.08)`,
          b.alpha * flick * 2.3
        );
      }

      // 3. ACT 1 (0..1650ms): Iridescent Swirling Stardust Galaxy Converging at Upper-Left Beacon!
      if (elapsed < 1800) {
        const p1 = clamp(elapsed / 1450, 0, 1);
        const fadeOut = elapsed > 1350 ? clamp(1 - (elapsed - 1350) / 450, 0, 1) : 1;
        const beacon = this.getCometPos(0);

        for (let i = 0; i < this.galaxyMotes.length; i++) {
          const m = this.galaxyMotes[i];
          m.angle += m.speed * (1 + p1 * 2.2);
          const shrink = 1 - easeInOutSine(p1) * 0.88;
          const r = m.radius * shrink;
          const gx = cx * (1 - p1) + beacon.x * p1 + Math.cos(m.angle) * r;
          const gy = cy * (1 - p1) + beacon.y * p1 + Math.sin(m.angle) * r * 0.64;
          const col = `hsla(${(m.hue + elapsed * 0.08) % 360}, 95%, 78%, 0.85)`;
          this.drawSoftFlare(ctx, gx, gy, m.size * (1.2 + p1), '#ffffff', col, m.alpha * fadeOut * 0.72);
        }

        const beaconR = 26 + Math.sin(p1 * Math.PI) * 95;
        this.drawDiamondGlint(ctx, beacon.x, beacon.y, beaconR * 1.4, elapsed * 0.002, '#9ce8ff', fadeOut);
      }

      // 4. ACT 2 (1250..3550ms): TWIN-HELIX IRIDESCENT COMET DESCENT + 2350ms SUPERNOVA IGNITION!
      if (elapsed >= 1200 && elapsed <= 3650) {
        const u = clamp((elapsed - 1250) / 2200, 0, 1);
        const smoothU = easeInOutSine(u);
        const pos = this.getCometPos(smoothU);
        const activeMood = ignited ? mood : coolPreMood;

        // Trigger Mid-Air Ignition Explosion at 2350ms!
        if (ignited && !this.ignitedSound) {
          this.ignitedSound = true;
          const sndTier = this.tier === 'MYSTERY' ? 'SSR' : this.tier;
          if (Noel.audio && Noel.audio.playWishIgnition) Noel.audio.playWishIgnition(sndTier);

          // Spawn triple chromatic prism shockwave rings right at the comet ignition point!
          const ringCols = mood.prism
            ? ['#ff8ce0', '#7eeeff', '#ffe480']
            : [mood.haloA, mood.haloB, mood.haloC];
          ringCols.forEach((rc, idx) => {
            this.prismRings.push({
              x: pos.x, y: pos.y, r: 14, maxR: Math.max(w, h) * (0.45 + idx * 0.14),
              alpha: 0.95, color: rc, delay: idx * 70, born: elapsed
            });
          });

          // Burst 70 sparkling iridescent shards outward
          const burstN = Math.round(58 * mood.intensity);
          for (let k = 0; k < burstN; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.0 + Math.random() * (8.5 * mood.intensity);
            this.silkMotes.push({
              x: pos.x, y: pos.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 1,
              decay: 0.011 + Math.random() * 0.011,
              r: 5 + Math.random() * 18,
              glint: k % 3 === 0,
              color: mood.ribbon[k % mood.ribbon.length]
            });
          }
        }

        // Emit twin-helix swirling prismatic stardust particles along comet trajectory
        const emitN = ignited ? Math.round(10 * mood.intensity) : 6;
        for (let k = 0; k < emitN; k++) {
          const helixAng = elapsed * 0.018 + k * 1.2;
          const spread = ignited ? 30 : 18;
          this.silkMotes.push({
            x: pos.x + Math.cos(helixAng) * spread * Math.random(),
            y: pos.y + Math.sin(helixAng) * spread * Math.random(),
            vx: (Math.random() - 0.5) * 1.4 - 0.6,
            vy: (Math.random() - 0.5) * 1.4 - 0.4,
            life: 1,
            decay: 0.015 + Math.random() * 0.014,
            r: 4 + Math.random() * 16,
            glint: Math.random() > 0.72,
            color: activeMood.ribbon[Math.floor(Math.random() * activeMood.ribbon.length)]
          });
        }

        // Lush Twin-Helix Feathered Silk Aurora Tail (ZERO hard strokes!)
        for (let s = 30; s >= 0; s--) {
          const tu = clamp(smoothU - s * 0.013, 0, 1);
          const pt = this.getCometPos(tu);
          const frac = 1 - s / 30;
          const waveOffset = Math.sin(tu * 28 - elapsed * 0.012) * 18 * frac;
          const rad = (ignited ? 68 * mood.intensity : 44) * frac + 8;

          const colA = ignited && mood.prism
            ? `hsla(${(elapsed * 0.24 + s * 13) % 360}, 96%, 78%, ${frac * 0.48})`
            : activeMood.haloB;
          const colB = ignited && mood.prism
            ? `hsla(${(elapsed * 0.24 + s * 13 + 140) % 360}, 96%, 75%, ${frac * 0.42})`
            : activeMood.haloC;

          this.drawSoftFlare(ctx, pt.x + waveOffset * 0.6, pt.y + waveOffset, rad, activeMood.haloA, colA, frac * 0.36);
          this.drawSoftFlare(ctx, pt.x - waveOffset * 0.6, pt.y - waveOffset, rad * 0.78, '#ffffff', colB, frac * 0.28);
        }

        // Blazing Diamond Comet Head + Chromatic Anamorphic Lens Flare!
        const headR = ignited ? 140 * mood.intensity : 92;
        this.drawSoftFlare(ctx, pos.x, pos.y, headR, '#ffffff', activeMood.haloB, 0.96);
        this.drawDiamondGlint(ctx, pos.x, pos.y, headR * 1.05, elapsed * 0.003, activeMood.haloA, 0.95);

        // Twin orbiting prismatic starlets spiraling around the comet head
        for (let o = 0; o < (ignited ? 3 : 2); o++) {
          const ang = elapsed * 0.011 + (o * Math.PI * 2) / (ignited ? 3 : 2);
          const ox = pos.x + Math.cos(ang) * 52;
          const oy = pos.y + Math.sin(ang) * 30;
          this.drawDiamondGlint(ctx, ox, oy, 28, -ang, activeMood.ribbon[o % activeMood.ribbon.length], 0.9);
        }

        // Soft Horizontal Chromatic Anamorphic Lens Streak
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const streakW = ignited ? w * 0.78 : w * 0.38;
        const lg = ctx.createLinearGradient(pos.x - streakW / 2, pos.y, pos.x + streakW / 2, pos.y);
        lg.addColorStop(0, 'rgba(255,255,255,0)');
        lg.addColorStop(0.5, activeMood.haloA);
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = lg;
        ctx.filter = 'blur(3px)';
        ctx.fillRect(pos.x - streakW / 2, pos.y - 3.5, streakW, 7);
        ctx.restore();
      }

      // Draw Expanding Chromatic Prism Shockwave Rings
      for (let i = this.prismRings.length - 1; i >= 0; i--) {
        const rg = this.prismRings[i];
        if (elapsed < rg.born + rg.delay) continue;
        rg.r += (rg.maxR - rg.r) * 0.085 + 6;
        rg.alpha *= 0.925;
        if (rg.alpha < 0.02) { this.prismRings.splice(i, 1); continue; }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = rg.alpha;
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 4 * rg.alpha + 1;
        ctx.filter = 'blur(2px)';
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Render Swirling Silk Stardust Motes
      for (let i = this.silkMotes.length - 1; i >= 0; i--) {
        const m = this.silkMotes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.vx *= 0.982;
        m.vy *= 0.982;
        m.life -= m.decay;
        if (m.life <= 0) { this.silkMotes.splice(i, 1); continue; }
        if (m.glint) {
          this.drawDiamondGlint(ctx, m.x, m.y, m.r * 1.45 * m.life, m.life * 4, m.color, m.life * 0.85);
        } else {
          this.drawSoftFlare(ctx, m.x, m.y, m.r * m.life, '#ffffff', m.color, m.life * 0.56);
        }
      }

      // 5. ACT 3 & 4 (3350..5300ms): Chromatic Optical Bloom → Grand Artwork Unveiling!
      if (elapsed >= 3350) {
        if (!this.impactSound) {
          this.impactSound = true;
          const sndTier = this.tier === 'MYSTERY' ? 'SSR' : this.tier;
          if (Noel.audio && Noel.audio.playWishImpact) Noel.audio.playWishImpact(sndTier);

          // Spawn celebratory chromatic rings + drifting glowing silk petals!
          const ringCols = mood.prism ? ['#ff8ce0', '#7ceeff', '#ffe480'] : [mood.haloA, mood.haloB];
          ringCols.forEach((rc, idx) => {
            this.prismRings.push({
              x: cx, y: cy, r: 20, maxR: Math.max(w, h) * (0.65 + idx * 0.16),
              alpha: 0.95, color: rc, delay: idx * 90, born: elapsed
            });
          });
          for (let p = 0; p < 60; p++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.5 + Math.random() * 6.5;
            this.petals.push({
              x: cx, y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 1.2,
              r: 3 + Math.random() * 7,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.12,
              life: 1,
              color: mood.ribbon[p % mood.ribbon.length]
            });
          }
        }

        // Silky Peak Bloom (3350..4150ms)
        const bloomAlpha = elapsed < 3660
          ? clamp((elapsed - 3350) / 310, 0, 1) * 0.88
          : clamp(1 - (elapsed - 3660) / 760, 0, 1) * 0.88;
        this.drawSoftFlare(ctx, cx, cy, Math.max(w, h) * 0.72, '#ffffff', mood.haloB, bloomAlpha);

        // Rising Glowing Silk Petals
        for (let i = this.petals.length - 1; i >= 0; i--) {
          const p = this.petals[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy = p.vy * 0.985 + 0.04;
          p.rot += p.vRot;
          p.life -= 0.008;
          if (p.life <= 0) { this.petals.splice(i, 1); continue; }
          this.drawDiamondGlint(ctx, p.x, p.y, p.r * 2.1, p.rot, p.color, p.life * 0.85);
        }

        // Act 4 Grand Floating Artwork Unveiling (3680..5300ms)
        if (elapsed >= 3680) {
          const pRev = clamp((elapsed - 3680) / 820, 0, 1);
          const eased = easeOutQuart(pRev);
          const baseDim = Math.min(w, h);
          const cardSize = Math.min(320, baseDim * 0.44) * (0.76 + eased * 0.24);
          const imgX = cx - cardSize / 2;
          const imgY = cy - cardSize / 2 - 34 + (1 - eased) * 28;

          // Radiant Rotating Prismatic / Gold Halo behind Artwork
          if (mood.prism) {
            const hue = (elapsed * 0.18) % 360;
            this.drawSoftFlare(ctx, cx, cy - 34, cardSize * 1.12, `hsla(${hue}, 96%, 80%, 0.72)`, `hsla(${(hue + 110) % 360}, 92%, 68%, 0.34)`, eased);
          } else {
            this.drawSoftFlare(ctx, cx, cy - 34, cardSize * 1.05, mood.haloA, mood.haloB, eased * 0.72);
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

          ctx.strokeStyle = mood.prism
            ? `hsla(${(elapsed * 0.22) % 360}, 95%, 78%, 0.95)`
            : mood.haloA;
          ctx.lineWidth = mood.prism ? 3 : 2.2;
          ctx.stroke();
          ctx.restore();

          // Editorial Title & Rank Badge below Artwork
          const txtAlpha = clamp((elapsed - 3980) / 420, 0, 1);
          ctx.save();
          ctx.globalAlpha = txtAlpha;
          ctx.textAlign = 'center';

          const isNarrow = w < 520;
          ctx.fillStyle = mood.haloA;
          ctx.font = `500 ${isNarrow ? 13 : 16}px "Noto Serif SC", "Songti SC", Georgia, serif`;
          ctx.fillText(mood.title, cx, imgY + cardSize + 36);

          ctx.fillStyle = '#fffaf0';
          ctx.shadowColor = mood.haloB;
          ctx.shadowBlur = 24;
          ctx.font = `700 ${isNarrow ? 26 : 36}px "Noto Serif SC", "Songti SC", Georgia, serif`;
          ctx.fillText((this.record && this.record.prizeName) || '', cx, imgY + cardSize + (isNarrow ? 74 : 84));

          ctx.shadowBlur = 12;
          ctx.fillStyle = mood.haloA;
          ctx.font = `600 ${isNarrow ? 14 : 16}px "Noto Sans SC", "PingFang SC", sans-serif`;
          ctx.fillText(mood.rankLabel, cx, imgY + cardSize + (isNarrow ? 106 : 120));
          ctx.restore();
        }
      }
    }
  }

  Noel.WishCinemaEngine = WishCinemaEngine;
})(window);
