/* ==========================================================================
   Noël · 5.8-Second Video-Inspired Luxury Christmas Draw Cinema (v4)
   Choreography faithfully modeled after 《神秘大奖.mp4》:
     Act 1 (0.00-1.35s): Snowy Pine Night · Upper-Right Sapphire Star Comet -> Mid-Air Gold Flare
     Act 2 (1.35-3.15s): Tri-Color Christmas Ribbon Vortex (Red / Emerald / Gold) + Orbiting Stars
     Act 3 (3.15-4.15s): Volumetric Golden Sunburst Rays + Winged Christmas Wreath & Twin Bells
     Act 4 (4.15-5.80s): Hero Prize Unveiling + Rising Golden Snowflakes + 5-Star Bell Title Lockup
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const TIER_CINEMA = {
    MYSTERY: {
      vortexColors: ['#ff475b', '#4ef78a', '#ffe374', '#ff8ce0', '#7ceeff', '#ffe88a'],
      cometGlow: '#ffe57a',
      cometSecondary: '#ff96e6',
      sunburstA: 'rgba(255, 252, 232, 0.98)',
      sunburstB: 'rgba(255, 206, 84, 0.9)',
      sunburstC: 'rgba(255, 130, 226, 0.5)',
      starCount: 5,
      prism: true,
      pillText: '✦ 1/1 · 唯一欧皇',
      subtitle: 'MYSTERY GIFT'
    },
    SSR: {
      vortexColors: ['#ff4558', '#4ef588', '#ffe270', '#ff6454', '#6bf7a0', '#fff0a8'],
      cometGlow: '#ffe270',
      cometSecondary: '#ffaa38',
      sunburstA: 'rgba(255, 252, 230, 0.98)',
      sunburstB: 'rgba(255, 204, 78, 0.92)',
      sunburstC: 'rgba(232, 132, 28, 0.56)',
      starCount: 5,
      prism: false,
      pillText: '👑 欧皇 · 1/1',
      subtitle: 'SSR GRAND PRIZE'
    },
    SR: {
      vortexColors: ['#ff4e78', '#ffcf70', '#d474ff', '#ff7aa8', '#ffe494', '#ff5478'],
      cometGlow: '#ff90b4',
      cometSecondary: '#ffe088',
      sunburstA: 'rgba(255, 238, 244, 0.96)',
      sunburstB: 'rgba(255, 118, 166, 0.88)',
      sunburstC: 'rgba(236, 174, 88, 0.48)',
      starCount: 4,
      prism: false,
      pillText: '🧧 SR 暖心红包',
      subtitle: 'SR FORTUNE'
    },
    R: {
      vortexColors: ['#4df0a8', '#ffe282', '#70d8ff', '#5ef5b8', '#fff0a6', '#46d89c'],
      cometGlow: '#7af2c4',
      cometSecondary: '#ffe48a',
      sunburstA: 'rgba(240, 255, 248, 0.95)',
      sunburstB: 'rgba(92, 234, 184, 0.85)',
      sunburstC: 'rgba(248, 210, 118, 0.46)',
      starCount: 3,
      prism: false,
      pillText: '🧧 R 幸运红包',
      subtitle: 'R LUCKY POCKET'
    },
    N: {
      vortexColors: ['#7acdff', '#ffe8a8', '#a8c2ff', '#9ce0ff', '#fff4d4', '#6eb8ff'],
      cometGlow: '#9cd8ff',
      cometSecondary: '#ffeec2',
      sunburstA: 'rgba(242, 250, 255, 0.94)',
      sunburstB: 'rgba(138, 204, 255, 0.82)',
      sunburstC: 'rgba(244, 216, 152, 0.42)',
      starCount: 3,
      prism: false,
      pillText: '🪵 非酋纪念',
      subtitle: 'WINTER KEEPSAKE'
    }
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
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
      this.duration = 5800; // Full 5.8s cinematic 4-act recreation!
      this.vortexSoundPlayed = false;
      this.impactSoundPlayed = false;

      this.palaceBg = new Image();
      this.palaceBg.src = './assets/bg-palace.jpg';
      this.wreathImg = new Image();
      this.wreathImg.src = './assets/emblem-wreath.svg';
      this.prizeImg = null;

      this.snow = [];
      this.treeBokeh = [];
      this.cometSparks = [];
      this.vortexSparks = [];
      this.risingFlakes = [];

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
      // Gentle midnight winter snow
      this.snow = [];
      for (let i = 0; i < 88; i++) {
        this.snow.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1.1 + Math.random() * 3.0,
          vy: 0.4 + Math.random() * 1.1,
          vx: (Math.random() - 0.5) * 0.4,
          alpha: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2
        });
      }

      // Warm distant illuminated Christmas-tree fairy lights (like frames 02:00-09:75!)
      this.treeBokeh = [];
      const fairyCols = ['#ffe394', '#ff6472', '#64f09c', '#fff4d4', '#7ed8ff'];
      for (let i = 0; i < 64; i++) {
        const side = i % 2 === 0 ? Math.random() * 0.34 : 0.66 + Math.random() * 0.34;
        this.treeBokeh.push({
          nx: side,
          ny: 0.42 + Math.random() * 0.54,
          r: 3.5 + Math.random() * 10,
          color: fairyCols[i % fairyCols.length],
          phase: Math.random() * Math.PI * 2
        });
      }

      // 220 swirling golden pinwheel vortex sparks (frames 02:75-03:75!)
      this.vortexSparks = [];
      for (let i = 0; i < 220; i++) {
        this.vortexSparks.push({
          baseAngle: Math.random() * Math.PI * 2,
          armOffset: Math.random() * 0.8,
          distFactor: 0.08 + Math.random() * 0.92,
          speed: 0.9 + Math.random() * 1.6,
          size: 1.5 + Math.random() * 3.5,
          isFlake: i % 8 === 0
        });
      }

      this.cometSparks = [];
      this.risingFlakes = [];
    }

    play(record, onComplete) {
      if (this.running) return;
      this.running = true;
      this.record = record;
      this.tier = (record && record.tier) || 'N';
      this.onFinish = onComplete;
      this.vortexSoundPlayed = false;
      this.impactSoundPlayed = false;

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

    // =========================================================================
    // Painterly Helper Primitives
    // =========================================================================
    drawSnowflake(ctx, x, y, r, rot, color, alpha = 1) {
      if (alpha <= 0.01 || r <= 0.8) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.1, r * 0.14);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.56);
        ctx.lineTo(-r * 0.3, -r * 0.84);
        ctx.moveTo(0, -r * 0.56);
        ctx.lineTo(r * 0.3, -r * 0.84);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawFivePointStar(ctx, x, y, outerR, innerR, rot, fill, stroke, alpha = 1) {
      if (alpha <= 0.01 || outerR <= 0.5) return;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke(); }
      ctx.restore();
    }

    drawSoftFlare(ctx, x, y, r, colA, colB, alpha = 1) {
      if (alpha <= 0.005 || r <= 0.5) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colA);
      g.addColorStop(0.35, colB);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawAnamorphicFlare(ctx, x, y, width, height, color, alpha = 1) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      const lg = ctx.createLinearGradient(x - width / 2, y, x + width / 2, y);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.35, color);
      lg.addColorStop(0.5, '#ffffff');
      lg.addColorStop(0.65, color);
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(x - width / 2, y - height / 2, width, height);
      ctx.restore();
    }

    // Soft silhouetted snow-dusted pine boughs framing left & right edges (like frames 00:00-02:25!)
    drawPineBoughs(ctx, w, h, diveProgress) {
      const shiftY = -diveProgress * h * 0.24;
      const alpha = clamp(1 - diveProgress * 0.65, 0.22, 0.92);
      ctx.save();
      ctx.globalAlpha = alpha;

      const drawBranchCluster = (originX, originY, dir) => {
        ctx.save();
        ctx.translate(originX, originY + shiftY);
        ctx.scale(dir, 1);
        for (let b = 0; b < 4; b++) {
          const by = b * 48;
          const bw = (150 - b * 22) * Math.min(1.2, w / 900 + 0.45);
          // Deep pine silhouette
          ctx.fillStyle = '#07111a';
          ctx.beginPath();
          ctx.moveTo(-20, by - 12);
          ctx.quadraticCurveTo(bw * 0.45, by - 26, bw, by + 12);
          ctx.quadraticCurveTo(bw * 0.52, by + 26, -20, by + 24);
          ctx.closePath();
          ctx.fill();
          // Soft moonlit snow frost along upper branch ridge
          ctx.fillStyle = 'rgba(186, 212, 232, 0.24)';
          ctx.beginPath();
          ctx.moveTo(-10, by - 11);
          ctx.quadraticCurveTo(bw * 0.42, by - 22, bw * 0.88, by + 6);
          ctx.quadraticCurveTo(bw * 0.46, by - 6, -10, by + 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };

      drawBranchCluster(0, h * 0.04, 1);
      drawBranchCluster(w, h * 0.08, -1);
      ctx.restore();
    }

    // Miniature twin golden bells for the signature 5-star title lockup (frames 05:75-09:75!)
    drawMiniTwinBells(ctx, x, y, scale, alpha) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      const drawBell = (tx, rot) => {
        ctx.save();
        ctx.translate(tx, 0);
        ctx.rotate(rot);
        const g = ctx.createLinearGradient(-12, -16, 12, 16);
        g.addColorStop(0, '#fffbe6');
        g.addColorStop(0.5, '#f4c85a');
        g.addColorStop(1, '#b57214');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-4, -14);
        ctx.quadraticCurveTo(-13, -6, -15, 11);
        ctx.quadraticCurveTo(0, 16, 15, 11);
        ctx.quadraticCurveTo(13, -6, 4, -14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fff5cc';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 15, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawBell(-10, -0.28);
      drawBell(10, 0.28);
      // Small ruby ribbon knot at top of bells
      ctx.fillStyle = '#e0354b';
      ctx.beginPath();
      ctx.arc(0, -13, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // =========================================================================
    // Main 5.8-Second Frame Renderer
    // =========================================================================
    renderFrame(elapsed) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = w / 2;
      const cy = h / 2;
      const minDim = Math.min(w, h);
      const isNarrow = w < 640;
      const theme = TIER_CINEMA[this.tier] || TIER_CINEMA.N;

      // 1. Midnight Snowy Forest / Conservatory Sky with Smooth Camera Dive!
      const diveT = easeInOutSine(clamp(elapsed / 2600, 0, 1));
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#040812');
      bgGrad.addColorStop(0.58, '#091426');
      bgGrad.addColorStop(1, '#0e1d30');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (this.palaceBg.complete && this.palaceBg.naturalWidth > 0) {
        const scale = 1.08 + diveT * 0.2;
        const imgAsp = this.palaceBg.naturalWidth / this.palaceBg.naturalHeight;
        const viewAsp = w / h;
        let dw = w * scale, dh = h * scale;
        if (viewAsp > imgAsp) dh = dw / imgAsp;
        else dw = dh * imgAsp;
        const panY = (0.06 - diveT * 0.1) * h;
        ctx.save();
        ctx.globalAlpha = 0.26 + diveT * 0.22;
        ctx.drawImage(this.palaceBg, (w - dw) / 2, (h - dh) / 2 + panY, dw, dh);
        ctx.restore();
      }

      // Warm distant glowing Christmas-tree fairy-light bokeh rising into frame during dive
      const bokehVis = clamp((elapsed - 650) / 1400, 0, 1);
      if (bokehVis > 0.01) {
        for (let i = 0; i < this.treeBokeh.length; i++) {
          const b = this.treeBokeh[i];
          const tw = 0.45 + 0.55 * Math.sin(elapsed * 0.004 + b.phase);
          const bx = b.nx * w;
          const by = (b.ny + (1 - diveT) * 0.22) * h;
          this.drawSoftFlare(ctx, bx, by, b.r * (1.2 + tw * 0.4), '#ffffff', b.color, 0.34 * bokehVis * tw);
        }
      }

      // Drifting Midnight Snowflakes
      for (let i = 0; i < this.snow.length; i++) {
        const s = this.snow[i];
        s.y += s.vy + diveT * 0.4;
        s.x += s.vx + Math.sin(elapsed * 0.002 + s.phase) * 0.3;
        if (s.y > h + 8) { s.y = -8; s.x = Math.random() * w; }
        ctx.fillStyle = `rgba(242, 248, 255, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snow-dusted framing pine boughs at upper corners
      this.drawPineBoughs(ctx, w, h, diveT);

      // =======================================================================
      // ACT 1 (0..1450ms): Upper-Right Sapphire Star -> Mid-Air Gold Comet Dive!
      // =======================================================================
      if (elapsed <= 1520) {
        const u = clamp((elapsed - 120) / 1230, 0, 1);
        const su = easeInOutSine(u);
        const startX = w * 0.84, startY = h * 0.14;
        const endX = cx, endY = cy * 0.98;
        const cometX = startX + (endX - startX) * su;
        const cometY = startY + (endY - startY) * su;
        const ignited = elapsed >= 680;
        const igniteMix = clamp((elapsed - 650) / 260, 0, 1);

        // Emit twinkling colorful snowflakes & sparks behind comet (exactly like frames 00:50-02:25!)
        if (u > 0.02 && u < 0.98) {
          const holidayDots = ignited
            ? ['#ffe374', '#ff5268', '#52f78e', '#ffffff']
            : ['#a8e6ff', '#ffffff', '#6ec4ff', '#ffe694'];
          for (let k = 0; k < (ignited ? 5 : 3); k++) {
            this.cometSparks.push({
              x: cometX + (Math.random() - 0.5) * 26,
              y: cometY + (Math.random() - 0.5) * 26,
              vx: (startX - endX) * 0.0018 + (Math.random() - 0.5) * 1.4,
              vy: (startY - endY) * 0.0018 + (Math.random() - 0.5) * 1.4,
              r: 3.5 + Math.random() * 8,
              rot: Math.random() * Math.PI * 2,
              life: 1,
              decay: 0.018 + Math.random() * 0.015,
              color: holidayDots[Math.floor(Math.random() * holidayDots.length)],
              isFlake: Math.random() > 0.42
            });
          }
        }

        // Tapered Luminous Comet Streak (Sapphire -> Molten Gold!)
        if (u > 0.01) {
          const tailLen = Math.min(su, 0.55);
          const tailX = startX + (endX - startX) * (su - tailLen);
          const tailY = startY + (endY - startY) * (su - tailLen);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const grad = ctx.createLinearGradient(cometX, cometY, tailX, tailY);
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.28, ignited ? theme.cometGlow : '#7ce0ff');
          grad.addColorStop(0.68, ignited ? 'rgba(255, 174, 58, 0.35)' : 'rgba(62, 168, 255, 0.28)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = ignited ? 26 : 16;
          ctx.lineCap = 'round';
          ctx.filter = 'blur(4px)';
          ctx.beginPath();
          ctx.moveTo(cometX, cometY);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.filter = 'none';
          ctx.lineWidth = ignited ? 8 : 5;
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(cometX, cometY);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
          ctx.restore();
        }

        // Blazing Star Head + Razor-Crisp Anamorphic Horizontal Lens Flare
        const headAlpha = clamp(elapsed / 220, 0, 1);
        const flareColor = ignited ? theme.cometGlow : '#6cd4ff';
        const headR = ignited ? 95 + igniteMix * 32 : 76;
        this.drawSoftFlare(ctx, cometX, cometY, headR, '#ffffff', flareColor, 0.96 * headAlpha);
        this.drawAnamorphicFlare(ctx, cometX, cometY, w * (ignited ? 0.55 : 0.42), ignited ? 6 : 4, flareColor, 0.9 * headAlpha);
        this.drawFivePointStar(ctx, cometX, cometY, ignited ? 30 : 22, ignited ? 11 : 7, elapsed * 0.002, '#ffffff', flareColor, headAlpha);
      }

      // Render Comet Trail Snowflakes & Sparkles (persist gracefully into Act 2!)
      for (let i = this.cometSparks.length - 1; i >= 0; i--) {
        const sp = this.cometSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.rot += 0.04;
        sp.life -= sp.decay;
        if (sp.life <= 0) { this.cometSparks.splice(i, 1); continue; }
        if (sp.isFlake) {
          this.drawSnowflake(ctx, sp.x, sp.y, sp.r, sp.rot, sp.color, sp.life * 0.92);
        } else {
          this.drawSoftFlare(ctx, sp.x, sp.y, sp.r * 1.4, '#ffffff', sp.color, sp.life * 0.85);
        }
      }

      // =======================================================================
      // ACT 2 (1350..3450ms): SIGNATURE TRI-COLOR CHRISTMAS RIBBON VORTEX!
      // (Crimson Red + Luminous Emerald + Molten Gold Spirals, frames 02:50-04:00!)
      // =======================================================================
      if (elapsed >= 1320 && elapsed <= 3550) {
        if (!this.vortexSoundPlayed) {
          this.vortexSoundPlayed = true;
          if (Noel.audio && Noel.audio.playWishIgnition) Noel.audio.playWishIgnition(this.tier);
        }

        const vp = clamp((elapsed - 1350) / 1800, 0, 1); // 0 -> 1 across main vortex
        const exitFade = elapsed > 3100 ? clamp(1 - (elapsed - 3100) / 450, 0, 1) : 1;
        const maxR = minDim * (0.2 + easeOutCubic(vp) * 0.44);
        const spin = elapsed * 0.0046;

        // 1) Swirling Pinwheel Golden Spark Core (like the dense golden spiral at 03:25!)
        const coreR = minDim * (0.12 + vp * 0.24);
        for (let i = 0; i < this.vortexSparks.length; i++) {
          const vs = this.vortexSparks[i];
          const r = coreR * vs.distFactor * (0.65 + vp * 0.75);
          const ang = vs.baseAngle + spin * vs.speed - vs.distFactor * 2.4;
          const sx = cx + Math.cos(ang) * r;
          const sy = cy + Math.sin(ang) * r * 0.86;
          const a = (0.4 + 0.6 * (1 - vs.distFactor * 0.5)) * clamp(vp * 3, 0, 1) * exitFade;

          if (vs.isFlake) {
            this.drawSnowflake(ctx, sx, sy, 6 + vs.size * 2.2, ang, '#fff8de', a * 0.9);
          } else {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = i % 5 === 0 ? '#ffffff' : (i % 7 === 0 ? theme.vortexColors[0] : '#ffe27c');
            ctx.globalAlpha = a;
            ctx.beginPath();
            ctx.arc(sx, sy, vs.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // 2) 6 Sweeping Tapered Luminous Holiday Ribbons (Red · Green · Gold!)
        const ribCount = 6;
        for (let arm = 0; arm < ribCount; arm++) {
          const baseAng = (arm / ribCount) * Math.PI * 2 + spin * (arm % 2 === 0 ? 1 : 0.88);
          const color = theme.vortexColors[arm % theme.vortexColors.length];
          const segs = 26;

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          for (let s = 1; s <= segs; s++) {
            const f0 = (s - 1) / segs;
            const f1 = s / segs;
            const r0 = maxR * (0.12 + Math.pow(f0, 1.15) * 0.95);
            const r1 = maxR * (0.12 + Math.pow(f1, 1.15) * 0.95);
            const a0 = baseAng - f0 * 2.35;
            const a1 = baseAng - f1 * 2.35;
            const x0 = cx + Math.cos(a0) * r0;
            const y0 = cy + Math.sin(a0) * r0 * (0.88 + Math.sin(arm + vp * 2) * 0.08);
            const x1 = cx + Math.cos(a1) * r1;
            const y1 = cy + Math.sin(a1) * r1 * (0.88 + Math.sin(arm + vp * 2) * 0.08);

            const taper = Math.sin(f1 * Math.PI);
            const alpha = taper * 0.86 * clamp(vp * 4, 0, 1) * exitFade;

            // Soft colored outer ribbon glow
            ctx.strokeStyle = color;
            ctx.globalAlpha = alpha * 0.52;
            ctx.lineWidth = (18 * taper + 3) * (0.7 + vp * 0.5);
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();

            // Crisp luminous satin core ribbon
            ctx.strokeStyle = '#fff9e6';
            ctx.globalAlpha = alpha * 0.72;
            ctx.lineWidth = (5.5 * taper + 1.2) * (0.7 + vp * 0.4);
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
          ctx.restore();

          // Orbiting Golden 5-Point Star-Comets at 3 Alternate Spiral Arm Tips (like frames 02:75-03:75!)
          if (arm % 2 === 0) {
            const tipAng = baseAng - 1.95;
            const tipR = maxR * 0.88;
            const tx = cx + Math.cos(tipAng) * tipR;
            const ty = cy + Math.sin(tipAng) * tipR * 0.88;
            const starA = clamp(vp * 3, 0, 1) * exitFade;
            this.drawSoftFlare(ctx, tx, ty, 52, '#ffffff', '#ffe072', 0.88 * starA);
            this.drawAnamorphicFlare(ctx, tx, ty, 130, 3.2, '#ffe072', 0.65 * starA);
            this.drawFivePointStar(ctx, tx, ty, 20 * (0.8 + vp * 0.4), 8 * (0.8 + vp * 0.4), tipAng, '#fff9d6', '#ffd258', starA);
          }
        }

        // 3) Swelling Blazing Center Core Leading into Supernova Burst
        const swell = vp > 0.72 ? Math.pow((vp - 0.72) / 0.28, 2) : 0;
        const centerR = minDim * (0.14 + vp * 0.14 + swell * 0.38);
        this.drawSoftFlare(ctx, cx, cy, centerR, '#ffffff', theme.sunburstB, (0.85 + swell * 0.15) * exitFade);
      }

      // =======================================================================
      // ACT 3 & 4 (3150..5800ms): VOLUMETRIC GOLDEN SUNBURST + WINGED WREATH
      // + HERO PRIZE UNVEILING + RISING GOLDEN SNOWFLAKES + 5-STAR BELL TITLE!
      // =======================================================================
      if (elapsed >= 3120) {
        if (!this.impactSoundPlayed) {
          this.impactSoundPlayed = true;
          if (Noel.audio && Noel.audio.playWishImpact) Noel.audio.playWishImpact(this.tier);

          // Spawn rising gleaming golden snowflakes bursting from the prize chest (frames 08:50-09:75!)
          for (let f = 0; f < 28; f++) {
            this.risingFlakes.push({
              x: cx + (Math.random() - 0.5) * minDim * 0.34,
              y: cy + (Math.random() - 0.5) * minDim * 0.2,
              vx: (Math.random() - 0.5) * 1.9,
              vy: -0.9 - Math.random() * 2.4,
              r: 6 + Math.random() * 14,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.04,
              alpha: 0.55 + Math.random() * 0.45,
              gold: f % 3 !== 0
            });
          }
        }

        const pBurst = clamp((elapsed - 3150) / 850, 0, 1);
        const heroY = cy - (isNarrow ? 34 : 24);

        // 1) 36 Rotating Volumetric Golden Sunburst Rays (frames 04:25-05:50!)
        const rayStrength = elapsed < 4400
          ? clamp((elapsed - 3120) / 380, 0, 1) * (1 - clamp((elapsed - 4050) / 1400, 0, 0.42))
          : 0.58;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(cx, heroY);
        const rayCount = 36;
        for (let i = 0; i < rayCount; i++) {
          const ang = (i / rayCount) * Math.PI * 2 + elapsed * 0.00024;
          const isThick = i % 3 === 0;
          const len = Math.max(w, h) * (isThick ? 0.72 : 0.46) * (0.4 + easeOutCubic(pBurst) * 0.65);
          const spread = isThick ? 0.036 : 0.016;
          const rg = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
          rg.addColorStop(0, theme.sunburstA);
          rg.addColorStop(0.35, theme.sunburstB);
          rg.addColorStop(0.7, theme.sunburstC);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.globalAlpha = (isThick ? 0.34 : 0.22) * rayStrength;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang - spread) * len, Math.sin(ang - spread) * len);
          ctx.lineTo(Math.cos(ang + spread) * len, Math.sin(ang + spread) * len);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 2) Winged Golden Christmas Wreath & Twin-Bells Emblem (frames 04:25-06:75!)
        if (this.wreathImg.complete && this.wreathImg.naturalWidth > 0) {
          const wreathScale = 0.66 + easeOutQuart(pBurst) * 0.38;
          const wreathSize = Math.min(isNarrow ? 340 : 470, minDim * 0.66) * wreathScale;
          const wreathAlpha = clamp((elapsed - 3180) / 420, 0, 1);

          // Prismatic or Golden Aura behind the Winged Wreath
          if (theme.prism) {
            const hue = (elapsed * 0.16) % 360;
            this.drawSoftFlare(ctx, cx, heroY, wreathSize * 0.72, `hsla(${hue}, 96%, 82%, 0.56)`, `hsla(${(hue + 110) % 360}, 90%, 66%, 0.25)`, wreathAlpha);
          } else {
            this.drawSoftFlare(ctx, cx, heroY, wreathSize * 0.72, theme.sunburstA, theme.sunburstB, wreathAlpha * 0.62);
          }

          ctx.save();
          ctx.globalAlpha = wreathAlpha;
          ctx.drawImage(this.wreathImg, cx - wreathSize / 2, heroY - wreathSize / 2, wreathSize, wreathSize);
          ctx.restore();
        }

        // 3) Act 4 Hero Prize Artwork Rising Front-and-Center Inside the Wreath (4050..5800ms!)
        if (elapsed >= 4000) {
          const pPrize = clamp((elapsed - 4000) / 720, 0, 1);
          const easedP = easeOutQuart(pPrize);
          const cardSize = Math.min(isNarrow ? 196 : 258, minDim * 0.38) * (0.72 + easedP * 0.28);
          const imgX = cx - cardSize / 2;
          const imgY = heroY - cardSize / 2 + 12 + (1 - easedP) * 26;

          // Golden glow bursting out behind the prize artwork (like opening chest glow!)
          this.drawSoftFlare(ctx, cx, heroY + 6, cardSize * 0.96, '#fffdf0', theme.sunburstB, easedP * 0.78);

          // Rounded Framed Prize Artwork
          ctx.save();
          ctx.globalAlpha = easedP;
          const rad = 22;
          ctx.beginPath();
          ctx.moveTo(imgX + rad, imgY);
          ctx.arcTo(imgX + cardSize, imgY, imgX + cardSize, imgY + cardSize, rad);
          ctx.arcTo(imgX + cardSize, imgY + cardSize, imgX, imgY + cardSize, rad);
          ctx.arcTo(imgX, imgY + cardSize, imgX, imgY, rad);
          ctx.arcTo(imgX, imgY, imgX + cardSize, imgY, rad);
          ctx.closePath();

          if (this.prizeImg && this.prizeImg.complete && this.prizeImg.naturalWidth > 0) {
            ctx.save();
            ctx.clip();
            ctx.drawImage(this.prizeImg, imgX, imgY, cardSize, cardSize);
            ctx.restore();
          }

          // Luxurious Gold / Iridescent Rim Border
          ctx.strokeStyle = theme.prism
            ? `hsla(${(elapsed * 0.22) % 360}, 95%, 80%, 0.96)`
            : '#ffe494';
          ctx.lineWidth = theme.prism ? 3.5 : 2.8;
          ctx.stroke();
          ctx.restore();

          // Top Golden Medallion Pill Badge (just like "(★ 1/1)" in frames 06:25-08:25!)
          const badgeY = imgY - 22;
          const pillText = theme.pillText;
          ctx.save();
          ctx.globalAlpha = easedP;
          ctx.font = `600 ${isNarrow ? 12 : 13.5}px "Noto Sans SC", "PingFang SC", sans-serif`;
          const tw = ctx.measureText(pillText).width + 28;
          const th = 28;
          const bx = cx - tw / 2;
          const by = badgeY - th / 2;
          ctx.fillStyle = 'rgba(20, 14, 10, 0.84)';
          ctx.strokeStyle = '#f8d882';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(bx, by, tw, th, 14) : ctx.rect(bx, by, tw, th);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fff5d0';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pillText, cx, badgeY + 1);
          ctx.restore();

          // Rising Glowing Golden Snowflakes Bursting Upward Around the Artwork (frames 08:50-09:75!)
          for (let i = 0; i < this.risingFlakes.length; i++) {
            const rf = this.risingFlakes[i];
            rf.x += rf.vx;
            rf.y += rf.vy;
            rf.rot += rf.vRot;
            rf.vx *= 0.99;
            if (rf.y < heroY - cardSize * 1.4) {
              rf.y = heroY + cardSize * 0.15;
              rf.x = cx + (Math.random() - 0.5) * cardSize * 0.9;
            }
            this.drawSnowflake(ctx, rf.x, rf.y, rf.r, rf.rot, rf.gold ? '#ffe484' : '#ffffff', rf.alpha * easedP);
          }

          // 4) Signature 5-Star Arch + Twin Golden Bells + Ornate Diamond Rule + Gold Serif Title!
          const titleAlpha = clamp((elapsed - 4250) / 480, 0, 1);
          if (titleAlpha > 0.01) {
            const lockupY = imgY + cardSize + (isNarrow ? 42 : 52);
            ctx.save();
            ctx.globalAlpha = titleAlpha;

            // Arched Stars Above Twin Bells
            const starN = theme.starCount;
            for (let s = 0; s < starN; s++) {
              const offset = s - (starN - 1) / 2;
              const sx = cx + offset * (isNarrow ? 18 : 22);
              const sy = lockupY - 18 + Math.abs(offset) * 4.5;
              const sr = s === Math.floor(starN / 2) ? (isNarrow ? 9.5 : 11) : (isNarrow ? 7 : 8);
              this.drawFivePointStar(ctx, sx, sy, sr, sr * 0.45, 0, '#ffe896', '#ffffff', titleAlpha);
            }
            this.drawMiniTwinBells(ctx, cx, lockupY + 1, isNarrow ? 0.62 : 0.74, titleAlpha);

            // Ornate Gold Diamond Divider Line
            const lineW = isNarrow ? 105 : 150;
            const lg = ctx.createLinearGradient(cx - lineW, lockupY + 20, cx + lineW, lockupY + 20);
            lg.addColorStop(0, 'rgba(248, 214, 118, 0)');
            lg.addColorStop(0.5, 'rgba(255, 240, 190, 0.92)');
            lg.addColorStop(1, 'rgba(248, 214, 118, 0)');
            ctx.strokeStyle = lg;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx - lineW, lockupY + 20);
            ctx.lineTo(cx + lineW, lockupY + 20);
            ctx.stroke();

            // Gleaming Embossed Gold Prize Title
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.shadowColor = theme.sunburstB;
            ctx.shadowBlur = 22;
            const titleGrad = ctx.createLinearGradient(0, lockupY + 28, 0, lockupY + 68);
            titleGrad.addColorStop(0, '#fffef5');
            titleGrad.addColorStop(0.55, '#fae090');
            titleGrad.addColorStop(1, '#d19232');
            ctx.fillStyle = titleGrad;
            ctx.font = `700 ${isNarrow ? 25 : 34}px "Noto Serif SC", "Songti SC", Georgia, serif`;
            ctx.fillText((this.record && this.record.prizeName) || '', cx, lockupY + (isNarrow ? 54 : 60));

            ctx.restore();
          }
        }

        // Peak White-Gold Supernova Flash Transition at 3150..3650ms
        if (elapsed <= 3750) {
          const fp = (elapsed - 3120) / 630;
          const fAlpha = Math.sin(clamp(fp, 0, 1) * Math.PI) * 0.86;
          this.drawSoftFlare(ctx, cx, heroY, Math.max(w, h) * 0.85, '#ffffff', theme.sunburstB, fAlpha);
        }
      }
    }
  }

  Noel.WishCinemaEngine = WishCinemaEngine;
})(window);
