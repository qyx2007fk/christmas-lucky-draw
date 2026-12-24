/* ==========================================================================
   NOËL ATELIER · Aurora Sky, Parallax Snow, Starlight Trail, Sleigh & Fireworks
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  class AtmosphereEngine {
    constructor(bgCanvas, fgCanvas) {
      this.bgCanvas = bgCanvas;
      this.bgCtx = bgCanvas.getContext('2d');
      this.fgCanvas = fgCanvas;
      this.fgCtx = fgCanvas.getContext('2d');

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.time = 0;
      this.pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false };
      this.snowflakes = [];
      this.stars = [];
      this.sparks = [];
      this.confetti = [];
      this.fireworks = [];

      // Santa Sleigh Easter Egg state
      this.sleigh = {
        active: false,
        x: -260,
        y: 120,
        speed: 3.1,
        waveOffset: 0
      };

      this.resize();
      this.seedScene();
      this.bindEvents();
      this.loop();

      // Auto-fly Santa's sleigh once after 9 seconds for holiday magic
      setTimeout(() => this.summonSleigh(false), 9000);
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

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
      // Twinkling background stars
      this.stars = [];
      const starCount = Math.min(110, Math.floor((this.width * this.height) / 14000));
      for (let i = 0; i < starCount; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.65,
          r: 0.6 + Math.random() * 1.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.03,
          warm: Math.random() > 0.55
        });
      }

      // 3-layer parallax snowflakes
      this.snowflakes = [];
      const flakeCount = Math.min(135, Math.max(65, Math.floor(this.width / 11)));
      for (let i = 0; i < flakeCount; i++) {
        const depth = Math.random(); // 0 far, 1 near
        this.snowflakes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          depth,
          r: 1.1 + depth * 4.2,
          vy: 0.35 + depth * 1.15,
          vx: (Math.random() - 0.5) * 0.45,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.008 + Math.random() * 0.018,
          alpha: 0.25 + depth * 0.62,
          crystal: depth > 0.72 && Math.random() > 0.48,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.016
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
        this.pointer.vx = Math.max(-18, Math.min(18, dx * 0.35));
        this.pointer.vy = Math.max(-18, Math.min(18, dy * 0.35));
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.active = true;

        if (Math.hypot(dx, dy) > 4 && Math.random() > 0.32) {
          this.sparks.push({
            x: e.clientX + (Math.random() - 0.5) * 6,
            y: e.clientY + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -0.25 - Math.random() * 0.6,
            life: 1,
            decay: 0.024 + Math.random() * 0.018,
            size: 1.2 + Math.random() * 2.2,
            color: Math.random() > 0.3 ? '#ffe599' : '#c8f8eb'
          });
        }
      });
    }

    summonSleigh(withSound = true) {
      if (this.sleigh.active) return;
      this.sleigh.active = true;
      this.sleigh.x = -260;
      this.sleigh.y = Math.max(84, Math.min(this.height * 0.22, 185));
      this.sleigh.speed = Math.max(2.6, this.width / 420);
      this.sleigh.waveOffset = Math.random() * Math.PI * 2;
      if (withSound && Noel.audio) {
        Noel.audio.playSleighBells(0.95);
      }
    }

    // Trigger festive confetti + gold leaf + radial fireworks burst
    burstCelebration(tierCode = 'R') {
      const cx = this.width / 2;
      const cy = this.height * 0.44;
      const isGrand = tierCode === 'SSR';
      const isEpic = tierCode === 'SR' || isGrand;

      const palette = isGrand
        ? ['#fff4c2', '#ffd15c', '#f3a833', '#ff647c', '#ffffff']
        : isEpic
          ? ['#ff6b81', '#ffd470', '#fff2c6', '#4be0a5', '#ffffff']
          : ['#5fd6b0', '#f3cf7a', '#8fc5eb', '#ff8ea1', '#ffffff'];

      const count = isGrand ? 175 : isEpic ? 125 : 78;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (isGrand ? 4.5 : 3.2) + Math.random() * (isGrand ? 11.5 : 8.5);
        this.confetti.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.6,
          gravity: 0.14 + Math.random() * 0.08,
          drag: 0.982,
          w: 5 + Math.random() * 6,
          h: 3 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          decay: 0.007 + Math.random() * 0.007,
          shape: Math.random() > 0.72 ? 'star' : 'ribbon'
        });
      }

      // Launch glowing firework blossoms for SR / SSR
      const volleyCount = isGrand ? 5 : isEpic ? 3 : 1;
      for (let v = 0; v < volleyCount; v++) {
        setTimeout(() => {
          this.spawnFirework(
            this.width * (0.18 + Math.random() * 0.64),
            this.height * (0.16 + Math.random() * 0.34),
            palette[v % palette.length]
          );
        }, v * 260);
      }
    }

    spawnFirework(x, y, mainColor) {
      const rays = 36;
      for (let i = 0; i < rays; i++) {
        const angle = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.1;
        const speed = 1.8 + Math.random() * 4.4;
        this.fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.017 + Math.random() * 0.012,
          size: 1.5 + Math.random() * 2.2,
          color: i % 3 === 0 ? '#fff9e0' : mainColor
        });
      }
    }

    drawAurora(ctx) {
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (let band = 0; band < 3; band++) {
        const yBase = h * (0.1 + band * 0.07);
        const grad = ctx.createLinearGradient(0, yBase - 80, 0, yBase + 150);
        if (band === 0) {
          grad.addColorStop(0, 'rgba(38, 178, 140, 0)');
          grad.addColorStop(0.5, 'rgba(42, 188, 146, 0.11)');
          grad.addColorStop(1, 'rgba(38, 178, 140, 0)');
        } else if (band === 1) {
          grad.addColorStop(0, 'rgba(234, 194, 112, 0)');
          grad.addColorStop(0.5, 'rgba(234, 194, 112, 0.065)');
          grad.addColorStop(1, 'rgba(234, 194, 112, 0)');
        } else {
          grad.addColorStop(0, 'rgba(72, 152, 212, 0)');
          grad.addColorStop(0.5, 'rgba(72, 152, 212, 0.08)');
          grad.addColorStop(1, 'rgba(72, 152, 212, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase + 120);
        for (let x = 0; x <= w; x += 64) {
          const wave =
            Math.sin(x * 0.0028 + this.time * (0.32 + band * 0.1) + band * 2.1) * 42 +
            Math.cos(x * 0.006 - this.time * 0.24) * 20;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(w, yBase + 170);
        ctx.lineTo(0, yBase + 170);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawSnowCrystal(ctx, x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(244, 250, 255, ${alpha})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 1.6);
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(-r * 0.42, -r * 1.3);
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(r * 0.42, -r * 1.3);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawSantaSleigh(ctx) {
      if (!this.sleigh.active) return;
      const s = this.sleigh;
      s.x += s.speed;
      const y = s.y + Math.sin(this.time * 2.3 + s.waveOffset) * 16;

      // Golden stardust wake behind the sleigh
      if (Math.random() > 0.25) {
        this.sparks.push({
          x: s.x - 18,
          y: y + 12 + (Math.random() - 0.5) * 10,
          vx: -0.7 - Math.random() * 0.9,
          vy: 0.25 + Math.random() * 0.55,
          life: 1,
          decay: 0.015,
          size: 1.4 + Math.random() * 2.4,
          color: Math.random() > 0.35 ? '#ffe79e' : '#ffffff'
        });
      }

      ctx.save();
      ctx.translate(s.x, y);
      ctx.shadowColor = 'rgba(255, 224, 134, 0.75)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffe9ae';
      ctx.strokeStyle = '#ffd573';
      ctx.lineWidth = 1.6;

      // Sleigh runner
      ctx.beginPath();
      ctx.moveTo(-42, 18);
      ctx.quadraticCurveTo(-8, 22, 22, 16);
      ctx.quadraticCurveTo(32, 14, 34, 6);
      ctx.stroke();

      // Sleigh body
      ctx.beginPath();
      ctx.moveTo(-36, 15);
      ctx.lineTo(-30, 0);
      ctx.quadraticCurveTo(-18, 4, -8, 6);
      ctx.lineTo(14, 6);
      ctx.quadraticCurveTo(22, 2, 25, -4);
      ctx.lineTo(18, 15);
      ctx.closePath();
      ctx.fill();

      // Gift sack + Santa silhouette
      ctx.beginPath();
      ctx.arc(-18, -2, 8, 0, Math.PI * 2);
      ctx.arc(-3, -6, 6, 0, Math.PI * 2);
      ctx.fill();

      // Reins
      ctx.beginPath();
      ctx.moveTo(22, 2);
      ctx.quadraticCurveTo(56, 8, 92, 0);
      ctx.stroke();

      // Two leaping reindeer silhouettes
      [62, 102].forEach((rx, idx) => {
        const bob = Math.sin(this.time * 7 + idx * 1.4) * 3;
        ctx.save();
        ctx.translate(rx, bob);
        // Body
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 5, -0.15, 0, Math.PI * 2);
        ctx.fill();
        // Neck & Head
        ctx.beginPath();
        ctx.moveTo(7, -2);
        ctx.lineTo(14, -10);
        ctx.lineTo(20, -9);
        ctx.lineTo(14, -3);
        ctx.closePath();
        ctx.fill();
        // Antlers
        ctx.beginPath();
        ctx.moveTo(13, -10);
        ctx.lineTo(11, -17);
        ctx.moveTo(12, -14);
        ctx.lineTo(16, -16);
        ctx.stroke();
        // Legs
        ctx.beginPath();
        ctx.moveTo(-6, 3);
        ctx.lineTo(-12, 12);
        ctx.moveTo(6, 3);
        ctx.lineTo(14, 10);
        ctx.stroke();

        // Lead reindeer glowing Rudolph nose!
        if (idx === 1) {
          ctx.fillStyle = '#ff4b62';
          ctx.shadowColor = '#ff4b62';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(21, -9, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      ctx.restore();

      if (s.x > this.width + 240) {
        s.active = false;
      }
    }

    drawBackground() {
      const ctx = this.bgCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Aurora Borealis
      this.drawAurora(ctx);

      // Subtle distant pine tree horizon silhouette at bottom
      ctx.save();
      ctx.fillStyle = 'rgba(4, 15, 22, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, this.height);
      const hillStep = 90;
      for (let x = 0; x <= this.width + hillStep; x += hillStep) {
        const y = this.height - 26 - Math.sin(x * 0.008) * 14 - Math.cos(x * 0.02) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(this.width, this.height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Twinkling stars
      for (let i = 0; i < this.stars.length; i++) {
        const st = this.stars[i];
        st.phase += st.speed;
        const a = 0.25 + (Math.sin(st.phase) * 0.5 + 0.5) * 0.65;
        ctx.fillStyle = st.warm ? `rgba(255, 237, 188, ${a})` : `rgba(218, 240, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Santa Sleigh
      this.drawSantaSleigh(ctx);

      // Parallax Snowflakes
      for (let i = 0; i < this.snowflakes.length; i++) {
        const f = this.snowflakes[i];
        f.sway += f.swaySpeed;
        f.rot += f.rotSpeed;

        // Gentle pointer breeze interaction
        if (this.pointer.active) {
          const dx = f.x - this.pointer.x;
          const dy = f.y - this.pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            const push = (1 - dist / 130) * 0.45 * (0.4 + f.depth);
            f.x += (dx / dist) * push + this.pointer.vx * 0.04;
            f.y += (dy / dist) * push * 0.5;
          }
        }

        f.x += f.vx + Math.sin(f.sway) * (0.35 + f.depth * 0.45);
        f.y += f.vy;

        if (f.y > this.height + 16) {
          f.y = -14;
          f.x = Math.random() * this.width;
        }
        if (f.x < -16) f.x = this.width + 14;
        if (f.x > this.width + 16) f.x = -14;

        if (f.crystal) {
          this.drawSnowCrystal(ctx, f.x, f.y, f.r, f.rot, f.alpha * 0.85);
        } else {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.45);
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
          grad.addColorStop(0.55, `rgba(225, 242, 255, ${f.alpha * 0.55})`);
          grad.addColorStop(1, 'rgba(225, 242, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Interactive starlight dust sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    drawForeground() {
      const ctx = this.fgCtx;
      if (this.confetti.length === 0 && this.fireworks.length === 0) {
        ctx.clearRect(0, 0, this.width, this.height);
        return;
      }
      ctx.clearRect(0, 0, this.width, this.height);

      // Confetti & Metallic Gold Leaf Ribbons
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.vx *= c.drag;
        c.vy = c.vy * c.drag + c.gravity;
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;
        c.life -= c.decay;

        if (c.life <= 0 || c.y > this.height + 40) {
          this.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.min(1, c.life * 1.5);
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
          ctx.scale(1, Math.cos(c.rot * 1.8));
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        }
        ctx.restore();
      }

      // Firework Sparks
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.vx *= 0.965;
        fw.vy = fw.vy * 0.965 + 0.045;
        fw.x += fw.vx;
        fw.y += fw.vy;
        fw.life -= fw.decay;

        if (fw.life <= 0) {
          this.fireworks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = fw.life;
        ctx.fillStyle = fw.color;
        ctx.shadowColor = fw.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, fw.size * fw.life, 0, Math.PI * 2);
        ctx.fill();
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
