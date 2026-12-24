/* ==========================================================================
   MAISON NOËL · Heirloom 1080x1440 Gold-Foil PNG Winner Certificate Exporter
   Embeds the bespoke Nano Banana luxury prize artwork into a museum-grade card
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
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function renderAndDownload(record, prizeImg) {
    const W = 1080;
    const H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const tierInfo = (Noel.TIERS && Noel.TIERS[record.tier]) || Noel.TIERS.N;
    const isSSR = record.tier === 'SSR';
    const isSR = record.tier === 'SR';

    // 1. Opulent Midnight Velvet Gradient
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.25, 80, W * 0.5, H * 0.52, H * 0.85);
    if (isSSR) {
      bg.addColorStop(0, '#5a3a11');
      bg.addColorStop(0.45, '#211408');
      bg.addColorStop(1, '#07090d');
    } else if (isSR) {
      bg.addColorStop(0, '#531524');
      bg.addColorStop(0.45, '#1e0b14');
      bg.addColorStop(1, '#07090e');
    } else {
      bg.addColorStop(0, '#133a38');
      bg.addColorStop(0.48, '#081b1e');
      bg.addColorStop(1, '#040a0d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle Gold Starburst Rays
    ctx.save();
    ctx.translate(W / 2, 540);
    for (let i = 0; i < 28; i++) {
      ctx.rotate((Math.PI * 2) / 28);
      ctx.fillStyle = isSSR ? 'rgba(255, 224, 134, 0.05)' : 'rgba(244, 211, 137, 0.028)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-18, -560);
      ctx.lineTo(18, -560);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Double Art-Deco Champagne Gold Filigree Frame
    const goldGrad = ctx.createLinearGradient(0, 0, W, H);
    goldGrad.addColorStop(0, '#fff3c6');
    goldGrad.addColorStop(0.5, '#dea94c');
    goldGrad.addColorStop(1, '#8c5c17');

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 46, W - 92, H - 92);

    ctx.strokeStyle = 'rgba(244, 211, 137, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // 4. Header Typography
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e6be6c';
    ctx.font = '600 22px Georgia, "Songti SC", serif';
    ctx.fillText('MAISON NOËL  ·  PARIS  ·  2026 CHRISTMAS EDITION', W / 2, 134);

    ctx.fillStyle = '#fdf6e6';
    ctx.font = '700 48px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText('圣 夜 奇 迹 · 典 藏 礼 遇 凭 证', W / 2, 206);

    ctx.strokeStyle = 'rgba(244, 211, 137, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, 242);
    ctx.lineTo(W - 220, 242);
    ctx.stroke();

    // 5. Tier Crest Pill
    const pillW = 340;
    const pillH = 52;
    drawRoundRect(ctx, (W - pillW) / 2, 276, pillW, pillH, 26);
    ctx.fillStyle = 'rgba(234, 194, 112, 0.14)';
    ctx.fill();
    ctx.strokeStyle = tierInfo.accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#fff5d8';
    ctx.font = '700 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(tierInfo.label, W / 2, 310);

    // 6. Framed Nano Banana Luxury Prize Artwork Medallion
    const medX = W / 2;
    const medY = 548;
    const medR = 178;

    const halo = ctx.createRadialGradient(medX, medY, 60, medX, medY, 240);
    halo.addColorStop(0, isSSR ? 'rgba(255, 215, 110, 0.42)' : 'rgba(234, 194, 112, 0.24)');
    halo.addColorStop(1, 'rgba(234, 194, 112, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(medX, medY, 240, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(medX, medY, medR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#071318';
    ctx.fill();
    if (prizeImg && prizeImg.naturalWidth > 0) {
      ctx.save();
      ctx.clip();
      ctx.drawImage(prizeImg, medX - medR, medY - medR, medR * 2, medR * 2);
      ctx.restore();
    }
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 243, 198, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(medX, medY, medR + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 7. Recipient & Prize Name
    const guestLabel = `谨呈贵宾 · ${record.displayName || '圣诞旅人'}${record.rawAccount ? ` (${record.rawAccount})` : ''}`;
    ctx.fillStyle = '#e8c170';
    ctx.font = '600 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(guestLabel, W / 2, 792);

    ctx.fillStyle = '#fff9ec';
    ctx.font = '700 58px "Songti SC", "STSong", Georgia, serif';
    const titleLines = wrapLines(ctx, record.prizeName, W - 200);
    let yCursor = 868;
    titleLines.slice(0, 2).forEach((ln) => {
      ctx.fillText(ln, W / 2, yCursor);
      yCursor += 72;
    });

    ctx.fillStyle = 'rgba(250, 242, 226, 0.78)';
    ctx.font = '400 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    const descLines = wrapLines(ctx, record.desc || '愿这份圣夜臻礼温暖你的整个冬夜', W - 230);
    yCursor += 6;
    descLines.slice(0, 2).forEach((ln) => {
      ctx.fillText(ln, W / 2, yCursor);
      yCursor += 40;
    });

    // 8. Christmas Eve Blessing Quote Frame
    const boxY = Math.max(1018, yCursor + 24);
    const boxH = 192;
    drawRoundRect(ctx, 126, boxY, W - 252, boxH, 18);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(234, 194, 112, 0.44)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#e8c170';
    ctx.font = '600 21px "Songti SC", Georgia, serif';
    ctx.fillText('✦  平 安 夜 限 定 好 运 签  ✦', W / 2, boxY + 52);

    ctx.fillStyle = '#fff3d6';
    ctx.font = '500 29px "Songti SC", "STSong", Georgia, serif';
    const fLines = wrapLines(ctx, `「${record.fortune}」`, W - 320);
    fLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, boxY + 106 + idx * 46);
    });

    // 9. Footer Certificate Serial
    ctx.fillStyle = 'rgba(250, 242, 226, 0.56)';
    ctx.font = '500 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`典藏编号 ${record.serial}  ·  ${record.timeStr}  ·  MAISON NOËL`, W / 2, H - 96);

    const link = document.createElement('a');
    const safeName = String(record.prizeName || 'gift').replace(/[\\/:*?"<>|]/g, '');
    link.download = `MaisonNoel_圣夜中奖凭证_${safeName}_${record.serial.replace('#', '')}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function exportWinnerCardPng(record) {
    const imgSrc = record.prizeImage || './assets/prize-ssr.jpg';
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => renderAndDownload(record, img);
    img.onerror = () => renderAndDownload(record, null);
    img.src = imgSrc;
  }

  Noel.exportWinnerCardPng = exportWinnerCardPng;
})(window);
