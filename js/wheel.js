/* ==========================================================================
   MAISON NOËL · Haute-Joaillerie Celestial Wheel with Comet Arc & Peg Sparks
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
      this.angularSpeed = 0;
      this.spinning = false;
      this.bulbPhase = 0;
      this.clapperAngle = 0;
      this.clapperVel = 0;
      this.lastPegIndex = -1;
      this.highlightIndex = -1;
      this.pegSparks = [];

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
      if (!sameOrder) this.highlightIndex = -1;
      this.draw();
    }

    spawnPegSparks(intensity) {
      const size = this.canvas.width;
      const cx = size / 2;
      const topY = size * 0.075;
      const count = 4 + Math.floor(intensity * 7);
      for (let i = 0; i < count; i++) {
        this.pegSparks.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: topY + 26 + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * (6 + intensity * 6),
          vy: -1.5 - Math.random() * 5,
          life: 1,
          size: 2.2 + Math.random() * 3
        });
      }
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

      const fullSpins = (7 + Math.floor(Math.random() * 2)) * Math.PI * 2;
      const totalDelta = fullSpins + delta;
      const duration = 5600;
      const startTime = performance.now();

      this.lastPegIndex = this.getPegIndex(startRot);

      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const ease = 1 - Math.pow(1 - t, 4.8);
        const prevRot = this.rotation;
        this.rotation = startRot + totalDelta * ease;
        this.angularSpeed = Math.abs(this.rotation - prevRot);

        const pegIdx = this.getPegIndex(this.rotation);
        if (pegIdx !== this.lastPegIndex) {
          this.lastPegIndex = pegIdx;
          const speedRatio = Math.min(1, this.angularSpeed * 5.2);
          this.clapperVel = -0.34 - speedRatio * 0.28;
          this.spawnPegSparks(speedRatio);
          if (Noel.audio) Noel.audio.playPegTick(speedRatio);
        }

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          this.rotation = startRot + totalDelta;
          this.angularSpeed = 0;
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
      this.bulbPhase += this.spinning ? 0.28 : 0.03;
      this.clapperVel += -this.clapperAngle * 0.24;
      this.clapperVel *= 0.72;
      this.clapperAngle += this.clapperVel;

      for (let i = this.pegSparks.length - 1; i >= 0; i--) {
        const s = this.pegSparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.26;
        s.life -= 0.045;
        if (s.life <= 0) this.pegSparks.splice(i, 1);
      }

      this.draw();
      requestAnimationFrame(() => this.animLoop());
    }

    draw() {
      const ctx = this.ctx;
      const size = this.canvas.width;
      const cx = size / 2;
      const cy = size / 2;
      const outerR = size * 0.452;
      const wheelR = size * 0.398;

      ctx.clearRect(0, 0, size, size);

      // 0. Dynamic Glowing Golden Comet Arc Trail during high-speed spin!
      if (this.spinning && this.angularSpeed > 0.005) {
        const intensity = Math.min(1, this.angularSpeed * 5.5);
        ctx.save();
        ctx.translate(cx, cy);
        const cometHead = this.rotation * 1.4 - Math.PI / 2;
        const arcLen = 0.7 + intensity * 1.6;
        for (let k = 0; k < 2; k++) {
          const offset = k * Math.PI;
          ctx.beginPath();
          ctx.arc(0, 0, outerR + 12, cometHead + offset - arcLen, cometHead + offset);
          ctx.strokeStyle = `rgba(255, 224, 134, ${0.75 * intensity})`;
          ctx.lineWidth = 6 * intensity + 2;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#ffd56b';
          ctx.shadowBlur = 24;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 1. Ornate Champagne-Gold Filigree Outer Bezel
      ctx.save();
      const bezelGrad = ctx.createRadialGradient(cx, cy - outerR * 0.35, outerR * 0.15, cx, cy, outerR);
      bezelGrad.addColorStop(0, '#fff5d4');
      bezelGrad.addColorStop(0.52, '#d8a64f');
      bezelGrad.addColorStop(0.84, '#8b5b18');
      bezelGrad.addColorStop(1, '#472806');

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 10, 0, Math.PI * 2);
      ctx.fillStyle = '#071519';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, wheelR + 6, 0, Math.PI * 2);
      ctx.strokeStyle = '#f6d68e';
      ctx.lineWidth = 3;
      ctx.stroke();

      // 2. Chasing Champagne & Ruby Pearl Lights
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
          ctx.shadowColor = isRuby ? 'rgba(235, 86, 106, 0.9)' : 'rgba(255, 224, 140, 0.95)';
          ctx.shadowBlur = 16;
          ctx.fillStyle = isRuby ? '#ffd7de' : '#fffdf4';
        } else {
          ctx.fillStyle = 'rgba(244, 211, 137, 0.18)';
        }
        ctx.beginPath();
        ctx.arc(bx, by, lit ? 6.5 : 4.5, 0, Math.PI * 2);
        ctx.fill();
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
          grad.addColorStop(0, '#fff4c8');
          grad.addColorStop(0.4, '#dca03c');
          grad.addColorStop(1, '#6f420c');
        } else {
          const alt = i % 2 === 0;
          grad.addColorStop(0, alt ? tierInfo.wheelBg[0] : tierInfo.wheelBg[1]);
          grad.addColorStop(1, alt ? tierInfo.wheelBg[1] : '#061217');
        }

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR, startA, endA);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        if (prize.tier === 'SSR' || prize.tier === 'SR') {
          ctx.beginPath();
          ctx.arc(0, 0, wheelR - 10, startA + 0.035, endA - 0.035);
          ctx.strokeStyle = prize.tier === 'SSR' ? 'rgba(255, 226, 138, 0.85)' : 'rgba(242, 120, 139, 0.65)';
          ctx.lineWidth = 3.5;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(startA) * wheelR, Math.sin(startA) * wheelR);
        ctx.strokeStyle = 'rgba(244, 211, 137, 0.52)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.rotate(midA);

        const imgR = count <= 8 ? 38 : 28;
        const imgCenterX = wheelR * 0.81;
        const img = prize.image ? this.imageCache[prize.image] : null;

        ctx.save();
        ctx.beginPath();
        ctx.arc(imgCenterX, 0, imgR, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#071318';
        ctx.fill();

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.clip();
          ctx.translate(imgCenterX, 0);
          ctx.rotate(Math.PI / 2);
          ctx.drawImage(img, -imgR, -imgR, imgR * 2, imgR * 2);
          ctx.restore();
        }

        ctx.strokeStyle = prize.tier === 'SSR' ? '#ffe594' : 'rgba(244, 211, 137, 0.84)';
        ctx.lineWidth = prize.tier === 'SSR' ? 3 : 2;
        ctx.stroke();
        ctx.restore();

        const textOuterX = imgCenterX - imgR - 13;
        const hubClearance = 102;
        const maxTextWidth = Math.max(72, textOuterX - hubClearance);
        let label = prize.name || '圣诞臻礼';
        if (label.length > 11) label = label.slice(0, 10) + '…';

        ctx.font = `600 ${count > 8 ? 16 : 19}px "Songti SC", "STSong", "PingFang SC", "Microsoft YaHei", serif`;
        ctx.fillStyle = this.highlightIndex === i ? '#1e1002' : '#fcf5e5';
        ctx.shadowColor = this.highlightIndex === i ? 'transparent' : 'rgba(0, 0, 0, 0.88)';
        ctx.shadowBlur = 6;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, textOuterX, 0, maxTextWidth);

        ctx.restore();
      }

      // Brass rim pegs
      for (let i = 0; i < count; i++) {
        const a = i * slice;
        const px = Math.cos(a) * (wheelR - 5);
        const py = Math.sin(a) * (wheelR - 5);
        ctx.beginPath();
        ctx.arc(px, py, 5.4, 0, Math.PI * 2);
        const pegGrad = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 5.8);
        pegGrad.addColorStop(0, '#fff7d4');
        pegGrad.addColorStop(1, '#9b641a');
        ctx.fillStyle = pegGrad;
        ctx.fill();
      }

      // Center brass medallion collar
      const hubGrad = ctx.createRadialGradient(0, 0, 18, 0, 0, 82);
      hubGrad.addColorStop(0, '#fff0be');
      hubGrad.addColorStop(0.7, '#c78c31');
      hubGrad.addColorStop(1, '#683d0b');
      ctx.beginPath();
      ctx.arc(0, 0, 80, 0, Math.PI * 2);
      ctx.fillStyle = hubGrad;
      ctx.fill();
      ctx.strokeStyle = '#fff5d1';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.restore();

      // 4. Peg Impact Sparks flying off the top pointer!
      for (let i = 0; i < this.pegSparks.length; i++) {
        const s = this.pegSparks[i];
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = '#fff1b8';
        ctx.shadowColor = '#ffd56b';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Top Articulated Gold & Ruby Pointer
      ctx.save();
      ctx.translate(cx, cy - outerR + 18);
      ctx.rotate(this.clapperAngle);

      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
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
