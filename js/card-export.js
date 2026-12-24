/* ==========================================================================
   MAISON NOËL · 1080x1440 Luxury Voucher & Wallet Poster Exporter (PNG)
   Supports MYSTERY GIFT (Prismatic), Red Packets (¥30 / ¥0.91 / ¥0.08), & 滚木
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
    const isMystery = record.tier === 'MYSTERY';
    const isSSR = record.tier === 'SSR';
    const isSR = record.tier === 'SR';

    // 1. Editorial Luxury Background
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.25, 80, W * 0.5, H * 0.52, H * 0.85);
    if (isMystery) {
      bg.addColorStop(0, '#3e1c52');
      bg.addColorStop(0.45, '#15142d');
      bg.addColorStop(1, '#07080f');
    } else if (isSSR) {
      bg.addColorStop(0, '#5a3812');
      bg.addColorStop(0.45, '#20130a');
      bg.addColorStop(1, '#08080d');
    } else if (isSR) {
      bg.addColorStop(0, '#4f1627');
      bg.addColorStop(0.48, '#1b0b13');
      bg.addColorStop(1, '#08090e');
    } else {
      bg.addColorStop(0, '#142c38');
      bg.addColorStop(0.5, '#09141d');
      bg.addColorStop(1, '#05080f');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Delicate Outer Silk Frame
    const frameGrad = ctx.createLinearGradient(0, 0, W, H);
    if (isMystery) {
      frameGrad.addColorStop(0, '#ff9de8');
      frameGrad.addColorStop(0.35, '#8ee8ff');
      frameGrad.addColorStop(0.7, '#ffe28a');
      frameGrad.addColorStop(1, '#ff9de8');
    } else {
      frameGrad.addColorStop(0, '#fff3cd');
      frameGrad.addColorStop(0.5, '#d8b377');
      frameGrad.addColorStop(1, '#8c6125');
    }
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = 'rgba(243, 223, 193, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // 3. Header Lockup
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d8b377';
    ctx.font = '500 22px Georgia, serif';
    ctx.fillText('NOËL  ·  2026  CHRISTMAS  ATELIER', W / 2, 134);

    ctx.fillStyle = '#fbf6ee';
    ctx.font = '600 46px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillText(record.kind === 'redpacket' ? '圣 诞 红 包 卡 券 凭 证' : '圣 诞 奇 遇 礼 遇 凭 证', W / 2, 206);

    // 4. Tier & Rank Tag Pill (欧皇 / 非酋)
    const badgeText = tierInfo.rankTag ? `${tierInfo.label}  ·  ${tierInfo.rankTag}` : tierInfo.label;
    const pillW = 420;
    const pillH = 52;
    drawRoundRect(ctx, (W - pillW) / 2, 250, pillW, pillH, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fff6df';
    ctx.font = '600 23px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(badgeText, W / 2, 284);

    // 5. Framed Artwork Portrait
    const boxSize = 360;
    const bx = (W - boxSize) / 2;
    const by = 352;
    ctx.save();
    drawRoundRect(ctx, bx, by, boxSize, boxSize, 32);
    ctx.fillStyle = '#070a12';
    ctx.fill();
    if (prizeImg && prizeImg.naturalWidth > 0) {
      ctx.save();
      ctx.clip();
      ctx.drawImage(prizeImg, bx, by, boxSize, boxSize);
      ctx.restore();
    }
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    // 6. Recipient & Prize Name
    ctx.fillStyle = '#e4c287';
    ctx.font = '500 28px "Noto Serif SC", "Songti SC", serif';
    ctx.fillText(`致 · ${record.displayName || '圣诞贵宾'}`, W / 2, 782);

    ctx.fillStyle = '#fffaf0';
    ctx.font = '700 58px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillText(record.prizeName, W / 2, 862);

    // 7. Claim Instruction Box (Prominent contact remark for Red Packets & Mystery Gift!)
    const noteY = 928;
    const noteH = 160;
    drawRoundRect(ctx, 118, noteY, W - 236, noteH, 20);
    ctx.fillStyle = 'rgba(216, 179, 119, 0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(216, 179, 119, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#f3dfc1';
    ctx.font = '600 22px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(record.kind === 'log' ? '✦ 圣诞纪念备注 ✦' : '✦ 卡包领取备注 ✦', W / 2, noteY + 48);

    ctx.fillStyle = '#fff9ee';
    ctx.font = '500 27px "Noto Serif SC", "Songti SC", serif';
    const noteLines = wrapLines(ctx, record.claimNote || '请截图凭此卡包凭证向我本人联系领取', W - 300);
    noteLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, noteY + 96 + idx * 40);
    });

    // 8. Holiday Fortune Quote
    ctx.fillStyle = 'rgba(251, 246, 238, 0.72)';
    ctx.font = '400 25px "Noto Serif SC", "Songti SC", serif';
    const fLines = wrapLines(ctx, `「${record.fortune}」`, W - 260);
    fLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, 1170 + idx * 40);
    });

    // 9. Footer Serial
    ctx.fillStyle = 'rgba(251, 246, 238, 0.5)';
    ctx.font = '400 21px "Noto Sans SC", sans-serif';
    ctx.fillText(`凭证编号 ${record.serial}  ·  ${record.timeStr}`, W / 2, H - 96);

    const link = document.createElement('a');
    const safeName = String(record.shortName || record.prizeName || 'voucher').replace(/[\\/:*?"<>|]/g, '');
    link.download = `圣诞卡包凭证_${safeName}_${record.serial.replace('#', '')}.png`;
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
