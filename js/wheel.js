/* ==========================================================================
   Noël · 圣诞奇遇 — Luxury Horology Christmas Fortune Wheel Engine
   Instant server/store result determination + 6.4s suspenseful long-tail
   friction deceleration, live brass peg clapper physics & 24 chasing lights
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});
  const TWO_PI = Math.PI * 2;

  function normalizeAngle(rad) {
    return ((rad % TWO_PI) + TWO_PI) % TWO_PI;
  }

  // 10 Balanced Luxury Wedges (36 deg each) — MYSTERY (0) & SSR (5) directly opposite!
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
    constructor(canvasEl, onHubClick) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
      this.onHubClick = onHubClick;

      this.slots = WHEEL_SLOTS;
      this.sliceAngle = TWO_PI / this.slots.length;

      // Start poised slightly offset so MYSTERY & SSR both gleam near the top
      this.angle = -Math.PI / 2 - this.sliceAngle * 0.5;
      this.spinning = false;
      this.spinStart = 0;
      this.spinDuration = 6400; // 6.4s thrilling suspenseful deceleration!
      this.startAngle = this.angle;
      this.targetAngle = this.angle;
      this.winningSlotIndex = -1;
      this.winHighlightUntil = 0;
      this.onSpinDone = null;
      this.activeRecord = null;
      this.lastPegIndex = -1;

      // Physical top brass clapper spring state
      this.pointerAngle = 0;
      this.pointerVel = 0;

      // Tiny sparks kicked off by passing rim pegs
      this.pegSparks = [];
      this.time = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.size = 440;

      // Depleted tier flags (updated from store stock)
      this.depletedTiers = {};

      // Preload slot prize artwork thumbnails + center snow globe medallion
      this.images = {};
      const allSrcs = new Set(this.slots.map((s) => s.img));
      allSrcs.add('./assets/login-emblem.jpg');
      allSrcs.forEach((src) => {
        const im = new Image();
        im.src = src;
        this.images[src] = im;
      });

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.startLoop();
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const targetCss = Math.round(rect.width || (window.innerWidth <= 640 ? Math.min(window.innerWidth - 36, 332) : 440));
      this.size = Math.max(260, Math.min(480, targetCss));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.size * this.dpr);
      this.canvas.height = Math.floor(this.size * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    syncStockState(prizes) {
      this.depletedTiers = {};
      if (!Array.isArray(prizes)) return;
      prizes.forEach((p) => {
        if (p.stock === 0) this.depletedTiers[p.tier] = true;
      });
    }

    // Choose the most suspenseful matching slot index & landing offset inside that wedge!
    pickTargetSlotAndOffset(tierCode) {
      const matching = [];
      this.slots.forEach((s, idx) => {
        if (s.tier === tierCode) matching.push(idx);
      });
      if (matching.length === 0) return { slotIndex: 1, innerFrac: 0.5 };

      let slotIndex = matching[Math.floor(Math.random() * matching.length)];
      let innerFrac = 0.24 + Math.random() * 0.52;

      // Extra heart-pounding near-miss drama!
      if (tierCode === 'N') {
        // Slots 1 (just after MYSTERY) and 6 (just after SSR) creep RIGHT PAST a grand prize!
        const dramatic = [1, 6];
        if (Math.random() < 0.72) {
          slotIndex = dramatic[Math.floor(Math.random() * dramatic.length)];
          innerFrac = 0.17 + Math.random() * 0.19; // Lands right after creeping over MYSTERY/SSR peg!
        }
      } else if (tierCode === 'SR') {
        // Slots 4 (right before SSR) and 9 (right before MYSTERY) stop hair-raisingly close!
        slotIndex = matching[Math.floor(Math.random() * matching.length)];
        innerFrac = 0.68 + Math.random() * 0.16;
      } else if (tierCode === 'MYSTERY' || tierCode === 'SSR') {
        // Teasingly barely sneaks past the rim peg into the golden/prismatic grand prize!
        innerFrac = 0.22 + Math.random() * 0.42;
      }

      return { slotIndex, innerFrac };
    }

    // Spin to the ALREADY-DECIDED result record (instant determination, slow suspenseful landing!)
    spinToRecord(record, onComplete) {
      if (this.spinning || !record) return;
      this.resize();
      this.spinning = true;
      this.activeRecord = record;
      this.onSpinDone = onComplete;
      this.winHighlightUntil = 0;

      const { slotIndex, innerFrac } = this.pickTargetSlotAndOffset(record.tier);
      this.winningSlotIndex = slotIndex;

      // Exact final wheel angle so 12 o'clock (-PI/2) points at (slotIndex + innerFrac) * sliceAngle
      const desiredMod = normalizeAngle(-Math.PI / 2 - (slotIndex + innerFrac) * this.sliceAngle);
      const currentMod = normalizeAngle(this.angle);
      let delta = normalizeAngle(desiredMod - currentMod);
      if (delta < 0.35) delta += TWO_PI;

      const extraRotations = 7 + Math.floor(Math.random() * 2); // 7 to 8 full spins
      this.startAngle = this.angle;
      this.targetAngle = this.startAngle + extraRotations * TWO_PI + delta;
      this.spinStart = performance.now();
      this.spinDuration = 6200 + Math.floor(Math.random() * 500); // 6.2s - 6.7s
      this.lastPegIndex = Math.floor(normalizeAngle(-Math.PI / 2 - this.angle) / this.sliceAngle);

      if (Noel.audio && Noel.audio.playWheelSpinStart) {
        Noel.audio.playWheelSpinStart();
      }
    }

    // Long-tail suspenseful physical deceleration curve
    evalSpinProgress(t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      // Subtle 3% smooth launch ramp into a long quintic-like friction tail
      const k = 4.35;
      return 1 - Math.pow(1 - t, k);
    }

    startLoop() {
      const tick = (now) => {
        this.time = now * 0.001;
        this.update(now);
        this.draw(now);
        requestAnimationFrame(tick);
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

        // Instantaneous velocity ratio for peg tick pitch & clapper bounce
        const dAng = Math.abs(this.angle - prevAngle);
        const speedRatio = Math.min(1, dAng / 0.32);

        const curPeg = Math.floor(normalizeAngle(-Math.PI / 2 - this.angle) / this.sliceAngle);
        if (curPeg !== this.lastPegIndex) {
          this.lastPegIndex = curPeg;
          // Kick the brass pointer counter-clockwise as the peg sweeps rightward underneath it!
          this.pointerAngle = -Math.min(0.48, 0.16 + speedRatio * 0.34);
          this.pointerVel = 0;

          if (Noel.audio && Noel.audio.playPegTick) {
            Noel.audio.playPegTick(speedRatio);
          }

          // Emit 2-4 tiny golden friction sparks at the 12 o'clock peg!
          const cx = this.size / 2;
          const pegY = this.size * 0.095;
          const count = speedRatio > 0.3 ? 3 : 2;
          for (let k = 0; k < count; k++) {
            this.pegSparks.push({
              x: cx + (Math.random() - 0.5) * 6,
              y: pegY,
              vx: 0.8 + Math.random() * 2.4,
              vy: -0.8 - Math.random() * 1.6,
              r: 1.5 + Math.random() * 2.0,
              life: 1,
              color: Math.random() > 0.3 ? '#ffe79e' : '#ffffff'
            });
          }
        }

        if (t >= 1) {
          this.angle = this.targetAngle;
          this.spinning = false;
          this.winHighlightUntil = now + 2600;

          const rec = this.activeRecord;
          const cb = this.onSpinDone;
          this.onSpinDone = null;

          if (Noel.audio && Noel.audio.playWinFanfare && rec) {
            Noel.audio.playWinFanfare(rec.tier);
          }
          // Brief 820ms victory spotlight beat so guest clearly sees the winning wedge before modal opens!
          setTimeout(() => {
            if (typeof cb === 'function') cb(rec);
          }, 820);
        }
      }

      // Spring-damper return physics for top brass pointer clapper
      const springK = 0.24;
      const damping = 0.76;
      this.pointerVel = (this.pointerVel + (-this.pointerAngle) * springK) * damping;
      this.pointerAngle += this.pointerVel;
      if (Math.abs(this.pointerAngle) < 0.001 && Math.abs(this.pointerVel) < 0.001) {
        this.pointerAngle = 0;
        this.pointerVel = 0;
      }

      // Update rim peg sparks
      for (let i = this.pegSparks.length - 1; i >= 0; i--) {
        const sp = this.pegSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.life -= 0.04;
        if (sp.life <= 0) this.pegSparks.splice(i, 1);
      }
    }

    drawWedgeFill(ctx, slot, idx, cx, cy, outerR) {
      const midA = this.angle + (idx + 0.5) * this.sliceAngle;
      const gx = cx + Math.cos(midA) * outerR;
      const gy = cy + Math.sin(midA) * outerR;
      const grad = ctx.createLinearGradient(cx, cy, gx, gy);

      if (slot.tier === 'MYSTERY') {
        // Live animated iridescent holographic rainbow gradient!
        const h = (this.time * 52) % 360;
        grad.addColorStop(0, '#2c1248');
        grad.addColorStop(0.32, `hsl(${h}, 82%, 52%)`);
        grad.addColorStop(0.68, `hsl(${(h + 95) % 360}, 86%, 58%)`);
        grad.addColorStop(1, `hsl(${(h + 185) % 360}, 85%, 64%)`);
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
      } else {
        // Alternating midnight sapphire / deep indigo for N 滚木
        if (idx % 4 === 1) {
          grad.addColorStop(0, '#0a1222');
          grad.addColorStop(0.55, '#13223b');
          grad.addColorStop(1, '#1d3354');
        } else {
          grad.addColorStop(0, '#0c1020');
          grad.addColorStop(0.55, '#171d36');
          grad.addColorStop(1, '#232c4d');
        }
      }
      return grad;
    }

    draw(now) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const W = this.size;
      const cx = W / 2;
      const cy = W / 2 + W * 0.015; // Slight room at top for ornate crown pointer
      const bezelR = W * 0.452;
      const wheelR = W * 0.402;
      const hubR = W * 0.132;

      ctx.clearRect(0, 0, W, W);

      // 1. Soft Ambient Halo Glow Behind Wheel
      ctx.save();
      const aura = ctx.createRadialGradient(cx, cy, wheelR * 0.65, cx, cy, W * 0.5);
      aura.addColorStop(0, 'rgba(246, 212, 134, 0.24)');
      aura.addColorStop(0.6, 'rgba(156, 32, 58, 0.08)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, W * 0.5, 0, TWO_PI);
      ctx.fill();
      ctx.restore();

      // 2. Sculpted Brushed-Gold Outer Bezel Ring + Deep Velvet Rim
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      const rimGrad = ctx.createLinearGradient(cx - bezelR, cy - bezelR, cx + bezelR, cy + bezelR);
      rimGrad.addColorStop(0, '#fff4cf');
      rimGrad.addColorStop(0.28, '#d4a14c');
      rimGrad.addColorStop(0.55, '#7c5116');
      rimGrad.addColorStop(0.82, '#ebc476');
      rimGrad.addColorStop(1, '#9c6b22');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, bezelR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();

      // Inner dark velvet groove holding the 24 fairy lights
      ctx.fillStyle = '#0c101b';
      ctx.beginPath();
      ctx.arc(cx, cy, bezelR - W * 0.012, 0, TWO_PI);
      ctx.fill();

      // 3. 24 Chasing Champagne & Ruby Fairy-Light Bulbs Around the Bezel!
      const bulbCount = 24;
      const bulbRingR = (bezelR + wheelR) * 0.5;
      const celebrationMode = now < this.winHighlightUntil;
      const chaseSpeed = this.spinning ? 14 : celebrationMode ? 18 : 2.6;
      for (let i = 0; i < bulbCount; i++) {
        const a = (i / bulbCount) * TWO_PI - Math.PI / 2;
        const bx = cx + Math.cos(a) * bulbRingR;
        const by = cy + Math.sin(a) * bulbRingR;
        const wave = Math.sin(this.time * chaseSpeed - i * 0.75);
        const lit = celebrationMode ? (Math.sin(this.time * 22 + i) > -0.2) : (wave > -0.15);

        ctx.save();
        const isWarm = i % 2 === 0;
        const rBulb = W * 0.0115;
        if (lit) {
          ctx.shadowColor = isWarm ? '#ffe89e' : '#ff90a6';
          ctx.shadowBlur = 10;
          ctx.fillStyle = isWarm ? '#fff7d6' : '#ffd2dc';
        } else {
          ctx.fillStyle = isWarm ? 'rgba(180, 140, 74, 0.35)' : 'rgba(140, 48, 66, 0.35)';
        }
        ctx.beginPath();
        ctx.arc(bx, by, rBulb, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // 4. Rotating 10-Wedge Luxury Wheel Face
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR, 0, TWO_PI);
      ctx.clip();

      for (let i = 0; i < this.slots.length; i++) {
        const slot = this.slots[i];
        const a0 = this.angle + i * this.sliceAngle;
        const a1 = a0 + this.sliceAngle;
        const aMid = (a0 + a1) * 0.5;
        const isDepleted = Boolean(this.depletedTiers[slot.tier]);
        const isWinnerFlash = celebrationMode && i === this.winningSlotIndex;

        // Wedge background fill
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, wheelR, a0, a1);
        ctx.closePath();
        ctx.fillStyle = this.drawWedgeFill(ctx, slot, i, cx, cy, wheelR);
        ctx.fill();

        if (isDepleted && !isWinnerFlash) {
          ctx.fillStyle = 'rgba(5, 8, 15, 0.52)';
          ctx.fill();
        }

        // Winning spotlight pulse overlay!
        if (isWinnerFlash) {
          const pulse = 0.25 + 0.22 * Math.sin(this.time * 18);
          ctx.fillStyle = `rgba(255, 250, 220, ${pulse})`;
          ctx.fill();
        }

        // Fine metallic gold radial divider line
        ctx.strokeStyle = 'rgba(245, 220, 168, 0.52)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a0) * wheelR, cy + Math.sin(a0) * wheelR);
        ctx.stroke();

        // Draw upright tangential prize label + circular artwork medallion (100% horizontal at 12 o'clock!)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(aMid + Math.PI / 2);

        const isLightWedge = slot.tier === 'SSR' || slot.tier === 'MYSTERY';
        const titlePx = Math.max(10.5, Math.round(W * 0.03));
        const subPx = Math.max(7.5, Math.round(W * 0.0185));

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Outer Arc Bold Title
        ctx.font = `700 ${titlePx}px "Noto Serif SC", "Songti SC", Georgia, serif`;
        ctx.fillStyle = slot.tier === 'SSR' ? '#2c1502' : '#fffaf0';
        ctx.shadowColor = slot.tier === 'SSR' ? 'rgba(255,250,224,0.65)' : 'rgba(0,0,0,0.88)';
        ctx.shadowBlur = 4;
        ctx.fillText(slot.label, 0, -wheelR * 0.845);

        // Delicate Tier Sub-label
        ctx.font = `600 ${subPx}px "Noto Sans SC", "PingFang SC", sans-serif`;
        ctx.fillStyle = slot.tier === 'SSR' ? 'rgba(54, 24, 2, 0.86)' : 'rgba(245, 226, 194, 0.84)';
        ctx.shadowBlur = 2;
        ctx.fillText(isDepleted ? '已领完' : slot.sub, 0, -wheelR * 0.725);

        // Circular Clipped Prize Artwork Medallion
        const iconR = wheelR * 0.105;
        const iconY = -wheelR * 0.515;
        const im = this.images[slot.img];
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(0, iconY, iconR, 0, TWO_PI);
        ctx.fillStyle = '#080c15';
        ctx.fill();
        if (im && im.complete && im.naturalWidth > 0) {
          ctx.save();
          ctx.clip();
          ctx.drawImage(im, -iconR, iconY - iconR, iconR * 2, iconR * 2);
          ctx.restore();
        }
        ctx.strokeStyle = isLightWedge ? '#fffbe6' : 'rgba(245, 220, 168, 0.74)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      }

      // Subtle inner satin vignette ring around wheel edge for realistic depth
      const innerShadow = ctx.createRadialGradient(cx, cy, wheelR * 0.84, cx, cy, wheelR);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
      innerShadow.addColorStop(1, 'rgba(0,0,0,0.38)');
      ctx.fillStyle = innerShadow;
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();

      // 5. Gold Inner Bezel Ring + 10 Physical Brass Rim Pegs (that strike the pointer!)
      ctx.strokeStyle = '#f3d48c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR, 0, TWO_PI);
      ctx.stroke();

      for (let i = 0; i < this.slots.length; i++) {
        const a = this.angle + i * this.sliceAngle;
        const px = cx + Math.cos(a) * (wheelR - W * 0.008);
        const py = cy + Math.sin(a) * (wheelR - W * 0.008);
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 4;
        const pg = ctx.createRadialGradient(px - 1.5, py - 1.5, 0.5, px, py, W * 0.011);
        pg.addColorStop(0, '#fffdf2');
        pg.addColorStop(0.55, '#f2c86e');
        pg.addColorStop(1, '#8c5714');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, W * 0.0105, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // 6. Jeweled Center Hub Medallion (Snow Globe Jewel + Champagne Ring)
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
      ctx.shadowBlur = 18;
      const hubRim = ctx.createLinearGradient(cx - hubR, cy - hubR, cx + hubR, cy + hubR);
      hubRim.addColorStop(0, '#fff7dc');
      hubRim.addColorStop(0.45, '#deb058');
      hubRim.addColorStop(1, '#825014');
      ctx.fillStyle = hubRim;
      ctx.beginPath();
      ctx.arc(cx, cy, hubR, 0, TWO_PI);
      ctx.fill();
      ctx.restore();

      // Crystal Snow Globe artwork clipped cleanly inside the center medallion!
      const globeImg = this.images['./assets/login-emblem.jpg'];
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, hubR - W * 0.012, 0, TWO_PI);
      ctx.fillStyle = '#09141d';
      ctx.fill();
      if (globeImg && globeImg.complete && globeImg.naturalWidth > 0) {
        ctx.save();
        ctx.clip();
        const rIn = hubR - W * 0.012;
        ctx.drawImage(globeImg, cx - rIn * 1.18, cy - rIn * 1.18, rIn * 2.36, rIn * 2.36);
        ctx.restore();
      }
      // Subtle translucent crimson-gold "开启" sheen badge in hub
      const hubGlass = ctx.createRadialGradient(cx, cy - hubR * 0.25, 2, cx, cy, hubR);
      hubGlass.addColorStop(0, 'rgba(255, 248, 224, 0.24)');
      hubGlass.addColorStop(1, 'rgba(8, 12, 22, 0.56)');
      ctx.fillStyle = hubGlass;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 245, 212, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.max(13, Math.round(W * 0.038))}px "Noto Serif SC", "Songti SC", Georgia, serif`;
      ctx.fillStyle = '#fff9e6';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 8;
      ctx.fillText(this.spinning ? '开奖中' : '开启', cx, cy + 1);
      ctx.restore();

      // 7. Render Rim Peg Sparks
      for (let i = 0; i < this.pegSparks.length; i++) {
        const sp = this.pegSparks[i];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // 8. Ornate Top 12-O'Clock Ruby & Gold Mechanical Pointer Clapper (with live spring bounce!)
      const pivotX = cx;
      const pivotY = cy - bezelR + W * 0.004;
      const pLen = W * 0.112;
      const pHalfW = W * 0.036;

      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(this.pointerAngle);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;

      // Sculpted Gold Pointer Arrow Blade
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
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Crimson Ruby Jewel inset at the pointer crown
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
