// Unified Woodblock & Lacquer 2.5D Art Engine for The Paper Theatre
(function () {
  const PAL = {
    ink: "#140e12",
    inkSoft: "#261b1e",
    indigoDeep: "#0d121d",
    indigoMid: "#182235",
    indigoLight: "#263652",
    vermilionDark: "#6d1b16",
    vermilion: "#a52d22",
    vermilionBright: "#cf4631",
    ochreDark: "#8c5f21",
    ochre: "#cfa049",
    ochreBright: "#f1ca78",
    jadeDark: "#1d3d36",
    jade: "#35695b",
    jadeBright: "#569683",
    paper: "#eadbc0",
    paperWarm: "#d8c29d",
    paperDark: "#b59b73",
    woodDark: "#1f1410",
    woodMid: "#38241b",
    woodLight: "#57392a",
    waterDeep: "#0a141c",
    waterMid: "#132631",
    waterSheen: "#2a4e5c"
  };

  // Pre-bake handmade Vietnamese Do / Washi rice-paper grain texture with deckle mottling & silk fibers
  let paperPatternCanvas = null;
  function getPaperCanvas() {
    if (paperPatternCanvas) return paperPatternCanvas;
    const c = document.createElement("canvas");
    c.width = 384;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#e5d5b6";
    g.fillRect(0, 0, c.width, c.height);

    let seed = 197104;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Organic handmade paper mottling clouds (warm pulp density variation)
    for (let i = 0; i < 64; i++) {
      const x = rnd() * c.width;
      const y = rnd() * c.height;
      const rad = 18 + rnd() * 48;
      const mg = g.createRadialGradient(x, y, 2, x, y, rad);
      const warm = rnd() > 0.45;
      mg.addColorStop(0, warm ? "rgba(176, 134, 82, 0.13)" : "rgba(255, 248, 232, 0.15)");
      mg.addColorStop(1, "rgba(230, 214, 182, 0)");
      g.fillStyle = mg;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }

    // Fine woodblock tooth & Do bark speckles
    for (let i = 0; i < 6800; i++) {
      const x = rnd() * c.width;
      const y = rnd() * c.height;
      const a = 0.035 + rnd() * 0.085;
      g.fillStyle = rnd() > 0.48 ? `rgba(46, 28, 16, ${a})` : `rgba(255, 249, 235, ${a})`;
      g.fillRect(x, y, 1 + rnd() * 1.6, 1 + rnd() * 1.4);
    }

    // Delicate curved Do / Washi silk fibers (long + short interwoven strands)
    for (let i = 0; i < 290; i++) {
      const x = rnd() * c.width;
      const y = rnd() * c.height;
      const len = 8 + rnd() * 26;
      const ang = rnd() * Math.PI * 2;
      const bend = (rnd() - 0.5) * 1.1;
      g.lineWidth = 0.55 + rnd() * 0.7;
      g.strokeStyle = rnd() > 0.42 ? "rgba(88, 60, 34, 0.14)" : "rgba(255, 252, 240, 0.19)";
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + Math.cos(ang + bend) * len * 0.52,
        y + Math.sin(ang + bend) * len * 0.52,
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len
      );
      g.stroke();
    }

    // Occasional dark natural Do mulberry bark flecks
    for (let i = 0; i < 45; i++) {
      const x = rnd() * c.width;
      const y = rnd() * c.height;
      g.fillStyle = "rgba(62, 38, 22, 0.22)";
      g.beginPath();
      g.ellipse(x, y, 1.4 + rnd() * 2.2, 0.6 + rnd() * 1.0, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }

    paperPatternCanvas = c;
    return c;
  }

  function applyPaperOverlay(ctx, w, h, alpha = 0.17) {
    const pc = getPaperCanvas();
    ctx.save();
    ctx.globalAlpha = Math.max(alpha, 0.17);
    ctx.globalCompositeOperation = "overlay";
    for (let y = 0; y < h; y += pc.height) {
      for (let x = 0; x < w; x += pc.width) {
        ctx.drawImage(pc, x, y);
      }
    }
    ctx.restore();

    // Subtle warm mulberry paper tint pass for tactile cohesion
    ctx.save();
    ctx.globalAlpha = 0.065;
    ctx.globalCompositeOperation = "soft-light";
    for (let y = 0; y < h; y += pc.height) {
      for (let x = 0; x < w; x += pc.width) {
        ctx.drawImage(pc, x, y);
      }
    }
    ctx.restore();

    // Soft warm theatrical shadowbox vignette
    ctx.save();
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.26, w * 0.5, h * 0.5, w * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(0.68, "rgba(14,8,10,0.18)");
    vg.addColorStop(1, "rgba(7,4,7,0.72)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Multi-plane paper shadowbox drop-shadow wrapper (depth 1=mid, 2=prop, 3=foreground proscenium)
  function withPaperShadow(ctx, depth, fn) {
    ctx.save();
    if (depth === 1) {
      ctx.shadowColor = "rgba(5, 3, 8, 0.58)";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 10;
    } else if (depth === 2) {
      ctx.shadowColor = "rgba(4, 2, 7, 0.68)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 8;
    } else {
      ctx.shadowColor = "rgba(2, 1, 5, 0.82)";
      ctx.shadowBlur = 32;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 14;
    }
    fn();
    ctx.restore();
  }

  // Ornate Curved Silk-Ribbed Vietnamese Hanging Lantern (Hoi An / Traditional)
  function drawSilkLantern(ctx, x, y, scale, t, phase = 0, glowStrength = 1) {
    const sway = Math.sin(t * 1.15 + phase) * 0.052;
    const flicker = 0.92 + Math.sin(t * 5.7 + phase * 3.1) * 0.05 + Math.sin(t * 12.9 + phase) * 0.03;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.scale(scale, scale);

    // Multi-layered warm outer emissive bloom
    if (glowStrength > 0) {
      const grad = ctx.createRadialGradient(0, 48, 4, 0, 48, 195 * glowStrength);
      grad.addColorStop(0, `rgba(255, 224, 138, ${0.44 * flicker * glowStrength})`);
      grad.addColorStop(0.32, `rgba(240, 128, 52, ${0.22 * flicker * glowStrength})`);
      grad.addColorStop(0.68, `rgba(190, 56, 26, ${0.08 * flicker * glowStrength})`);
      grad.addColorStop(1, "rgba(160, 40, 16, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 48, 195 * glowStrength, 0, Math.PI * 2);
      ctx.fill();
    }

    // Braided hanging cord & brass hook ring
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.strokeStyle = PAL.ochre;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 7, 4.5, 0, Math.PI * 2);
    ctx.stroke();

    // Cut-paper drop shadow for lantern body
    ctx.save();
    ctx.shadowColor = "rgba(6, 3, 8, 0.72)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 7;

    // Curved gourd/melon Hoi An silk lantern silhouette
    const bodyGrad = ctx.createRadialGradient(0, 44, 3, 0, 46, 40);
    bodyGrad.addColorStop(0, "#fff8d6");
    bodyGrad.addColorStop(0.28, "#ffbe64");
    bodyGrad.addColorStop(0.68, "#d9582a");
    bodyGrad.addColorStop(0.92, "#922219");
    bodyGrad.addColorStop(1, "#5c1411");

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, 15);
    ctx.bezierCurveTo(-36, 22, -37, 64, -15, 77);
    ctx.lineTo(15, 77);
    ctx.bezierCurveTo(37, 64, 36, 22, 16, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Subtle glowing flame core inside silk
    const core = ctx.createRadialGradient(0, 45, 1, 0, 45, 18);
    core.addColorStop(0, `rgba(255, 252, 228, ${0.82 * flicker})`);
    core.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 45, 18, 0, Math.PI * 2);
    ctx.fill();

    // 4 Curved bamboo silk ribs with subtle highlight
    ctx.strokeStyle = "rgba(42, 14, 10, 0.56)";
    ctx.lineWidth = 1.5;
    [-11, -4, 4, 11].forEach((rx) => {
      const bulge = rx * 1.9;
      ctx.beginPath();
      ctx.moveTo(rx, 15);
      ctx.quadraticCurveTo(bulge, 46, rx * 0.92, 77);
      ctx.stroke();
    });

    // Decorative gold silk brocade band at waist
    ctx.strokeStyle = "rgba(246, 206, 118, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-30, 46);
    ctx.quadraticCurveTo(0, 50, 30, 46);
    ctx.stroke();

    // Ornate scalloped lacquer & gold top/bottom caps
    ctx.fillStyle = PAL.woodDark;
    ctx.strokeStyle = PAL.ochreBright;
    ctx.lineWidth = 1.5;
    roundRect(ctx, -19, 9, 38, 8, 3);
    ctx.fill(); ctx.stroke();
    roundRect(ctx, -17, 76, 34, 8, 3);
    ctx.fill(); ctx.stroke();
    // Gold lotus collar beads
    ctx.fillStyle = PAL.ochre;
    for (let bx = -12; bx <= 12; bx += 6) {
      ctx.beginPath(); ctx.arc(bx, 17, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx, 76, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // Swaying multi-strand crimson & gold silk tassel
    const tSway = Math.sin(t * 2.1 + phase - 0.5) * 4.5;
    ctx.fillStyle = PAL.ochreBright;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 88, 4.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    for (let s = -2; s <= 2; s++) {
      ctx.strokeStyle = s === 0 ? PAL.ochreBright : PAL.vermilionBright;
      ctx.lineWidth = s === 0 ? 1.8 : 1.3;
      ctx.beginPath();
      ctx.moveTo(s * 1.1, 91);
      ctx.quadraticCurveTo(tSway * 0.5 + s * 1.8, 105, tSway + s * 2.3, 120 - Math.abs(s) * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Ornate Floating Vietnamese Water Lantern (Hoa Dang) with Lotus Base & Shimmering Reflection
  function drawWaterLantern(ctx, x, y, scale, t, phase, glowStrength, tintCol, label, lit) {
    const _k = label ? ("prop_lantern_" + String(label).toLowerCase()) : "";
    if (window.PTAssets && _k && window.PTAssets.get(_k)) {
      const bob = Math.sin(t * 1.9 + phase) * 3.8;
      const tilt = Math.sin(t * 1.35 + phase) * 0.032;
      const flick = 0.9 + 0.1 * Math.sin(t * 6.4 + phase * 2.7);
      const ly = y + bob;
      const sz = Math.round(92 * (scale || 1));
      ctx.save();
      ctx.strokeStyle = lit ? "rgba(255, 232, 165, 0.36)" : "rgba(220, 235, 230, 0.20)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x, ly + sz * 0.36, sz * 0.48 + Math.sin(t * 2 + phase) * 3, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      window.PTAssets.drawSprite(ctx, _k, x, ly - 8, sz, sz, {
        rotation: tilt,
        glowColor: lit ? (tintCol || "rgba(255, 224, 140, 0.65)") : "rgba(255, 210, 128, 0.32)",
        glowColorMid: "rgba(255, 198, 108, 0.16)",
        glowRadius: (lit ? 0.95 : 0.68) * flick,
        shadowColor: "rgba(2, 6, 12, 0.72)",
        shadowBlur: 16,
        shadowOffsetY: 12
      });
      if (label) {
        ctx.save();
        ctx.fillStyle = "rgba(8, 14, 22, 0.74)";
        roundRect(ctx, x - 34, ly + sz * 0.40, 68, 20, 10);
        ctx.fill();
        ctx.strokeStyle = lit ? "rgba(248, 210, 120, 0.85)" : "rgba(218, 178, 104, 0.48)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = lit ? "#fff4cc" : "#f0dfba";
        ctx.font = "bold 11px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(label, x, ly + sz * 0.40 + 14);
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    const bob = Math.sin(t * 1.9 + phase) * 3.8;
    const tilt = Math.sin(t * 1.35 + phase) * 0.04;
    const flicker = 0.9 + 0.1 * Math.sin(t * 6.4 + phase * 2.7);
    const ly = y + bob;

    ctx.save();
    // 1. Shimmering golden/tinted water reflection column directly below lantern
    const refRows = lit ? 10 : 6;
    for (let r = 0; r < refRows; r++) {
      const ry = ly + 18 + r * 9.5;
      const rw = Math.max(8, (lit ? 42 : 28) - r * 2.8 + Math.sin(t * 3.1 + r + phase) * 6);
      const rx = x + Math.sin(t * 2.2 + r * 0.7 + phase) * (4 + r * 0.5);
      const a = Math.max(0.03, (lit ? 0.36 : 0.18) - r * 0.03) * flicker;
      ctx.fillStyle = r % 2 === 0 ? `rgba(255, 214, 120, ${a})` : tintCol;
      if (r % 2 !== 0) ctx.globalAlpha = a * 0.9;
      roundRect(ctx, rx - rw * 0.5, ry, rw, 3.2, 1.6);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Gentle expanding water ripple rings around saucer
    for (let k = 0; k < 2; k++) {
      const p = (t * 0.38 + phase * 0.17 + k * 0.5) % 1;
      ctx.strokeStyle = `rgba(245, 218, 152, ${(1 - p) * (lit ? 0.35 : 0.18)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, ly + 11, (22 + p * 30) * scale, (7 + p * 10) * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(x, ly);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    // 2. Warm backlit emissive halo bloom
    const glowR = (lit ? 76 : 48) * glowStrength * flicker;
    const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, glowR);
    glow.addColorStop(0, lit ? "rgba(255, 238, 168, 0.85)" : "rgba(255, 210, 125, 0.45)");
    glow.addColorStop(0.42, lit ? "rgba(245, 168, 72, 0.34)" : "rgba(230, 148, 65, 0.16)");
    glow.addColorStop(1, "rgba(245, 180, 72, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -10, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 3. Carved wooden lotus-petal floating saucer base (with contact shadow)
    ctx.save();
    ctx.shadowColor = "rgba(4, 10, 14, 0.72)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = "#3a1f14";
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 8, 25, 8.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Lotus petals cradling the lantern base
    for (let a = -3; a <= 3; a++) {
      ctx.save();
      ctx.translate(a * 5.2, 6);
      ctx.rotate(a * 0.22);
      ctx.fillStyle = a % 2 === 0 ? tintCol : "#f6e4c4";
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(-5, -4, 0, -11);
      ctx.quadraticCurveTo(5, -4, 0, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 4. Curved silk-ribbed pagoda lantern body
    const bodyG = ctx.createRadialGradient(0, -12, 2, 0, -10, 26);
    bodyG.addColorStop(0, "#fffbe0");
    bodyG.addColorStop(0.45, tintCol);
    bodyG.addColorStop(1, "#4a1b18");
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, 3);
    ctx.bezierCurveTo(-24, -4, -23, -24, -10, -30);
    ctx.lineTo(10, -30);
    ctx.bezierCurveTo(23, -24, 24, -4, 13, 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Curved bamboo ribs
    ctx.strokeStyle = "rgba(32, 14, 12, 0.45)";
    ctx.lineWidth = 1.2;
    [-6, 0, 6].forEach((rx) => {
      ctx.beginPath();
      ctx.moveTo(rx, -30);
      ctx.quadraticCurveTo(rx * 1.85, -13, rx * 1.1, 3);
      ctx.stroke();
    });

    // Gold pagoda crown finial
    ctx.fillStyle = PAL.ochreBright;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.5;
    roundRect(ctx, -13, -34, 26, 5, 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.quadraticCurveTo(0, -43, 4, -34);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Glowing candle flame core visible through translucent silk
    ctx.fillStyle = `rgba(255, 250, 215, ${(lit ? 0.92 : 0.65) * flicker})`;
    ctx.beginPath();
    ctx.ellipse(0, -13, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (label) {
      ctx.save();
      ctx.fillStyle = "rgba(10, 22, 28, 0.72)";
      roundRect(ctx, x - 26, ly + 18, 52, 17, 8);
      ctx.fill();
      ctx.strokeStyle = lit ? "rgba(245, 206, 112, 0.7)" : "rgba(245, 197, 90, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#f7ecd5";
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(label, x, ly + 30);
      ctx.restore();
    }
  }

  // Detailed Multi-Layered Vietnamese Lotus Blossom & Notched Veined Lily Pad
  function drawDetailedLotus(ctx, x, y, sc, t, ph) {
    ctx.save();
    const bob = Math.sin(t * 1.7 + ph) * 2.8;
    ctx.translate(x, y + bob);
    ctx.scale(sc, sc);

    // Subtle concentric water ripple
    const rp = (t * 0.3 + ph * 0.23) % 1;
    ctx.strokeStyle = `rgba(190, 228, 224, ${(1 - rp) * 0.24})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 10, 38 + rp * 22, 13 + rp * 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Contact shadow under lily pad
    ctx.fillStyle = "rgba(4, 14, 18, 0.55)";
    ctx.beginPath();
    ctx.ellipse(2, 13, 39, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Notched veined lily pad
    const padG = ctx.createRadialGradient(-6, 6, 4, 0, 10, 42);
    padG.addColorStop(0, "#2f856d");
    padG.addColorStop(0.65, "#195649");
    padG.addColorStop(1, "#0d352e");
    ctx.fillStyle = padG;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.ellipse(0, 10, 38, 13.5, 0, 0.18, Math.PI * 2 - 0.14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Radial leaf veins
    ctx.strokeStyle = "rgba(130, 208, 178, 0.32)";
    ctx.lineWidth = 1;
    for (let a = 0.5; a < Math.PI * 2 - 0.3; a += 0.55) {
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(Math.cos(a) * 33, 10 + Math.sin(a) * 11.5);
      ctx.stroke();
    }

    // Outer lotus petals (deep rose-pink)
    for (let a = -3; a <= 3; a++) {
      ctx.save();
      ctx.rotate(a * 0.28);
      const pg = ctx.createLinearGradient(0, 8, 0, -24);
      pg.addColorStop(0, "#c84f73");
      pg.addColorStop(0.55, "#ee88a6");
      pg.addColorStop(1, "#ffe4ec");
      ctx.fillStyle = pg;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-11, -3, -9, -18, 0, -25);
      ctx.bezierCurveTo(9, -18, 11, -3, 0, 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Inner lotus petals (ivory-blush highlight)
    for (let a = -1.5; a <= 1.5; a += 1) {
      ctx.save();
      ctx.rotate(a * 0.24);
      const ig = ctx.createLinearGradient(0, 6, 0, -18);
      ig.addColorStop(0, "#f29ab4");
      ig.addColorStop(1, "#fff6f8");
      ctx.fillStyle = ig;
      ctx.strokeStyle = "rgba(40, 16, 22, 0.65)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(-7, -7, 0, -19);
      ctx.quadraticCurveTo(7, -7, 0, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Golden stamen & seed pod center
    ctx.fillStyle = "#f7ca59";
    ctx.strokeStyle = "#8a5a18";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 7.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff5c8";
    for (let s = -4; s <= 4; s += 2.6) {
      ctx.beginPath();
      ctx.arc(s, 1, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Calligraphic Thuy Mac (Ink-Wash) Multi-Layer Mountain Ridges with Atmospheric Mist
  function drawInkWashMountains(ctx, yBase, t, px, py, opts) {
    const o = opts || {};
    const farCol = o.far || "#152b3b";
    const midCol = o.mid || "#0e202d";
    const nearCol = o.near || "#08141e";
    const rimCol = o.rim || "rgba(218, 228, 232, 0.14)";
    const mistCol = o.mist || "rgba(186, 215, 224, 0.11)";

    const layers = [
      {
        par: 0.12, col: farCol, rim: rimCol, mistY: yBase - 34, mistH: 48,
        pts: [
          [-60, 0], [30, -82], [115, -138], [195, -96], [295, -158], [390, -88],
          [510, -142], [610, -118], [725, -172], [840, -104], [955, -152],
          [1070, -114], [1180, -146], [1340, -68], [1340, 20], [-60, 20]
        ]
      },
      {
        par: 0.22, col: midCol, rim: "rgba(225, 235, 238, 0.10)", mistY: yBase - 22, mistH: 36,
        pts: [
          [-60, 0], [50, -56], [160, -112], [250, -64], [375, -102], [490, -52],
          [635, -96], [760, -60], [895, -116], [1010, -68], [1135, -108],
          [1245, -72], [1340, -40], [1340, 20], [-60, 20]
        ]
      },
      {
        par: 0.34, col: nearCol, rim: "rgba(240, 228, 198, 0.08)", mistY: yBase - 12, mistH: 24,
        pts: [
          [-60, 0], [90, -44], [210, -72], [320, -34], [470, -58], [620, -28],
          [785, -66], [920, -36], [1065, -74], [1205, -46], [1340, -24], [1340, 20], [-60, 20]
        ]
      }
    ];

    layers.forEach((L, idx) => {
      ctx.save();
      ctx.translate((px || 0) * L.par, (py || 0) * L.par * 0.6);

      // Cut-paper shadow between mountain planes
      ctx.shadowColor = "rgba(3, 8, 14, 0.55)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = -4;

      ctx.fillStyle = L.col;
      ctx.beginPath();
      ctx.moveTo(L.pts[0][0], yBase + L.pts[0][1]);
      for (let i = 1; i < L.pts.length - 2; i++) {
        const cur = L.pts[i];
        const nxt = L.pts[i + 1];
        const mx = (cur[0] + nxt[0]) * 0.5;
        const my = (cur[1] + nxt[1]) * 0.5;
        ctx.quadraticCurveTo(cur[0], yBase + cur[1], mx, yBase + my);
      }
      ctx.lineTo(1340, yBase + 16);
      ctx.lineTo(-60, yBase + 16);
      ctx.closePath();
      ctx.fill();

      // Subtle paper-cut backlit rim highlight along ridge crest
      ctx.shadowBlur = 0;
      ctx.strokeStyle = L.rim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(L.pts[0][0], yBase + L.pts[0][1]);
      for (let i = 1; i < L.pts.length - 2; i++) {
        const cur = L.pts[i];
        const nxt = L.pts[i + 1];
        ctx.quadraticCurveTo(cur[0], yBase + cur[1], (cur[0] + nxt[0]) * 0.5, yBase + (cur[1] + nxt[1]) * 0.5);
      }
      ctx.stroke();

      // Drifting atmospheric mist band between mountain planes
      const drift = Math.sin(t * (0.22 + idx * 0.08) + idx * 1.9) * 36;
      const mg = ctx.createLinearGradient(0, L.mistY - L.mistH * 0.5, 0, L.mistY + L.mistH);
      mg.addColorStop(0, "rgba(186, 215, 224, 0)");
      mg.addColorStop(0.5, mistCol);
      mg.addColorStop(1, "rgba(186, 215, 224, 0)");
      ctx.fillStyle = mg;
      ctx.fillRect(-80 + drift, L.mistY - L.mistH * 0.5, 1440, L.mistH * 1.5);

      ctx.restore();
    });
  }

  // Procedural Beveled Wood-Grain Planks with Organic Grain Lines, Knots & Iron Nail Heads
  function drawWoodPlanks(ctx, x, y, w, h, opts) {
    const o = opts || {};
    const horizontal = !!o.horizontal;
    const step = o.step || (horizontal ? 24 : 74);
    const baseColors = o.colors || ["#4a2a16", "#58331c", "#3e2211", "#623920"];
    const seamCol = o.seam || "#160a05";
    const nails = o.nails !== false;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.fillStyle = seamCol;
    ctx.fillRect(x, y, w, h);

    const count = Math.ceil((horizontal ? h : w) / step);
    for (let i = 0; i < count; i++) {
      const col = baseColors[i % baseColors.length];
      if (horizontal) {
        const py = y + i * step;
        const ph = Math.min(step - 2, y + h - py);
        if (ph <= 0) break;
        const g = ctx.createLinearGradient(x, py, x, py + ph);
        g.addColorStop(0, "rgba(255, 212, 160, 0.14)");
        g.addColorStop(0.18, "rgba(0,0,0,0)");
        g.addColorStop(0.84, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(10, 4, 2, 0.36)");
        ctx.fillStyle = col;
        ctx.fillRect(x, py, w, ph);
        ctx.fillStyle = g;
        ctx.fillRect(x, py, w, ph);

        // Organic wood grain lines
        ctx.strokeStyle = "rgba(24, 11, 5, 0.24)";
        ctx.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const gy = py + 5 + k * (ph / 3.4);
          ctx.beginPath();
          ctx.moveTo(x, gy);
          for (let gx = x + 90; gx <= x + w + 90; gx += 90) {
            const wave = Math.sin(gx * 0.015 + i * 2.1 + k) * 2.6;
            ctx.lineTo(gx, gy + wave);
          }
          ctx.stroke();
        }

        // Plank vertical butt-joint & iron nail heads
        const jointX = x + (((i * 271 + 140) % Math.max(180, w - 120)) + 60);
        ctx.strokeStyle = seamCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(jointX, py); ctx.lineTo(jointX, py + ph);
        ctx.stroke();

        if (nails) {
          ctx.fillStyle = "#1b1412";
          [jointX - 10, jointX + 10, x + 22, x + w - 22].forEach((nx) => {
            if (nx > x + 6 && nx < x + w - 6) {
              ctx.beginPath(); ctx.arc(nx, py + ph * 0.34, 2.1, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(nx, py + ph * 0.72, 2.1, 0, Math.PI * 2); ctx.fill();
            }
          });
        }
      } else {
        const px = x + i * step;
        const pw = Math.min(step - 2, x + w - px);
        if (pw <= 0) break;
        const g = ctx.createLinearGradient(px, y, px + pw, y);
        g.addColorStop(0, "rgba(10, 4, 2, 0.34)");
        g.addColorStop(0.22, "rgba(255, 206, 150, 0.08)");
        g.addColorStop(0.78, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(8, 3, 2, 0.42)");
        ctx.fillStyle = col;
        ctx.fillRect(px, y, pw, h);
        ctx.fillStyle = g;
        ctx.fillRect(px, y, pw, h);

        // Vertical wood grain streaks
        ctx.strokeStyle = "rgba(22, 10, 5, 0.22)";
        ctx.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const gx = px + 10 + k * (pw / 3.2);
          ctx.beginPath();
          ctx.moveTo(gx, y);
          for (let gy = y + 60; gy <= y + h + 60; gy += 60) {
            ctx.lineTo(gx + Math.sin(gy * 0.018 + i * 1.7 + k) * 2.5, gy);
          }
          ctx.stroke();
        }
        // Subtle knot on every 3rd plank
        if (i % 3 === 1) {
          const ky = y + 65 + ((i * 83) % Math.max(80, h - 130));
          ctx.strokeStyle = "rgba(20, 9, 4, 0.32)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(px + pw * 0.52, ky, 5, 11, 0.12, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Plane 3 Foreground Curved Paper-Cutout Proscenium Framing (Shadowbox Edge Depth)
  function drawProsceniumFrame(ctx, t, px, py, style) {
    if (window.PTAssets && window.PTAssets.get("proscenium_frame")) {
      window.PTAssets.drawProsceniumAndPaper(ctx, t, px, py, style);
      return;
    }
    ctx.save();
    ctx.translate((px || 0) * 1.15, (py || 0) * 0.8);
    ctx.shadowColor = "rgba(2, 1, 5, 0.85)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;

    if (style === "river") {
      // Graceful paper-cutout weeping willow branches draping from top corners
      const sway = Math.sin(t * 0.85) * 7;
      ctx.fillStyle = "#071016";
      ctx.strokeStyle = "rgba(180, 212, 206, 0.14)";
      ctx.lineWidth = 1.2;

      // Left upper branch arch
      ctx.beginPath();
      ctx.moveTo(-40, -20);
      ctx.lineTo(295, -20);
      ctx.quadraticCurveTo(150, 22, 42, 165);
      ctx.lineTo(-40, 210);
      ctx.closePath();
      ctx.fill();

      // Right upper branch arch
      ctx.beginPath();
      ctx.moveTo(1320, -20);
      ctx.lineTo(995, -20);
      ctx.quadraticCurveTo(1140, 20, 1246, 155);
      ctx.lineTo(1320, 205);
      ctx.closePath();
      ctx.fill();

      // Hanging paper-cut willow tendrils
      const fronds = [
        { x: 34, len: 185, ph: 0.2 }, { x: 78, len: 145, ph: 1.1 }, { x: 132, len: 105, ph: 2.0 },
        { x: 1242, len: 175, ph: 0.8 }, { x: 1196, len: 130, ph: 1.9 }
      ];
      fronds.forEach((f) => {
        const fs = Math.sin(t * 1.1 + f.ph) * 6 + sway * 0.35;
        ctx.strokeStyle = "#08131a";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(f.x, -10);
        ctx.quadraticCurveTo(f.x + fs * 0.5, f.len * 0.5, f.x + fs, f.len);
        ctx.stroke();
        // Paper willow leaves
        ctx.fillStyle = "#0b1a23";
        for (let ly = 26; ly < f.len; ly += 18) {
          const lx = f.x + fs * (ly / f.len);
          ctx.beginPath();
          ctx.ellipse(lx - 5, ly, 7, 2.2, -0.5, 0, Math.PI * 2);
          ctx.ellipse(lx + 5, ly + 4, 7, 2.2, 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    } else if (style === "workshop") {
      // Carved dark-timber overhead rafter beams & corner paper-cut brackets
      ctx.fillStyle = "#120907";
      ctx.fillRect(-40, -18, 1360, 46);
      // Left & right carved corner brackets
      ctx.beginPath();
      ctx.moveTo(-40, 26); ctx.lineTo(135, 26);
      ctx.quadraticCurveTo(46, 46, 18, 175);
      ctx.lineTo(-40, 210); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(1320, 26); ctx.lineTo(1145, 26);
      ctx.quadraticCurveTo(1234, 46, 1262, 175);
      ctx.lineTo(1320, 210); ctx.closePath();
      ctx.fill();
      // Gold lacquer trim edge
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(218, 166, 78, 0.34)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-30, 26); ctx.lineTo(1310, 26);
      ctx.stroke();
    } else {
      // Pavilion: curved lacquer woodblock theater proscenium corners + bamboo sprays
      ctx.fillStyle = "#10080b";
      ctx.beginPath();
      ctx.moveTo(-40, -20); ctx.lineTo(220, -20);
      ctx.quadraticCurveTo(85, 16, 22, 168);
      ctx.lineTo(-40, 220); ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(1320, -20); ctx.lineTo(1060, -20);
      ctx.quadraticCurveTo(1195, 16, 1258, 168);
      ctx.lineTo(1320, 220); ctx.closePath();
      ctx.fill();

      // Subtle gold proscenium curve trim
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(222, 172, 86, 0.36)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(210, -10); ctx.quadraticCurveTo(85, 20, 22, 168);
      ctx.moveTo(1070, -10); ctx.quadraticCurveTo(1195, 20, 1258, 168);
      ctx.stroke();

      // Paper-cut bamboo corner leaves
      const bSway = Math.sin(t * 1.05) * 3;
      ctx.fillStyle = "#0b141a";
      [
        [34, 62, -0.45], [58, 42, -0.25], [22, 102, -0.65],
        [1246, 62, 0.45], [1222, 42, 0.25], [1258, 102, 0.65]
      ].forEach(([bx, by, rot]) => {
        ctx.save();
        ctx.translate(bx + bSway * 0.4, by);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
    ctx.restore();
  }

  function drawCloudScroll(ctx, x, y, s, color = PAL.ochre, alpha = 0.6) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-26, 4);
    ctx.bezierCurveTo(-22, -10, -4, -10, 0, 0);
    ctx.bezierCurveTo(6, -12, 24, -10, 26, 2);
    ctx.bezierCurveTo(28, 10, 14, 12, 10, 4);
    ctx.stroke();
    ctx.restore();
  }

  // Living Ambient Atmosphere: drifting golden dust motes, glowing fireflies & paper lotus petals
  function drawAshMotes(ctx, w, h, t, count = 26, theme = "pavilion") {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = i * 97.31;
      const x = ((seed * 37.1 + t * (9 + (i % 5) * 3.5) + Math.sin(t * 0.75 + seed) * 30) % (w + 40)) - 20;
      const y = h - (((seed * 53.7 + t * (12 + (i % 4) * 4.5)) % (h + 40)) - 20);
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + seed);

      if (i % 5 === 0) {
        // Glowing warm firefly with soft bloom
        const r = 1.8 + (i % 2) * 0.9;
        const fg = ctx.createRadialGradient(x, y, 0.5, x, y, r * 6);
        const col = theme === "river" ? "rgba(232, 248, 152," : "rgba(255, 214, 118,";
        fg.addColorStop(0, col + (0.68 * pulse) + ")");
        fg.addColorStop(1, col + "0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(x, y, r * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 250, 215, ${0.75 * pulse})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (i % 7 === 0 && theme !== "workshop") {
        // Gently drifting cut-paper blossom petal
        const py = ((seed * 41.3 + t * 18) % (h + 40)) - 20;
        const px2 = ((seed * 29.7 + t * 15 + Math.sin(t * 1.4 + seed) * 26) % (w + 40)) - 20;
        ctx.save();
        ctx.translate(px2, py);
        ctx.rotate(t * 0.9 + seed);
        ctx.fillStyle = theme === "river" ? "rgba(246, 178, 198, 0.42)" : "rgba(248, 218, 168, 0.34)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.2, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Warm floating dust mote
        const r = 1.1 + (i % 3) * 0.7;
        const a = 0.14 + 0.18 * pulse;
        ctx.fillStyle = i % 2 === 0 ? `rgba(248, 208, 132, ${a})` : `rgba(235, 222, 198, ${a * 0.72})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Snappy Golden Paper-Sparkle Burst System for Puzzle Solves & Pickups
  const bursts = [];
  function spawnBurst(x, y, count = 22, color = "#ffd97d") {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 75 + Math.random() * 190;
      bursts.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        size: 3 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        col: i % 3 === 0 ? "#fff4cc" : (i % 3 === 1 ? color : "#e45b3e")
      });
      bursts[bursts.length - 1].maxLife = bursts[bursts.length - 1].life;
    }
  }

  function updateAndDrawBursts(ctx, dt) {
    if (!bursts.length) return;
    ctx.save();
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.life -= dt;
      if (p.life <= 0) { bursts.splice(i, 1); continue; }
      p.vy += 260 * dt;
      p.vx *= Math.pow(0.25, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.col;
      // Cut-paper diamond sparkle
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.65, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Animated water basin with rich golden reflections, submerged glint, and floating Lotus Capsule
  function drawWaterBasin(ctx, yTop, h, t, waterLevel, lanternXs, hasCapsule, capsuleCollected) {
    const levelOffset = (3 - waterLevel) * 10;
    const surfY = yTop + levelOffset;
    const basinH = h - levelOffset;

    ctx.save();
    const wg = ctx.createLinearGradient(0, surfY, 0, yTop + h);
    wg.addColorStop(0, "#0b1923");
    wg.addColorStop(0.28, "#142e3b");
    wg.addColorStop(0.72, "#0c1d27");
    wg.addColorStop(1, "#060e14");
    ctx.fillStyle = wg;
    ctx.fillRect(0, surfY, 1280, basinH);

    // Subtle warm reflected glow of the backlit pavilion roof in water
    const pavRef = ctx.createRadialGradient(640, surfY + 18, 20, 640, surfY + 34, 420);
    pavRef.addColorStop(0, "rgba(218, 134, 62, 0.16)");
    pavRef.addColorStop(0.55, "rgba(148, 52, 34, 0.08)");
    pavRef.addColorStop(1, "rgba(10, 22, 30, 0)");
    ctx.fillStyle = pavRef;
    ctx.fillRect(0, surfY, 1280, basinH);

    // Stone basin lip along waterline with beveled highlight & water shadow
    ctx.fillStyle = "#332924";
    ctx.fillRect(0, surfY - 7, 1280, 8);
    ctx.fillStyle = "rgba(241, 202, 120, 0.18)";
    ctx.fillRect(0, surfY - 7, 1280, 2);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, surfY - 7); ctx.lineTo(1280, surfY - 7);
    ctx.moveTo(0, surfY + 1); ctx.lineTo(1280, surfY + 1);
    ctx.stroke();

    // Lush shimmering reflected pagoda & lantern light pillars
    for (let i = 0; i < lanternXs.length; i++) {
      const lx = lanternXs[i];
      // Soft ambient water glow pool
      const lp = ctx.createRadialGradient(lx, surfY + 35, 6, lx, surfY + 45, 95);
      lp.addColorStop(0, "rgba(255, 192, 92, 0.24)");
      lp.addColorStop(1, "rgba(255, 140, 48, 0)");
      ctx.fillStyle = lp;
      ctx.beginPath();
      ctx.ellipse(lx, surfY + 45, 95, 42, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let r = 0; r < 16; r++) {
        const ry = surfY + 10 + r * 10.5;
        if (ry > yTop + h - 8) break;
        const wave = Math.sin(t * 2.5 + r * 0.65 + i * 2) * (6 + r * 0.75);
        const rw = Math.max(10, 46 - r * 1.9 + Math.sin(t * 3.1 + r) * 6);
        const alpha = Math.max(0.04, 0.34 - r * 0.019);
        ctx.fillStyle = r % 3 === 0 ? `rgba(255, 232, 152, ${alpha})` : (r % 3 === 1 ? `rgba(240, 152, 62, ${alpha * 0.9})` : `rgba(198, 62, 38, ${alpha * 0.75})`);
        roundRect(ctx, lx - rw * 0.5 + wave, ry, rw, 3.8, 2);
        ctx.fill();
      }
    }

    // Horizontal woodblock ripple lines
    ctx.strokeStyle = "rgba(148, 202, 214, 0.16)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 24; i++) {
      const ry = surfY + 10 + (i / 24) * (basinH - 18);
      const rx = ((i * 193 + Math.sin(t * 0.8 + i) * 30) % 1160) + 40;
      const rw = 44 + (i % 5) * 26;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + rw * 0.5, ry + Math.sin(t * 2.2 + i) * 2.6, rx + rw, ry);
      ctx.stroke();
    }

    // Decorative floating detailed lotuses at far left & far right edges of basin
    drawDetailedLotus(ctx, 108, surfY + 46, 0.72, t, 0.4);
    drawDetailedLotus(ctx, 1172, surfY + 52, 0.76, t, 2.3);

    // Submerged glowing brass latch beneath murky water (center-right x=815)
    const latchX = 815;
    const latchY = surfY + 74;
    if (!hasCapsule && !capsuleCollected) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.3);
      const lg = ctx.createRadialGradient(latchX, latchY, 3, latchX, latchY, 58);
      lg.addColorStop(0, `rgba(246, 206, 112, ${0.46 * pulse})`);
      lg.addColorStop(0.5, `rgba(104, 178, 164, ${0.2 * pulse})`);
      lg.addColorStop(1, "rgba(10,20,28,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(latchX, latchY, 58, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = 0.48 + 0.22 * pulse;
      ctx.strokeStyle = PAL.ochreBright;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(latchX, latchY, 22, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(latchX, latchY, 10, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Floating Lacquered Lotus Capsule when sluice turned 3 times!
    if (hasCapsule && !capsuleCollected) {
      const bob = Math.sin(t * 2.6) * 4.5;
      const cx = latchX;
      const cy = surfY + 62 + bob;

      for (let k = 0; k < 2; k++) {
        const p = (t * 0.55 + k * 0.5) % 1;
        ctx.strokeStyle = `rgba(235, 206, 138, ${(1 - p) * 0.48})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 10, 26 + p * 44, 9 + p * 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62);
      cg.addColorStop(0, "rgba(255, 218, 128, 0.62)");
      cg.addColorStop(1, "rgba(255, 180, 90, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2.2;
      for (let a = -2; a <= 2; a++) {
        ctx.save();
        ctx.rotate(a * 0.36);
        ctx.fillStyle = a === 0 ? PAL.vermilionBright : PAL.vermilion;
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.quadraticCurveTo(-14, -4, 0, -24);
        ctx.quadraticCurveTo(14, -4, 0, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // Rich Woodblock Folk-Tale Shadow Panels (Boy, Flood, Dragon, Lantern)
  function drawFolkPanelArt(ctx, panelId, x, y, w, h, selected = false, solved = false) {
    const _pk = "panel_" + panelId;
    if (window.PTAssets && window.PTAssets.get(_pk)) {
      const img = window.PTAssets.get(_pk);
      const titles = { dragon: "THE DRAGON", boy: "THE BOY", lantern: "THE LANTERN", flood: "THE FLOOD" };
      ctx.save();
      ctx.fillStyle = "rgba(6, 3, 8, 0.55)";
      roundRect(ctx, x + 5, y + 7, w, h, 5);
      ctx.fill();
      const bg = ctx.createLinearGradient(x, y, x, y + h);
      bg.addColorStop(0, "#efe0be");
      bg.addColorStop(1, "#cfb585");
      ctx.fillStyle = bg;
      roundRect(ctx, x, y, w, h, 5);
      ctx.fill();
      const pad = Math.max(5, Math.round(w * 0.055));
      const labelH = Math.max(20, Math.round(h * 0.145));
      const ix = x + pad, iy = y + pad, iw = w - pad * 2, ih = h - pad * 2 - labelH + 2;
      ctx.save();
      roundRect(ctx, ix, iy, iw, ih, 3);
      ctx.clip();
      ctx.drawImage(img, ix, iy, iw, ih);
      ctx.strokeStyle = "rgba(42, 24, 14, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(ix + 0.5, iy + 0.5, iw - 1, ih - 1);
      ctx.restore();
      ctx.strokeStyle = solved ? "#7be2b0" : (selected ? "#ffd97d" : "#7c5526");
      ctx.lineWidth = selected || solved ? 3 : 2;
      roundRect(ctx, x, y, w, h, 5);
      ctx.stroke();
      ctx.fillStyle = "#24130b";
      ctx.font = "bold " + Math.max(9, Math.round(w * 0.105)) + "px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(titles[panelId] || String(panelId).toUpperCase(), x + w * 0.5, y + h - Math.max(6, Math.round(labelH * 0.30)));
      ctx.restore();
      return;
    }
    ctx.save();

    // Shadow behind panel
    ctx.fillStyle = "rgba(8, 5, 8, 0.45)";
    roundRect(ctx, x + 5, y + 6, w, h, 4);
    ctx.fill();

    // Aged rice-paper parchment background
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    if (panelId === "flood") {
      bg.addColorStop(0, "#cfc5b4");
      bg.addColorStop(1, "#a69c8e");
    } else if (panelId === "lantern") {
      bg.addColorStop(0, "#f0dfb9");
      bg.addColorStop(1, "#d9b478");
    } else {
      bg.addColorStop(0, "#efe1c3");
      bg.addColorStop(1, "#d5bc92");
    }
    ctx.fillStyle = bg;
    roundRect(ctx, x, y, w, h, 4);
    ctx.fill();

    // Clip to inner art window
    const pad = Math.max(6, w * 0.07);
    const ix = x + pad, iy = y + pad, iw = w - pad * 2, ih = h - pad * 2 - Math.max(18, h * 0.14);

    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, iw, ih);
    ctx.clip();

    if (panelId === "boy") {
      // Scene 1: The Boy — dusk moon over quiet river, boy holding small paper puppet
      const sky = ctx.createLinearGradient(ix, iy, ix, iy + ih);
      sky.addColorStop(0, "#24354f");
      sky.addColorStop(0.65, "#4b5e6d");
      sky.addColorStop(1, "#8c7f6a");
      ctx.fillStyle = sky;
      ctx.fillRect(ix, iy, iw, ih);

      // Pale moon
      ctx.fillStyle = "#f5e7c4";
      ctx.beginPath();
      ctx.arc(ix + iw * 0.72, iy + ih * 0.25, iw * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Riverbank & reeds
      ctx.fillStyle = "#18242e";
      ctx.fillRect(ix, iy + ih * 0.74, iw, ih * 0.26);
      ctx.fillStyle = "#1c1718";
      ctx.beginPath();
      ctx.moveTo(ix, iy + ih);
      ctx.lineTo(ix, iy + ih * 0.66);
      ctx.quadraticCurveTo(ix + iw * 0.45, iy + ih * 0.62, ix + iw * 0.62, iy + ih);
      ctx.closePath();
      ctx.fill();

      // Boy silhouette with conical hat (non la)
      const bx = ix + iw * 0.38, by = iy + ih * 0.56;
      ctx.fillStyle = PAL.ink;
      // Body
      ctx.beginPath();
      ctx.moveTo(bx - iw * 0.11, by + ih * 0.24);
      ctx.lineTo(bx - iw * 0.06, by);
      ctx.lineTo(bx + iw * 0.07, by);
      ctx.lineTo(bx + iw * 0.12, by + ih * 0.24);
      ctx.closePath();
      ctx.fill();
      // Head
      ctx.beginPath();
      ctx.arc(bx, by - iw * 0.06, iw * 0.07, 0, Math.PI * 2);
      ctx.fill();
      // Non la hat
      ctx.fillStyle = PAL.ochre;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx - iw * 0.17, by - iw * 0.08);
      ctx.lineTo(bx, by - iw * 0.22);
      ctx.lineTo(bx + iw * 0.17, by - iw * 0.08);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Tiny paper puppet held aloft in his hand
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx + iw * 0.08, by + ih * 0.05);
      ctx.lineTo(bx + iw * 0.26, by - ih * 0.08);
      ctx.stroke();
      ctx.fillStyle = PAL.vermilionBright;
      ctx.beginPath();
      ctx.arc(bx + iw * 0.28, by - ih * 0.11, iw * 0.065, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (panelId === "flood") {
      // Scene 2: The Flood — stormy indigo sky, towering woodblock waves swallowing village roofs
      const sky = ctx.createLinearGradient(ix, iy, ix, iy + ih);
      sky.addColorStop(0, "#101726");
      sky.addColorStop(1, "#2a3b4e");
      ctx.fillStyle = sky;
      ctx.fillRect(ix, iy, iw, ih);

      // Slanted rain streaks
      ctx.strokeStyle = "rgba(210, 224, 232, 0.32)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 12; i++) {
        const rx = ix + (i / 11) * iw;
        ctx.beginPath();
        ctx.moveTo(rx, iy);
        ctx.lineTo(rx - iw * 0.16, iy + ih * 0.52);
        ctx.stroke();
      }

      // Half-submerged village roofs
      ctx.fillStyle = "#5c241d";
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ix + iw * 0.12, iy + ih * 0.62);
      ctx.lineTo(ix + iw * 0.35, iy + ih * 0.44);
      ctx.lineTo(ix + iw * 0.58, iy + ih * 0.62);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Stylized curling woodblock waves
      const waveColors = ["#1c3c4c", "#132a36", "#0b1a24"];
      waveColors.forEach((col, idx) => {
        const wy = iy + ih * (0.56 + idx * 0.13);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(ix, iy + ih);
        ctx.lineTo(ix, wy);
        for (let k = 0; k < 4; k++) {
          const cx = ix + (k + 0.5) * (iw / 3);
          ctx.quadraticCurveTo(cx - iw * 0.1, wy - ih * 0.14, cx + iw * 0.15, wy);
        }
        ctx.lineTo(ix + iw, iy + ih);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#d9e4e0";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    } else if (panelId === "dragon") {
      // Scene 3: The Dragon — golden water-dragon curling up to lift the pavilion
      const sky = ctx.createLinearGradient(ix, iy, ix, iy + ih);
      sky.addColorStop(0, "#1c283b");
      sky.addColorStop(1, "#334c49");
      ctx.fillStyle = sky;
      ctx.fillRect(ix, iy, iw, ih);

      // Sinuous golden dragon body
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = iw * 0.16;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ix + iw * 0.16, iy + ih * 0.86);
      ctx.bezierCurveTo(ix + iw * 0.08, iy + ih * 0.45, ix + iw * 0.88, iy + ih * 0.58, ix + iw * 0.72, iy + ih * 0.26);
      ctx.stroke();

      ctx.strokeStyle = PAL.ochre;
      ctx.lineWidth = iw * 0.12;
      ctx.stroke();

      // Vermilion dorsal fin line
      ctx.strokeStyle = PAL.vermilionBright;
      ctx.lineWidth = iw * 0.032;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Dragon head & glowing pearl
      const hx = ix + iw * 0.68, hy = iy + ih * 0.24;
      ctx.fillStyle = PAL.ochreBright;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(hx, hy, iw * 0.14, iw * 0.09, -0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Pearl
      ctx.fillStyle = "#fff1c2";
      ctx.beginPath();
      ctx.arc(ix + iw * 0.34, iy + ih * 0.22, iw * 0.075, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Small pavilion roof lifted on dragon's back
      ctx.fillStyle = PAL.vermilion;
      ctx.beginPath();
      ctx.moveTo(ix + iw * 0.22, iy + ih * 0.54);
      ctx.lineTo(ix + iw * 0.48, iy + ih * 0.42);
      ctx.lineTo(ix + iw * 0.74, iy + ih * 0.54);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (panelId === "lantern") {
      // Scene 4: The Lantern — warm crimson lotus lantern floating over calm starlit water
      const sky = ctx.createLinearGradient(ix, iy, ix, iy + ih);
      sky.addColorStop(0, "#1c1524");
      sky.addColorStop(0.55, "#422126");
      sky.addColorStop(1, "#16202a");
      ctx.fillStyle = sky;
      ctx.fillRect(ix, iy, iw, ih);

      // Warm radial glow
      const lg = ctx.createRadialGradient(ix + iw * 0.5, iy + ih * 0.5, 4, ix + iw * 0.5, iy + ih * 0.5, iw * 0.45);
      lg.addColorStop(0, "rgba(255, 224, 138, 0.85)");
      lg.addColorStop(0.5, "rgba(218, 90, 42, 0.35)");
      lg.addColorStop(1, "rgba(20, 12, 18, 0)");
      ctx.fillStyle = lg;
      ctx.fillRect(ix, iy, iw, ih);

      // Floating paper lotus lantern
      const lx = ix + iw * 0.5, ly = iy + ih * 0.56;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      for (let a = -2; a <= 2; a++) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(a * 0.38);
        ctx.fillStyle = a === 0 ? "#ffd980" : PAL.vermilionBright;
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.quadraticCurveTo(-iw * 0.12, -ih * 0.08, 0, -ih * 0.24);
        ctx.quadraticCurveTo(iw * 0.12, -ih * 0.08, 0, 8);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Calm golden reflection lines
      ctx.fillStyle = "rgba(255, 214, 122, 0.5)";
      for (let r = 0; r < 4; r++) {
        const rw = iw * (0.42 - r * 0.08);
        ctx.fillRect(lx - rw * 0.5, ly + ih * (0.14 + r * 0.07), rw, 2.5);
      }
    }
    ctx.restore();

    // Inner ink border
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(ix, iy, iw, ih);

    // Outer lacquered wood frame
    ctx.strokeStyle = selected ? PAL.ochreBright : (solved ? PAL.jadeBright : PAL.woodMid);
    ctx.lineWidth = selected ? 4.5 : 3;
    roundRect(ctx, x, y, w, h, 4);
    ctx.stroke();

    // Panel title caption at bottom of card
    const titles = {
      boy: "THE BOY",
      flood: "THE FLOOD",
      dragon: "THE DRAGON",
      lantern: "THE LANTERN"
    };
    ctx.fillStyle = PAL.ink;
    ctx.font = `bold ${Math.max(10, Math.round(w * 0.11))}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(titles[panelId] || "", x + w * 0.5, y + h - Math.max(11, h * 0.08));

    ctx.restore();
  }

  // Intricate hand-painted Vietnamese woodblock water-puppets
  function drawPuppet(ctx, type, x, y, scale, t, headless = false) {
    const sway = Math.sin(t * 1.1 + x * 0.02) * 0.028;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.scale(scale, scale);

    // Subtle hanging shadow behind puppet
    ctx.fillStyle = "rgba(8, 5, 8, 0.34)";
    ctx.beginPath();
    ctx.ellipse(6, 12, 42, 54, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bamboo control rod (sao tre) with segmented nodes
    ctx.fillStyle = "#8a6b38";
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.8;
    ctx.fillRect(-3.5, 36, 7, 114);
    ctx.strokeRect(-3.5, 36, 7, 114);
    for (let ny = 60; ny <= 135; ny += 26) {
      ctx.fillStyle = "#5c4522";
      ctx.fillRect(-5, ny, 10, 3);
    }

    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.1;

    if (type === "teu") {
      // Chu Teu: expressive lacquered wooden jester with articulated joints & silk sash
      // Back silk ribbon flowing
      ctx.strokeStyle = PAL.vermilionBright;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-24, 18); ctx.quadraticCurveTo(-48, 38, -36, 62);
      ctx.moveTo(24, 18); ctx.quadraticCurveTo(48, 38, 36, 62);
      ctx.stroke();

      // Articulated wooden legs tucked above water rod
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.fillStyle = "#d99f72";
      ctx.beginPath();
      ctx.ellipse(-16, 52, 10, 14, 0.25, 0, Math.PI * 2);
      ctx.ellipse(16, 52, 10, 14, -0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Plump painted wooden belly with warm shading
      const bg = ctx.createRadialGradient(-8, 2, 6, 0, 10, 40);
      bg.addColorStop(0, "#f2c89d");
      bg.addColorStop(0.7, "#d99b6c");
      bg.addColorStop(1, "#a66c44");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(0, 10, 35, 37, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Belly button & painted chest shading
      ctx.strokeStyle = "rgba(75, 38, 20, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 14, 3, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-11, -2, 8, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(11, -2, 8, 0.2, Math.PI - 0.2); ctx.stroke();

      // Red lacquered loincloth (kho do) with gold hem trim
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.fillStyle = PAL.vermilion;
      ctx.beginPath();
      ctx.moveTo(-32, 22);
      ctx.quadraticCurveTo(0, 32, 32, 22);
      ctx.lineTo(26, 46);
      ctx.lineTo(0, 58);
      ctx.lineTo(-26, 46);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold embroidered border
      ctx.strokeStyle = PAL.ochreBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-28, 26); ctx.quadraticCurveTo(0, 35, 28, 26);
      ctx.moveTo(-22, 43); ctx.lineTo(0, 53); ctx.lineTo(22, 43);
      ctx.stroke();

      // Articulated jointed arms with hand fans/sleeves
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.fillStyle = "#e3b084";
      // Left arm raised
      ctx.beginPath(); ctx.ellipse(-38, -2, 16, 9, -0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-49, -12, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Right arm out
      ctx.beginPath(); ctx.ellipse(38, 4, 16, 9, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(51, 9, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Wooden shoulder joint pins
      ctx.fillStyle = "#6e472b";
      ctx.beginPath(); ctx.arc(-28, 3, 3.2, 0, Math.PI * 2); ctx.arc(28, 3, 3.2, 0, Math.PI * 2); ctx.fill();

      if (headless) {
        // Broken carved neck peg
        ctx.fillStyle = "#9c7248";
        roundRect(ctx, -7, -38, 14, 16, 3);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#5c3d22";
        ctx.beginPath(); ctx.ellipse(0, -38, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        drawTeuHeadShape(ctx, 0, -44, 24);
      }
    } else if (type === "dragon") {
      // Sinuous Vietnamese Imperial Golden Water-Dragon (Rong Vang)
      // S-curved coiled body
      ctx.lineCap = "round";
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(-36, 46);
      ctx.bezierCurveTo(-52, 10, 44, 26, 26, -12);
      ctx.bezierCurveTo(14, -36, -18, -32, -8, -54);
      ctx.stroke();

      ctx.strokeStyle = PAL.ochre;
      ctx.lineWidth = 20;
      ctx.stroke();

      // Vermilion dorsal ridge scales
      ctx.strokeStyle = PAL.vermilionBright;
      ctx.lineWidth = 6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(-39, 44);
      ctx.bezierCurveTo(-56, 8, 40, 24, 22, -14);
      ctx.bezierCurveTo(10, -38, -22, -34, -12, -56);
      ctx.stroke();
      ctx.setLineDash([]);

      // Belly gold scales highlights
      ctx.strokeStyle = "#fff0ba";
      ctx.lineWidth = 3;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.moveTo(-33, 48);
      ctx.bezierCurveTo(-48, 14, 48, 28, 30, -10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ornate horned dragon head at top (-6, -54)
      ctx.save();
      ctx.translate(-4, -52);
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      // Flaming crimson mane & antlers
      ctx.fillStyle = PAL.vermilionBright;
      ctx.beginPath();
      ctx.moveTo(-14, -8); ctx.lineTo(-30, -24); ctx.lineTo(-10, -14);
      ctx.lineTo(-18, -32); ctx.lineTo(2, -14); ctx.lineTo(14, -28); ctx.lineTo(10, -6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Snout & jaw
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath();
      ctx.ellipse(8, -2, 22, 13, -0.15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Open mouth with pearl
      ctx.fillStyle = PAL.vermilionDark;
      ctx.beginPath();
      ctx.ellipse(18, 4, 10, 5, 0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Long curling golden whiskers
      ctx.strokeStyle = PAL.ochreBright;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(22, -4); ctx.quadraticCurveTo(42, -16, 46, 2);
      ctx.moveTo(20, 4); ctx.quadraticCurveTo(38, 16, 44, 24);
      ctx.stroke();

      // Fierce lacquered eye
      ctx.fillStyle = "#fff8dc";
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(4, -6, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.beginPath(); ctx.arc(5.5, -6, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (type === "buffalo") {
      // Buffalo Boy (Cau Be Chan Trau) riding carved water buffalo with bamboo flute
      // Carved dark slate water buffalo below
      const bufG = ctx.createRadialGradient(-8, 22, 6, 0, 28, 46);
      bufG.addColorStop(0, "#565c69");
      bufG.addColorStop(1, "#252930");
      ctx.fillStyle = bufG;
      ctx.beginPath();
      ctx.ellipse(0, 30, 42, 25, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Sweeping crescent buffalo horns
      ctx.strokeStyle = "#16181c";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(0, 12, 46, Math.PI * 0.88, Math.PI * 1.28); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 12, 46, -Math.PI * 0.28, Math.PI * 0.12); ctx.stroke();

      // Buffalo eyes & nose ring
      ctx.fillStyle = "#e6dfd3";
      ctx.beginPath(); ctx.arc(-14, 26, 3.2, 0, Math.PI * 2); ctx.arc(14, 26, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PAL.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 44, 7, 0, Math.PI * 2); ctx.stroke();

      // Boy seated atop in jade Vietnamese tunic (ao ba ba) with red sash
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.fillStyle = PAL.jade;
      ctx.beginPath();
      ctx.moveTo(-22, 12); ctx.lineTo(-16, -24); ctx.lineTo(16, -24); ctx.lineTo(22, 12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Red waist sash
      ctx.fillStyle = PAL.vermilion;
      ctx.fillRect(-19, -2, 38, 7);
      ctx.strokeRect(-19, -2, 38, 7);

      // Head & gentle smile
      ctx.fillStyle = "#e8be94";
      ctx.beginPath(); ctx.arc(0, -34, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.beginPath(); ctx.arc(-4.5, -35, 1.8, 0, Math.PI * 2); ctx.arc(4.5, -35, 1.8, 0, Math.PI * 2); ctx.fill();

      // Bamboo flute held sideways across his mouth
      ctx.fillStyle = PAL.ochreBright;
      roundRect(ctx, -4, -30, 46, 5, 2);
      ctx.fill(); ctx.stroke();

      // Woven Conical Hat (Non La) with bamboo ribs & red chin strap
      ctx.fillStyle = PAL.ochre;
      ctx.beginPath();
      ctx.moveTo(-38, -38); ctx.lineTo(0, -68); ctx.lineTo(38, -38);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(80, 48, 18, 0.45)";
      ctx.lineWidth = 1.2;
      for (let r = -22; r <= 22; r += 11) {
        ctx.beginPath(); ctx.moveTo(0, -68); ctx.lineTo(r, -38); ctx.stroke();
      }
      ctx.strokeStyle = PAL.vermilionBright;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-13, -38); ctx.quadraticCurveTo(0, -18, 13, -38); ctx.stroke();
    } else if (type === "phoenix") {
      // Imperial Crimson & Gold Phoenix (Phuong Hoang) with layered feathers
      // Layered scalloped golden-crimson tail plumes
      const tailAngles = [-0.42, -0.2, 0, 0.2, 0.42];
      tailAngles.forEach((ang, i) => {
        ctx.save();
        ctx.translate(0, 12);
        ctx.rotate(ang);
        ctx.fillStyle = i % 2 === 0 ? PAL.ochre : PAL.vermilion;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-10, 26, 0, 52 + (i === 2 ? 10 : 0));
        ctx.quadraticCurveTo(10, 26, 0, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Peacock-eye gold medallion on feather tip
        ctx.fillStyle = PAL.jadeBright;
        ctx.beginPath(); ctx.arc(0, 38 + (i === 2 ? 8 : 0), 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // Layered spread wings (outer crimson + inner gold feather tiers)
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.fillStyle = PAL.vermilion;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.bezierCurveTo(24, -10, 58, -28, 52, -56);
        ctx.quadraticCurveTo(32, -38, 16, -24);
        ctx.quadraticCurveTo(6, -12, 0, -8);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Inner gold feather layer
        ctx.fillStyle = PAL.ochreBright;
        ctx.beginPath();
        ctx.moveTo(4, -2);
        ctx.bezierCurveTo(22, -12, 44, -26, 40, -44);
        ctx.quadraticCurveTo(24, -28, 6, -12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // Sculpted golden torso & arched neck
      ctx.fillStyle = PAL.ochre;
      ctx.beginPath(); ctx.ellipse(0, 2, 16, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath(); ctx.arc(0, -34, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Beak & eye
      ctx.fillStyle = PAL.vermilionBright;
      ctx.beginPath(); ctx.moveTo(10, -37); ctx.lineTo(24, -33); ctx.lineTo(10, -29); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.beginPath(); ctx.arc(4, -36, 2.5, 0, Math.PI * 2); ctx.fill();

      // Sweeping triple crown plume
      ctx.strokeStyle = PAL.vermilionBright;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-2, -46); ctx.quadraticCurveTo(-18, -68, -28, -56);
      ctx.moveTo(0, -46); ctx.quadraticCurveTo(-6, -74, -14, -68);
      ctx.stroke();
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath(); ctx.arc(-28, -56, 3.5, 0, Math.PI * 2); ctx.arc(-14, -68, 3.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function drawTeuHeadShape(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;

    // Twin hair topknots
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(-r * 0.72, -r * 0.65, r * 0.34, 0, Math.PI * 2);
    ctx.arc(r * 0.72, -r * 0.65, r * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Plump painted wooden face
    ctx.fillStyle = "#e8bc8e";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = "rgba(196, 62, 48, 0.45)";
    ctx.beginPath();
    ctx.arc(-r * 0.5, r * 0.16, r * 0.26, 0, Math.PI * 2);
    ctx.arc(r * 0.5, r * 0.16, r * 0.26, 0, Math.PI * 2);
    ctx.fill();

    // Happy crescent eyes
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-r * 0.34, -r * 0.1, r * 0.18, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.34, -r * 0.1, r * 0.18, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Wide painted smile
    ctx.beginPath();
    ctx.arc(0, r * 0.2, r * 0.42, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // Stylized instrument glyphs used in shadow-play, chest lock & drum overlay
  function drawDrumGlyph(ctx, instId, x, y, r, color = PAL.ochreBright) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.4;

    if (instId === "trongLon") {
      // Large double circle drum
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (instId === "mo") {
      // Wooden fish clapper (slotted oval)
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.88, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, 0);
      ctx.lineTo(r * 0.55, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.45, 0, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (instId === "trongNho") {
      // Small drum (compact circle with rim ticks)
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + Math.PI * 0.25;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
        ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
        ctx.stroke();
      }
    } else if (instId === "chieng") {
      // Suspended gong (diamond-boss inside circle + top bar)
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.85);
      ctx.lineTo(r * 0.9, -r * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Hand-drawn inventory item icons
  function drawItemIcon(ctx, itemId, cx, cy, r = 20) {
    const _imap = {
      carvingChisel: "prop_chisel",
      brassKey: "prop_key",
      cabinetKey: "prop_key",
      teuHead: "prop_puppet_teu",
      dragonMask: "prop_dragon_carved",
      dragonPuppet: "prop_puppet_dragon"
    };
    const _ik = _imap[itemId];
    if (window.PTAssets && _ik && window.PTAssets.get(_ik)) {
      window.PTAssets.drawSprite(ctx, _ik, cx, cy, r * 2.25, r * 2.25, {
        shadowBlur: 8, shadowOffsetY: 4
      });
      return;
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;

    if (itemId === "teuHead") {
      drawTeuHeadShape(ctx, 0, 2, r * 0.78);
    } else if (itemId === "sluiceCrank") {
      // Brass Sluice Crank
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath();
      ctx.arc(-r * 0.45, r * 0.35, r * 0.36, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = PAL.ochre;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, r * 0.22);
      ctx.lineTo(r * 0.48, -r * 0.42);
      ctx.stroke();
      ctx.fillStyle = PAL.vermilionBright;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(r * 0.52, -r * 0.46, r * 0.26, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (itemId === "waxSeal") {
      // Red Wax Seal
      ctx.fillStyle = PAL.vermilionBright;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = PAL.ochreBright;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PAL.ochreBright;
      ctx.fillRect(-3, -6, 6, 12);
      ctx.fillRect(-6, -3, 12, 6);
    } else if (itemId === "drumstick") {
      // Drumstick (Dui Trong) with red tassel
      ctx.rotate(-0.65);
      ctx.fillStyle = "#6e3824";
      roundRect(ctx, -r * 0.85, -3, r * 1.45, 6, 3);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.paper;
      ctx.beginPath();
      ctx.arc(r * 0.65, 0, r * 0.32, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Red tassel
      ctx.strokeStyle = PAL.vermilionBright;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, 2);
      ctx.lineTo(-r * 0.95, r * 0.55);
      ctx.stroke();
    } else if (itemId === "paperLotus") {
      // Folded Paper Lotus
      for (let a = -2; a <= 2; a++) {
        ctx.save();
        ctx.rotate(a * 0.42);
        ctx.fillStyle = a === 0 ? "#fff1d0" : "#e8b4a0";
        ctx.beginPath();
        ctx.moveTo(0, r * 0.45);
        ctx.quadraticCurveTo(-r * 0.38, -r * 0.1, 0, -r * 0.78);
        ctx.quadraticCurveTo(r * 0.38, -r * 0.1, 0, r * 0.45);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.22, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (itemId === "ironKey") {
      // Ornate Iron Trapdoor Key
      ctx.rotate(-0.55);
      ctx.strokeStyle = "#2b3038";
      ctx.fillStyle = "#5a6370";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-r * 0.48, 0, r * 0.36, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#181d24";
      ctx.beginPath();
      ctx.arc(-r * 0.48, 0, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6c7582";
      roundRect(ctx, -r * 0.15, -3.5, r * 1.05, 7, 2);
      ctx.fill(); ctx.stroke();
      // Key teeth
      ctx.fillRect(r * 0.42, 3, 5, 9);
      ctx.fillRect(r * 0.68, 3, 5, 11);
      ctx.strokeRect(r * 0.42, 3, 5, 9);
      ctx.strokeRect(r * 0.68, 3, 5, 11);

    } else if (itemId === "carvingChisel") {
      // Master Carving Chisel (jackfruit wood handle + steel gouge)
      ctx.rotate(-0.62);
      ctx.fillStyle = "#8a5228";
      roundRect(ctx, -r * 0.85, -4.5, r * 0.9, 9, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ochreBright;
      ctx.fillRect(r * 0.02, -4.5, r * 0.16, 9);
      ctx.strokeRect(r * 0.02, -4.5, r * 0.16, 9);
      ctx.fillStyle = "#c8d0dc";
      ctx.beginPath();
      ctx.moveTo(r * 0.18, -3.5);
      ctx.lineTo(r * 0.88, -5);
      ctx.lineTo(r * 0.94, 0);
      ctx.lineTo(r * 0.88, 5);
      ctx.lineTo(r * 0.18, 3.5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (itemId === "lacquerBrush") {
      // Lacquered Mixing Brush with vermilion tip
      ctx.rotate(-0.65);
      ctx.fillStyle = "#4c1c18";
      roundRect(ctx, -r * 0.85, -3.2, r * 1.15, 6.4, 3);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ochreBright;
      ctx.fillRect(r * 0.25, -4, r * 0.2, 8);
      ctx.strokeRect(r * 0.25, -4, r * 0.2, 8);
      ctx.fillStyle = PAL.vermilionBright;
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -4.5);
      ctx.quadraticCurveTo(r * 0.85, -3, r * 0.95, 0);
      ctx.quadraticCurveTo(r * 0.85, 3, r * 0.45, 4.5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (itemId === "goldenLacquer") {
      // Imperial Gold-Vermilion Lacquer Bowl
      ctx.fillStyle = "#2b1618";
      ctx.beginPath();
      ctx.arc(0, 2, r * 0.72, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath();
      ctx.ellipse(0, 2, r * 0.7, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.vermilionBright;
      ctx.beginPath();
      ctx.ellipse(0, 2, r * 0.45, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === "brassWeights") {
      // Set of Guild Brass Weights
      const ws = [[-r * 0.42, 4, r * 0.28, r * 0.56], [0, 0, r * 0.34, r * 0.68], [r * 0.44, 6, r * 0.24, r * 0.48]];
      ws.forEach(([wx, wy, ww, wh]) => {
        ctx.fillStyle = PAL.ochreBright;
        roundRect(ctx, wx - ww * 0.5, wy - wh * 0.35, ww, wh, 3);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(wx, wy - wh * 0.35 - 3, 3.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });
    } else if (itemId === "shadowCutout") {
      // Articulated Dragon Shadow Cutout
      ctx.fillStyle = "#1c1218";
      ctx.strokeStyle = PAL.ochreBright;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.35);
      ctx.quadraticCurveTo(-r * 0.35, -r * 0.65, r * 0.15, -r * 0.2);
      ctx.quadraticCurveTo(r * 0.48, -r * 0.72, r * 0.76, -r * 0.15);
      ctx.quadraticCurveTo(r * 0.42, r * 0.48, -r * 0.1, r * 0.18);
      ctx.quadraticCurveTo(-r * 0.42, r * 0.62, -r * 0.72, r * 0.35);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.vermilionBright;
      ctx.beginPath(); ctx.arc(r * 0.42, -r * 0.22, 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (itemId === "workshopKey") {
      // Master Guild Brass Key
      ctx.rotate(-0.55);
      ctx.fillStyle = PAL.ochreBright;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-r * 0.48, 0, r * 0.38, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.vermilion;
      ctx.beginPath();
      ctx.arc(-r * 0.48, 0, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.ochre;
      roundRect(ctx, -r * 0.12, -3.5, r * 1.0, 7, 2);
      ctx.fill(); ctx.stroke();
      ctx.fillRect(r * 0.35, 3, 5, 10);
      ctx.fillRect(r * 0.62, 3, 5, 12);
      ctx.strokeRect(r * 0.35, 3, 5, 10);
      ctx.strokeRect(r * 0.62, 3, 5, 12);
    } else if (itemId === "lanternHook") {
      // Bamboo Lantern Hook
      ctx.rotate(-0.5);
      ctx.fillStyle = "#c8a052";
      roundRect(ctx, -r * 0.88, -3, r * 1.38, 6, 3);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = PAL.ochreBright;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(r * 0.56, 0, r * 0.26, -Math.PI * 0.7, Math.PI * 0.8);
      ctx.stroke();
    } else if (itemId === "rudderPin") {
      // Brass Rudder Pin
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath();
      ctx.arc(0, -r * 0.45, r * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      roundRect(ctx, -4.5, -r * 0.15, 9, r * 0.95, 3);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.jadeBright;
      ctx.beginPath(); ctx.arc(0, -r * 0.45, r * 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (itemId === "spiritMask") {
      // Porcelain River Spirit Mask
      ctx.fillStyle = "#f4efe8";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.58, r * 0.74, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b6f7a";
      ctx.beginPath(); ctx.ellipse(-r * 0.22, -r * 0.12, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.22, -r * 0.12, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PAL.vermilionBright;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, r * 0.18, r * 0.22, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.fillStyle = "#e87a98";
      ctx.beginPath(); ctx.arc(0, -r * 0.46, 3.8, 0, Math.PI * 2); ctx.fill();
    } else if (itemId === "bellMallet") {
      // Jade-Tipped Bell Mallet
      ctx.rotate(-0.6);
      ctx.fillStyle = "#5c3622";
      roundRect(ctx, -r * 0.84, -3, r * 1.4, 6, 3);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAL.jadeBright;
      ctx.beginPath();
      ctx.arc(r * 0.6, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (itemId === "lotusIncense") {
      // Moon-Lotus Incense Bundle
      for (let k = -1; k <= 1; k++) {
        ctx.strokeStyle = "#8a5032";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(k * 5, r * 0.72);
        ctx.lineTo(k * 7, -r * 0.62);
        ctx.stroke();
        ctx.fillStyle = "#ff8a50";
        ctx.beginPath(); ctx.arc(k * 7, -r * 0.65, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#e87a98";
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      roundRect(ctx, -10, 2, 20, 10, 4);
      ctx.fill(); ctx.stroke();
    } else if (itemId === "riverMedallion") {
      // Grand River Medallion (Gold + Moon-Teal + Lotus)
      ctx.fillStyle = PAL.ochreBright;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#184f5c";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f9e39e";
      ctx.beginPath();
      ctx.arc(0, -2, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e87a98";
      ctx.beginPath();
      ctx.arc(0, r * 0.24, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function adaptInputCopy(text, touchMode) {
    if (!text) return "";
    if (!touchMode) return String(text);
    return String(text).replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap");
  }

  // Draws an in-scene tooltip/prompt banner that automatically:
  // 1) adapts Click -> Tap on touch/portrait devices
  // 2) clamps inside the visible portrait viewport with 64px CSS margins so it NEVER clips behind < / > pan buttons!
  function drawSceneBanner(ctx, rawText, cx, y, strokeColor, state) {
    const v = state && state._view;
    const touchMode = !!(state && state._touchMode);
    const text = adaptInputCopy(rawText, touchMode);
    ctx.save();
    ctx.font = "italic 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let maxW = 460;
    let minX = 24;
    let maxX = 1256;
    if (v && v.portrait && v.scale > 0) {
      // Leave 64 CSS px clear on both left and right edges (pan arrows are 44px + 6px = 50px)
      const marginScene = Math.ceil(64 / v.scale);
      minX = v.panX + marginScene;
      maxX = v.panX + v.visW - marginScene;
      maxW = Math.max(150, maxX - minX);
    }

    const words = text.split(/\s+/);
    const lines = [];
    let cur = "";
    const textMaxW = Math.max(110, maxW - 28);
    for (let i = 0; i < words.length; i++) {
      const cand = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(cand).width > textMaxW && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = cand;
      }
    }
    if (cur) lines.push(cur);

    let longest = 0;
    for (let i = 0; i < lines.length; i++) {
      longest = Math.max(longest, ctx.measureText(lines[i]).width);
    }
    const bw = Math.min(maxW, Math.max(170, Math.ceil(longest + 32)));
    const bh = lines.length > 1 ? 42 : 28;
    let bx = Math.round(cx - bw * 0.5);
    if (bx < minX) bx = Math.round(minX);
    if (bx + bw > maxX) bx = Math.round(maxX - bw);
    const by = Math.round(y - bh * 0.5);

    ctx.fillStyle = "rgba(16, 11, 14, 0.84)";
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.strokeStyle = strokeColor || PAL.ochre;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = PAL.paper;
    if (lines.length === 1) {
      ctx.fillText(lines[0], bx + bw * 0.5, by + bh * 0.5 + 1);
    } else {
      ctx.fillText(lines[0], bx + bw * 0.5, by + 13);
      ctx.fillText(lines[1], bx + bw * 0.5, by + 29);
    }
    A_LAST.x = bx; A_LAST.y = by; A_LAST.w = bw; A_LAST.h = bh; A_LAST.text = text;
    ctx.restore();
  }
  const A_LAST = { x: 0, y: 0, w: 0, h: 0, text: "" };

  window.PTArt = {
    get lastBanner() { return A_LAST; },
    PAL,
    applyPaperOverlay,
    roundRect,
    withPaperShadow,
    drawSilkLantern,
    drawWaterLantern,
    drawDetailedLotus,
    drawInkWashMountains,
    drawWoodPlanks,
    drawProsceniumFrame,
    spawnBurst,
    updateAndDrawBursts,
    drawCloudScroll,
    drawAshMotes,
    drawWaterBasin,
    drawFolkPanelArt,
    drawPuppet,
    drawTeuHeadShape,
    drawDrumGlyph,
    drawItemIcon,
    adaptInputCopy,
    drawSceneBanner
  };
})();
