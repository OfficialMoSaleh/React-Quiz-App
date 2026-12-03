import { formatDurationLocalized } from '../i18n/translations';

/**
 * Draws a rounded rectangle path on a 2D canvas context.
 */
function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws the bespoke Nibras geometric lantern/prism emblem natively on Canvas.
 */
function drawNibrasEmblem(ctx, centerX, centerY, size) {
  const half = size / 2;
  const x = centerX - half;
  const y = centerY - half;
  const scale = size / 64;

  ctx.save();

  // Outer shield
  const bgGrad = ctx.createLinearGradient(x, y, x + size, y + size);
  bgGrad.addColorStop(0, '#28211d');
  bgGrad.addColorStop(1, '#14110f');

  const markGrad = ctx.createLinearGradient(
    x + 12 * scale,
    y + 8 * scale,
    x + 52 * scale,
    y + 56 * scale
  );
  markGrad.addColorStop(0, '#e5b162');
  markGrad.addColorStop(0.52, '#d96b43');
  markGrad.addColorStop(1, '#6b9e78');

  roundRectPath(ctx, x, y, size, size, 16 * scale);
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.lineWidth = 2.2 * scale;
  ctx.strokeStyle = markGrad;
  ctx.stroke();

  // Prism diamond
  ctx.beginPath();
  ctx.moveTo(centerX, y + 11 * scale);
  ctx.lineTo(x + 43.5 * scale, y + 27 * scale);
  ctx.lineTo(centerX, y + 42.5 * scale);
  ctx.lineTo(x + 20.5 * scale, y + 27 * scale);
  ctx.closePath();
  ctx.fillStyle = 'rgba(217, 107, 67, 0.22)';
  ctx.fill();
  ctx.lineWidth = 2.8 * scale;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = markGrad;
  ctx.stroke();

  // Open book base wings
  ctx.beginPath();
  ctx.moveTo(x + 19.5 * scale, y + 38.5 * scale);
  ctx.lineTo(centerX, y + 51 * scale);
  ctx.lineTo(x + 44.5 * scale, y + 38.5 * scale);
  ctx.lineWidth = 2.8 * scale;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#6b9e78';
  ctx.stroke();

  // Golden core light
  ctx.beginPath();
  ctx.arc(centerX, y + 27 * scale, 4.2 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#e5b162';
  ctx.fill();

  ctx.restore();
}

/**
 * Generates a high-resolution PNG Blob & DataURL for the Nibras Score Certificate
 * using the browser's native 2D Canvas shaping engine (HarfBuzz/DirectWrite),
 * completely avoiding html2canvas Arabic RTL ligature splitting and reversal bugs.
 */
export async function generateCertificateImage({
  lang = 'ar',
  theme = 'dark',
  t,
  playerName,
  categoryLabel,
  tierLabel,
  tierTitle,
  tierColorKey, // 'success' | 'accent' | 'gold' | 'danger'
  percentage = 0,
  totalQuestions = 0,
  rightAnswers = 0,
  wrongAnswers = 0,
  skippedAnswers = 0,
  totalTimeTaken = 0,
}) {
  const isAr = lang === 'ar';
  const dirMark = isAr ? '\u200F' : '\u200E';

  // Ensure web fonts (especially Cairo for Arabic) are fully ready before painting
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
      await Promise.all([
        document.fonts.load("600 28px 'Cairo'"),
        document.fonts.load("700 36px 'Cairo'"),
        document.fonts.load("800 52px 'Cairo'"),
      ]);
    } catch {
      // Proceed gracefully with available fonts
    }
  }

  const W = 1400;
  const H = 920;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  canvas.setAttribute('dir', isAr ? 'rtl' : 'ltr');
  canvas.setAttribute('lang', isAr ? 'ar' : 'en');
  // Attach off-screen briefly so all browsers compute inherited RTL direction accurately
  canvas.style.position = 'fixed';
  canvas.style.left = '-9999px';
  canvas.style.top = '-9999px';
  canvas.style.direction = isAr ? 'rtl' : 'ltr';
  document.body.appendChild(canvas);

  try {
    const ctx = canvas.getContext('2d');
    ctx.direction = isAr ? 'rtl' : 'ltr';

    const fontStack = isAr
      ? "'Cairo', 'Segoe UI', Tahoma, sans-serif"
      : "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif";

    const palette =
      theme === 'light'
        ? {
            bgOuter: '#ede4d6',
            bgCard: '#fcf9f4',
            bgElevated: '#f2eadc',
            borderOuter: 'rgba(56, 40, 28, 0.16)',
            borderInner: 'rgba(192, 85, 46, 0.24)',
            textPrimary: '#221a15',
            textSecondary: '#4e3f35',
            textMuted: '#7c6a5c',
            accent: '#c0552e',
            sage: '#3f7a52',
            gold: '#b87d20',
            danger: '#c93b37',
            ringTrack: 'rgba(56, 40, 28, 0.1)',
          }
        : {
            bgOuter: '#14110f',
            bgCard: '#211c18',
            bgElevated: '#2c2520',
            borderOuter: 'rgba(232, 214, 194, 0.16)',
            borderInner: 'rgba(217, 107, 67, 0.28)',
            textPrimary: '#f7f1e8',
            textSecondary: '#d7c9b8',
            textMuted: '#9e8f7e',
            accent: '#d96b43',
            sage: '#6b9e78',
            gold: '#e5b162',
            danger: '#d9534f',
            ringTrack: 'rgba(232, 214, 194, 0.12)',
          };

    const tierColorMap = {
      success: palette.sage,
      accent: palette.accent,
      gold: palette.gold,
      danger: palette.danger,
    };
    const activeTierColor = tierColorMap[tierColorKey] || palette.accent;

    // 1. Outer Canvas Fill
    ctx.fillStyle = palette.bgOuter;
    ctx.fillRect(0, 0, W, H);

    // 2. Main Certificate Card
    const cardPad = 36;
    const cardX = cardPad;
    const cardY = cardPad;
    const cardW = W - cardPad * 2;
    const cardH = H - cardPad * 2;

    roundRectPath(ctx, cardX, cardY, cardW, cardH, 32);
    ctx.fillStyle = palette.bgCard;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = palette.borderOuter;
    ctx.stroke();

    // Ambient corner glow inside card
    ctx.save();
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 32);
    ctx.clip();

    const glow1 = ctx.createRadialGradient(cardX + 180, cardY + 120, 10, cardX + 180, cardY + 120, 420);
    glow1.addColorStop(0, 'rgba(217, 107, 67, 0.12)');
    glow1.addColorStop(1, 'rgba(217, 107, 67, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    const glow2 = ctx.createRadialGradient(cardX + cardW - 180, cardY + cardH - 120, 10, cardX + cardW - 180, cardY + cardH - 120, 420);
    glow2.addColorStop(0, 'rgba(107, 158, 120, 0.11)');
    glow2.addColorStop(1, 'rgba(107, 158, 120, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    // Top signature gradient ribbon
    const topBarGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
    topBarGrad.addColorStop(0, palette.accent);
    topBarGrad.addColorStop(0.5, palette.gold);
    topBarGrad.addColorStop(1, palette.sage);
    ctx.fillStyle = topBarGrad;
    ctx.fillRect(cardX, cardY, cardW, 9);

    ctx.restore();

    // Inner ornamental frame border
    roundRectPath(ctx, cardX + 22, cardY + 22, cardW - 44, cardH - 44, 22);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = palette.borderInner;
    ctx.stroke();

    // 3. Header Bar (Brand on start side, Tier Badge + Date on end side)
    const headerY = cardY + 76;
    const innerMargin = cardX + 64;
    const innerRight = cardX + cardW - 64;

    if (isAr) {
      drawNibrasEmblem(ctx, innerRight - 30, headerY, 58);
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.textPrimary;
      ctx.font = `800 32px ${fontStack}`;
      ctx.fillText(`${dirMark}نِبراس`, innerRight - 74, headerY - 2);

      ctx.fillStyle = palette.textMuted;
      ctx.font = `600 17px ${fontStack}`;
      ctx.fillText(
        `${dirMark}شهادة تقييم معرفي رسمية`,
        innerRight - 74,
        headerY + 24
      );
    } else {
      drawNibrasEmblem(ctx, innerMargin + 30, headerY, 58);
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = palette.textPrimary;
      ctx.font = `800 30px ${fontStack}`;
      ctx.fillText('NIBRAS', innerMargin + 74, headerY - 2);

      ctx.fillStyle = palette.textMuted;
      ctx.font = `600 16px ${fontStack}`;
      ctx.fillText(
        'Official Knowledge Assessment',
        innerMargin + 74,
        headerY + 22
      );
    }

    // Tier Pill Badge on opposite side of header
    ctx.font = `700 20px ${fontStack}`;
    const pillText = `${dirMark}${tierLabel}`;
    const pillWidth = Math.max(170, ctx.measureText(pillText).width + 48);
    const pillHeight = 44;
    const pillX = isAr ? innerMargin : innerRight - pillWidth;
    const pillY = headerY - 24;

    roundRectPath(ctx, pillX, pillY, pillWidth, pillHeight, 22);
    ctx.fillStyle =
      theme === 'light' ? 'rgba(192, 85, 46, 0.12)' : 'rgba(217, 107, 67, 0.18)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = activeTierColor;
    ctx.stroke();

    ctx.fillStyle = activeTierColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, pillX + pillWidth / 2, pillY + pillHeight / 2 + 1);

    // Date label under pill
    const dateStr = new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    ctx.fillStyle = palette.textMuted;
    ctx.font = `600 15px ${fontStack}`;
    ctx.fillText(
      `${dirMark}${dateStr}`,
      pillX + pillWidth / 2,
      pillY + pillHeight + 20
    );

    // 4. Center Title, Participant Name, and Domain Metadata
    const centerX = W / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    const maxContentW = cardW - 140;

    // Tier headline
    ctx.fillStyle = palette.textPrimary;
    ctx.font = `800 42px ${fontStack}`;
    ctx.fillText(`${dirMark}${tierTitle}`, centerX, 225, maxContentW);

    // Participant Name Pill/Highlight
    const playerPrefix = isAr ? 'المتسابق:' : 'Participant:';
    const playerLine = `${dirMark}${playerPrefix} ${playerName}`;
    ctx.fillStyle = palette.accent;
    ctx.font = `700 28px ${fontStack}`;
    ctx.fillText(playerLine, centerX, 276, maxContentW);

    // Domain & Duration Subtitle (drawn cleanly without BiDi collision)
    const durationStr = formatDurationLocalized(totalTimeTaken, lang);
    const metaText = isAr
      ? `${dirMark}المجال: ${categoryLabel}   |   ${t.completedIn}: ${durationStr}`
      : `${categoryLabel}   •   ${t.completedIn} ${durationStr}`;

    ctx.fillStyle = palette.textSecondary;
    ctx.font = `600 21px ${fontStack}`;
    ctx.fillText(metaText, centerX, 318, maxContentW);

    // 5. Circular Accuracy Gauge
    const ringCx = centerX;
    const ringCy = 478;
    const ringR = 106;

    // Background circle track
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
    ctx.lineWidth = 18;
    ctx.strokeStyle = palette.ringTrack;
    ctx.stroke();

    // Foreground progress arc
    if (percentage > 0) {
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + (Math.min(100, percentage) / 100) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(ringCx, ringCy, ringR, startAngle, endAngle);
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.strokeStyle = activeTierColor;
      ctx.stroke();
    }

    // Score % inside ring
    ctx.fillStyle = activeTierColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 58px 'Plus Jakarta Sans', ${fontStack}`;
    ctx.fillText(`${Math.round(percentage)}%`, ringCx, ringCy - 10);

    ctx.fillStyle = palette.textMuted;
    ctx.font = `700 18px ${fontStack}`;
    ctx.fillText(`${dirMark}${t.finalScore}`, ringCx, ringCy + 38);

    // 6. Bottom 4 Stat Tiles (Ordered RTL when Arabic, LTR when English)
    const rawTiles = [
      {
        val: String(totalQuestions),
        label: t.totalQuestions,
        color: palette.accent,
      },
      {
        val: String(rightAnswers),
        label: t.correct,
        color: palette.sage,
      },
      {
        val: String(wrongAnswers),
        label: t.wrong,
        color: palette.danger,
      },
      {
        val: String(skippedAnswers),
        label: t.skipped,
        color: palette.gold,
      },
    ];

    const orderedTiles = isAr ? [...rawTiles].reverse() : rawTiles;

    const gridW = cardW - 128;
    const gap = 22;
    const tileW = (gridW - gap * 3) / 4;
    const tileH = 136;
    const tileY = 648;
    const startX = cardX + 64;

    orderedTiles.forEach((tile, idx) => {
      const tx = startX + idx * (tileW + gap);
      roundRectPath(ctx, tx, tileY, tileW, tileH, 20);
      ctx.fillStyle = palette.bgElevated;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = palette.borderOuter;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = tile.color;
      ctx.font = `800 42px 'Plus Jakarta Sans', ${fontStack}`;
      ctx.fillText(tile.val, tx + tileW / 2, tileY + 52);

      ctx.fillStyle = palette.textSecondary;
      ctx.font = `700 19px ${fontStack}`;
      ctx.fillText(`${dirMark}${tile.label}`, tx + tileW / 2, tileY + 98, tileW - 24);
    });

    // 7. Footer Watermark
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = palette.textMuted;
    ctx.font = `600 16px ${fontStack}`;
    ctx.fillText(
      isAr
        ? `${dirMark}منصة نِبراس المعرفية التفاعلية  •  Nibras Knowledge Arena`
        : 'Nibras Interactive Knowledge Arena  •  Verified Session Record',
      centerX,
      cardY + cardH - 36
    );

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );

    return { dataUrl, blob };
  } finally {
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  }
}
