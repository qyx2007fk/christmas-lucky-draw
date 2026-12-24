/* ==========================================================================
   MAISON NOËL · Cinematic FX Engine
   3D Parallax Snow & Golden Embers, Energy Vortex, Multi-Stage Physics Fireworks,
   Shockwave Rings, Starlight Comet Cursor & Santa Sleigh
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
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.time = 0;
      this.vortexActive = false;
      this.vortexCenter = { x: this.width / 2, y: this.height / 2 };

      this.pointer = { x: this.width / 2, y: this.height / 2, tx: 0, ty: 0, sx: 0, sy: 0, vx: 0, vy: 0, active: false };
      this.snowflakes = [];
      this.embers = [];
      this.sparks = [];
      this.confetti = [];
      this.rockets = [];
      this.fireworks = [];
      this.shockwaves = [];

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

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.vortexCenter = { x: this.width / 2, y: this.height * 0.48 };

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
      // Multi-depth snowflakes (with crisp 6-point crystals + luminous bokeh)
      this.snowflakes = [];
      const count = Math.min(130, Math.max(60, Math.floor(this.width / 12)));
      for (let i = 0; i < count; i++) {
        const depth = Math.random();
        this.snowflakes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          depth,
          r: 1.2 + depth * 4.4,
          vy: 0.32 + depth * 1.1,
          vx: (Math.random() - 0.5) * 0.4,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.008 + Math.random() * 0.016,
          alpha: 0.24 + depth * 0.62,
          crystal: depth > 0.72 && Math.random() > 0.45,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.018
        });
      }

      // Warm rising champagne-gold candlelight embers (creates magical upward luxury motion!)
      this.embers = [];
      const emberCount = Math.min(54, Math.max(26, Math.floor(this.width / 28)));
      for (let i = 0; i < emberCount; i++) {
        this.embers.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1 + Math.random() * 2.5,
          vy: -0.25 - Math.random() * 0.6,
          sway: Math.random() * Math.PI * 2,
          alpha: 0.2 + Math.random() * 0.6,
          hue: Math.random() > 0.25 ? '#ffe49e' : '#ff90a4'
        });
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.resize();
        this.seedScene();
      });

      window.addEventListener('pointermove', (e) => {
        const dx = e.clientX - this.pointer.x;
        const dy = e.clientY - this.pointer.y;
        this.pointer.vx = Math.max(-20, Math.min(20, dx * 0.35));
        this.pointer.vy = Math.max(-20, Math.min(20, dy * 0.35));
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.tx = (e.clientX / this.width - 0.5) * 2;
        this.pointer.ty = (e.clientY / this.height - 0.5) * 2;
        this.pointer.active = true;

        // Luminous golden stardust cursor ribbon
        if (Math.hypot(dx, dy) > 3) {
          for (let s = 0; s < 2; s++) {
            this.sparks.push({
              x: e.clientX + (Math.random() - 0.5) * 8,
              y: e.clientY + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 1.1 + dx * 0.03,
              vy: -0.35 - Math.random() * 0.85,
              life: 1,
              decay: 0.022 + Math.random() * 0.02,
              size: 1.3 + Math.random() * 2.6,
              color: Math.random() > 0.28 ? '#ffe7a0' : '#ffffff'
            });
          }
        }
      });
    }

    setVortex(active, cx, cy) {
      this.vortexActive = !!active;
      if (typeof cx === 'number' && typeof cy === 'number') {
        this.vortexCenter = { x: cx, y: cy };
      } else {
        this.vortexCenter = { x: this.width / 2, y: this.height * 0.48 };
      }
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
      this.shockwaves.push({
        x, y, r: 16, maxR, alpha: 0.9, color
      });
    }

    burstCelebration(tierCode = 'R') {
      const cx = this.width / 2;
      const cy = this.height * 0.44;
      const isGrand = tierCode === 'SSR';
      const isEpic = tierCode === 'SR' || isGrand;

      // Dramatic golden radial shockwave rings
      this.spawnShockwave(cx, cy, isGrand ? '#ffe596' : '#f2c872', isGrand ? 640 : 480);
      if (isEpic) {
        setTimeout(() => this.spawnShockwave(cx, cy, '#ff8ea1', 560), 180);
      }

      const palette = isGrand
        ? ['#fff5ca', '#ffd262', '#f0a630', '#ff647c', '#ffffff']
        : isEpic
          ? ['#ff6b81', '#f7d179', '#fff3c8', '#6edbb8', '#ffffff']
          : ['#6edbb8', '#f4d389', '#98c7ea', '#ff8ea1', '#ffffff'];

      // 3D tumbling metallic gold leaf & star confetti
      const count = isGrand ? 210 : isEpic ? 150 : 100;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (isGrand ? 5 : 3.5) + Math.random() * (isGrand ? 13 : 9.5);
        this.confetti.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.2,
          gravity: 0.14 + Math.random() * 0.08,
          drag: 0.982,
          w: 5.5 + Math.random() * 7,
          h: 3 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.26,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          decay: 0.006 + Math.random() * 0.006,
          shape: Math.random() > 0.65 ? 'star' : 'ribbon'
        });
      }

      // Multi-stage launching rockets -> chrysanthemum fireworks!
      const volleys = isGrand ? 7 : isEpic ? 4 : 2;
      for (let v = 0; v < volleys; v++) {
        setTimeout(() => {
          this.launchRocket(
            this.width * (0.14 + Math.random() * 0.72),
            this.height * (0.16 + Math.random() * 0.34),
            palette[v % palette.length]
          );
        }, v * 280);
      }
    }

    launchRocket(targetX, targetY, color) {
      this.rockets.push({
        x: targetX + (Math.random() - 0.5) * 90,
        y: this.height + 10,
        tx: targetX,
        ty: targetY,
        color,
        speed: 14 + Math.random() * 5
      });
    }

    explodeFirework(x, y, mainColor) {
      this.spawnShockwave(x, y, mainColor, 180);
      const rays = 52;
      for (let i = 0; i < rays; i++) {
        const angle = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.12;
        const speed = 2.0 + Math.random() * 5.8;
        this.fireworks.push({
          x, y,
          px: x, py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.013 + Math.random() * 0.012,
          size: 1.6 + Math.random() * 2.4,
          color: i % 3 === 0 ? '#fffbe6' : mainColor,
          twinkle: Math.random() > 0.4
        });
      }
    }

    drawSnowCrystal(ctx, x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(248, 252, 255, ${alpha})`;
      ctx.lineWidth = 1.05;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 1.65);
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(-r * 0.45, -r * 1.32);
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(r * 0.45, -r * 1.32);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawAurora(ctx) {
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let band = 0; band < 2; band++) {
        const yBase = h * (0.09 + band * 0.075);
        const grad = ctx.createLinearGradient(0, yBase - 60, 0, yBase + 140);
        if (band === 0) {
          grad.addColorStop(0, 'rgba(42, 196, 152, 0)');
          grad.addColorStop(0.5, 'rgba(46, 204, 158, 0.095)');
          grad.addColorStop(1, 'rgba(42, 196, 152, 0)');
        } else {
          grad.addColorStop(0, 'rgba(244, 206, 118, 0)');
          grad.addColorStop(0.5, 'rgba(244, 206, 118, 0.065)');
          grad.addColorStop(1, 'rgba(244, 206, 118, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase + 140);
        for (let x = 0; x <= w; x += 64) {
          const wave = Math.sin(x * 0.0028 + this.time * (0.36 + band * 0.12) + band * 2.2) * 38;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(w, yBase + 160);
        ctx.lineTo(0, yBase + 160);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Convert pure-black studio backdrop of santa-sleigh.jpg into true smooth luminance alpha
    // so zero rectangular edge EVER appears over bright conservatory windows!
    buildTransparentSleighSprite(img) {
      try {
        const w = 720;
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
            const r = d[idx];
            const g = d[idx + 1];
            const b = d[idx + 2];
            const peak = Math.max(r, g, b);

            // Smooth luminance key: pure black (<=14) -> 0 alpha, mid/highlights -> crisp opaque
            let a = 0;
            if (peak > 14) {
              a = Math.min(255, Math.round(Math.pow((peak - 14) / 96, 0.88) * 255));
            }
            // Extra gentle outer border feather so edges fade seamlessly
            const edgeDist = Math.max(Math.abs(nx), Math.abs(ny));
            if (edgeDist > 0.88) {
              const fade = Math.max(0, 1 - (edgeDist - 0.88) / 0.12);
              a = Math.round(a * fade);
            }
            d[idx + 3] = a;
          }
        }

        octx.putImageData(imgData, 0, 0);
        return off;
      } catch (e) {
        return img;
      }
    }

    // Articulated Galloping Santa Sleigh Renderer!
    // Slices our transparent Nano Banana sprite into 3 living motion zones:
    //  1) Sleigh (0%..46%): smooth cushioned suspension bob + pulsing golden rear lantern glow
    //  2) Rear Reindeer (46%..70%): leaping gallop wave + lower-leg rhythmic hoof stride
    //  3) Lead Reindeer (70%..100%): out-of-phase leaping gallop wave + shimmering hoof sparks!
    drawSantaSleigh(ctx) {
      if (!this.sleigh.active) return;
      const s = this.sleigh;
      const prevY = s.y + Math.sin(this.time * 1.85 + s.waveOffset) * 16;
      s.x += s.speed;
      const y = s.y + Math.sin((this.time + 0.016) * 1.85 + s.waveOffset) * 16;
      const pitch = Math.atan2(y - prevY, s.speed) * 0.45;

      const drawW = Math.min(410, Math.max(240, this.width * 0.3));
      const drawH = drawW * (9 / 16);

      // Golden stardust wake behind the sleigh runners + galloping reindeer hoof sparks!
      if (Math.random() > 0.14) {
        for (let k = 0; k < 2; k++) {
          this.sparks.push({
            x: s.x - drawW * 0.28 + (Math.random() - 0.5) * 26,
            y: y + drawH * 0.16 + (Math.random() - 0.5) * 18,
            vx: -1.0 - Math.random() * 1.5,
            vy: 0.12 + Math.random() * 0.55,
            life: 1,
            decay: 0.012 + Math.random() * 0.01,
            size: 1.5 + Math.random() * 2.8,
            color: Math.random() > 0.28 ? '#ffe79e' : '#ffffff'
          });
        }
      }
      // Sparkling hoof dust kicked off by galloping reindeer!
      if (Math.random() > 0.45) {
        const hoofX = s.x + drawW * (0.06 + Math.random() * 0.36);
        const hoofY = y + drawH * (0.14 + Math.random() * 0.12);
        this.sparks.push({
          x: hoofX,
          y: hoofY,
          vx: -1.6 - Math.random() * 1.4,
          vy: 0.4 + Math.random() * 0.8,
          life: 0.9,
          decay: 0.022,
          size: 1.2 + Math.random() * 2.0,
          color: '#fff5d4'
        });
      }

      const sprite = this.sleighSprite || (this.sleighImg.complete && this.sleighImg.naturalWidth > 0 ? this.sleighImg : null);
      if (sprite) {
        const sw = sprite.width || sprite.naturalWidth;
        const sh = sprite.height || sprite.naturalHeight;
        const t = this.time * 8.6; // Crisp galloping stride cadence (~1.37 strides/sec)

        ctx.save();
        ctx.translate(s.x, y);
        ctx.rotate(pitch);
        ctx.shadowColor = 'rgba(255, 224, 140, 0.52)';
        ctx.shadowBlur = 16;

        // Zone 1: Sleigh & Santa (0% -> 46% of sprite width) — smooth suspension bob
        const splitSleigh = 0.46;
        const sleighBobY = Math.sin(t - 0.6) * 2.4;
        ctx.drawImage(
          sprite,
          0, 0, sw * splitSleigh, sh,
          -drawW / 2, -drawH / 2 + sleighBobY, drawW * splitSleigh, drawH
        );

        // Pulsing warm golden aura over the sleigh's rear lantern
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const lanPulse = 0.55 + Math.sin(this.time * 7.5) * 0.25;
        const lanX = -drawW * 0.355;
        const lanY = drawH * 0.03 + sleighBobY;
        const lanGrad = ctx.createRadialGradient(lanX, lanY, 0, lanX, lanY, drawW * 0.085);
        lanGrad.addColorStop(0, `rgba(255, 244, 198, ${lanPulse})`);
        lanGrad.addColorStop(1, 'rgba(255, 200, 90, 0)');
        ctx.fillStyle = lanGrad;
        ctx.beginPath();
        ctx.arc(lanX, lanY, drawW * 0.085, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Zone 2 & 3: Articulated Galloping Reindeer Team (46% -> 100%)
        // Rendered in 22 seamless vertical strips split into upper body (leaping wave)
        // and lower legs (active forward/backward galloping stride!)
        const stripCount = 22;
        const regionStart = splitSleigh;
        const regionSpan = 1 - regionStart;
        const bellyRatio = 0.56; // Above = neck/antlers/back; Below = leaping hooves/legs

        for (let i = 0; i < stripCount; i++) {
          const u0 = regionStart + (i / stripCount) * regionSpan;
          const u1 = regionStart + ((i + 1) / stripCount) * regionSpan;
          const uMid = (u0 + u1) * 0.5;
          const progress = (uMid - regionStart) / regionSpan; // 0 = rear deer, 1 = lead deer

          // Traveling gallop wave: lead pair leaps slightly ahead of rear pair!
          const phase = t - progress * 2.55;
          const leapY = Math.sin(phase) * (4.5 + progress * 4.2);
          const bodyLiftScale = 1 + Math.cos(phase) * 0.035;

          const sx = u0 * sw;
          const sSliceW = (u1 - u0) * sw + 0.8;
          const dx = -drawW / 2 + u0 * drawW;
          const dSliceW = (u1 - u0) * drawW + 0.6;

          // Upper torso, heads & antlers: fluid leaping wave
          ctx.drawImage(
            sprite,
            sx, 0, sSliceW, sh * bellyRatio,
            dx, -drawH / 2 + leapY, dSliceW, drawH * bellyRatio * bodyLiftScale
          );

          // Lower legs & hooves: active forward/back galloping stride shear + vertical tuck!
          const legSwingX = Math.cos(phase * 1.0 + progress * 1.4) * (5.5 + progress * 3.5);
          const legTuckY = Math.max(0, -Math.sin(phase)) * -4.2;
          const legStretchH = drawH * (1 - bellyRatio) * (1 + Math.sin(phase) * 0.075);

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

      // Smooth 3D camera parallax on the Parisian Palace backdrop!
      this.pointer.sx += (this.pointer.tx - this.pointer.sx) * 0.045;
      this.pointer.sy += (this.pointer.ty - this.pointer.sy) * 0.045;
      if (this.palaceEl) {
        const px = (-this.pointer.sx * 14).toFixed(2);
        const py = (-this.pointer.sy * 10).toFixed(2);
        this.palaceEl.style.transform = `scale(1.06) translate3d(${px}px, ${py}px, 0)`;
      }

      this.drawAurora(ctx);
      this.drawSantaSleigh(ctx);

      // Rising champagne-gold embers (pulled into glowing vortex when wheel spins!)
      for (let i = 0; i < this.embers.length; i++) {
        const em = this.embers[i];
        em.sway += 0.025;
        if (this.vortexActive) {
          const dx = this.vortexCenter.x - em.x;
          const dy = this.vortexCenter.y - em.y;
          const dist = Math.max(24, Math.hypot(dx, dy));
          // Tangential swirl + inward pull
          em.x += (dx / dist) * 3.2 - (dy / dist) * 4.2;
          em.y += (dy / dist) * 3.2 + (dx / dist) * 4.2;
          if (dist < 42) {
            const ang = Math.random() * Math.PI * 2;
            const r = Math.max(this.width, this.height) * 0.55;
            em.x = this.vortexCenter.x + Math.cos(ang) * r;
            em.y = this.vortexCenter.y + Math.sin(ang) * r;
          }
        } else {
          em.x += Math.sin(em.sway) * 0.4;
          em.y += em.vy;
          if (em.y < -12) {
            em.y = this.height + 12;
            em.x = Math.random() * this.width;
          }
        }

        ctx.save();
        const pulse = 0.55 + Math.sin(this.time * 3.2 + i) * 0.45;
        ctx.globalAlpha = em.alpha * pulse;
        ctx.fillStyle = em.hue;
        ctx.shadowColor = em.hue;
        ctx.shadowBlur = this.vortexActive ? 14 : 9;
        ctx.beginPath();
        ctx.arc(em.x, em.y, this.vortexActive ? em.r * 1.45 : em.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3D Parallax Snowflakes
      for (let i = 0; i < this.snowflakes.length; i++) {
        const f = this.snowflakes[i];
        f.sway += f.swaySpeed;
        f.rot += f.rotSpeed;

        if (this.pointer.active) {
          const dx = f.x - this.pointer.x;
          const dy = f.y - this.pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            const push = (1 - dist / 140) * 0.52 * (0.4 + f.depth);
            f.x += (dx / dist) * push + this.pointer.vx * 0.045;
            f.y += (dy / dist) * push * 0.45;
          }
        }

        f.x += f.vx + Math.sin(f.sway) * (0.35 + f.depth * 0.45) - this.pointer.sx * f.depth * 0.55;
        f.y += f.vy;

        if (f.y > this.height + 18) { f.y = -14; f.x = Math.random() * this.width; }
        if (f.x < -18) f.x = this.width + 14;
        if (f.x > this.width + 18) f.x = -14;

        if (f.crystal) {
          this.drawSnowCrystal(ctx, f.x, f.y, f.r, f.rot, f.alpha * 0.88);
        } else {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.5);
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
          grad.addColorStop(0.55, `rgba(232, 245, 255, ${f.alpha * 0.5})`);
          grad.addColorStop(1, 'rgba(232, 245, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Stardust cursor sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= sp.decay;
        if (sp.life <= 0) { this.sparks.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    drawForeground() {
      const ctx = this.fgCtx;
      if (
        this.confetti.length === 0 &&
        this.fireworks.length === 0 &&
        this.rockets.length === 0 &&
        this.shockwaves.length === 0
      ) {
        ctx.clearRect(0, 0, this.width, this.height);
        return;
      }
      ctx.clearRect(0, 0, this.width, this.height);

      // Expanding golden shockwave rings
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * 0.11 + 4;
        sw.alpha *= 0.91;
        if (sw.alpha < 0.02 || sw.r >= sw.maxR) {
          this.shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sw.alpha;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 3 * sw.alpha + 1;
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Launching Firework Rockets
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

        ctx.save();
        ctx.strokeStyle = '#fff5cc';
        ctx.shadowColor = rk.color;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(rk.x, rk.y);
        ctx.lineTo(rk.x - vx * 2.2, rk.y - vy * 2.2);
        ctx.stroke();
        ctx.restore();
      }

      // Firework Chrysanthemum / Willow Spark Trails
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
        ctx.save();
        ctx.globalAlpha = fw.life * flick;
        ctx.strokeStyle = fw.color;
        ctx.shadowColor = fw.color;
        ctx.shadowBlur = 10;
        ctx.lineWidth = fw.size * fw.life;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fw.px, fw.py);
        ctx.lineTo(fw.x, fw.y);
        ctx.stroke();
        ctx.restore();
      }

      // 3D Gold Leaf & Star Confetti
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
    }

    loop() {
      this.time += 0.016;
      this.pointer.vx *= 0.9;
      this.pointer.vy *= 0.9;
      this.drawBackground();
      this.drawForeground();
      requestAnimationFrame(() => this.loop());
    }
  }

  Noel.AtmosphereEngine = AtmosphereEngine;
})(window);
