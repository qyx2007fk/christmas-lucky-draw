/* ==========================================================================
   MAISON NOËL · Genshin Impact-Style Fullscreen Wish Meteor Cutscene Engine
   60fps Canvas Cinema:
   Act 1: Cosmic Starfield Warp & Swirling Snow-Cloud Vortex
   Act 2: Arcing Shooting Star + Dramatic Mid-Flight Rarity Ignition (Blue -> Purple SR / Blinding Gold SSR!)
   Act 3: Horizon Impact Supernova + Volumetric Radial God-Ray Beams
   Act 4: Celestial Starburst Silhouette-to-Portrait Reveal!
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const RARITY_PALETTES = {
    SSR: {
      core: '#fffdf2',
      glow: '#ffd659',
      mid: '#f49b24',
      trail: '#ffcf54',
      beam: 'rgba(255, 224, 128, 0.44)',
      tag: '★ 圣夜奇迹 · 出金降临 ★'
    },
    SR: {
      core: '#fff2ff',
      glow: '#e26eff',
      mid: '#c43898',
      trail: '#d95eff',
      beam: 'rgba(226, 110, 255, 0.38)',
      tag: '✦ 鎏金臻礼 · 紫芒星坠 ✦'
    },
    R: {
      core: '#f2ffff',
      glow: '#54e6c8',
      mid: '#209c8c',
      trail: '#58e8cb',
      beam: 'rgba(92, 232, 200, 0.34)',
      tag: '✦ 暖冬珍藏 · 极光星落 ✦'
    },
    N: {
      core: '#f5fbff',
      glow: '#78c2ff',
      mid: '#2c76c8',
      trail: '#72beff',
      beam: 'rgba(120, 194, 255, 0.32)',
      tag: '✦ 平安礼遇 · 星辉降落 ✦'
    }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

  class WishCinemaEngine {
    constructor(overlayEl, canvasEl, skipBtnEl) {
      this.overlay = overlayEl;
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext('2d');
      this.skipBtn = skipBtnEl;

      this.running = false;
      this.rafId = null;
      this.onFinish = null;
      this.tier = 'N';
      this.prizeImg = null;
      this.record = null;
      this.startTime = 0;
      this.duration = 4500;
      this.ignitedSoundPlayed = false;
      this.impactSoundPlayed = false;

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.warpStars = [];
      this.tailParticles = [];
      this.burstShards = [];
      this.lightningBolts = [];

      this.skipBtn.addEventListener('click', () => this.finish());
      window.addEventListener('resize', () => {
        if (this.running) this.resize();
      });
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
      this.warpStars = [];
      for (let i = 0; i < 230; i++) {
        this.warpStars.push({
          x: (Math.random() - 0.5) * 2.2,
          y: (Math.random() - 0.5) * 2.2,
          z: 0.1 + Math.random() * 1.4,
          size: 0.8 + Math.random() * 2.1,
          warm: Math.random() > 0.65
        });
      }
      this.tailParticles = [];
      this.burstShards = [];
      this.lightningBolts = [];
    }

    play(record, onComplete) {
      if (this.running) return;
      this.running = true;
      this.record = record;
      this.tier = (record && record.tier) || 'N';
      this.onFinish = onComplete;
      this.ignitedSoundPlayed = false;
      this.impactSoundPlayed = false;

      // Preload prize artwork for Act 4 silhouette-to-portrait starburst climax
      this.prizeImg = new Image();
      this.prizeImg.src = (record && record.prizeImage) || './assets/prize-ssr.jpg';

      this.resize();
      this.seedEntities();

      this.overlay.hidden = false;
      this.overlay.classList.add('is-active');
      this.startTime = performance.now();

      // Act 1 Cosmic Warp Audio Swell!
      if (Noel.audio && Noel.audio.playWishWarpStart) {
        Noel.audio.playWishWarpStart();
      }

      const tick = (now) => {
        if (!this.running) return;
        const elapsed = now - this.startTime;
        const t = clamp(elapsed / this.duration, 0, 1);

        this.renderFrame(elapsed, t);

        if (t >= 1) {
          this.finish();
        } else {
          this.rafId = requestAnimationFrame(tick);
        }
      };

      this.rafId = requestAnimationFrame(tick);
    }

    finish() {
      if (!this.running) return;
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.overlay.classList.remove('is-active');
      this.overlay.hidden = true;
      const cb = this.onFinish;
      this.onFinish = null;
      if (typeof cb === 'function') cb();
    }

    // Bezier meteor flight path from top-left starry sky arcing dramatically to lower-right horizon
    getMeteorPos(u) {
      const w = this.width;
      const h = this.height;
      const p0 = { x: w * 0.08, y: h * 0.11 };
      const p1 = { x: w * 0.56, y: h * 0.16 };
      const p2 = { x: w * 0.78, y: h * 0.72 };
      const inv = 1 - u;
      return {
        x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
        y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y
      };
    }

    drawStar4(ctx, x, y, outerR, innerR, rot = 0, color = '#ffffff') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    renderFrame(elapsed, globalT) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = w / 2;
      const cy = h / 2;

      const bluePal = RARITY_PALETTES.N;
      const finalPal = RARITY_PALETTES[this.tier] || RARITY_PALETTES.N;
      const isHighRarity = this.tier === 'SSR' || this.tier === 'SR';

      // Timeline anchors (ms):
      // 0..1050:   Act 1 - Cosmic Starfield Warp
      // 1050..2750: Act 2 - Arcing Meteor Descent (Ignition color-shift at 1780ms!)
      // 2750..3450: Act 3 - Supernova Impact Flash & Volumetric Light Beams
      // 3450..4500: Act 4 - Starburst Crest & Prize Portrait Silhouette Reveal

      // 1. Deep Cosmic Sky Background
      const skyGrad = ctx.createRadialGradient(cx, cy * 0.65, 40, cx, cy, Math.max(w, h) * 0.85);
      if (elapsed > 1780 && this.tier === 'SSR') {
        const goldWash = clamp((elapsed - 1780) / 800, 0, 1);
        skyGrad.addColorStop(0, `rgba(${Math.round(lerp(18, 92, goldWash))}, ${Math.round(lerp(36, 56, goldWash))}, ${Math.round(lerp(82, 18, goldWash))}, 1)`);
        skyGrad.addColorStop(0.55, '#0b1024');
        skyGrad.addColorStop(1, '#02040a');
      } else if (elapsed > 1780 && this.tier === 'SR') {
        const purpWash = clamp((elapsed - 1780) / 800, 0, 1);
        skyGrad.addColorStop(0, `rgba(${Math.round(lerp(18, 86, purpWash))}, ${Math.round(lerp(36, 22, purpWash))}, ${Math.round(lerp(82, 92, purpWash))}, 1)`);
        skyGrad.addColorStop(0.55, '#0c0c24');
        skyGrad.addColorStop(1, '#02040a');
      } else {
        skyGrad.addColorStop(0, '#132a58');
        skyGrad.addColorStop(0.5, '#071229');
        skyGrad.addColorStop(1, '#02040a');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Hyper-Speed Cosmic Warp Stars (strongest in Act 1, cruising in Act 2-4)
      const warpSpeed = elapsed < 1050 ? 0.048 : elapsed < 2750 ? 0.016 : 0.008;
      ctx.save();
      for (let i = 0; i < this.warpStars.length; i++) {
        const s = this.warpStars[i];
        const prevZ = s.z;
        s.z -= warpSpeed;
        if (s.z <= 0.04) {
          s.z = 1.4;
          s.x = (Math.random() - 0.5) * 2.2;
          s.y = (Math.random() - 0.5) * 2.2;
          continue;
        }
        const sx = cx + (s.x / s.z) * w * 0.48;
        const sy = cy + (s.y / s.z) * h * 0.48;
        const px = cx + (s.x / prevZ) * w * 0.48;
        const py = cy + (s.y / prevZ) * h * 0.48;
        const alpha = clamp(1.2 - s.z, 0.1, 0.95);

        ctx.strokeStyle = s.warm ? `rgba(255, 236, 178, ${alpha})` : `rgba(198, 228, 255, ${alpha})`;
        ctx.lineWidth = s.size * (1.3 - s.z * 0.5);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.restore();

      // Dreamy backlit snow-cloud horizon along bottom (classic Genshin Wish cloud sea!)
      const cloudGrad = ctx.createLinearGradient(0, h * 0.62, 0, h);
      cloudGrad.addColorStop(0, 'rgba(20, 42, 82, 0)');
      cloudGrad.addColorStop(0.55, elapsed > 1780 && this.tier === 'SSR'
        ? 'rgba(130, 88, 28, 0.24)'
        : elapsed > 1780 && this.tier === 'SR'
          ? 'rgba(116, 42, 118, 0.24)'
          : 'rgba(42, 84, 138, 0.24)');
      cloudGrad.addColorStop(1, 'rgba(6, 12, 24, 0.88)');
      ctx.fillStyle = cloudGrad;
      ctx.fillRect(0, h * 0.6, w, h * 0.4);

      // 3. ACT 1 (0..1050ms): Awakening North Star Constellation Beacon at Top-Left
      if (elapsed < 1200) {
        const p = clamp(elapsed / 1050, 0, 1);
        const starPos = this.getMeteorPos(0);
        const pulseR = 14 + Math.sin(p * Math.PI) * 58;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(starPos.x, starPos.y, 2, starPos.x, starPos.y, pulseR * 2.4);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        g.addColorStop(0.4, 'rgba(128, 206, 255, 0.65)');
        g.addColorStop(1, 'rgba(128, 206, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(starPos.x, starPos.y, pulseR * 2.4, 0, Math.PI * 2);
        ctx.fill();
        this.drawStar4(ctx, starPos.x, starPos.y, pulseR * 1.4, pulseR * 0.16, p * 1.2, '#ffffff');
        ctx.restore();
      }

      // 4. ACT 2 (1050..2750ms): THE ICONIC SHOOTING STAR METEOR DESCENT + MID-FLIGHT IGNITION!!
      if (elapsed >= 1000 && elapsed <= 2900) {
        const u = clamp((elapsed - 1050) / 1700, 0, 1);
        const curvedU = easeInOutCubic(u);
        const pos = this.getMeteorPos(curvedU);

        // Mid-flight ignition at 1780ms (u ~ 0.43): triggers dramatic BLUE -> GOLD/PURPLE reveal!
        const ignited = elapsed >= 1780;
        const activePal = ignited ? finalPal : bluePal;

        if (ignited && !this.ignitedSoundPlayed) {
          this.ignitedSoundPlayed = true;
          if (Noel.audio && Noel.audio.playWishIgnition) {
            Noel.audio.playWishIgnition(this.tier);
          }
          // Spawn explosive ignition ring + radial shards right around the meteor mid-air!
          const burstCount = this.tier === 'SSR' ? 64 : this.tier === 'SR' ? 42 : 24;
          for (let i = 0; i < burstCount; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 2.5 + Math.random() * (this.tier === 'SSR' ? 11 : 7.5);
            this.burstShards.push({
              x: pos.x, y: pos.y,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              life: 1,
              size: 2 + Math.random() * 4,
              color: i % 3 === 0 ? '#ffffff' : finalPal.glow
            });
          }
        }

        // Emit lush plasma ribbon particles along comet path
        const emitN = this.tier === 'SSR' && ignited ? 14 : 9;
        for (let i = 0; i < emitN; i++) {
          this.tailParticles.push({
            x: pos.x + (Math.random() - 0.5) * (ignited && isHighRarity ? 26 : 14),
            y: pos.y + (Math.random() - 0.5) * (ignited && isHighRarity ? 26 : 14),
            vx: (Math.random() - 0.5) * 1.6 - 1.2,
            vy: (Math.random() - 0.5) * 1.6 - 0.6,
            life: 1,
            decay: 0.022 + Math.random() * 0.022,
            r: (ignited && this.tier === 'SSR' ? 5 : 3.2) + Math.random() * 9,
            color: Math.random() > 0.35 ? activePal.glow : activePal.core,
            star: Math.random() > 0.78
          });
        }

        // Sweeping glowing continuous plasma tail curve behind the meteor
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const tailSteps = 26;
        for (let k = tailSteps; k >= 1; k--) {
          const tu = clamp(curvedU - k * 0.015, 0, 1);
          const pA = this.getMeteorPos(tu);
          const pB = this.getMeteorPos(clamp(curvedU - (k - 1) * 0.015, 0, 1));
          const frac = 1 - k / tailSteps;
          const tailW = (ignited && this.tier === 'SSR' ? 36 : ignited && this.tier === 'SR' ? 28 : 20) * frac;
          ctx.strokeStyle = activePal.trail;
          ctx.globalAlpha = frac * 0.55;
          ctx.lineWidth = tailW;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();

          // White-hot inner spine
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = frac * 0.72;
          ctx.lineWidth = tailW * 0.32;
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();
        }

        // For SSR: Golden crackling lightning arcs + twin orbiting starlets around the meteor head!
        if (ignited && isHighRarity) {
          const orbitCount = this.tier === 'SSR' ? 3 : 2;
          for (let o = 0; o < orbitCount; o++) {
            const ang = elapsed * 0.014 + (o * Math.PI * 2) / orbitCount;
            const ox = pos.x + Math.cos(ang) * 44;
            const oy = pos.y + Math.sin(ang) * 26;
            this.drawStar4(ctx, ox, oy, 16, 3, ang, '#fff8d4');
          }
          if (this.tier === 'SSR' && Math.random() > 0.4) {
            ctx.strokeStyle = '#fff3b8';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#ffd559';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            let lx = pos.x;
            let ly = pos.y;
            ctx.moveTo(lx, ly);
            for (let seg = 0; seg < 4; seg++) {
              lx += (Math.random() - 0.5) * 70;
              ly += (Math.random() - 0.5) * 70;
              ctx.lineTo(lx, ly);
            }
            ctx.stroke();
          }
        }

        // Blazing Meteor Head + Horizontal Anamorphic Cinema Lens Flare!
        const headR = ignited && this.tier === 'SSR' ? 118 : ignited && this.tier === 'SR' ? 92 : 70;
        const headGrad = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, headR);
        headGrad.addColorStop(0, '#ffffff');
        headGrad.addColorStop(0.25, activePal.core);
        headGrad.addColorStop(0.55, activePal.glow);
        headGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, headR, 0, Math.PI * 2);
        ctx.fill();

        // Anamorphic lens flare bar
        const flareW = ignited && this.tier === 'SSR' ? w * 0.65 : w * 0.36;
        const flareGrad = ctx.createLinearGradient(pos.x - flareW / 2, pos.y, pos.x + flareW / 2, pos.y);
        flareGrad.addColorStop(0, 'rgba(255,255,255,0)');
        flareGrad.addColorStop(0.5, activePal.core);
        flareGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = flareGrad;
        ctx.fillRect(pos.x - flareW / 2, pos.y - 2.5, flareW, 5);

        this.drawStar4(ctx, pos.x, pos.y, headR * 0.85, headR * 0.12, elapsed * 0.004, '#ffffff');

        // Momentary dramatic flash right at the 1780ms rarity ignition!
        if (elapsed >= 1780 && elapsed <= 2120) {
          const fAlpha = (1 - (elapsed - 1780) / 340) * (this.tier === 'SSR' ? 0.68 : 0.42);
          ctx.fillStyle = finalPal.glow;
          ctx.globalAlpha = fAlpha;
          ctx.fillRect(0, 0, w, h);
        }

        ctx.restore();
      }

      // Update & draw swirling plasma tail + ignition burst shards
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.tailParticles.length - 1; i >= 0; i--) {
        const p = this.tailParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) { this.tailParticles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life * 0.8;
        if (p.star) {
          this.drawStar4(ctx, p.x, p.y, p.r * p.life * 1.4, p.r * p.life * 0.25, p.life * 3, '#ffffff');
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (let i = this.burstShards.length - 1; i >= 0; i--) {
        const b = this.burstShards[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy *= 0.96;
        b.life -= 0.025;
        if (b.life <= 0) { this.burstShards.splice(i, 1); continue; }
        ctx.globalAlpha = b.life;
        this.drawStar4(ctx, b.x, b.y, b.size * 2.2 * b.life, b.size * 0.4 * b.life, b.life * 4, b.color);
      }
      ctx.restore();

      // 5. ACT 3 (2750..3550ms): IMPACT SUPERNOVA + VOLUMETRIC RADIAL LIGHT BEAMS!
      if (elapsed >= 2750) {
        if (!this.impactSoundPlayed) {
          this.impactSoundPlayed = true;
          if (Noel.audio && Noel.audio.playWishImpact) {
            Noel.audio.playWishImpact(this.tier);
          }
        }

        const p3 = clamp((elapsed - 2750) / 700, 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Rotating 20 volumetric light beams from center
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * 0.0007);
        const rayCount = 20;
        const maxRay = Math.hypot(w, h) * 0.85;
        for (let r = 0; r < rayCount; r++) {
          ctx.rotate((Math.PI * 2) / rayCount);
          const rayGrad = ctx.createLinearGradient(0, 0, 0, -maxRay);
          rayGrad.addColorStop(0, finalPal.core);
          rayGrad.addColorStop(0.4, finalPal.beam);
          rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-26, -maxRay);
          ctx.lineTo(26, -maxRay);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Expanding celestial shockwave circle
        const ringR = easeOutQuart(p3) * Math.max(w, h) * 0.68;
        ctx.strokeStyle = finalPal.glow;
        ctx.globalAlpha = (1 - p3) * 0.9;
        ctx.lineWidth = 6 * (1 - p3) + 1;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Blinding white-gold impact flash peaking at 2920ms then clearing into Act 4!
        if (elapsed < 3450) {
          const flashCurve = elapsed < 2920
            ? clamp((elapsed - 2750) / 170, 0, 1)
            : clamp(1 - (elapsed - 2920) / 530, 0, 1);
          ctx.globalAlpha = flashCurve * 0.92;
          ctx.fillStyle = this.tier === 'SSR' ? '#fff7dc' : '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }

        ctx.restore();
      }

      // 6. ACT 4 (3150..4500ms): ICONIC STARBURST REVEAL OF THE WON PRIZE ARTWORK!
      if (elapsed >= 3150) {
        const p4 = clamp((elapsed - 3150) / 700, 0, 1);
        const scale = 0.62 + easeOutQuart(p4) * 0.38;
        const portraitR = Math.min(w, h) * 0.18 * scale;

        ctx.save();
        // Orbiting magic astrolabe ring behind portrait
        ctx.translate(cx, cy - 20);
        ctx.strokeStyle = finalPal.glow;
        ctx.globalAlpha = p4 * 0.72;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.rotate(elapsed * 0.0012);
        ctx.beginPath();
        ctx.arc(0, 0, portraitR + 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Circular framed Nano Banana luxury prize portrait emerging from light!
        ctx.save();
        ctx.globalAlpha = p4;
        ctx.beginPath();
        ctx.arc(cx, cy - 20, portraitR, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#071318';
        ctx.fill();

        if (this.prizeImg && this.prizeImg.complete && this.prizeImg.naturalWidth > 0) {
          ctx.save();
          ctx.clip();
          ctx.drawImage(this.prizeImg, cx - portraitR, cy - 20 - portraitR, portraitR * 2, portraitR * 2);
          ctx.restore();
        }

        ctx.strokeStyle = finalPal.glow;
        ctx.shadowColor = finalPal.glow;
        ctx.shadowBlur = 32;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();

        // Rarity Banner & Prize Title shimmering below portrait
        ctx.save();
        ctx.globalAlpha = clamp((elapsed - 3320) / 400, 0, 1);
        ctx.textAlign = 'center';
        ctx.fillStyle = finalPal.glow;
        ctx.font = '700 18px "Songti SC", "STSong", Georgia, serif';
        ctx.fillText(finalPal.tag, cx, cy + portraitR + 30);

        ctx.fillStyle = '#fffaf0';
        ctx.shadowColor = finalPal.glow;
        ctx.shadowBlur = 22;
        ctx.font = '700 36px "Songti SC", "STSong", Georgia, serif';
        ctx.fillText((this.record && this.record.prizeName) || '', cx, cy + portraitR + 82);
        ctx.restore();
      }
    }
  }

  Noel.WishCinemaEngine = WishCinemaEngine;
})(window);
