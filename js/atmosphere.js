/* ==========================================================================
   NOËL · 60fps Pre-Baked Sprite Atmosphere & Celebration FX Engine
   Zero per-particle shadowBlur or radial gradients · Capped backdrop DPR ·
   Articulated Galloping Reindeer Sleigh & Multi-Stage Celebration Fireworks
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  class AtmosphereEngine {
    constructor(bgCanvas, fgCanvas, palaceEl) {
      this.bgCanvas = bgCanvas;
      this.bgCtx = bgCanvas.getContext('2d');
      this.fgCanvas = fgCanvas;
      this.fgCtx = fgCanvas.getContext('2d');
      this.palaceEl = palaceEl || null;

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.25);

      this.time = 0;
      this.fgWasDirty = false;
      this.pointer = { x: this.width / 2, y: this.height / 2, vx: 0, vy: 0, active: false };
      this.snowflakes = [];
      this.embers = [];
      this.sparks = [];
      this.confetti = [];
      this.rockets = [];
      this.fireworks = [];
      this.shockwaves = [];

      this.sprites = this.buildParticleSprites();

      this.sleighSprite = null;
      this.sleighImg = new Image();
      this.sleighImg.onload = () => {
        this.sleighSprite = this.buildTransparentSleighSprite(this.sleighImg);
      };
      this.sleighImg.src = './assets/santa-sleigh.jpg';

      this.sleigh = {
        active: false,
        x: -360,
        y: 120,
        speed: 2.8,
        waveOffset: 0
      };

      this.resize();
      this.seedScene();
      this.bindEvents();
      this.loop();
    }

    // Pre-bake luminous snow & ember sprites ONCE at startup (eliminates 150+ shadowBlur/gradients per frame!)
    buildParticleSprites() {
      const makeRadial = (size, stops) => {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const half = size / 2;
        const g = ctx.createRadialGradient(half, half, 0, half, half, half);
        stops.forEach(([pos, col]) => g.addColorStop(pos, col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        return c;
      };

      const makeCrystal = () => {
        const size = 40;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        ctx.translate(20, 20);
        ctx.strokeStyle = 'rgba(248, 252, 255, 0.92)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -16);
          ctx.moveTo(0, -9);
          ctx.lineTo(-4.5, -13);
          ctx.moveTo(0, -9);
          ctx.lineTo(4.5, -13);
          ctx.stroke();
        }
        return c;
      };

      return {
        snowSoft: makeRadial(32, [[0, 'rgba(255,255,255,0.95)'], [0.45, 'rgba(232,245,255,0.5)'], [1, 'rgba(232,245,255,0)']]),
        snowCrystal: makeCrystal(),
        emberGold: makeRadial(32, [[0, 'rgba(255,252,232,1)'], [0.3, 'rgba(255,228,158,0.68)'], [1, 'rgba(255,204,104,0)']]),
        emberRose: makeRadial(32, [[0, 'rgba(255,244,248,1)'], [0.3, 'rgba(255,144,164,0.62)'], [1, 'rgba(255,112,140,0)']]),
        sparkGold: makeRadial(24, [[0, 'rgba(255,255,245,1)'], [0.38, 'rgba(255,231,158,0.75)'], [1, 'rgba(255,212,110,0)']])
      };
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.25);

      [this.bgCanvas, this.fgCanvas].forEach((c) => {
        c.width = Math.floor(this.width * this.dpr);
        c.height = Math.floor(this.height * this.dpr);
        c.style.width = this.width + 'px';
        c.style.height = this.height + 'px';
      });
      this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.fgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedScene() {
      const isMobile = this.width <= 640;
      const snowCount = isMobile ? 28 : Math.min(62, Math.max(36, Math.floor(this.width / 24)));
      this.snowflakes = [];
      for (let i = 0; i < snowCount; i++) {
        const depth = Math.random();
        this.snowflakes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          depth,
          r: 2.2 + depth * 5.2,
          vy: 0.34 + depth * 0.95,
          vx: (Math.random() - 0.5) * 0.35,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.009 + Math.random() * 0.014,
          alpha: 0.28 + depth * 0.58,
          crystal: depth > 0.78 && Math.random() > 0.45,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.015
        });
      }

      const emberCount = isMobile ? 10 : 20;
      this.embers = [];
      for (let i = 0; i < emberCount; i++) {
        this.embers.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 5 + Math.random() * 7,
          vy: -0.26 - Math.random() * 0.52,
          sway: Math.random() * Math.PI * 2,
          alpha: 0.25 + Math.random() * 0.52,
          warm: Math.random() > 0.25
        });
      }
    }

    bindEvents() {
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          this.resize();
          this.seedScene();
        }, 120);
      });

      let lastSparkTs = 0;
      window.addEventListener('pointermove', (e) => {
        const dx = e.clientX - this.pointer.x;
        const dy = e.clientY - this.pointer.y;
        this.pointer.vx = Math.max(-16, Math.min(16, dx * 0.3));
        this.pointer.vy = Math.max(-16, Math.min(16, dy * 0.3));
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.active = true;

        const now = performance.now();
        if (now - lastSparkTs > 36 && this.sparks.length < 34 && Math.hypot(dx, dy) > 4) {
          lastSparkTs = now;
          this.sparks.push({
            x: e.clientX + (Math.random() - 0.5) * 6,
            y: e.clientY + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 1.0 + dx * 0.025,
            vy: -0.3 - Math.random() * 0.7,
            life: 1,
            decay: 0.028 + Math.random() * 0.02,
            size: 7 + Math.random() * 6
          });
        }
      }, { passive: true });
    }

    summonSleigh(withSound = true) {
      if (this.sleigh.active) return;
      this.sleigh.active = true;
      const drawW = Math.min(410, Math.max(220, this.width * 0.3));
      this.sleigh.x = -drawW * 0.65;
      this.sleigh.y = Math.max(76, Math.min(this.height * 0.17, 175));
      this.sleigh.speed = Math.max(2.6, this.width / 460);
      this.sleigh.waveOffset = Math.random() * Math.PI * 2;
      if (withSound && Noel.audio) Noel.audio.playSleighBells(0.95);
    }

    spawnShockwave(x, y, color = '#ffe394', maxR = 460) {
      this.shockwaves.push({ x, y, r: 16, maxR, alpha: 0.9, color });
    }

    burstCelebration(tierCode = 'R') {
      const cx = this.width / 2;
      const cy = this.height * 0.44;
      const isGrand = tierCode === 'SSR' || tierCode === 'MYSTERY';
      const isEpic = tierCode === 'SR' || isGrand;

      this.spawnShockwave(cx, cy, isGrand ? '#ffe596' : '#f2c872', isGrand ? 580 : 440);
      if (isEpic) {
        setTimeout(() => this.spawnShockwave(cx, cy, '#ff8ea1', 500), 180);
      }

      const palette = isGrand
        ? ['#fff5ca', '#ffd262', '#f0a630', '#ff647c', '#ffffff']
        : isEpic
          ? ['#ff6b81', '#f7d179', '#fff3c8', '#6edbb8', '#ffffff']
          : ['#6edbb8', '#f4d389', '#98c7ea', '#ff8ea1', '#ffffff'];

      const count = isGrand ? 110 : isEpic ? 80 : 56;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (isGrand ? 5 : 3.5) + Math.random() * (isGrand ? 12 : 8.5);
        this.confetti.push({
          x: cx + (Math.random() - 0.5) * 56,
          y: cy + (Math.random() - 0.5) * 36,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.0,
          gravity: 0.14 + Math.random() * 0.08,
          drag: 0.982,
          w: 5.5 + Math.random() * 6.5,
          h: 3 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          color: palette[i % palette.length],
          life: 1,
          decay: 0.008 + Math.random() * 0.007,
          shape: i % 3 === 0 ? 'star' : 'ribbon'
        });
      }

      const volleys = isGrand ? 5 : isEpic ? 3 : 2;
      for (let v = 0; v < volleys; v++) {
        setTimeout(() => {
          this.launchRocket(
            this.width * (0.16 + Math.random() * 0.68),
            this.height * (0.18 + Math.random() * 0.32),
            palette[v % palette.length]
          );
        }, v * 260);
      }
    }

    launchRocket(targetX, targetY, color) {
      this.rockets.push({
        x: targetX + (Math.random() - 0.5) * 80,
        y: this.height + 10,
        tx: targetX,
        ty: targetY,
        color,
        speed: 14 + Math.random() * 4
      });
    }

    explodeFirework(x, y, mainColor) {
      this.spawnShockwave(x, y, mainColor, 165);
      const rays = 34;
      for (let i = 0; i < rays; i++) {
        const angle = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.12;
        const speed = 2.0 + Math.random() * 5.2;
        this.fireworks.push({
          x, y, px: x, py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.016 + Math.random() * 0.012,
          size: 1.8 + Math.random() * 2.2,
          color: i % 3 === 0 ? '#fffbe6' : mainColor,
          twinkle: i % 2 === 0
        });
      }
    }

    drawAurora(ctx) {
      const w = this.width;
      const h = this.height;
      const yBase = h * 0.11;
      const grad = ctx.createLinearGradient(0, yBase - 50, 0, yBase + 130);
      grad.addColorStop(0, 'rgba(42, 196, 152, 0)');
      grad.addColorStop(0.5, 'rgba(46, 204, 158, 0.075)');
      grad.addColorStop(1, 'rgba(42, 196, 152, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, yBase + 130);
      for (let x = 0; x <= w; x += 96) {
        const wave = Math.sin(x * 0.0028 + this.time * 0.36) * 32;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.lineTo(w, yBase + 150);
      ctx.lineTo(0, yBase + 150);
      ctx.closePath();
      ctx.fill();
    }

    buildTransparentSleighSprite(img) {
      try {
        const w = 640;
        const h = Math.round(w * (img.naturalHeight / img.naturalWidth));
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        octx.drawImage(img, 0, 0, w, h);

        const imgData = octx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const cx = w * 0.5;
        const cy = h * 0.5;

        for (let y = 0; y < h; y++) {
          const ny = (y - cy) / (h * 0.48);
          for (let x = 0; x < w; x++) {
            const nx = (x - cx) / (w * 0.48);
            const idx = (y * w + x) * 4;
            const peak = Math.max(d[idx], d[idx + 1], d[idx + 2]);
            let a = peak > 14 ? Math.min(255, Math.round(Math.pow((peak - 14) / 96, 0.88) * 255)) : 0;
            const edgeDist = Math.max(Math.abs(nx), Math.abs(ny));
            if (edgeDist > 0.88) a = Math.round(a * Math.max(0, 1 - (edgeDist - 0.88) / 0.12));
            d[idx + 3] = a;
          }
        }
        octx.putImageData(imgData, 0, 0);
        return off;
      } catch (e) {
        return img;
      }
    }

    // Articulated Galloping Santa Sleigh (Zero shadowBlur!)
    drawSantaSleigh(ctx) {
      if (!this.sleigh.active) return;
      const s = this.sleigh;
      const prevY = s.y + Math.sin(this.time * 1.85 + s.waveOffset) * 15;
      s.x += s.speed;
      const y = s.y + Math.sin((this.time + 0.016) * 1.85 + s.waveOffset) * 15;
      const pitch = Math.atan2(y - prevY, s.speed) * 0.45;

      const drawW = Math.min(390, Math.max(220, this.width * 0.29));
      const drawH = drawW * (9 / 16);

      if (this.sparks.length < 36 && Math.random() > 0.45) {
        this.sparks.push({
          x: s.x - drawW * 0.28 + (Math.random() - 0.5) * 20,
          y: y + drawH * 0.15 + (Math.random() - 0.5) * 14,
          vx: -1.1 - Math.random() * 1.2,
          vy: 0.15 + Math.random() * 0.45,
          life: 1,
          decay: 0.022,
          size: 8 + Math.random() * 6
        });
      }

      const sprite = this.sleighSprite || (this.sleighImg.complete && this.sleighImg.naturalWidth > 0 ? this.sleighImg : null);
      if (sprite) {
        const sw = sprite.width || sprite.naturalWidth;
        const sh = sprite.height || sprite.naturalHeight;
        const t = this.time * 8.6;

        ctx.save();
        ctx.translate(s.x, y);
        ctx.rotate(pitch);

        const splitSleigh = 0.46;
        const sleighBobY = Math.sin(t - 0.6) * 2.4;
        ctx.drawImage(
          sprite,
          0, 0, sw * splitSleigh, sh,
          -drawW / 2, -drawH / 2 + sleighBobY, drawW * splitSleigh, drawH
        );

        const stripCount = 16;
        const regionSpan = 1 - splitSleigh;
        const bellyRatio = 0.56;

        for (let i = 0; i < stripCount; i++) {
          const u0 = splitSleigh + (i / stripCount) * regionSpan;
          const u1 = splitSleigh + ((i + 1) / stripCount) * regionSpan;
          const progress = ((u0 + u1) * 0.5 - splitSleigh) / regionSpan;
          const phase = t - progress * 2.55;
          const leapY = Math.sin(phase) * (4.2 + progress * 3.8);
          const bodyLiftScale = 1 + Math.cos(phase) * 0.032;

          const sx = u0 * sw;
          const sSliceW = (u1 - u0) * sw + 0.8;
          const dx = -drawW / 2 + u0 * drawW;
          const dSliceW = (u1 - u0) * drawW + 0.6;

          ctx.drawImage(
            sprite,
            sx, 0, sSliceW, sh * bellyRatio,
            dx, -drawH / 2 + leapY, dSliceW, drawH * bellyRatio * bodyLiftScale
          );

          const legSwingX = Math.cos(phase + progress * 1.4) * (5.2 + progress * 3.2);
          const legTuckY = Math.max(0, -Math.sin(phase)) * -3.8;
          const legStretchH = drawH * (1 - bellyRatio) * (1 + Math.sin(phase) * 0.07);

          ctx.drawImage(
            sprite,
            sx, sh * bellyRatio, sSliceW, sh * (1 - bellyRatio),
            dx + legSwingX * 0.65,
            -drawH / 2 + drawH * bellyRatio * bodyLiftScale + leapY + legTuckY - 0.8,
            dSliceW,
            legStretchH + 1.2
          );
        }

        ctx.restore();
      }

      if (s.x > this.width + drawW * 0.78) s.active = false;
    }

    drawBackground() {
      const ctx = this.bgCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      this.drawAurora(ctx);
      this.drawSantaSleigh(ctx);

      // Rising warm champagne embers (Pre-baked sprite blits — ZERO shadowBlur!)
      const { emberGold, emberRose, snowSoft, snowCrystal, sparkGold } = this.sprites;
      for (let i = 0; i < this.embers.length; i++) {
        const em = this.embers[i];
        em.sway += 0.022;
        em.x += Math.sin(em.sway) * 0.36;
        em.y += em.vy;
        if (em.y < -14) {
          em.y = this.height + 14;
          em.x = Math.random() * this.width;
        }
        const pulse = 0.55 + Math.sin(this.time * 3.0 + i) * 0.45;
        ctx.globalAlpha = em.alpha * pulse;
        const d = em.r * 2;
        ctx.drawImage(em.warm ? emberGold : emberRose, em.x - em.r, em.y - em.r, d, d);
      }

      // Snowflakes (Pre-baked sprite blits — ZERO createRadialGradient!)
      for (let i = 0; i < this.snowflakes.length; i++) {
        const f = this.snowflakes[i];
        f.sway += f.swaySpeed;
        f.x += f.vx + Math.sin(f.sway) * (0.32 + f.depth * 0.38);
        f.y += f.vy;

        if (f.y > this.height + 18) { f.y = -14; f.x = Math.random() * this.width; }
        if (f.x < -18) f.x = this.width + 14;
        if (f.x > this.width + 18) f.x = -14;

        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          f.rot += f.rotSpeed;
          const sz = f.r * 3.0;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(snowCrystal, -sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
        } else {
          const sz = f.r * 2.4;
          ctx.drawImage(snowSoft, f.x - sz * 0.5, f.y - sz * 0.5, sz, sz);
        }
      }

      // Stardust cursor & sleigh sparks (Pre-baked sprite blits!)
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= sp.decay;
        if (sp.life <= 0) { this.sparks.splice(i, 1); continue; }
        ctx.globalAlpha = sp.life;
        const sz = sp.size * (0.5 + sp.life * 0.5);
        ctx.drawImage(sparkGold, sp.x - sz * 0.5, sp.y - sz * 0.5, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    drawForeground() {
      const hasFx =
        this.confetti.length > 0 ||
        this.fireworks.length > 0 ||
        this.rockets.length > 0 ||
        this.shockwaves.length > 0;

      if (!hasFx) {
        if (this.fgWasDirty) {
          this.fgCtx.clearRect(0, 0, this.width, this.height);
          this.fgWasDirty = false;
        }
        return;
      }

      this.fgWasDirty = true;
      const ctx = this.fgCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Shockwaves (Zero shadowBlur: soft outer stroke + bright core!)
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * 0.11 + 4;
        sw.alpha *= 0.91;
        if (sw.alpha < 0.02 || sw.r >= sw.maxR) { this.shockwaves.splice(i, 1); continue; }
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha * 0.35;
        ctx.lineWidth = 8 * sw.alpha + 2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 2.4 * sw.alpha + 0.8;
        ctx.stroke();
      }

      // Launching Rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const rk = this.rockets[i];
        const dx = rk.tx - rk.x;
        const dy = rk.ty - rk.y;
        const dist = Math.hypot(dx, dy);
        if (dist < rk.speed + 8) {
          this.explodeFirework(rk.tx, rk.ty, rk.color);
          this.rockets.splice(i, 1);
          continue;
        }
        const vx = (dx / dist) * rk.speed;
        const vy = (dy / dist) * rk.speed;
        rk.x += vx;
        rk.y += vy;
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = '#fff5cc';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rk.x, rk.y);
        ctx.lineTo(rk.x - vx * 2.2, rk.y - vy * 2.2);
        ctx.stroke();
      }

      // Firework Trails
      ctx.lineCap = 'round';
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.px = fw.x;
        fw.py = fw.y;
        fw.vx *= 0.958;
        fw.vy = fw.vy * 0.958 + 0.068;
        fw.x += fw.vx;
        fw.y += fw.vy;
        fw.life -= fw.decay;
        if (fw.life <= 0) { this.fireworks.splice(i, 1); continue; }
        const flick = fw.twinkle && Math.random() > 0.72 ? 0.35 : 1;
        ctx.globalAlpha = fw.life * flick;
        ctx.strokeStyle = fw.color;
        ctx.lineWidth = fw.size * fw.life;
        ctx.beginPath();
        ctx.moveTo(fw.px, fw.py);
        ctx.lineTo(fw.x, fw.y);
        ctx.stroke();
      }

      // Gold Leaf & Star Confetti
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.vx *= c.drag;
        c.vy = c.vy * c.drag + c.gravity;
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;
        c.life -= c.decay;
        if (c.life <= 0 || c.y > this.height + 40) { this.confetti.splice(i, 1); continue; }

        ctx.save();
        ctx.globalAlpha = Math.min(1, c.life * 1.6);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        if (c.shape === 'star') {
          ctx.beginPath();
          for (let p = 0; p < 5; p++) {
            const a = (p * Math.PI * 2) / 5 - Math.PI / 2;
            const b = a + Math.PI / 5;
            ctx.lineTo(Math.cos(a) * c.w * 0.65, Math.sin(a) * c.w * 0.65);
            ctx.lineTo(Math.cos(b) * c.w * 0.28, Math.sin(b) * c.w * 0.28);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(c.rot * 1.9));
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    loop() {
      const tick = () => {
        requestAnimationFrame(tick);
        if (document.hidden) return;
        this.time += 0.016;
        this.pointer.vx *= 0.9;
        this.pointer.vy *= 0.9;
        this.drawBackground();
        this.drawForeground();
      };
      requestAnimationFrame(tick);
    }
  }

  Noel.AtmosphereEngine = AtmosphereEngine;
})(window);
