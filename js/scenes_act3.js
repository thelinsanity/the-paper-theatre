// Act III — The Moonlit River Finale (4 illustrated woodblock rooms + interactive overlays)
(function () {
  const A = window.PTArt;
  const P = A.PAL;

  const R = {
    skyTop: "#06151e",
    skyMid: "#103240",
    skyLow: "#1b5060",
    waterTop: "#0d303d",
    waterBot: "#06171f",
    moon: "#fff3cc",
    gold: "#f5c55a",
    lotus: "#e87a98",
    lotusHi: "#f8b4c8",
    crimson: "#a82828",
    crimsonHi: "#d43c32",
    cream: "#f6ebd4"
  };

  function drawMoonlitSkyAndRiver(ctx, t, moonX, moonY, waterY, px = 0, py = 0) {
    const sg = ctx.createLinearGradient(0, 0, 0, waterY);
    sg.addColorStop(0, "#05121b");
    sg.addColorStop(0.52, "#0f2e3d");
    sg.addColorStop(1, "#1e5161");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, 1280, waterY);

    // Delicate twilight stars
    ctx.save();
    for (let i = 0; i < 28; i++) {
      const sx = (i * 173.7 + 41) % 1240 + 20;
      const sy = (i * 67.3 + 19) % Math.max(80, waterY - 120) + 18;
      const tw = 0.25 + 0.45 * Math.sin(t * 1.8 + i * 2.1);
      ctx.fillStyle = "rgba(255, 246, 214, " + tw + ")";
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 1.7 : 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Plane 0: Luminous backlit Full Moon halo, disc & drifting ink-wash clouds
    ctx.save();
    ctx.translate(px * 0.08, py * 0.06);
    const mg = ctx.createRadialGradient(moonX, moonY, 16, moonX, moonY, 215);
    mg.addColorStop(0, "rgba(255, 248, 218, 0.96)");
    mg.addColorStop(0.28, "rgba(248, 210, 120, 0.42)");
    mg.addColorStop(0.62, "rgba(92, 164, 174, 0.14)");
    mg.addColorStop(1, "rgba(29, 90, 104, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(moonX, moonY, 215, 0, Math.PI * 2); ctx.fill();

    // Paper-cut full moon disc with warm rim
    ctx.shadowColor = "rgba(255, 236, 175, 0.65)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = R.moon;
    ctx.beginPath(); ctx.arc(moonX, moonY, 47, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Subtle woodblock cloud wisps drifting past the moon
    const cDrift = Math.sin(t * 0.25) * 18;
    ctx.fillStyle = "rgba(218, 236, 234, 0.12)";
    A.roundRect(ctx, moonX - 115 + cDrift, moonY + 14, 118, 12, 6);
    ctx.fill();
    A.roundRect(ctx, moonX + 18 - cDrift * 0.8, moonY - 24, 96, 10, 5);
    ctx.fill();
    ctx.restore();

    // Calligraphic Thuy Mac (ink-wash) 3-layer mountain ridges with atmospheric mist bands
    A.drawInkWashMountains(ctx, waterY + 2, t, px, py, {
      far: "#143846",
      mid: "#0c2734",
      near: "#071a24",
      rim: "rgba(220, 240, 236, 0.18)",
      mist: "rgba(195, 230, 232, 0.13)"
    });

    // Shimmering moonlit river water
    const wg = ctx.createLinearGradient(0, waterY, 0, 720);
    wg.addColorStop(0, "#194f5f");
    wg.addColorStop(0.28, "#103846");
    wg.addColorStop(0.72, R.waterTop);
    wg.addColorStop(1, R.waterBot);
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterY, 1280, 720 - waterY);

    // Horizon mist glow on water line
    const hg = ctx.createLinearGradient(0, waterY - 8, 0, waterY + 28);
    hg.addColorStop(0, "rgba(210, 238, 234, 0.18)");
    hg.addColorStop(1, "rgba(20, 62, 74, 0)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, waterY - 8, 1280, 36);

    // Soft ambient moonlight reflection pool in river
    const mrp = ctx.createRadialGradient(moonX, waterY + 75, 10, moonX, waterY + 95, 185);
    mrp.addColorStop(0, "rgba(255, 238, 182, 0.24)");
    mrp.addColorStop(1, "rgba(255, 220, 140, 0)");
    ctx.fillStyle = mrp;
    ctx.beginPath();
    ctx.ellipse(moonX, waterY + 95, 185, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Moon shimmer ripples
    ctx.save();
    for (let i = 0; i < 15; i++) {
      const ry = waterY + 12 + i * 19;
      const rw = Math.max(20, 114 - i * 6.2) + Math.sin(t * 2.1 + i) * 16;
      const ox = Math.sin(t * 1.4 + i * 0.9) * 11;
      ctx.fillStyle = "rgba(255, 242, 196, " + Math.max(0.04, 0.34 - i * 0.02) + ")";
      A.roundRect(ctx, moonX - rw * 0.5 + ox, ry, rw, 3.8, 2);
      ctx.fill();
    }
    // Gentle ambient water ripple lines across river
    ctx.strokeStyle = "rgba(162, 218, 222, 0.13)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 18; i++) {
      const ry = waterY + 16 + i * 16;
      const rx = ((i * 211 + Math.sin(t * 0.7 + i) * 28) % 1140) + 50;
      const rw = 38 + (i % 4) * 24;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + rw * 0.5, ry + Math.sin(t * 2 + i) * 2.2, rx + rw, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLotusBlossom(ctx, x, y, sc, t, ph) {
    A.drawDetailedLotus(ctx, x, y, sc, t, ph);
  }

  // Helper: Weathered Rope-Wrapped Mooring Piling with Vermilion Lacquer Band & Cap
  function drawMooringPost(ctx, mx, topY, h) {
    ctx.save();
    A.withPaperShadow(ctx, 2, () => {
      const pg = ctx.createLinearGradient(mx - 20, topY, mx + 20, topY);
      pg.addColorStop(0, "#2c180e");
      pg.addColorStop(0.38, "#6a4128");
      pg.addColorStop(0.75, "#462918");
      pg.addColorStop(1, "#21110a");
      ctx.fillStyle = pg;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.4;
      A.roundRect(ctx, mx - 20, topY, 40, h, 8);
      ctx.fill(); ctx.stroke();
    });

    // Vertical wood grain lines on piling
    ctx.strokeStyle = "rgba(18, 8, 4, 0.35)";
    ctx.lineWidth = 1.1;
    [-9, 2, 11].forEach((ox) => {
      ctx.beginPath();
      ctx.moveTo(mx + ox, topY + 12);
      ctx.lineTo(mx + ox, topY + h - 8);
      ctx.stroke();
    });

    // Carved brass/lacquer top cap
    ctx.fillStyle = "#c9963e";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(mx, topY + 5, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Vermilion lacquer ring band
    ctx.fillStyle = R.crimson;
    ctx.fillRect(mx - 19, topY + 18, 38, 11);
    ctx.fillStyle = R.gold;
    ctx.fillRect(mx - 19, topY + 18, 38, 2);
    ctx.fillRect(mx - 19, topY + 27, 38, 2);

    // Coiled braided hemp mooring rope wraps
    ctx.strokeStyle = "#b89662";
    ctx.lineWidth = 3.2;
    for (let r = 0; r < 3; r++) {
      const ry = topY + 42 + r * 6;
      ctx.beginPath();
      ctx.moveTo(mx - 20, ry);
      ctx.quadraticCurveTo(mx, ry + 4.5, mx + 20, ry - 1);
      ctx.stroke();
    }
    ctx.strokeStyle = "#5a4224";
    ctx.lineWidth = 1;
    for (let r = 0; r < 3; r++) {
      const ry = topY + 44 + r * 6;
      ctx.beginPath();
      ctx.moveTo(mx - 19, ry);
      ctx.quadraticCurveTo(mx, ry + 4.5, mx + 19, ry - 1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // =========================================================================
  // ACT III ROOM 1: LOTUS POND PIER
  // =========================================================================
  function renderLotusPier(ctx, state, t, px, py) {
    const A_IMG = window.PTAssets;
    if (A_IMG && A_IMG.get("act3_pier_bg")) {
      A_IMG.drawBackdrop(ctx, "act3_pier_bg", px, py, 0.20, { overscan: 1.05 });

      ctx.save();
      ctx.translate(px * 0.28, py * 0.18);

      const mPulse = 0.90 + 0.10 * Math.sin(t * 1.3);
      A_IMG.drawLightPool(ctx, 890, 158, 175, "rgba(255, 240, 194, 0.36)", "rgba(218, 190, 130, 0.10)", 0.62 * mPulse);

      const lSolved = !!state.puzzles.lanternsSolved;
      const lanternDefs = [
        { x: 430, y: 392, name: "Lotus", col: "rgba(255, 148, 184, 0.68)", rgb: [255, 142, 180] },
        { x: 585, y: 368, name: "Crane", col: "rgba(128, 228, 222, 0.68)", rgb: [128, 226, 220] },
        { x: 740, y: 396, name: "Carp",  col: "rgba(255, 194, 88, 0.72)",  rgb: [255, 190, 86] },
        { x: 885, y: 362, name: "Moon",  col: "rgba(255, 242, 200, 0.72)", rgb: [255, 240, 196] }
      ];

      // Organic reflections: vertically flipped lantern sprites sliced into thin wave strips,
      // gently displaced by sine ripple, fading downward, over a soft colored water glow.
      lanternDefs.forEach((ld, idx) => {
        const img = A_IMG.get("prop_lantern_" + ld.name.toLowerCase());
        if (!img) return;
        const cr = ld.rgb[0], cg2 = ld.rgb[1], cb = ld.rgb[2];
        const ph = idx * 1.4;
        const ly = ld.y + Math.sin(t * 1.9 + ph) * 3.8;
        const flick = 0.88 + 0.12 * Math.sin(t * 6.4 + ph * 2.7);
        const boost = lSolved ? 1.12 : 1.0;
        const sz = 92;
        const aspect = img.naturalWidth / img.naturalHeight;
        let dw = sz, dh = sz / aspect;
        if (dh > sz) { dh = sz; dw = sz * aspect; }
        const icy = ly - 8;
        const top = icy + dh * 0.5;          // sprite bottom = contact with water
        const reflH = dh * 0.92;
        const strips = 92;
        const sh = dh / strips;
        ctx.save();
        // soft radial colored water glow beneath the lantern
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const gg = ctx.createRadialGradient(ld.x, top + 10, 4, ld.x, top + 10, 78);
        const ga = 0.20 * boost * flick;
        gg.addColorStop(0, "rgba(" + cr + "," + cg2 + "," + cb + "," + ga + ")");
        gg.addColorStop(0.5, "rgba(" + cr + "," + cg2 + "," + cb + "," + (ga * 0.35) + ")");
        gg.addColorStop(1, "rgba(" + cr + "," + cg2 + "," + cb + ",0)");
        ctx.fillStyle = gg;
        ctx.save();
        ctx.translate(ld.x, top + 10);
        ctx.scale(1, 1.35);
        ctx.translate(-ld.x, -(top + 10));
        ctx.beginPath(); ctx.arc(ld.x, top + 10, 78, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.restore();
        // flipped sprite strips
        ctx.globalCompositeOperation = "screen";
        ctx.filter = "blur(1.6px)";
        for (let i = 0; i < strips; i++) {
          const k = i / strips;                 // 0 at waterline -> 1 far
          const srcY = img.naturalHeight * (1 - (i + 1) / strips);
          const srcH = img.naturalHeight / strips + 0.6;
          const dy = top + i * sh * 0.92;
          if (dy > top + reflH) break;
          const wob = Math.sin(t * 2.3 + i * 0.55 + ph) * (1.2 + k * 4.2) + Math.sin(t * 1.3 - i * 0.23 + ph) * 1.4;
          const stretch = 1 + 0.05 * Math.sin(t * 1.7 + i * 0.4 + ph) * k;
          const a = (0.27 - k * 0.21) * boost * flick;
          ctx.globalAlpha = Math.max(0, a);
          ctx.drawImage(img, 0, srcY, img.naturalWidth, srcH,
            ld.x - dw * 0.5 * stretch + wob, dy, dw * stretch, sh * 0.92 + 0.7);
        }
        ctx.restore();
      });

      lanternDefs.forEach((ld, idx) => {
        A.drawWaterLantern(ctx, ld.x, ld.y, 1.0, t, idx * 1.4, lSolved ? 1.25 : 0.95, ld.col, ld.name, lSolved);
      });

      if (lSolved && !state.collected.rudderPin) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 4);
        ctx.save();
        ctx.fillStyle = "rgba(10, 22, 30, 0.88)";
        ctx.strokeStyle = "rgba(245, 197, 90, " + pulse + ")";
        ctx.lineWidth = 2.6;
        A.roundRect(ctx, 565, 444, 150, 96, 12);
        ctx.fill(); ctx.stroke();
        A.drawItemIcon(ctx, "rudderPin", 640, 486, 26);
        ctx.fillStyle = R.gold;
        ctx.font = "bold 11px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("BRASS RUDDER PIN", 640, 528);
        ctx.restore();
      }

      const hovLabel3 = (state.pointer && state.pointer.hovering) ? (state.pointer.label || "") : "";
      const hovHook = hovLabel3 === "Take Bamboo Lantern Hook";
      const hovZodiac = hovLabel3 === "Read River Zodiac Plaque";

      // River Zodiac Plaque — painted carved teak signpost standing on the left pier deck
      // beside the rope-wrapped bollard (hotspot a3_zodiac)
      {
        const zPulse = 0.5 + 0.5 * Math.sin(t * 2.0);
        ctx.save();
        ctx.fillStyle = "rgba(4, 3, 6, 0.55)";
        ctx.beginPath(); ctx.ellipse(214, 556, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        A_IMG.drawSprite(ctx, "prop_zodiac_plaque", 212, 484, 76, 146, {
          glowColor: hovZodiac ? "rgba(255, 210, 120, 0.55)" : "rgba(255, 200, 110, " + (0.06 + 0.04 * zPulse) + ")",
          glowRadius: hovZodiac ? 0.9 : 0.6,
          shadowColor: "rgba(2, 4, 10, 0.8)", shadowBlur: 14, shadowOffsetX: 6, shadowOffsetY: 8
        });
        ctx.save();
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.9)";
        ctx.shadowBlur = 5;
        if (hovZodiac) {
          ctx.fillStyle = "#fff0c4";
          ctx.font = "bold 11px Georgia, serif";
          ctx.fillText("ZODIAC PLAQUE", 212, 572);
          ctx.font = "italic 11px Georgia, serif";
          ctx.fillStyle = "#f3d79a";
          ctx.fillText(A.adaptInputCopy("(Click to read)", state._touchMode), 214, 580);
        }
        ctx.restore();
      }

      // Bamboo Lantern Hook — painted sprite resting on the wooden pier deck (hotspot a3_pick_hook)
      if (!state.collected.lanternHook) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
        A_IMG.drawSprite(ctx, "prop_lantern_hook", 372, 552, 156, 42, {
          rotation: -0.05,
          glowColor: hovHook ? "rgba(255, 214, 124, 0.6)" : "rgba(255, 200, 110, " + (0.14 + 0.08 * pulse) + ")",
          glowRadius: hovHook ? 0.8 : 0.55,
          shadowColor: "rgba(2, 3, 8, 0.82)", shadowBlur: 8, shadowOffsetY: 5
        });
        if (hovHook) {
          ctx.save();
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(0,0,0,0.9)";
          ctx.shadowBlur = 5;
          ctx.fillStyle = "#ffe6a8";
          ctx.font = "italic 12px Georgia, serif";
          ctx.fillText("Bamboo Lantern Hook", 372, 580);
          ctx.restore();
        }
      }

      A.drawSceneBanner(
        ctx,
        lSolved ? "The lanterns glow in constellation — claim the Brass Rudder Pin" : "Use the Bamboo Lantern Hook to light the 4 Paper Lanterns",
        640,
        578,
        lSolved ? P.jadeBright : R.gold,
        state
      );

      ctx.restore();

      A.drawProsceniumFrame(ctx, t, px, py, "river");
      A.drawAshMotes(ctx, 1280, 720, t, 34, "river");
      return;
    }
    drawMoonlitSkyAndRiver(ctx, t, 960, 138, 330, px, py);

    ctx.save();
    ctx.translate(px * 0.30, py * 0.20);

    // Detailed Floating Lotus Blossoms & Notched Lily Pads
    drawLotusBlossom(ctx, 180, 418, 0.94, t, 0.2);
    drawLotusBlossom(ctx, 1085, 428, 0.98, t, 1.8);
    drawLotusBlossom(ctx, 940, 382, 0.74, t, 3.1);
    // Round 2: moved clear of the River Zodiac Plaque's bottom-right corner (was 310, 376)
    drawLotusBlossom(ctx, 356, 466, 0.6, t, 4.4);

    // 4 Ornate Floating Vietnamese Water Lanterns (Hoa Dang) with Shimmering Reflections!
    const lSolved = !!state.puzzles.lanternsSolved;
    const lanternDefs = [
      { x: 430, y: 392, name: "Lotus", col: "#ee7a9c" },
      { x: 585, y: 368, name: "Crane", col: "#74d4cc" },
      { x: 740, y: 396, name: "Carp", col: "#f5b848" },
      { x: 885, y: 362, name: "Moon", col: "#fff0be" }
    ];
    lanternDefs.forEach((ld, idx) => {
      A.drawWaterLantern(ctx, ld.x, ld.y, 1.0, t, idx * 1.4, lSolved ? 1.25 : 0.95, ld.col, ld.name, lSolved);
    });
    // Round 2: soft colored vertical water reflections under each floating hoa dang
    // Lotus -> rose-pink, Crane -> aqua-cyan, Carp -> amber-gold, Moon -> ivory-gold
    const reflCols = [
      [255, 142, 180],
      [128, 226, 220],
      [255, 190, 86],
      [255, 240, 196]
    ];
    lanternDefs.forEach((ld, idx) => {
      const [cr, cg2, cb] = reflCols[idx];
      const ph = idx * 1.4;
      const ly = ld.y + Math.sin(t * 1.9 + ph) * 3.8;
      const flick = 0.88 + 0.12 * Math.sin(t * 6.4 + ph * 2.7);
      const boost = (lSolved ? 1.7 : 1.0) * flick;
      const top = ly + 16;
      const bot = 512;
      ctx.save();
      // soft vertical radial glow column tapering downward
      const vg = ctx.createLinearGradient(0, top, 0, bot);
      vg.addColorStop(0, `rgba(${cr}, ${cg2}, ${cb}, ${Math.min(0.55, 0.30 * boost)})`);
      vg.addColorStop(0.45, `rgba(${cr}, ${cg2}, ${cb}, ${Math.min(0.4, 0.16 * boost)})`);
      vg.addColorStop(1, `rgba(${cr}, ${cg2}, ${cb}, 0)`);
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.moveTo(ld.x - 30, top);
      ctx.quadraticCurveTo(ld.x - 40, (top + bot) * 0.5, ld.x - 20, bot);
      ctx.lineTo(ld.x + 20, bot);
      ctx.quadraticCurveTo(ld.x + 40, (top + bot) * 0.5, ld.x + 30, top);
      ctx.closePath();
      ctx.fill();
      // animated horizontal ripple bars (moon-shimmer style), broken & swaying
      const rows = 11;
      for (let r = 0; r < rows; r++) {
        const k = r / (rows - 1);
        const ry = top + 3 + k * (bot - top - 8);
        const baseW = (lSolved ? 50 : 40) * (1 - k * 0.35);
        const rw = Math.max(10, baseW + Math.sin(t * 2.3 + r * 0.8 + ph) * 9);
        const ox = Math.sin(t * 1.6 + r * 0.9 + ph) * (5 + k * 6);
        const a = Math.min(0.85, (0.5 - k * 0.34) * boost);
        ctx.fillStyle = `rgba(${cr}, ${cg2}, ${cb}, ${Math.max(0.05, a)})`;
        A.roundRect(ctx, ld.x - rw * 0.5 + ox, ry, rw, 3.4, 1.7);
        ctx.fill();
        // small broken side glints
        if (r % 2 === 1) {
          const gw = 7 + (r % 3) * 3;
          ctx.fillStyle = `rgba(${cr}, ${cg2}, ${cb}, ${Math.max(0.03, a * 0.55)})`;
          A.roundRect(ctx, ld.x + rw * 0.5 + ox + 5 + Math.sin(t * 2 + r) * 3, ry + 1, gw, 2.2, 1.1);
          ctx.fill();
        }
      }
      ctx.restore();
    });

    // Golden reward lantern drifting to pier after lanternsSolved
    if (lSolved && !state.collected.rudderPin) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 4);
      ctx.fillStyle = "rgba(12, 26, 34, 0.9)";
      ctx.strokeStyle = "rgba(245, 197, 90, " + pulse + ")";
      ctx.lineWidth = 3;
      A.roundRect(ctx, 565, 444, 150, 96, 12);
      ctx.fill(); ctx.stroke();
      A.drawItemIcon(ctx, "rudderPin", 640, 486, 26);
      ctx.fillStyle = R.gold;
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("BRASS RUDDER PIN", 640, 528);
    }

    // Weathered Wood-Grain Planked Pier (foreground Plane 2) with under-pier water shadow
    ctx.save();
    // Dark shadow cast by pier onto river surface
    const ps = ctx.createLinearGradient(0, 496, 0, 524);
    ps.addColorStop(0, "rgba(4, 12, 16, 0)");
    ps.addColorStop(1, "rgba(4, 10, 14, 0.72)");
    ctx.fillStyle = ps;
    ctx.fillRect(30, 496, 1220, 28);

    A.withPaperShadow(ctx, 2, () => {
      A.drawWoodPlanks(ctx, 40, 515, 1200, 115, {
        horizontal: true,
        step: 23,
        colors: ["#4b2d1b", "#3d2415", "#563420", "#351e11"],
        seam: "#150a05",
        nails: true
      });
    });
    // Moonlight highlight along top edge of pier deck
    ctx.fillStyle = "rgba(230, 240, 236, 0.16)";
    ctx.fillRect(42, 516, 1196, 3);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 515, 1200, 115);

    // Rope-wrapped weathered mooring pilings
    [120, 320, 1020, 1180].forEach((mx) => {
      drawMooringPost(ctx, mx, 434, 134);
    });
    // Thick sagging mooring rope connecting outer & inner posts on right
    ctx.strokeStyle = "#a88654";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1038, 482);
    ctx.quadraticCurveTo(1100, 504, 1162, 482);
    ctx.stroke();
    ctx.restore();

    // Bamboo Lantern Hook resting on left pier rail
    if (!state.collected.lanternHook) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 4);
      ctx.fillStyle = "rgba(12, 22, 28, 0.65)";
      A.roundRect(ctx, 168, 456, 116, 78, 10);
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 197, 90, " + pulse + ")";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      A.drawItemIcon(ctx, "lanternHook", 226, 494, 24);
      ctx.fillStyle = R.gold;
      ctx.font = "italic 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Lantern Hook", 226, 548);
    }

    // Carved Lacquered River Zodiac Plaque on left pier post
    ctx.save();
    A.withPaperShadow(ctx, 2, () => {
      const zg = ctx.createLinearGradient(88, 146, 314, 374);
      zg.addColorStop(0, "#173744");
      zg.addColorStop(1, "#0c1f28");
      ctx.fillStyle = zg;
      A.roundRect(ctx, 220, 142, 204, 202, 8);
      ctx.fill();
    });
    ctx.strokeStyle = R.gold;
    ctx.lineWidth = 3;
    A.roundRect(ctx, 220, 142, 204, 202, 8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(245, 197, 90, 0.35)";
    ctx.lineWidth = 1.2;
    A.roundRect(ctx, 96, 154, 210, 212, 5);
    ctx.stroke();

    // Decorative constellation glyph inside plaque
    ctx.strokeStyle = "rgba(245, 197, 90, 0.42)";
    ctx.lineWidth = 1.3;
    const pts = [[142, 276], [178, 258], [220, 286], [258, 260]];
    ctx.beginPath();
    pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.stroke();
    pts.forEach(([x, y]) => {
      ctx.fillStyle = R.gold;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = R.gold;
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("RIVER ZODIAC PLAQUE", 201, 184);
    ctx.fillStyle = R.lotusHi;
    ctx.font = "italic 12px Georgia, serif";
    ctx.fillText("Lantern Constellation", 201, 214);
    ctx.fillText("& Tidal Compass", 201, 232);
    ctx.fillStyle = R.cream;
    ctx.font = "italic 12px Georgia, serif";
    ctx.fillText(A.adaptInputCopy("(Click to read plaque)", state._touchMode), 201, 348);
    ctx.restore();

    // Ornate swaying Hoi An hanging lantern on right eave
    A.drawSilkLantern(ctx, 1130, 56, 0.90, t, 1.1, 1.2);

    A.drawSceneBanner(
      ctx,
      lSolved ? "The lanterns glow in constellation — claim the Brass Rudder Pin" : "Use the Bamboo Lantern Hook to light the 4 Paper Lanterns",
      640,
      578,
      lSolved ? P.jadeBright : R.gold,
      state
    );

    ctx.restore();

    // Plane 3: Foreground paper-cutout weeping willow branches framing shadowbox
    A.drawProsceniumFrame(ctx, t, px, py, "river");
    A.drawAshMotes(ctx, 1280, 720, t, 28, "river");
  }

  // =========================================================================
  // ACT III ROOM 2: LANTERN BOAT (SAMPAN)
  // =========================================================================
  function renderLanternBoat(ctx, state, t, px, py) {
    drawMoonlitSkyAndRiver(ctx, t, 310, 132, 345);
    if (window.PTAssets && window.PTAssets.get("act3_boat_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act3_boat_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 640, 290, 220, "rgba(255, 210, 122, 0.36)", "rgba(240, 144, 52, 0.10)", 0.65);
    }

    ctx.save();
    ctx.translate(px * 0.35, py * 0.25);

    const bob = Math.sin(t * 1.6) * 4;
    ctx.save();
    ctx.translate(0, bob);

    // Curved Wooden Sampan Hull
    ctx.fillStyle = "#482618";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(90, 420);
    ctx.quadraticCurveTo(640, 515, 1190, 412);
    ctx.lineTo(1110, 588);
    ctx.quadraticCurveTo(640, 628, 170, 588);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Crimson canopy arch over sampan
    ctx.strokeStyle = R.crimsonHi;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(270, 445);
    ctx.quadraticCurveTo(640, 140, 1010, 445);
    ctx.stroke();
    ctx.strokeStyle = R.gold;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Hanging Silk Lanterns on canopy
    A.drawSilkLantern(ctx, 410, 224, 0.78, t, 0.5, 1.0);
    A.drawSilkLantern(ctx, 640, 186, 0.88, t, 1.6, 1.15);
    A.drawSilkLantern(ctx, 870, 224, 0.78, t, 2.7, 1.0);

    // Brass Rudder Wheel (left-center)
    const pinAttached = !!state.a3PinAttached;
    const rSolved = !!state.puzzles.rudderSolved;
    ctx.save();
    ctx.translate(420, 435);
    ctx.strokeStyle = rSolved ? P.jadeBright : R.gold;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, 72, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4 + (rSolved ? 0.4 : 0);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 86, Math.sin(ang) * 86);
      ctx.stroke();
    }
    ctx.fillStyle = pinAttached ? R.gold : "#3a2820";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = R.cream;
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(pinAttached ? (rSolved ? "SLUICE ALIGNED" : "BRASS RUDDER") : "MISSING PIN", 0, 114);
    ctx.restore();

    // Barnacled Water-Chest (right-center)
    ctx.save();
    ctx.fillStyle = rSolved ? "#17242a" : "#3a2117";
    ctx.strokeStyle = rSolved ? P.jadeBright : R.gold;
    ctx.lineWidth = 3;
    A.roundRect(ctx, 735, 392, 235, 134, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = R.gold;
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("RIVER WATER-CHEST", 852, 418);
    if (rSolved) {
      if (!state.collected.spiritMask) {
        A.drawItemIcon(ctx, "spiritMask", 852, 468, 28);
        ctx.fillStyle = R.lotusHi;
        ctx.font = "bold 12px Georgia, serif";
        ctx.fillText("SPIRIT MASK", 852, 514);
      } else {
        ctx.fillStyle = "rgba(246, 235, 212, 0.5)";
        ctx.font = "italic 12px Georgia, serif";
        ctx.fillText("Chest emptied", 852, 472);
      }
    } else {
      ctx.fillStyle = "rgba(246, 235, 212, 0.7)";
      ctx.font = "italic 12px Georgia, serif";
      ctx.fillText("Align the Tidal Rudder", 852, 472);
    }
    ctx.restore();

    // Jade-Tipped Bell Mallet on forward thwart (far right)
    if (!state.collected.bellMallet) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 4);
      ctx.strokeStyle = "rgba(245, 197, 90, " + pulse + ")";
      ctx.lineWidth = 2.5;
      A.roundRect(ctx, 1020, 416, 114, 82, 10);
      ctx.stroke();
      A.drawItemIcon(ctx, "bellMallet", 1077, 456, 24);
      ctx.fillStyle = R.gold;
      ctx.font = "italic 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Bell Mallet", 1077, 512);
    }

    ctx.restore(); // end bob

    A.drawSceneBanner(
      ctx,
      !pinAttached
        ? "Equip the Brass Rudder Pin to repair the Sampan Rudder"
        : (rSolved ? "Water-Chest unlatched — claim the Porcelain Spirit Mask" : "Click the Brass Rudder Wheel to align the tidal sluices"),
      640,
      582,
      rSolved ? P.jadeBright : R.gold,
      state
    );

    ctx.restore();
    A.drawAshMotes(ctx, 1280, 720, t, 18);
  }

  // =========================================================================
  // ACT III ROOM 3: FLOATING SHRINE
  // =========================================================================
  function renderFloatingShrine(ctx, state, t, px, py) {
    drawMoonlitSkyAndRiver(ctx, t, 640, 118, 450);
    if (window.PTAssets && window.PTAssets.get("act3_shrine_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act3_shrine_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 640, 280, 240, "rgba(255, 210, 122, 0.36)", "rgba(240, 144, 52, 0.10)", 0.65);
    }

    ctx.save();
    ctx.translate(px * 0.35, py * 0.25);

    // Crimson Lacquered Floating Shrine Pavilion
    ctx.fillStyle = "#2b1316";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(140, 182, 1000, 320);
    ctx.strokeRect(140, 182, 1000, 320);
    // Curved upturned pagoda roof
    ctx.fillStyle = R.crimson;
    ctx.beginPath();
    ctx.moveTo(76, 200);
    ctx.quadraticCurveTo(640, 112, 1204, 200);
    ctx.lineTo(1160, 226);
    ctx.quadraticCurveTo(640, 162, 120, 226);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // River Harmony Scroll (left pillar — clues the 4-bell sequence!)
    ctx.save();
    ctx.fillStyle = "#f2e2be";
    ctx.strokeStyle = R.gold;
    ctx.lineWidth = 2.6;
    A.roundRect(ctx, 174, 240, 184, 204, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a1b14";
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("TEMPLE HARMONY", 266, 270);
    ctx.font = "bold 11px Georgia, serif";
    ctx.fillText("1. Đại Hồng Chung", 266, 304);
    ctx.fillText("2. Khánh Đồng", 266, 330);
    ctx.fillText("3. Tiểu Chung", 266, 356);
    ctx.fillText("4. Chiêng Trăng", 266, 382);
    ctx.font = "italic 11px Georgia, serif";
    ctx.fillStyle = "#7a3022";
    ctx.fillText("Strike with Jade Mallet", 266, 420);
    ctx.restore();

    // 4 Bronze Temple Bells & Moon Gong Rack (center-right)
    const bSolved = !!state.puzzles.bellsSolved;
    ctx.save();
    ctx.fillStyle = "#3c1c18";
    ctx.fillRect(670, 244, 430, 18);
    const bells = [
      { x: 725, r: 30, name: "Đại Hồng" },
      { x: 830, r: 22, name: "Tiểu Chung" },
      { x: 935, r: 26, name: "Khánh" },
      { x: 1040, r: 32, name: "Chiêng" }
    ];
    bells.forEach((b) => {
      ctx.fillStyle = bSolved ? "#f2c864" : "#b88a3a";
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(b.x, 326, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = R.cream;
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(b.name, b.x, 382);
    });
    if (bSolved && !state.collected.lotusIncense && !state.a3IncenseLit) {
      A.drawItemIcon(ctx, "lotusIncense", 885, 442, 24);
      ctx.fillStyle = R.lotusHi;
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("MOON-LOTUS INCENSE", 885, 480);
    }
    ctx.restore();

    // Spirit Mask Niche & River Incense Altar (center-left)
    const mPlaced = !!state.a3MaskPlaced;
    const iLit = !!state.a3IncenseLit;
    ctx.save();
    ctx.fillStyle = "#190c10";
    ctx.strokeStyle = iLit ? P.jadeBright : R.gold;
    ctx.lineWidth = 2.8;
    A.roundRect(ctx, 405, 246, 220, 236, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = R.gold;
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SPIRIT MASK NICHE", 515, 274);
    if (mPlaced) {
      A.drawItemIcon(ctx, "spiritMask", 515, 336, 30);
    } else {
      ctx.strokeStyle = "rgba(245, 197, 90, 0.45)";
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(515, 336, 30, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(246, 235, 212, 0.65)";
      ctx.font = "italic 11px Georgia, serif";
      ctx.fillText("Place Spirit Mask", 515, 340);
    }
    // Incense burner below niche
    ctx.fillStyle = iLit ? "#2d8a68" : "#245448";
    ctx.strokeStyle = P.ink;
    ctx.beginPath(); ctx.arc(515, 424, 28, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (iLit) {
      // Glowing lotus smoke + Grand River Medallion!
      if (!state.collected.riverMedallion) {
        A.drawItemIcon(ctx, "riverMedallion", 515, 412, 26);
        ctx.fillStyle = R.gold;
        ctx.font = "bold 11px Georgia, serif";
        ctx.fillText("RIVER MEDALLION", 515, 470);
      } else {
        ctx.fillStyle = P.jadeBright;
        ctx.font = "italic 11px Georgia, serif";
        ctx.fillText("Offering accepted", 515, 468);
      }
    } else {
      ctx.fillStyle = R.cream;
      ctx.font = "italic 11px Georgia, serif";
      ctx.fillText("River Incense Burner", 515, 468);
    }
    ctx.restore();

    drawLotusBlossom(ctx, 220, 560, 0.9, t, 0.7);
    drawLotusBlossom(ctx, 1060, 560, 0.9, t, 2.3);

    A.drawSceneBanner(
      ctx,
      !bSolved
        ? "Click the 4 Bronze Temple Bells with the Jade Mallet"
        : (!iLit ? "Place the Spirit Mask in the niche, then light the Moon-Lotus Incense" : "Take the Grand River Medallion to the Grand River Stage"),
      640,
      580,
      iLit ? P.jadeBright : R.gold,
      state
    );

    ctx.restore();
    A.drawAshMotes(ctx, 1280, 720, t, 20);
  }

  // =========================================================================
  // ACT III ROOM 4: GRAND RIVER STAGE
  // =========================================================================
  function renderGrandRiverStage(ctx, state, t, px, py) {
    drawMoonlitSkyAndRiver(ctx, t, 640, 138, 435);
    if (window.PTAssets && window.PTAssets.get("act3_grand_stage_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act3_grand_stage_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 640, 260, 260, "rgba(255, 214, 128, 0.44)", "rgba(240, 148, 52, 0.14)", 0.72);
    }

    ctx.save();
    ctx.translate(px * 0.35, py * 0.25);

    const open = !!state.puzzles.curtainOpened;

    // Majestic Water Pavilion Roof & Crimson Pillars
    ctx.fillStyle = R.crimson;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(130, 178);
    ctx.quadraticCurveTo(640, 80, 1150, 178);
    ctx.lineTo(1090, 208);
    ctx.quadraticCurveTo(640, 140, 190, 208);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Twin lacquered pillars
    [220, 1012].forEach((px2) => {
      ctx.fillStyle = R.crimson;
      ctx.fillRect(px2, 198, 48, 250);
      ctx.strokeRect(px2, 198, 48, 250);
    });

    // Stage Curtain (parts wide open when medallion used!)
    if (!open) {
      const cg = ctx.createLinearGradient(268, 200, 1012, 200);
      cg.addColorStop(0, "#6e1618");
      cg.addColorStop(0.5, "#a82628");
      cg.addColorStop(1, "#6e1618");
      ctx.fillStyle = cg;
      ctx.fillRect(268, 202, 744, 240);
      ctx.strokeStyle = R.gold;
      ctx.lineWidth = 3;
      ctx.strokeRect(268, 202, 744, 240);
      ctx.fillStyle = R.gold;
      ctx.font = "bold 28px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("THE GRAND RIVER CURTAIN", 640, 315);
      ctx.font = "italic 16px Georgia, serif";
      ctx.fillStyle = R.cream;
      ctx.fillText("Awaits the Grand River Medallion on the Curtain Pulley", 640, 352);
    } else {
      // Curtain parted — all puppets bowing across the moonlit water!
      A.drawPuppet(ctx, "teu", 430, 345, 0.85, t, false);
      A.drawPuppet(ctx, "dragon", 640, 335, 0.92, t, false);
      A.drawPuppet(ctx, "phoenix", 850, 345, 0.85, t, false);
    }

    // Grand Curtain Pulley (right pillar dais)
    ctx.save();
    ctx.fillStyle = "#182c36";
    ctx.strokeStyle = open ? P.jadeBright : R.gold;
    ctx.lineWidth = 3.2;
    A.roundRect(ctx, 882, 434, 210, 118, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = R.gold;
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("GRAND CURTAIN PULLEY", 987, 464);
    ctx.beginPath(); ctx.arc(987, 504, 24, 0, Math.PI * 2);
    ctx.fillStyle = open ? P.jadeBright : "#0d1c24";
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = R.cream;
    ctx.font = "italic 11px Georgia, serif";
    ctx.fillText(open ? "Curtain Raised!" : "Insert River Medallion", 987, 542);
    ctx.restore();

    // Master Drum & Moon Gong Dais (left)
    ctx.save();
    ctx.fillStyle = R.crimson;
    ctx.strokeStyle = R.gold;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(285, 495, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = R.gold;
    ctx.beginPath(); ctx.arc(375, 495, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    A.drawSilkLantern(ctx, 244, 62, 0.92, t, 0.2, 1.2);
    A.drawSilkLantern(ctx, 1036, 62, 0.92, t, 2.0, 1.2);

    drawLotusBlossom(ctx, 540, 560, 0.95, t, 0.5);
    drawLotusBlossom(ctx, 740, 575, 0.85, t, 1.9);

    A.drawSceneBanner(
      ctx,
      open ? "The Moonlit River Finale begins!" : "Equip the Grand River Medallion and click the Grand Curtain Pulley",
      640,
      588,
      open ? P.jadeBright : R.gold,
      state
    );

    ctx.restore();
    A.drawAshMotes(ctx, 1280, 720, t, 24);
  }

  // =========================================================================
  // ACT III OVERLAYS (Desktop 1280x720)
  // =========================================================================
  function renderAct3Overlay(ctx, state, t) {
    ctx.save();
    ctx.fillStyle = "rgba(5, 14, 20, 0.84)";
    ctx.fillRect(0, 0, 1280, 720);

    const mx = 140, my = 80, mw = 1000, mh = 540;
    ctx.fillStyle = "#0e222c";
    ctx.strokeStyle = R.gold;
    ctx.lineWidth = 3;
    A.roundRect(ctx, mx, my, mw, mh, 12);
    ctx.fill(); ctx.stroke();

    // Close button
    ctx.fillStyle = R.crimson;
    A.roundRect(ctx, 1090, 92, 46, 46, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff5df";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✕", 1113, 116);
    ctx.textBaseline = "alphabetic";

    if (state.overlay === "a3_zodiac") {
      ctx.fillStyle = R.gold;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("RIVER ZODIAC & TIDAL COMPASS PLAQUE", 640, my + 56);

      ctx.fillStyle = R.lotusHi;
      ctx.font = "bold 18px Georgia, serif";
      ctx.fillText("I. PAPER LANTERN CONSTELLATION (LIGHT IN ORDER)", 640, my + 126);
      ctx.fillStyle = R.cream;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("1. LOTUS   →   2. CRANE   →   3. CARP   →   4. MOON", 640, my + 174);

      ctx.fillStyle = R.lotusHi;
      ctx.font = "bold 18px Georgia, serif";
      ctx.fillText("II. SAMPAN TIDAL RUDDER ALIGNMENT", 640, my + 286);
      ctx.fillStyle = R.gold;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("OUTER RING: NORTH   •   MIDDLE RING: EAST   •   INNER RING: SOUTH", 640, my + 334);
      ctx.fillStyle = R.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText("Align the three tidal gates to part the river current and unlatch the Water-Chest.", 640, my + 378);

    } else if (state.overlay === "a3_lanterns") {
      ctx.fillStyle = R.gold;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("LIGHT THE PAPER LANTERN CONSTELLATION", 640, my + 56);
      ctx.fillStyle = R.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Click the 4 floating lanterns in the River Zodiac sequence", state._touchMode), 640, my + 90);

      const items = [
        { id: "lotus", label: "LOTUS", col: R.lotus },
        { id: "crane", label: "CRANE", col: "#88d8d0" },
        { id: "carp", label: "CARP", col: R.gold },
        { id: "moon", label: "MOON", col: R.moon }
      ];
      const inp = state.a3LanternInput || [];
      items.forEach((it, i) => {
        const lx = 200 + i * 230;
        const lit = inp.includes(it.id);
        ctx.fillStyle = lit ? "#1b444e" : "#122630";
        ctx.strokeStyle = lit ? P.jadeBright : it.col;
        ctx.lineWidth = 3;
        A.roundRect(ctx, lx, 235, 190, 210, 14);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = it.col;
        ctx.beginPath(); ctx.arc(lx + 95, 318, 44, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff5df";
        ctx.font = "bold 18px Georgia, serif";
        ctx.fillText(it.label, lx + 95, 405);
      });
      ctx.fillStyle = R.gold;
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillText("Lit lanterns: " + inp.length + " / 4", 640, 505);

    } else if (state.overlay === "a3_rudder") {
      ctx.fillStyle = R.gold;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("RIVER RUDDER SLUICE ALIGNMENT", 640, my + 56);
      ctx.fillStyle = R.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Click each tidal ring to rotate N / E / S / W (clue: River Zodiac Plaque)", state._touchMode), 640, my + 90);

      const dirs = ["NORTH", "EAST", "SOUTH", "WEST"];
      const vals = state.a3Rudder || [2, 3, 0];
      const names = ["OUTER RING", "MIDDLE RING", "INNER RING"];
      for (let i = 0; i < 3; i++) {
        const rx = 340 + i * 300;
        ctx.fillStyle = "#122e3a";
        ctx.strokeStyle = R.gold;
        ctx.lineWidth = 3;
        A.roundRect(ctx, rx - 98, 225, 196, 220, 14);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = R.lotusHi;
        ctx.font = "bold 16px Georgia, serif";
        ctx.fillText(names[i], rx, 268);
        ctx.fillStyle = R.gold;
        ctx.font = "bold 36px Georgia, serif";
        ctx.fillText(dirs[vals[i] % 4], rx, 355);
        ctx.fillStyle = R.cream;
        ctx.font = "italic 13px Georgia, serif";
        ctx.fillText(A.adaptInputCopy("Click to turn gate", state._touchMode), rx, 418);
      }

    } else if (state.overlay === "a3_bells") {
      ctx.fillStyle = R.gold;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("TEMPLE BELL & MOON GONG HARMONY", 640, my + 56);
      ctx.fillStyle = R.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Strike the 4 bronze bells in the Shrine Scroll order", state._touchMode), 640, my + 90);

      const bells = [
        { id: "daiHong", label: "Đại Hồng Chung", sub: "Great Temple Bell" },
        { id: "tieuChung", label: "Tiểu Chung", sub: "Small Silver Bell" },
        { id: "khanhDong", label: "Khánh Đồng", sub: "Bronze Cloud Chime" },
        { id: "chiengTrang", label: "Chiêng Trăng", sub: "Full-Moon Gong" }
      ];
      const inp = state.a3BellInput || [];
      bells.forEach((b, i) => {
        const bx = 280 + i * 240;
        const struck = inp.includes(b.id);
        ctx.fillStyle = struck ? "#234a46" : "#152c36";
        ctx.strokeStyle = struck ? P.jadeBright : R.gold;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(bx, 336, 78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = R.gold;
        ctx.font = "bold 15px Georgia, serif";
        ctx.fillText(b.label, bx, 334);
        ctx.fillStyle = R.cream;
        ctx.font = "italic 12px Georgia, serif";
        ctx.fillText(b.sub, bx, 358);
      });
      ctx.fillStyle = R.gold;
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillText("Harmony notes: " + inp.length + " / 4", 640, 505);
    }

    ctx.restore();
  }

  window.PTScenesAct3 = {
    renderLotusPier,
    renderLanternBoat,
    renderFloatingShrine,
    renderGrandRiverStage,
    renderAct3Overlay
  };
})();
