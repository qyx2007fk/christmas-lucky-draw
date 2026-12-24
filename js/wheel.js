/* ==========================================================================
   NOËL ATELIER · High-DPI Gilded Solstice Wheel with Peg Clapper Physics
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  class GildedWheel {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.prizes = [];
      this.rotation = 0; // Radians; pointer is at -PI/2 (12 o'clock)
      this.spinning = false;
      this.bulbPhase = 0;
      this.clapperAngle = 0;
      this.clapperVel = 0;
      this.lastPegIndex = -1;
      this.highlightIndex = -1;

      this.animLoop();
    }

    setPrizes(prizes) {
      const sameOrder =
        prizes.length === this.prizes.length &&
        prizes.every((p, i) => this.prizes[i] && p.id === this.prizes[i].id);
      this.prizes = prizes.slice();
      if (!sameOrder) {
        this.highlightIndex = -1;
      }
      this.draw();
    }

    // Spin smoothly and land cleanly inside targetIndex sector
    spinTo(targetIndex, onComplete) {
      if (this.spinning || this.prizes.length === 0) return;
      this.spinning = true;
      this.highlightIndex = -1;

      const count = this.prizes.length;
      const slice = (Math.PI * 2) / count;
      const startRot = this.rotation;

      // Pointer sits at top (-PI/2). Sector i spans [rot + i*slice, rot + (i+1)*slice].
      // To place sector targetIndex under -PI/2 with a slight natural inner offset:
      const innerOffset = (0.22 + Math.random() * 0.56) * slice;
      const desiredAngleMod = ((-Math.PI / 2) - (targetIndex * slice + innerOffset)) % (Math.PI * 2);
      const currentMod = startRot % (Math.PI * 2);
      let delta = desiredAngleMod - currentMod;
      while (delta <= 0) delta += Math.PI * 2;

      const fullSpins = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
      const totalDelta = fullSpins + delta;
      const duration = 5200;
      const startTime = performance.now();

      this.lastPegIndex = this.getPegIndex(startRot);

      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);

        // Quintic ease-out with subtle tension finish
        const ease = 1 - Math.pow(1 - t, 4.6);
        const prevRot = this.rotation;
        this.rotation = startRot + totalDelta * ease;

        // Detect brass peg crossing at 12 o'clock for physical clapper tick + audio
        const pegIdx = this.getPegIndex(this.rotation);
        if (pegIdx !== this.lastPegIndex) {
          this.lastPegIndex = pegIdx;
          const angularSpeed = Math.abs(this.rotation - prevRot);
          const speedRatio = Math.min(1, angularSpeed * 5.5);
          this.clapperVel = -0.34 - speedRatio * 0.25;
          if (Noel.audio) {
            Noel.audio.playPegTick(speedRatio);
          }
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
      // Gentle bulb chase (faster during spin)
      this.bulbPhase += this.spinning ? 0.22 : 0.032;

      // Spring-damper physics for top brass pointer clapper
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
      const outerR = size * 0.46;
      const wheelR = size * 0.398;

      ctx.clearRect(0, 0, size, size);

      // 1. Outer Velvet Shadow & Brushed Gold Bezel
      ctx.save();
      const bezelGrad = ctx.createRadialGradient(cx, cy - outerR * 0.35, outerR * 0.2, cx, cy, outerR);
      bezelGrad.addColorStop(0, '#fff2c2');
      bezelGrad.addColorStop(0.55, '#d9a44a');
      bezelGrad.addColorStop(0.86, '#8f5d1a');
      bezelGrad.addColorStop(1, '#58340b');

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      // Inner dark recessed channel for marquee bulbs
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 11, 0, Math.PI * 2);
      ctx.fillStyle = '#0c1f2e';
      ctx.fill();

      // Inner gold ring frame
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR + 7, 0, Math.PI * 2);
      ctx.strokeStyle = '#f5d285';
      ctx.lineWidth = 4;
      ctx.stroke();

      // 2. Chasing Perimeter Holiday Bulbs (24 bulbs)
      const bulbCount = 24;
      const bulbRingR = (outerR - 11 + wheelR + 7) / 2;
      const activeOffset = Math.floor(this.bulbPhase);
      for (let i = 0; i < bulbCount; i++) {
        const angle = (i / bulbCount) * Math.PI * 2 - Math.PI / 2;
        const bx = cx + Math.cos(angle) * bulbRingR;
        const by = cy + Math.sin(angle) * bulbRingR;
        const lit = (i + activeOffset) % 2 === 0;
        const colorType = i % 3;

        ctx.save();
        let bulbColor = '#ffd875';
        let glowColor = 'rgba(255, 216, 117, 0.9)';
        if (colorType === 1) {
          bulbColor = '#ff6b7f';
          glowColor = 'rgba(255, 90, 114, 0.85)';
        } else if (colorType === 2) {
          bulbColor = '#66e6b8';
          glowColor = 'rgba(102, 230, 184, 0.82)';
        }

        if (lit) {
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 16;
          ctx.fillStyle = '#fffdf2';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        }
        ctx.beginPath();
        ctx.arc(bx, by, lit ? 7.5 : 5.5, 0, Math.PI * 2);
        ctx.fill();

        if (lit) {
          ctx.strokeStyle = bulbColor;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Rotating Prize Sectors
      const prizes = this.prizes;
      const count = Math.max(1, prizes.length);
      const slice = (Math.PI * 2) / count;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.rotation);

      for (let i = 0; i < count; i++) {
        const prize = prizes[i] || { emoji: '🎁', name: '圣诞礼遇', tier: 'N' };
        const startA = i * slice;
        const endA = startA + slice;
        const midA = startA + slice / 2;

        const tierInfo = (Noel.TIERS && Noel.TIERS[prize.tier]) || {
          wheelBg: ['#173652', '#10273e'],
          accent: '#8fc5eb'
        };

        // Alternate subtle tone variation so neighboring same-tier slices stay distinct
        const alt = i % 2 === 0;
        const grad = ctx.createRadialGradient(0, 0, 34, 0, 0, wheelR);
        if (this.highlightIndex === i) {
          grad.addColorStop(0, '#fff2bc');
          grad.addColorStop(0.35, '#d69732');
          grad.addColorStop(1, '#7a480d');
        } else {
          grad.addColorStop(0, alt ? tierInfo.wheelBg[0] : tierInfo.wheelBg[1]);
          grad.addColorStop(1, alt ? tierInfo.wheelBg[1] : '#091826');
        }

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR, startA, endA);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate gold inner arc shimmer on SSR / SR sectors
        if (prize.tier === 'SSR' || prize.tier === 'SR') {
          ctx.beginPath();
          ctx.arc(0, 0, wheelR - 14, startA + 0.03, endA - 0.03);
          ctx.strokeStyle = prize.tier === 'SSR' ? 'rgba(255, 224, 128, 0.72)' : 'rgba(255, 138, 156, 0.55)';
          ctx.lineWidth = 4;
          ctx.stroke();
        }

        // Crisp radial gold divider line
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(startA) * wheelR, Math.sin(startA) * wheelR);
        ctx.strokeStyle = 'rgba(243, 206, 124, 0.6)';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Sector Content (Emoji + Prize Label cleanly framed between outer rim & center collar)
        ctx.save();
        ctx.rotate(midA);

        const compact = count > 10;
        const emojiSize = compact ? 26 : count > 7 ? 34 : 38;
        const fontSize = compact ? 16 : count > 7 ? 20 : 22;

        // Subtle tier indicator dot near outer rim
        ctx.fillStyle = tierInfo.accent;
        ctx.beginPath();
        ctx.arc(wheelR * 0.94, 0, compact ? 3.5 : 4.2, 0, Math.PI * 2);
        ctx.fill();

        // Emoji near outer rim
        ctx.font = `${emojiSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(prize.emoji || '🎁', wheelR * 0.84, 0);

        // Label cleanly oriented radially inward with guaranteed clearance from center hub
        let label = prize.name || '惊喜礼遇';
        const maxChars = compact ? 6 : 9;
        if (label.length > maxChars) label = label.slice(0, maxChars - 1) + '…';

        const textOuterX = wheelR * 0.725;
        const hubClearanceR = 104;
        const maxTextWidth = Math.max(80, textOuterX - hubClearanceR);

        ctx.font = `700 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = this.highlightIndex === i ? '#1f1202' : '#fff8e8';
        ctx.shadowColor = this.highlightIndex === i ? 'transparent' : 'rgba(0, 0, 0, 0.72)';
        ctx.shadowBlur = 5;
        ctx.textAlign = 'right';
        ctx.fillText(label, textOuterX, 0, maxTextWidth);

        ctx.restore();
      }

      // Brass rim pegs at every sector boundary
      for (let i = 0; i < count; i++) {
        const a = i * slice;
        const px = Math.cos(a) * (wheelR - 5);
        const py = Math.sin(a) * (wheelR - 5);
        ctx.beginPath();
        ctx.arc(px, py, 6.2, 0, Math.PI * 2);
        const pegGrad = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 6.5);
        pegGrad.addColorStop(0, '#fff7d4');
        pegGrad.addColorStop(1, '#9e681c');
        ctx.fillStyle = pegGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Center decorative brass collar
      const hubGrad = ctx.createRadialGradient(0, 0, 18, 0, 0, 84);
      hubGrad.addColorStop(0, '#ffe8a3');
      hubGrad.addColorStop(0.75, '#c6892f');
      hubGrad.addColorStop(1, '#6f430d');
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fillStyle = hubGrad;
      ctx.fill();
      ctx.strokeStyle = '#fff2c4';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.restore();

      // 4. Top Spring-Loaded Brass Pointer & Holly Crown (12 o'clock)
      ctx.save();
      ctx.translate(cx, cy - outerR + 18);
      ctx.rotate(this.clapperAngle);

      // Pointer shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;

      // Pointer blade
      const ptrGrad = ctx.createLinearGradient(-22, 0, 22, 74);
      ptrGrad.addColorStop(0, '#fff4c8');
      ptrGrad.addColorStop(0.5, '#e8b658');
      ptrGrad.addColorStop(1, '#9a6116');

      ctx.beginPath();
      ctx.moveTo(0, 74);
      ctx.lineTo(-22, 10);
      ctx.quadraticCurveTo(0, -14, 22, 10);
      ctx.closePath();
      ctx.fillStyle = ptrGrad;
      ctx.fill();
      ctx.strokeStyle = '#fff7d8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Crimson ruby jewel inside pointer pivot
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 14, 11, 0, Math.PI * 2);
      const rubyGrad = ctx.createRadialGradient(-3, 11, 2, 0, 14, 11);
      rubyGrad.addColorStop(0, '#ff9aa8');
      rubyGrad.addColorStop(0.5, '#cf2036');
      rubyGrad.addColorStop(1, '#6c0815');
      ctx.fillStyle = rubyGrad;
      ctx.fill();
      ctx.strokeStyle = '#ffe59c';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }
  }

  Noel.GildedWheel = GildedWheel;
})(window);
