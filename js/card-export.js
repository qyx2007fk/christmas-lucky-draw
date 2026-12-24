/* ==========================================================================
   NOËL ATELIER · High-Resolution Gold-Foil Christmas Winner Card Exporter
   Generates an heirloom 1080x1440 PNG poster directly on Canvas
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  function wrapLines(ctx, text, maxWidth) {
    const chars = Array.from(String(text || ''));
    const lines = [];
    let line = '';
    for (let i = 0; i < chars.length; i++) {
      const test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = chars[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function exportWinnerCardPng(record) {
    const W = 1080;
    const H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const tierInfo = (Noel.TIERS && Noel.TIERS[record.tier]) || Noel.TIERS.N;
    const isSSR = record.tier === 'SSR';
    const isSR = record.tier === 'SR';

    // 1. Rich Midnight / Velvet Background Gradient
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.24, 60, W * 0.5, H * 0.5, H * 0.85);
    if (isSSR) {
      bg.addColorStop(0, '#5a3c12');
      bg.addColorStop(0.45, '#24160a');
      bg.addColorStop(1, '#090910');
    } else if (isSR) {
      bg.addColorStop(0, '#571828');
      bg.addColorStop(0.48, '#230d19');
      bg.addColorStop(1, '#080c15');
    } else {
      bg.addColorStop(0, '#18424d');
      bg.addColorStop(0.5, '#0b1e2e');
      bg.addColorStop(1, '#040b13');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle Radial Starburst Rays
    ctx.save();
    ctx.translate(W / 2, H * 0.36);
    for (let i = 0; i < 24; i++) {
      ctx.rotate((Math.PI * 2) / 24);
      ctx.fillStyle = isSSR ? 'rgba(255, 224, 130, 0.045)' : 'rgba(255, 240, 200, 0.028)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-22, -560);
      ctx.lineTo(22, -560);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Delicate Scattered Snowflakes & Stardust
    for (let i = 0; i < 95; i++) {
      const x = ((i * 197.3) % W);
      const y = ((i * 311.7) % H);
      const r = 1.5 + (i % 5) * 1.1;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 232, 165, 0.36)' : 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Double Ornate Gold Filigree Frame
    const goldGrad = ctx.createLinearGradient(0, 0, W, H);
    goldGrad.addColorStop(0, '#fff2c2');
    goldGrad.addColorStop(0.5, '#dfa94e');
    goldGrad.addColorStop(1, '#9c681c');

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    ctx.strokeStyle = 'rgba(245, 210, 132, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, 66, W - 132, H - 132);

    // Corner diamonds
    [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]].forEach(([cx, cy]) => {
      ctx.fillStyle = '#ffe8a3';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Header Lockup
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8bf6e';
    ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('✦  NOËL ATELIER · 2026 CHRISTMAS EDITION  ✦', W / 2, 138);

    ctx.fillStyle = '#fff8e5';
    ctx.font = '700 48px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText('星雪圣诞 · 奇迹中奖贺卡', W / 2, 206);

    // Decorative Divider
    ctx.strokeStyle = 'rgba(234, 194, 112, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(210, 244);
    ctx.lineTo(W - 210, 244);
    ctx.stroke();

    // 6. Tier Pill Badge
    const pillW = 340;
    const pillH = 54;
    const pillX = (W - pillW) / 2;
    const pillY = 286;
    ctx.fillStyle = 'rgba(234, 194, 112, 0.16)';
    ctx.strokeStyle = tierInfo.accent;
    ctx.lineWidth = 2.5;
    drawRoundRect(ctx, pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff5d6';
    ctx.font = '700 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(tierInfo.label, W / 2, pillY + 36);

    // 7. Central Medallion & Emoji
    const medY = 530;
    const halo = ctx.createRadialGradient(W / 2, medY, 30, W / 2, medY, 175);
    halo.addColorStop(0, isSSR ? 'rgba(255, 214, 102, 0.48)' : 'rgba(234, 194, 112, 0.3)');
    halo.addColorStop(1, 'rgba(234, 194, 112, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(W / 2, medY, 175, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 232, 165, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(W / 2, medY, 126, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '136px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(record.emoji || '🎁', W / 2, medY + 6);
    ctx.textBaseline = 'alphabetic';

    // 8. Winner & Prize Name
    const winnerText = record.playerName ? `致 亲爱的 ${record.playerName}` : '致 今夜的圣诞幸运旅人';
    ctx.fillStyle = '#eac270';
    ctx.font = '600 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(winnerText, W / 2, 742);

    ctx.fillStyle = '#fffaf0';
    ctx.font = '700 62px "Songti SC", "STSong", Georgia, serif';
    const titleLines = wrapLines(ctx, record.prizeName, W - 210);
    let yCursor = 824;
    titleLines.forEach((ln) => {
      ctx.fillText(ln, W / 2, yCursor);
      yCursor += 76;
    });

    // Prize Description
    ctx.fillStyle = 'rgba(253, 246, 233, 0.78)';
    ctx.font = '400 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    const descLines = wrapLines(ctx, record.desc || '愿这份冬日礼遇为你点亮满室星光', W - 240);
    yCursor += 10;
    descLines.slice(0, 2).forEach((ln) => {
      ctx.fillText(ln, W / 2, yCursor);
      yCursor += 42;
    });

    // 9. Fortune Poetry Box
    const boxY = Math.max(980, yCursor + 28);
    const boxH = 198;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.strokeStyle = 'rgba(234, 194, 112, 0.45)';
    ctx.lineWidth = 2;
    drawRoundRect(ctx, 128, boxY, W - 256, boxH, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#eac270';
    ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('✦ 平安夜限定好运签 ✦', W / 2, boxY + 52);

    ctx.fillStyle = '#fff3d6';
    ctx.font = '500 30px "Songti SC", "STSong", Georgia, serif';
    const fLines = wrapLines(ctx, `「${record.fortune}」`, W - 330);
    fLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, boxY + 108 + idx * 48);
    });

    // 10. Footer Serial & Timestamp
    ctx.fillStyle = 'rgba(253, 246, 233, 0.56)';
    ctx.font = '500 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`编号 ${record.serial}  ·  ${record.timeStr}  ·  Merry Christmas 🎄`, W / 2, H - 104);

    // Trigger Instant PNG Download
    const link = document.createElement('a');
    const safeName = String(record.prizeName || 'gift').replace(/[\\/:*?"<>|]/g, '');
    link.download = `圣诞中奖贺卡_${safeName}_${record.serial.replace('#', '')}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  Noel.exportWinnerCardPng = exportWinnerCardPng;
})(window);
