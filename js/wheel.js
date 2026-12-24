/* ==========================================================================
   MAISON NOËL · Haute-Joaillerie Celestial Wheel
   Embeds bespoke Nano Banana luxury prize portraits inside brass-framed sectors
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  class GildedWheel {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.prizes = [];
      this.imageCache = {};
      this.rotation = 0;
      this.spinning = false;
      this.bulbPhase = 0;
      this.clapperAngle = 0;
      this.clapperVel = 0;
      this.lastPegIndex = -1;
      this.highlightIndex = -1;

      this.animLoop();
    }

    preloadImages(prizes) {
      prizes.forEach((p) => {
        if (!p.image || this.imageCache[p.image]) return;
        const img = new Image();
        img.src = p.image;
        this.imageCache[p.image] = img;
      });
    }

    setPrizes(prizes) {
      const sameOrder =
        prizes.length === this.prizes.length &&
        prizes.every((p, i) => this.prizes[i] && p.id === this.prizes[i].id);
      this.prizes = prizes.slice();
      this.preloadImages(this.prizes);
      if (!sameOrder) {
        this.highlightIndex = -1;
      }
      this.draw();
    }

    spinTo(targetIndex, onComplete) {
      if (this.spinning || this.prizes.length === 0) return;
      this.spinning = true;
      this.highlightIndex = -1;

      const count = this.prizes.length;
      const slice = (Math.PI * 2) / count;
      const startRot = this.rotation;

      const innerOffset = (0.24 + Math.random() * 0.52) * slice;
      const desiredAngleMod = ((-Math.PI / 2) - (targetIndex * slice + innerOffset)) % (Math.PI * 2);
      const currentMod = startRot % (Math.PI * 2);
      let delta = desiredAngleMod - currentMod;
      while (delta <= 0) delta += Math.PI * 2;

      const fullSpins = (6 + Math.floor(Math.random() * 2)) * Math.PI * 2;
      const totalDelta = fullSpins + delta;
      const duration = 5400;
      const startTime = performance.now();

      this.lastPegIndex = this.getPegIndex(startRot);

      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const ease = 1 - Math.pow(1 - t, 4.7);
        const prevRot = this.rotation;
        this.rotation = startRot + totalDelta * ease;

        const pegIdx = this.getPegIndex(this.rotation);
        if (pegIdx !== this.lastPegIndex) {
          this.lastPegIndex = pegIdx;
          const angularSpeed = Math.abs(this.rotation - prevRot);
          const speedRatio = Math.min(1, angularSpeed * 5.5);
          this.clapperVel = -0.32 - speedRatio * 0.24;
          if (Noel.audio) Noel.audio.playPegTick(speedRatio);
        }

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          this.rotation = startRot + totalDelta;
          this.spinning = false;
          this.highlightIndex = targetIndex;
          if (typeof onComplete === 'function') onComplete();
        }
      };

      requestAnimationFrame(step);
    }

    getPegIndex(rot) {
      const count = Math.max(1, this.prizes.length);
      const slice = (Math.PI * 2) / count;
      const normalized = (((-Math.PI / 2 - rot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      return Math.floor(normalized / slice);
    }

    animLoop() {
      this.bulbPhase += this.spinning ? 0.24 : 0.028;
      const stiffness = 0.24;
      const damping = 0.72;
      this.clapperVel += -this.clapperAngle * stiffness;
      this.clapperVel *= damping;
      this.clapperAngle += this.clapperVel;

      this.draw();
      requestAnimationFrame(() => this.animLoop());
    }

    draw() {
      const ctx = this.ctx;
      const size = this.canvas.width;
      const cx = size / 2;
      const cy = size / 2;
      const outerR = size * 0.465;
      const wheelR = size * 0.408;

      ctx.clearRect(0, 0, size, size);

      // 1. Ornate Champagne-Gold Filigree Outer Frame
      ctx.save();
      const bezelGrad = ctx.createRadialGradient(cx, cy - outerR * 0.35, outerR * 0.15, cx, cy, outerR);
      bezelGrad.addColorStop(0, '#fff4cf');
      bezelGrad.addColorStop(0.52, '#d8a64f');
      bezelGrad.addColorStop(0.84, '#8d5d1a');
      bezelGrad.addColorStop(1, '#4c2c08');

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      // Deep velvet recessed bulb track
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 10, 0, Math.PI * 2);
      ctx.fillStyle = '#08171b';
      ctx.fill();

      // Delicate inner hairline gold trim
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR + 6, 0, Math.PI * 2);
      ctx.strokeStyle = '#f4d389';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // 2. Warm Candlelight Pearl Bulbs (24 alternating champagne & ruby pearls)
      const bulbCount = 24;
      const bulbRingR = (outerR - 10 + wheelR + 6) / 2;
      const activeOffset = Math.floor(this.bulbPhase);
      for (let i = 0; i < bulbCount; i++) {
        const angle = (i / bulbCount) * Math.PI * 2 - Math.PI / 2;
        const bx = cx + Math.cos(angle) * bulbRingR;
        const by = cy + Math.sin(angle) * bulbRingR;
        const lit = (i + activeOffset) % 2 === 0;
        const isRuby = i % 4 === 2;

        ctx.save();
        if (lit) {
          ctx.shadowColor = isRuby ? 'rgba(235, 86, 106, 0.85)' : 'rgba(255, 224, 140, 0.92)';
          ctx.shadowBlur = 15;
          ctx.fillStyle = isRuby ? '#ffd7de' : '#fffdf2';
        } else {
          ctx.fillStyle = 'rgba(244, 211, 137, 0.2)';
        }
        ctx.beginPath();
        ctx.arc(bx, by, lit ? 6.8 : 4.8, 0, Math.PI * 2);
        ctx.fill();

        if (lit) {
          ctx.strokeStyle = isRuby ? '#e34b60' : '#f4c767';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Rotating Luxury Velvet Sectors with Framed Nano Banana Portraits
      const prizes = this.prizes;
      const count = Math.max(1, prizes.length);
      const slice = (Math.PI * 2) / count;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.rotation);

      for (let i = 0; i < count; i++) {
        const prize = prizes[i] || { name: '圣诞礼遇', tier: 'N' };
        const startA = i * slice;
        const endA = startA + slice;
        const midA = startA + slice / 2;
        const tierInfo = (Noel.TIERS && Noel.TIERS[prize.tier]) || {
          wheelBg: ['#143844', '#0a1e26'],
          accent: '#f4d389'
        };

        const grad = ctx.createRadialGradient(0, 0, 50, 0, 0, wheelR);
        if (this.highlightIndex === i) {
          grad.addColorStop(0, '#fff3c4');
          grad.addColorStop(0.4, '#d99e3b');
          grad.addColorStop(1, '#6f420c');
        } else {
          const alt = i % 2 === 0;
          grad.addColorStop(0, alt ? tierInfo.wheelBg[0] : tierInfo.wheelBg[1]);
          grad.addColorStop(1, alt ? tierInfo.wheelBg[1] : '#071419');
        }

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR, startA, endA);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Outer luxury arc filigree for SSR / SR
        if (prize.tier === 'SSR' || prize.tier === 'SR') {
          ctx.beginPath();
          ctx.arc(0, 0, wheelR - 10, startA + 0.035, endA - 0.035);
          ctx.strokeStyle = prize.tier === 'SSR' ? 'rgba(255, 224, 134, 0.82)' : 'rgba(242, 120, 139, 0.65)';
          ctx.lineWidth = 3.5;
          ctx.stroke();
        }

        // Gold sector divider line
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(startA) * wheelR, Math.sin(startA) * wheelR);
        ctx.strokeStyle = 'rgba(244, 211, 137, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Sector Artwork Portrait + Typography
        ctx.save();
        ctx.rotate(midA);

        const imgR = count <= 8 ? 38 : 28;
        const imgCenterX = wheelR * 0.81;
        const img = prize.image ? this.imageCache[prize.image] : null;

        // Circular gold-framed portrait medallion
        ctx.save();
        ctx.beginPath();
        ctx.arc(imgCenterX, 0, imgR, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#071318';
        ctx.fill();

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.clip();
          // Rotate upright relative to outer tangent for graceful visual appeal
          ctx.translate(imgCenterX, 0);
          ctx.rotate(Math.PI / 2);
          ctx.drawImage(img, -imgR, -imgR, imgR * 2, imgR * 2);
          ctx.restore();
        }

        ctx.strokeStyle = prize.tier === 'SSR' ? '#ffe28f' : 'rgba(244, 211, 137, 0.82)';
        ctx.lineWidth = prize.tier === 'SSR' ? 3 : 2;
        ctx.stroke();
        ctx.restore();

        // Prize Name cleanly placed between portrait medallion & center hub
        const textOuterX = imgCenterX - imgR - 14;
        const hubClearance = 104;
        const maxTextWidth = Math.max(70, textOuterX - hubClearance);
        let label = prize.name || '圣诞臻礼';
        if (label.length > 11) label = label.slice(0, 10) + '…';

        ctx.font = `600 ${count > 8 ? 16 : 19}px "Songti SC", "STSong", "PingFang SC", "Microsoft YaHei", serif`;
        ctx.fillStyle = this.highlightIndex === i ? '#1e1002' : '#fcf5e5';
        ctx.shadowColor = this.highlightIndex === i ? 'transparent' : 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 6;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, textOuterX, 0, maxTextWidth);

        ctx.restore();
      }

      // Brass perimeter pegs
      for (let i = 0; i < count; i++) {
        const a = i * slice;
        const px = Math.cos(a) * (wheelR - 5);
        const py = Math.sin(a) * (wheelR - 5);
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        const pegGrad = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 5.8);
        pegGrad.addColorStop(0, '#fff7d4');
        pegGrad.addColorStop(1, '#9b641a');
        ctx.fillStyle = pegGrad;
        ctx.fill();
      }

      // Inner ornamental star-compass gold collar
      const hubGrad = ctx.createRadialGradient(0, 0, 18, 0, 0, 84);
      hubGrad.addColorStop(0, '#fff0be');
      hubGrad.addColorStop(0.7, '#c78c31');
      hubGrad.addColorStop(1, '#683d0b');
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fillStyle = hubGrad;
      ctx.fill();
      ctx.strokeStyle = '#fff5d1';
      ctx.lineWidth = 2.8;
      ctx.stroke();

      ctx.restore();

      // 4. Top Articulated Champagne-Gold & Ruby Pointer
      ctx.save();
      ctx.translate(cx, cy - outerR + 18);
      ctx.rotate(this.clapperAngle);

      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;

      const ptrGrad = ctx.createLinearGradient(-20, 0, 20, 74);
      ptrGrad.addColorStop(0, '#fff5cc');
      ptrGrad.addColorStop(0.5, '#e7b556');
      ptrGrad.addColorStop(1, '#925b14');

      ctx.beginPath();
      ctx.moveTo(0, 72);
      ctx.lineTo(-20, 12);
      ctx.quadraticCurveTo(0, -14, 20, 12);
      ctx.closePath();
      ctx.fillStyle = ptrGrad;
      ctx.fill();
      ctx.strokeStyle = '#fff8dc';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Ruby cabochon pivot
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 14, 10, 0, Math.PI * 2);
      const rubyGrad = ctx.createRadialGradient(-3, 11, 2, 0, 14, 10);
      rubyGrad.addColorStop(0, '#ffa3b0');
      rubyGrad.addColorStop(0.55, '#b8182d');
      rubyGrad.addColorStop(1, '#5d0611');
      ctx.fillStyle = rubyGrad;
      ctx.fill();
      ctx.strokeStyle = '#ffe59c';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }
  }

  Noel.GildedWheel = GildedWheel;
})(window);
