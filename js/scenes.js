// 4 Illustrated 2.5D Views, Overlays, Title & Surreal Finale for The Paper Theatre
(function () {
  const A = window.PTArt;
  const P = A.PAL;

  const DRUM_SEQUENCE = ["trongLon", "mo", "trongNho", "chieng"];
  const DRUM_NAMES = {
    trongLon: "Trống Lớn",
    mo: "Mõ",
    trongNho: "Trống Nhỏ",
    chieng: "Chiêng"
  };

  function drawBackdropGradient(ctx, top, mid, bot) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, top);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }

  function drawTimberWall(ctx, x, y, w, h, plankW = 64, base = "#261813", seam = "#140c0a") {
    A.drawWoodPlanks(ctx, x, y, w, h, {
      horizontal: false,
      step: plankW,
      colors: [base, "#2f1d16", "#221410", "#342018"],
      seam: seam,
      nails: false
    });
  }

  function drawShadowPlayProjection(ctx, x, y, w, h, t, compact = false) {
    ctx.save();
    // Backlit eerie golden-jade glow
    const bg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, 16, x + w * 0.5, y + h * 0.5, w * 0.56);
    bg.addColorStop(0, "rgba(255, 224, 144, 0.92)");
    bg.addColorStop(0.65, "rgba(218, 152, 68, 0.72)");
    bg.addColorStop(1, "rgba(105, 58, 28, 0.35)");
    ctx.fillStyle = bg;
    A.roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Subtle animated shadow-puppeteer silhouette behind the glyphs
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = P.ink;
    const cx = x + w * 0.5, cy = y + h * 0.65;
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.36, h * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.18, y + h);
    ctx.quadraticCurveTo(cx, cy - h * 0.25, cx + w * 0.18, y + h);
    ctx.fill();
    ctx.restore();

    // Title
    ctx.fillStyle = P.ink;
    ctx.font = compact ? "bold 13px Georgia, serif" : "bold 16px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("THE SPIRIT'S RHYTHM — FOUR BEATS", x + w * 0.5, y + (compact ? 22 : 28));

    // 4 pulsing drum glyphs in exact sequence
    const beatIdx = Math.floor(t * 1.35) % 4;
    const spacing = w / 4.4;
    const startX = x + w * 0.5 - spacing * 1.5;
    const gy = y + h * (compact ? 0.56 : 0.55);
    const gr = compact ? 20 : 26;

    DRUM_SEQUENCE.forEach((inst, i) => {
      const gx = startX + i * spacing;
      const active = i === beatIdx;
      ctx.save();
      if (active) {
        const pulse = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr * 1.7);
        pulse.addColorStop(0, "rgba(180, 38, 26, 0.45)");
        pulse.addColorStop(1, "rgba(180, 38, 26, 0)");
        ctx.fillStyle = pulse;
        ctx.beginPath();
        ctx.arc(gx, gy, gr * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      A.drawDrumGlyph(ctx, inst, gx, gy, active ? gr * 1.08 : gr, active ? P.vermilionDark : P.ink);

      // Step number + name
      ctx.fillStyle = active ? P.vermilionDark : P.inkSoft;
      ctx.font = compact ? "bold 11px Georgia, serif" : "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(`${i + 1}. ${DRUM_NAMES[inst]}`, gx, gy + gr + (compact ? 16 : 22));

      // Arrow to next
      if (i < 3) {
        ctx.fillStyle = "rgba(26, 18, 18, 0.55)";
        ctx.font = "bold 16px Georgia, serif";
        ctx.fillText("→", gx + spacing * 0.5, gy + 4);
      }
      ctx.restore();
    });

    ctx.restore();
  }

  // =========================================================================
  // SCENE 0: THE WATER PAVILION STAGE (FRONT)
  // =========================================================================
  function renderStageFront(ctx, state, t, px, py) {
    const A_IMG = window.PTAssets;
    if (A_IMG && A_IMG.get("act1_stage_pavilion")) {
      A_IMG.drawBackdrop(ctx, "act1_stage_bg", px, py, 0.12, { overscan: 1.05 });
      A_IMG.drawBackdrop(ctx, "act1_stage_pavilion", px, py, 0.28, { overscan: 1.05 });

      const flick1 = 0.88 + 0.12 * Math.sin(t * 5.2);
      const flick2 = 0.88 + 0.12 * Math.sin(t * 4.7 + 1.8);
      ctx.save();
      ctx.translate(px * 0.28, py * 0.20);
      A_IMG.drawLightPool(ctx, 266, 286, 130, "rgba(255, 212, 120, 0.50)", "rgba(240, 140, 48, 0.16)", 0.72 * flick1);
      A_IMG.drawLightPool(ctx, 1014, 286, 130, "rgba(255, 212, 120, 0.50)", "rgba(240, 140, 48, 0.16)", 0.72 * flick2);

      // Animated golden shimmer bands on the lotus pond
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 8; i++) {
        const wy = 515 + i * 20;
        const ww = 160 + Math.sin(t * 1.4 + i) * 35;
        const wx = 640 + Math.sin(t * 1.1 + i * 0.9) * 18;
        ctx.fillStyle = "rgba(255, 216, 135, " + (0.09 - i * 0.008) + ")";
        A.roundRect(ctx, wx - ww * 0.5, wy, ww, 3.2, 2);
        ctx.fill();
      }
      ctx.restore();

      // Golden Name Plaque (Hoành Phi)
      ctx.save();
      ctx.shadowColor = "rgba(6, 3, 8, 0.7)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = "rgba(88, 18, 16, 0.92)";
      A.roundRect(ctx, 488, 114, 304, 40, 5);
      ctx.fill();
      ctx.strokeStyle = "#f2c66d";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = "#ffe5a8";
      ctx.font = "bold 16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("THỦY ĐÌNH — RỐI NƯỚC", 640, 140);
      ctx.restore();

      // Parted Bamboo Curtain Interior
      const partAmt = state.anim.curtainOpen || 0;
      if (partAmt > 0.02) {
        const openW = Math.round(520 * partAmt);
        const ox = 640 - openW * 0.5;
        ctx.save();
        ctx.beginPath();
        ctx.rect(ox, 206, openW, 246);
        ctx.clip();
        const ig = ctx.createRadialGradient(640, 330, 16, 640, 330, 280);
        ig.addColorStop(0, state.puzzles.offeringSolved ? "rgba(96, 48, 22, 0.96)" : "rgba(38, 22, 18, 0.95)");
        ig.addColorStop(1, "rgba(12, 7, 10, 0.98)");
        ctx.fillStyle = ig;
        ctx.fillRect(ox, 206, openW, 246);
        if (state.puzzles.offeringSolved) {
          A_IMG.drawSprite(ctx, "prop_puppet_dragon", 640 + Math.sin(t * 1.4) * 10, 308 + Math.sin(t * 2.1) * 6, 220, 190, {
            glowColor: "rgba(255, 204, 102, 0.42)", shadowBlur: 18
          });
        } else {
          A_IMG.drawSprite(ctx, "prop_puppet_teu", 560, 336 + Math.sin(t * 1.8) * 4, 120, 130, { alpha: 0.9 });
          A_IMG.drawSprite(ctx, "prop_puppet_dragon", 726, 326 + Math.sin(t * 1.5 + 1) * 5, 165, 145, { alpha: 0.92 });
        }
        if (state.puzzles.panelsSolved && !state.collected.teuHead) {
          const pulse = 0.65 + 0.35 * Math.sin(t * 4);
          A_IMG.drawLightPool(ctx, 520, 424, 46, "rgba(255, 224, 142, 0.65)", "rgba(255, 178, 72, 0.18)", pulse);
          A.drawItemIcon(ctx, "teuHead", 520, 424, 24);
        }
        if (state.puzzles.panelsSolved && !state.collected.sluiceCrank) {
          const pulse = 0.65 + 0.35 * Math.sin(t * 4 + 1.2);
          A_IMG.drawLightPool(ctx, 750, 428, 46, "rgba(255, 224, 142, 0.65)", "rgba(255, 178, 72, 0.18)", pulse);
          A.drawItemIcon(ctx, "sluiceCrank", 750, 428, 24);
        }
        ctx.restore();
      }

      if (state.puzzles.offeringSolved) {
        drawShadowPlayProjection(ctx, 390, 198, 500, 184, t, false);
      }

      if (!state.puzzles.panelsSolved) {
        const panelXs = [342, 502, 662, 822];
        state.panelOrder.forEach((pid, idx) => {
          const x = panelXs[idx];
          const swayY = Math.sin(t * 1.4 + idx * 1.1) * 2.5;
          ctx.strokeStyle = "#d94b34";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + 22, 198); ctx.lineTo(x + 22, 232 + swayY);
          ctx.moveTo(x + 92, 198); ctx.lineTo(x + 92, 232 + swayY);
          ctx.stroke();
          A.drawFolkPanelArt(ctx, pid, x, 230 + swayY, 114, 162, false, false);
        });
        A.drawSceneBanner(ctx, "Click the hanging folk panels to reorder the legend", 640, 424, P.ochre, state);
      }

      if (state.waterLevel >= 3 && !state.puzzles.capsuleOpened) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 4);
        A_IMG.drawLightPool(ctx, 816, 540, 62, "rgba(255, 220, 130, 0.72)", "rgba(240, 168, 60, 0.22)", pulse);
        ctx.save();
        ctx.fillStyle = "rgba(18, 12, 10, 0.76)";
        ctx.strokeStyle = "rgba(248, 206, 114, " + pulse + ")";
        ctx.lineWidth = 2.4;
        A.roundRect(ctx, 766, 504, 100, 72, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffe29a";
        ctx.font = "bold 11px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("BRASS CAPSULE", 816, 566);
        ctx.restore();
      } else if (state.waterLevel < 3) {
        ctx.save();
        ctx.strokeStyle = "rgba(170, 220, 228, " + (0.22 + 0.14 * Math.sin(t * 2.6)) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(816, 546, 28 + Math.sin(t * 2) * 5, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      A.drawProsceniumFrame(ctx, t, px, py, "pavilion");
      A.drawAshMotes(ctx, 1280, 720, t, 34, "pavilion");
      return;
    }
    drawBackdropGradient(ctx, "#0b111c", "#142030", "#0a131c");

    // Plane 0: Luminous backlit moon halo + calligraphic Thuy Mac ink-wash mountains & mist
    ctx.save();
    ctx.translate(px * 0.16, py * 0.14);
    const moonG = ctx.createRadialGradient(640, 142, 22, 640, 142, 430);
    moonG.addColorStop(0, "rgba(255, 238, 198, 0.34)");
    moonG.addColorStop(0.42, "rgba(86, 124, 152, 0.18)");
    moonG.addColorStop(1, "rgba(12, 18, 30, 0)");
    ctx.fillStyle = moonG;
    ctx.fillRect(0, 0, 1280, 500);
    ctx.fillStyle = "rgba(255, 244, 214, 0.16)";
    ctx.beginPath();
    ctx.arc(1055, 118, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    A.drawInkWashMountains(ctx, 474, t, px, py, {
      far: "#162638",
      mid: "#0f1c2b",
      near: "#09121d",
      rim: "rgba(225, 230, 224, 0.14)",
      mist: "rgba(182, 206, 222, 0.10)"
    });

    // Plane 1: Midground Pavilion Architecture with cut-paper depth shadow onto Plane 0
    ctx.save();
    ctx.translate(px * 0.34, py * 0.24);

    A.withPaperShadow(ctx, 1, () => {
      ctx.fillStyle = "#160f11";
      ctx.fillRect(245, 155, 790, 322);
    });

    // Warm interior stage glow
    const stageGlow = ctx.createRadialGradient(640, 330, 20, 640, 330, 360);
    stageGlow.addColorStop(0, state.puzzles.offeringSolved ? "rgba(246, 188, 92, 0.36)" : "rgba(198, 118, 52, 0.22)");
    stageGlow.addColorStop(1, "rgba(22, 14, 16, 0)");
    ctx.fillStyle = stageGlow;
    ctx.fillRect(245, 155, 790, 322);

    // Wooden stage ledge above water (beveled wood-grain planks + grounded shadow)
    A.withPaperShadow(ctx, 2, () => {
      A.drawWoodPlanks(ctx, 230, 444, 820, 32, {
        horizontal: true,
        step: 16,
        colors: ["#4a2c1c", "#3b2316"],
        seam: "#140b07",
        nails: true
      });
    });
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(230, 444, 820, 32);
    ctx.fillStyle = P.ochre;
    ctx.fillRect(230, 444, 820, 4);

    // Bamboo Screen Curtain (Manh Tre) — parts smoothly when panelsSolved!
    const partAmt = state.anim.curtainOpen; // 0 = closed, 1 = parted
    const screenX = 276, screenY = 178, screenW = 728, screenH = 268;
    const halfW = screenW * 0.5;
    const slide = partAmt * (halfW - 62);

    // Backlit bamboo slats (left & right halves)
    function drawBambooHalf(hx, hw) {
      ctx.save();
      const bg = ctx.createLinearGradient(hx, screenY, hx, screenY + screenH);
      bg.addColorStop(0, "#7a5e39");
      bg.addColorStop(0.5, "#9c7b4c");
      bg.addColorStop(1, "#5c4328");
      ctx.fillStyle = bg;
      ctx.fillRect(hx, screenY, hw, screenH);
      // Horizontal bamboo strips
      ctx.strokeStyle = "rgba(24, 16, 12, 0.45)";
      ctx.lineWidth = 1.4;
      for (let sy = screenY + 6; sy < screenY + screenH; sy += 8) {
        ctx.beginPath();
        ctx.moveTo(hx, sy);
        ctx.lineTo(hx + hw, sy);
        ctx.stroke();
      }
      // Red silk tie border
      ctx.fillStyle = P.vermilionDark;
      ctx.fillRect(hx, screenY, hw, 8);
      ctx.fillRect(hx, screenY + screenH - 10, hw, 10);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(hx, screenY, hw, screenH);
      ctx.restore();
    }

    drawBambooHalf(screenX, halfW - slide);
    drawBambooHalf(screenX + halfW + slide, halfW - slide);

    // Items revealed on wooden stage ledge once curtain parts!
    if (state.puzzles.panelsSolved) {
      if (!state.collected.teuHead) {
        // Glowing halo + Carved Wooden Teu Head
        const g1 = ctx.createRadialGradient(520, 424, 4, 520, 424, 38);
        g1.addColorStop(0, "rgba(248, 208, 120, 0.55)");
        g1.addColorStop(1, "rgba(248, 208, 120, 0)");
        ctx.fillStyle = g1;
        ctx.beginPath(); ctx.arc(520, 424, 38, 0, Math.PI * 2); ctx.fill();
        A.drawTeuHeadShape(ctx, 520, 424, 21);
      }
      if (!state.collected.sluiceCrank) {
        const g2 = ctx.createRadialGradient(750, 428, 4, 750, 428, 38);
        g2.addColorStop(0, "rgba(248, 208, 120, 0.55)");
        g2.addColorStop(1, "rgba(248, 208, 120, 0)");
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.arc(750, 428, 38, 0, Math.PI * 2); ctx.fill();
        A.drawItemIcon(ctx, "sluiceCrank", 750, 428, 24);
      }
    }

    // Shadow-Play Projection on upper stage screen once Offering Table puzzle is solved!
    if (state.puzzles.offeringSolved) {
      drawShadowPlayProjection(ctx, 390, 198, 500, 184, t, false);
    }

    // 4 Hanging Folk-Tale Paper Panels (visible on curtain before solved, or tucked slightly higher once solved)
    if (!state.puzzles.panelsSolved) {
      const panelXs = [342, 502, 662, 822];
      state.panelOrder.forEach((pid, idx) => {
        const x = panelXs[idx];
        const swayY = Math.sin(t * 1.4 + idx * 1.1) * 2.5;
        // Hanging red silk cords
        ctx.strokeStyle = P.vermilionBright;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 22, 178); ctx.lineTo(x + 22, 232 + swayY);
        ctx.moveTo(x + 92, 178); ctx.lineTo(x + 92, 232 + swayY);
        ctx.stroke();

        A.withPaperShadow(ctx, 2, () => {
          A.drawFolkPanelArt(ctx, pid, x, 230 + swayY, 114, 162, false, false);
        });
      });

      // Subtle prompt plaque beneath panels (auto-adapts Click->Tap & clamps for mobile portrait)
      A.drawSceneBanner(ctx, "Click the hanging folk panels to reorder the legend", 640, 419, P.ochre, state);
    }

    // Vermilion lacquered pavilion pillars (left & right)
    function drawPillar(x) {
      const pg = ctx.createLinearGradient(x, 0, x + 46, 0);
      pg.addColorStop(0, P.vermilionDark);
      pg.addColorStop(0.45, P.vermilion);
      pg.addColorStop(1, "#4c120f");
      ctx.fillStyle = pg;
      ctx.fillRect(x, 152, 46, 326);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, 152, 46, 326);
      // Gold lacquer bands
      ctx.fillStyle = P.ochre;
      ctx.fillRect(x - 2, 186, 50, 8);
      ctx.fillRect(x - 2, 426, 50, 8);
    }
    drawPillar(228);
    drawPillar(1006);

    // Ornate Curved Double-Tiered Vietnamese Pagoda Roof (Thuy Dinh) with paper shadowbox depth
    ctx.save();
    ctx.shadowColor = "rgba(4, 2, 7, 0.72)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 12;
    // Central lotus ridge finial
    ctx.fillStyle = P.ochreBright;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(640, 12); ctx.quadraticCurveTo(652, 24, 646, 36);
    ctx.lineTo(634, 36); ctx.quadraticCurveTo(628, 24, 640, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Upper pagoda tier with sharp upturned dragon-horn eaves (dao rong)
    const upRoofG = ctx.createLinearGradient(0, 32, 0, 96);
    upRoofG.addColorStop(0, "#a82d22");
    upRoofG.addColorStop(1, "#5c1511");
    ctx.fillStyle = upRoofG;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(232, 82);
    ctx.quadraticCurveTo(286, 76, 342, 42);
    ctx.lineTo(938, 42);
    ctx.quadraticCurveTo(994, 76, 1048, 82);
    ctx.quadraticCurveTo(1002, 98, 960, 98);
    ctx.lineTo(320, 98);
    ctx.quadraticCurveTo(278, 98, 232, 82);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Upper roof tile ribs & gold ridge trim
    ctx.strokeStyle = "rgba(24, 10, 10, 0.45)";
    ctx.lineWidth = 1.4;
    for (let rx = 350; rx <= 930; rx += 24) {
      ctx.beginPath(); ctx.moveTo(rx, 43); ctx.lineTo(rx + (rx - 640) * 0.09, 97); ctx.stroke();
    }
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(232, 82); ctx.quadraticCurveTo(286, 76, 342, 42);
    ctx.lineTo(938, 42); ctx.quadraticCurveTo(994, 76, 1048, 82);
    ctx.stroke();

    // Lower wide sweeping eaves with upturned dragon tips
    const roofG = ctx.createLinearGradient(0, 88, 0, 162);
    roofG.addColorStop(0, "#94271e");
    roofG.addColorStop(0.65, "#611713");
    roofG.addColorStop(1, "#3d0f0d");
    ctx.fillStyle = roofG;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(106, 142);
    ctx.quadraticCurveTo(175, 134, 240, 96);
    ctx.lineTo(1040, 96);
    ctx.quadraticCurveTo(1105, 134, 1174, 142);
    ctx.quadraticCurveTo(1118, 164, 1068, 164);
    ctx.lineTo(212, 164);
    ctx.quadraticCurveTo(162, 164, 106, 142);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Roof tile ribs
    ctx.strokeStyle = "rgba(24, 10, 10, 0.55)";
    ctx.lineWidth = 1.6;
    for (let rx = 240; rx <= 1040; rx += 26) {
      ctx.beginPath();
      ctx.moveTo(rx, 96);
      ctx.lineTo(rx + (rx - 640) * 0.08, 163);
      ctx.stroke();
    }

    // Gold ridge trim & dragon-tail curls
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(106, 142);
    ctx.quadraticCurveTo(175, 134, 240, 96);
    ctx.lineTo(1040, 96);
    ctx.quadraticCurveTo(1105, 134, 1174, 142);
    ctx.stroke();

    // Golden Name Plaque (Hoanh Phi)
    ctx.fillStyle = P.vermilionDark;
    A.roundRect(ctx, 488, 114, 304, 42, 4);
    ctx.fill();
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("THỦY ĐÌNH — RỐI NƯỚC", 640, 141);
    ctx.restore();

    // Swaying silk lanterns under eaves
    A.drawSilkLantern(ctx, 185, 152, 0.92, t, 0.2, 1.15);
    A.drawSilkLantern(ctx, 1095, 152, 0.92, t, 2.1, 1.15);
    ctx.restore();

    // Foreground animated water basin
    A.drawWaterBasin(
      ctx,
      472,
      248,
      t,
      state.waterLevel,
      [185, 640, 1095],
      state.waterLevel >= 3,
      state.puzzles.capsuleOpened
    );

    // Plane 3: Foreground paper-cutout theater proscenium framing
    A.drawProsceniumFrame(ctx, t, px, py, "pavilion");

    A.drawAshMotes(ctx, 1280, 720, t, 32, "pavilion");
  }

  // =========================================================================
  // SCENE 1: THE PUPPET RACK (BACKSTAGE LEFT)
  // =========================================================================
  function renderPuppetRack(ctx, state, t, px, py) {
    drawBackdropGradient(ctx, "#120d10", "#221614", "#120b0a");
    if (window.PTAssets && window.PTAssets.get("act1_rack_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act1_rack_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 150, 440, 180, "rgba(255, 206, 118, 0.36)", "rgba(240, 136, 48, 0.10)", 0.65); window.PTAssets.drawLightPool(ctx, 1120, 440, 180, "rgba(255, 206, 118, 0.36)", "rgba(240, 136, 48, 0.10)", 0.65);
    }

    ctx.save();
    ctx.translate(px * 0.45, py * 0.35);

    // Backstage weathered timber wall
    drawTimberWall(ctx, 0, 0, 1280, 560, 72, "#241612", "#120b09");

    // Wooden floor planks
    ctx.fillStyle = "#1b110e";
    ctx.fillRect(0, 520, 1280, 200);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    for (let fy = 540; fy < 720; fy += 28) {
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(1280, fy); ctx.stroke();
    }

    // Overhead timber beam & coiled backstage ropes
    ctx.fillStyle = "#311e16";
    ctx.fillRect(0, 48, 1280, 38);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 48, 1280, 38);

    // Pinned handwritten troupe note on left timber post
    ctx.save();
    ctx.translate(148, 292);
    ctx.rotate(-0.04);
    ctx.fillStyle = P.paperWarm;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    A.roundRect(ctx, -56, -72, 112, 144, 3);
    ctx.fill(); ctx.stroke();
    // Red wax pin
    ctx.fillStyle = P.vermilionBright;
    ctx.beginPath(); ctx.arc(0, -56, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Tiny script lines
    ctx.strokeStyle = "rgba(38, 25, 20, 0.55)";
    ctx.lineWidth = 1.6;
    for (let ly = -34; ly <= 50; ly += 14) {
      ctx.beginPath();
      ctx.moveTo(-38, ly);
      ctx.lineTo(ly === 50 ? 10 : 38, ly);
      ctx.stroke();
    }
    ctx.fillStyle = P.vermilionDark;
    ctx.font = "bold 11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("1971 LOG", 0, -40);
    ctx.restore();

    // Tiered Bamboo Puppet Rack
    ctx.save();
    // Vertical bamboo posts
    ctx.fillStyle = "#7a5d32";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    A.roundRect(ctx, 316, 128, 18, 398, 4); ctx.fill(); ctx.stroke();
    A.roundRect(ctx, 1060, 128, 18, 398, 4); ctx.fill(); ctx.stroke();
    // Horizontal crossbars
    A.roundRect(ctx, 298, 152, 798, 16, 5); ctx.fill(); ctx.stroke();
    A.roundRect(ctx, 306, 368, 782, 14, 4); ctx.fill(); ctx.stroke();

    // 4 Carved Wooden Water-Puppets hanging from rack
    // Chu Teu (headless — his carved head fell onto the front stage!)
    A.drawPuppet(ctx, "teu", 422, 248, 0.98, t, true);
    A.drawPuppet(ctx, "dragon", 604, 248, 0.98, t, false);
    A.drawPuppet(ctx, "buffalo", 790, 248, 0.98, t, false);
    A.drawPuppet(ctx, "phoenix", 968, 248, 0.98, t, false);

    // Folded Paper Lotus tucked behind the Phoenix puppet's tail!
    if (!state.collected.paperLotus) {
      const lx = 1020, ly = 338;
      const pulse = 0.65 + 0.35 * Math.sin(t * 2.5);
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
      lg.addColorStop(0, `rgba(255, 224, 152, ${0.58 * pulse})`);
      lg.addColorStop(1, "rgba(255, 210, 130, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, ly, 36, 0, Math.PI * 2); ctx.fill();
      A.drawItemIcon(ctx, "paperLotus", lx, ly, 22);
    }

    // Small wooden nameplates under each puppet
    const pNames = ["CHÚ TỄU", "RỒNG VÀNG", "CHĂN TRÂU", "PHƯỢNG"];
    [422, 604, 790, 968].forEach((nx, i) => {
      ctx.fillStyle = "#2b1a14";
      A.roundRect(ctx, nx - 44, 388, 88, 22, 3);
      ctx.fill();
      ctx.strokeStyle = P.ochreDark;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = P.paperWarm;
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(pNames[i], nx, 403);
    });
    ctx.restore();

    // Red Lacquer Prop Chest below the rack
    const chestX = 468, chestY = 448, chestW = 284, chestH = 136;
    ctx.save();
    // Floor shadow
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(chestX + chestW * 0.5, chestY + chestH + 4, chestW * 0.54, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chest body
    const cg = ctx.createLinearGradient(chestX, chestY, chestX, chestY + chestH);
    cg.addColorStop(0, "#9e2a20");
    cg.addColorStop(0.5, "#781d17");
    cg.addColorStop(1, "#4a110e");
    ctx.fillStyle = cg;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.6;
    A.roundRect(ctx, chestX, chestY, chestW, chestH, 6);
    ctx.fill(); ctx.stroke();

    // Chest lid (opens slightly with golden light once drumsSolved!)
    const lidLift = state.puzzles.drumsSolved ? 14 : 0;
    if (state.puzzles.drumsSolved && !state.collected.ironKey) {
      const glow = ctx.createRadialGradient(chestX + chestW * 0.5, chestY + 26, 5, chestX + chestW * 0.5, chestY + 26, 110);
      glow.addColorStop(0, "rgba(255, 224, 128, 0.85)");
      glow.addColorStop(1, "rgba(255, 190, 70, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(chestX - 20, chestY - 20, chestW + 40, 80);
    }

    ctx.fillStyle = "#b53528";
    A.roundRect(ctx, chestX - 6, chestY - lidLift, chestW + 12, 34, 5);
    ctx.fill(); ctx.stroke();

    // Brass corner plates
    ctx.fillStyle = P.ochre;
    ctx.fillRect(chestX, chestY + 34, 18, 18);
    ctx.fillRect(chestX + chestW - 18, chestY + 34, 18, 18);
    ctx.fillRect(chestX, chestY + chestH - 18, 18, 18);
    ctx.fillRect(chestX + chestW - 18, chestY + chestH - 18, 18, 18);

    // Ornate brass lock plate with 4 drum glyphs
    ctx.fillStyle = state.puzzles.drumsSolved ? P.ochreBright : "#5c4221";
    A.roundRect(ctx, chestX + 46, chestY + 56, chestW - 92, 46, 6);
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    DRUM_SEQUENCE.forEach((inst, i) => {
      A.drawDrumGlyph(
        ctx,
        inst,
        chestX + 74 + i * 45,
        chestY + 79,
        13,
        state.puzzles.drumsSolved ? P.vermilionDark : P.ochreBright
      );
    });

    // If unlocked & key not yet taken, peek the Iron Key above the open rim!
    if (state.puzzles.drumsSolved && !state.collected.ironKey) {
      A.drawItemIcon(ctx, "ironKey", chestX + chestW * 0.5, chestY + 18, 22);
    }
    ctx.restore();

    // Hanging lanterns lighting the backstage
    A.drawSilkLantern(ctx, 190, 82, 0.88, t, 1.2, 1.1);
    A.drawSilkLantern(ctx, 1110, 82, 0.88, t, 3.1, 1.05);
    ctx.restore();

    A.drawAshMotes(ctx, 1280, 720, t, 20);
  }

  // =========================================================================
  // SCENE 2: THE MUSICIAN'S ALCOVE (RIGHT)
  // =========================================================================
  function renderMusicianAlcove(ctx, state, t, px, py) {
    drawBackdropGradient(ctx, "#0e1522", "#1a181c", "#120c0b");
    if (window.PTAssets && window.PTAssets.get("act1_alcove_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act1_alcove_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 995, 265, 190, "rgba(255, 208, 120, 0.42)", "rgba(240, 138, 46, 0.12)", 0.7);
    }

    ctx.save();
    ctx.translate(px * 0.45, py * 0.35);

    // Back wall timber paneling
    drawTimberWall(ctx, 0, 0, 1280, 520, 68, "#251915", "#130c0a");

    // Moonlit lattice window on upper-left with pale moon & slanting rain
    ctx.save();
    const wx = 120, wy = 92, ww = 250, wh = 210;
    const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, "#101b2e");
    wg.addColorStop(0.6, "#1f354a");
    wg.addColorStop(1, "#2f4d5e");
    ctx.fillStyle = wg;
    ctx.fillRect(wx, wy, ww, wh);

    // Pale moon & mist glow behind lattice
    const mg = ctx.createRadialGradient(wx + 178, wy + 56, 8, wx + 178, wy + 56, 82);
    mg.addColorStop(0, "rgba(246, 236, 206, 0.85)");
    mg.addColorStop(0.35, "rgba(182, 206, 218, 0.25)");
    mg.addColorStop(1, "rgba(20, 35, 52, 0)");
    ctx.fillStyle = mg;
    ctx.fillRect(wx, wy, ww, wh);

    // Slanting night rain streaks
    ctx.strokeStyle = "rgba(210, 228, 238, 0.24)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) {
      const rx = wx + ((i * 31 + t * 42) % ww);
      const ry = wy + ((i * 47 + t * 95) % wh);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(Math.max(wx, rx - 14), Math.min(wy + wh, ry + 26));
      ctx.stroke();
    }

    // Traditional carved wooden lattice mullions
    ctx.strokeStyle = "#332018";
    ctx.lineWidth = 8;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(wx - 4, wy - 4, ww + 8, wh + 8);
    ctx.strokeStyle = "#332018";
    ctx.lineWidth = 3.5;
    for (let lx = wx + 50; lx < wx + ww; lx += 50) {
      ctx.beginPath(); ctx.moveTo(lx, wy); ctx.lineTo(lx, wy + wh); ctx.stroke();
    }
    for (let ly = wy + 52; ly < wy + wh; ly += 52) {
      ctx.beginPath(); ctx.moveTo(wx, ly); ctx.lineTo(wx + ww, ly); ctx.stroke();
    }
    ctx.restore();

    // Raised wooden musician floor
    ctx.fillStyle = "#261813";
    ctx.fillRect(0, 505, 1280, 215);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 505); ctx.lineTo(1280, 505); ctx.stroke();

    // Carved Stone Masonry & Aged Bronze Water-Gate Sluice Valve
    ctx.save();
    const sgBox = ctx.createLinearGradient(118, 336, 118, 572);
    sgBox.addColorStop(0, "#414246");
    sgBox.addColorStop(0.55, "#2f3236");
    sgBox.addColorStop(1, "#222628");
    ctx.fillStyle = sgBox;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.6;
    A.roundRect(ctx, 118, 336, 256, 236, 8);
    ctx.fill(); ctx.stroke();

    // Stone masonry joints & damp moss patina
    ctx.strokeStyle = "rgba(14, 14, 16, 0.55)";
    ctx.lineWidth = 1.6;
    for (let sy = 382; sy < 560; sy += 46) {
      ctx.beginPath(); ctx.moveTo(120, sy); ctx.lineTo(372, sy); ctx.stroke();
    }
    ctx.fillStyle = "rgba(53, 105, 91, 0.22)";
    ctx.fillRect(120, 520, 252, 50);

    // Carved brass water-level plaque with 3 jade stones
    ctx.fillStyle = "#2b1d15";
    ctx.strokeStyle = P.ochreDark;
    ctx.lineWidth = 2;
    A.roundRect(ctx, 164, 348, 164, 30, 5);
    ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const lit = state.waterLevel > i;
      ctx.fillStyle = lit ? P.jadeBright : "#252b2e";
      ctx.strokeStyle = P.ochre;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(202 + i * 44, 363, 9, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (lit) {
        ctx.fillStyle = "#b8f2df";
        ctx.beginPath(); ctx.arc(199 + i * 44, 360, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Brass Sluice Valve Wheel with notched gear teeth
    const vx = 246, vy = 468, vr = 64;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(state.anim.sluiceAngle);

    // 12 brass gear teeth around outer rim
    ctx.fillStyle = "#7a5928";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.8;
    for (let g = 0; g < 12; g++) {
      ctx.save();
      ctx.rotate((g / 12) * Math.PI * 2);
      A.roundRect(ctx, -6, -vr - 9, 12, 13, 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Outer bronze ring
    ctx.fillStyle = "#8a652e";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, vr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d1b1a";
    ctx.beginPath(); ctx.arc(0, 0, vr - 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 4 curved spokes
    ctx.strokeStyle = P.ochre;
    ctx.lineWidth = 8;
    for (let a = 0; a < 4; a++) {
      const ang = a * Math.PI * 0.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 14, Math.sin(ang) * 14);
      ctx.lineTo(Math.cos(ang) * (vr - 14), Math.sin(ang) * (vr - 14));
      ctx.stroke();
    }

    // Center hub — empty square socket vs attached Brass Crank!
    ctx.fillStyle = P.ochreBright;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (!state.sluiceAttached) {
      ctx.fillStyle = P.ink;
      ctx.fillRect(-7, -7, 14, 14);
    } else {
      ctx.strokeStyle = P.ochreBright;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(52, -32); ctx.stroke();
      ctx.fillStyle = P.vermilionBright;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(54, -34, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = P.paperWarm;
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(
      !state.sluiceAttached ? "SLUICE VALVE (MISSING CRANK)" : (state.waterLevel >= 3 ? "BASIN RAISED (3/3)" : `TURN SLUICE (${state.waterLevel}/3)`),
      246, 560
    );
    ctx.restore();

    // Painted Folk-Story Scroll hanging on back wall
    ctx.save();
    const sx = 688, sy = 96, sw = 204, sh = 228;
    // Scroll rods
    ctx.fillStyle = "#5c3621";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.2;
    A.roundRect(ctx, sx - 16, sy - 6, sw + 32, 14, 5); ctx.fill(); ctx.stroke();
    A.roundRect(ctx, sx - 16, sy + sh - 8, sw + 32, 14, 5); ctx.fill(); ctx.stroke();
    // Scroll paper
    const sg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    sg.addColorStop(0, "#efe1c2");
    sg.addColorStop(1, "#d5bc92");
    ctx.fillStyle = sg;
    ctx.fillRect(sx, sy + 6, sw, sh - 12);
    ctx.strokeRect(sx, sy + 6, sw, sh - 12);
    // Decorative vermilion border
    ctx.strokeStyle = P.vermilion;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 10, sy + 16, sw - 20, sh - 32);
    // Miniature calligraphic lines + title
    ctx.fillStyle = P.vermilionDark;
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("LEGEND OF THE", sx + sw * 0.5, sy + 46);
    ctx.fillText("FOUR PANELS", sx + sw * 0.5, sy + 66);
    ctx.strokeStyle = "rgba(32, 22, 20, 0.55)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const ly = sy + 96 + i * 26;
      ctx.beginPath();
      ctx.moveTo(sx + 28, ly);
      ctx.lineTo(sx + sw - 28, ly);
      ctx.stroke();
    }
    ctx.fillStyle = P.inkSoft;
    ctx.font = "italic 12px Georgia, serif";
    ctx.fillText(A.adaptInputCopy("(Click to read scroll)", state._touchMode), sx + sw * 0.5, sy + sh - 22);
    ctx.restore();

    // Traditional Vietnamese Stage Instruments on Alcove Platform (clickable to open Drum Overlay!)
    ctx.save();
    // 1. Trong Lon (Large Red Lacquer Stage Drum) at x=545, y=468
    ctx.fillStyle = "#3a2218";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    // Stand legs
    ctx.beginPath();
    ctx.moveTo(492, 540); ctx.lineTo(524, 468); ctx.lineTo(566, 468); ctx.lineTo(598, 540);
    ctx.stroke();
    // Drum body
    ctx.fillStyle = P.vermilion;
    ctx.beginPath(); ctx.ellipse(545, 456, 66, 60, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.ellipse(545, 456, 50, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    A.drawDrumGlyph(ctx, "trongLon", 545, 456, 22, P.vermilionDark);

    // 2. Mo (Carved Wooden Fish-Clapper on red cushion) at x=690, y=506
    ctx.fillStyle = P.vermilionDark;
    A.roundRect(ctx, 646, 514, 88, 22, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#8a562d";
    ctx.beginPath(); ctx.ellipse(690, 496, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(664, 498); ctx.lineTo(714, 498); ctx.stroke();

    // 3. Trong Nho (Small Side Drum) at x=812, y=490
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = "#6e1f19";
    ctx.beginPath(); ctx.ellipse(812, 488, 42, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.paperWarm;
    ctx.beginPath(); ctx.ellipse(812, 482, 34, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    A.drawDrumGlyph(ctx, "trongNho", 812, 482, 14, P.ink);

    // 4. Chieng (Bronze Gong in Carved Wooden Frame) at x=972, y=448
    ctx.fillStyle = "#3b2318";
    ctx.fillRect(904, 356, 14, 184);
    ctx.fillRect(1026, 356, 14, 184);
    ctx.fillRect(892, 348, 160, 18);
    ctx.strokeRect(904, 356, 14, 184);
    ctx.strokeRect(1026, 356, 14, 184);
    ctx.strokeRect(892, 348, 160, 18);
    // Cords
    ctx.strokeStyle = P.vermilionBright;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(942, 366); ctx.lineTo(948, 405);
    ctx.moveTo(1002, 366); ctx.lineTo(996, 405);
    ctx.stroke();
    // Bronze gong disc
    const gg = ctx.createRadialGradient(972, 448, 6, 972, 448, 52);
    gg.addColorStop(0, "#f5d484");
    gg.addColorStop(0.45, "#b88232");
    gg.addColorStop(1, "#5c3f18");
    ctx.fillStyle = gg;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(972, 448, 50, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.ochreBright;
    ctx.beginPath(); ctx.arc(972, 448, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Label banner beneath instruments (auto-adapts Click->Tap & clamps clear of mobile pan arrows)
    A.drawSceneBanner(
      ctx,
      state.puzzles.drumsSolved ? "The four-beat rhythm has unlocked the backstage chest" : "Click the stage percussion to play the rhythm",
      755,
      568,
      state.puzzles.drumsSolved ? P.jadeBright : P.ochre,
      state
    );
    ctx.restore();

    A.drawSilkLantern(ctx, 515, 56, 0.86, t, 0.8, 1.1);
    A.drawSilkLantern(ctx, 1085, 64, 0.88, t, 2.5, 1.05);
    ctx.restore();

    A.drawAshMotes(ctx, 1280, 720, t, 20);
  }

  // =========================================================================
  // SCENE 3: THE ANCESTRAL OFFERING TABLE & STAGE TRAPDOOR (BACK)
  // =========================================================================
  function renderOfferingTable(ctx, state, t, px, py) {
    drawBackdropGradient(ctx, "#120c10", "#1f1414", "#100a0a");
    if (window.PTAssets && window.PTAssets.get("act1_altar_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act1_altar_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 210, 290, 160, "rgba(255, 216, 134, 0.42)", "rgba(240, 146, 52, 0.12)", 0.68); window.PTAssets.drawLightPool(ctx, 1070, 290, 160, "rgba(255, 216, 134, 0.42)", "rgba(240, 146, 52, 0.12)", 0.68);
    }

    ctx.save();
    ctx.translate(px * 0.45, py * 0.35);

    drawTimberWall(ctx, 0, 0, 1280, 470, 64, "#241512", "#120a09");

    // Floorboards (weathered dark wood)
    ctx.fillStyle = "#1b120f";
    ctx.fillRect(0, 465, 1280, 255);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    for (let fy = 485; fy < 720; fy += 30) {
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(1280, fy); ctx.stroke();
    }

    // Ancestral Calligraphy Plaque (or Glowing Shadow-Play Banner once Offering Solved!)
    if (state.puzzles.offeringSolved) {
      drawShadowPlayProjection(ctx, 370, 78, 540, 152, t, true);
    } else {
      ctx.fillStyle = P.vermilionDark;
      ctx.strokeStyle = P.ochreBright;
      ctx.lineWidth = 3;
      A.roundRect(ctx, 440, 88, 400, 64, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("TỔ NGHIỆP RỐI NƯỚC", 640, 120);
      ctx.font = "italic 12px Georgia, serif";
      ctx.fillStyle = P.paperWarm;
      ctx.fillText("PATRON SPIRIT OF THE WATER PUPPETS", 640, 141);
    }

    // Red Lacquered Offering Table (Ban Tho)
    const tx = 290, ty = 266, tw = 700, th = 192;
    ctx.save();
    // Table legs
    ctx.fillStyle = "#4d1410";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(tx + 24, ty + 130, 32, 74); ctx.strokeRect(tx + 24, ty + 130, 32, 74);
    ctx.fillRect(tx + tw - 56, ty + 130, 32, 74); ctx.strokeRect(tx + tw - 56, ty + 130, 32, 74);

    // Table front skirt with gold cloud filigree
    const tg = ctx.createLinearGradient(tx, ty, tx, ty + 148);
    tg.addColorStop(0, "#8f241c");
    tg.addColorStop(1, "#52130f");
    ctx.fillStyle = tg;
    A.roundRect(ctx, tx, ty + 78, tw, 64, 4);
    ctx.fill(); ctx.stroke();
    A.drawCloudScroll(ctx, 440, ty + 110, 1.0, P.ochre, 0.7);
    A.drawCloudScroll(ctx, 640, ty + 110, 1.15, P.ochreBright, 0.8);
    A.drawCloudScroll(ctx, 840, ty + 110, 1.0, P.ochre, 0.7);

    // Perspective tabletop surface
    ctx.fillStyle = "#6e1b16";
    ctx.beginPath();
    ctx.moveTo(tx + 34, ty);
    ctx.lineTo(tx + tw - 34, ty);
    ctx.lineTo(tx + tw + 12, ty + 84);
    ctx.lineTo(tx - 12, ty + 84);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Twin tall red altar candles with flickering flames
    [345, 935].forEach((cx, i) => {
      ctx.fillStyle = P.ochre;
      ctx.fillRect(cx - 12, ty + 16, 24, 12);
      ctx.fillStyle = P.vermilionBright;
      ctx.fillRect(cx - 7, ty - 34, 14, 52);
      ctx.strokeRect(cx - 7, ty - 34, 14, 52);
      // Flame
      const fl = Math.sin(t * 9 + i * 2) * 2;
      const fg = ctx.createRadialGradient(cx, ty - 46, 2, cx, ty - 46, 56);
      fg.addColorStop(0, "rgba(255, 232, 150, 0.7)");
      fg.addColorStop(1, "rgba(255, 130, 40, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(cx, ty - 46, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff1b8";
      ctx.beginPath();
      ctx.moveTo(cx, ty - 58);
      ctx.quadraticCurveTo(cx + 8 + fl, ty - 42, cx, ty - 34);
      ctx.quadraticCurveTo(cx - 8 + fl, ty - 42, cx, ty - 58);
      ctx.fill();
    });

    // Porcelain tea bowls
    [548, 732].forEach((bx) => {
      ctx.fillStyle = "#dfd7c8";
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(bx, ty + 22, 16, 0, Math.PI);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#2b4d6e";
      ctx.beginPath(); ctx.moveTo(bx - 12, ty + 28); ctx.lineTo(bx + 12, ty + 28); ctx.stroke();
    });

    // Ceramic Incense Burner (Lu Huong) at center-back (640, 276)
    const ix = 640, iy = ty + 14;
    ctx.fillStyle = P.jade;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ix, iy, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#d9cdb8";
    ctx.beginPath();
    ctx.ellipse(ix, iy - 10, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // 3 Joss Sticks
    [-10, 0, 10].forEach((dx) => {
      ctx.strokeStyle = "#9c6d41";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ix + dx * 0.6, iy - 10);
      ctx.lineTo(ix + dx, iy - 56);
      ctx.stroke();
      if (state.puzzles.offeringSolved) {
        // Glowing red embers + curling incense smoke
        ctx.fillStyle = "#ff5b2e";
        ctx.beginPath(); ctx.arc(ix + dx, iy - 56, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(235, 228, 214, 0.38)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ix + dx, iy - 58);
        ctx.bezierCurveTo(
          ix + dx + Math.sin(t * 2 + dx) * 14, iy - 88,
          ix + dx - Math.sin(t * 1.7 + dx) * 18, iy - 118,
          ix + dx + Math.sin(t * 1.3 + dx) * 10, iy - 150
        );
        ctx.stroke();
      }
    });

    // 3 Painted Offering Glyphs on the tabletop
    const slots = [
      { key: "teuHead", x: 438, y: ty + 52, label: "MASK GLYPH" },
      { key: "waxSeal", x: 640, y: ty + 58, label: "SEAL GLYPH" },
      { key: "paperLotus", x: 842, y: ty + 52, label: "LOTUS GLYPH" }
    ];
    slots.forEach((s) => {
      const placed = state.placed[s.key];
      ctx.save();
      ctx.fillStyle = placed ? "rgba(240, 198, 102, 0.22)" : "rgba(18, 10, 10, 0.45)";
      ctx.strokeStyle = placed ? P.ochreBright : P.ochreDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 44, 20, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      if (placed) {
        A.drawItemIcon(ctx, s.key, s.x, s.y - 12, 22);
      } else {
        ctx.fillStyle = "rgba(241, 202, 120, 0.72)";
        ctx.font = "bold 10px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(s.label, s.x, s.y + 4);
      }
      ctx.restore();
    });
    ctx.restore();

    // Locked Stage Trapdoor set into the weathered floorboards (x: 470..810, y: 492..612)
    ctx.save();
    const dx = 472, dy = 494, dw = 336, dh = 116;
    ctx.fillStyle = "#261914";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3.2;
    // Perspective trapezoid trapdoor
    ctx.beginPath();
    ctx.moveTo(dx + 22, dy);
    ctx.lineTo(dx + dw - 22, dy);
    ctx.lineTo(dx + dw, dy + dh);
    ctx.lineTo(dx, dy + dh);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Planks on trapdoor
    ctx.strokeStyle = "#120a09";
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      const py2 = dy + (dh / 4) * i;
      ctx.beginPath(); ctx.moveTo(dx + 16 - i * 4, py2); ctx.lineTo(dx + dw - 16 + i * 4, py2); ctx.stroke();
    }

    // Wrought iron strap hinges & corner plates
    ctx.fillStyle = "#3c414a";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.8;
    ctx.fillRect(dx + 42, dy - 5, 26, 36); ctx.strokeRect(dx + 42, dy - 5, 26, 36);
    ctx.fillRect(dx + dw - 68, dy - 5, 26, 36); ctx.strokeRect(dx + dw - 68, dy - 5, 26, 36);
    // Heavy iron pull ring resting below keyhole
    ctx.strokeStyle = "#6c7480";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(640, dy + 88, 20, 10, 0, 0, Math.PI * 2); ctx.stroke();

    // Ornate Iron Keyhole & Heavy Pull Ring
    ctx.fillStyle = "#4c535e";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(640, dy + 62, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Keyhole slot
    ctx.fillStyle = P.ink;
    ctx.beginPath(); ctx.arc(640, dy + 56, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(637, dy + 58, 6, 13);

    // Label
    ctx.fillStyle = "rgba(18, 12, 14, 0.78)";
    A.roundRect(ctx, 515, dy + dh - 8, 250, 26, 13);
    ctx.fill();
    ctx.strokeStyle = P.ochreDark;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = P.paperWarm;
    ctx.font = "italic 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("STAGE TRAPDOOR — IRON LOCK", 640, dy + dh + 9);
    ctx.restore();

    A.drawSilkLantern(ctx, 180, 74, 0.88, t, 0.5, 1.05);
    A.drawSilkLantern(ctx, 1100, 74, 0.88, t, 2.7, 1.05);
    ctx.restore();

    A.drawAshMotes(ctx, 1280, 720, t, 22);
  }

  // =========================================================================
  // CLOSE-UP PUZZLE OVERLAYS
  // =========================================================================
  function renderOverlay(ctx, state, t) {
    if (!state.overlay) return;

    // Dim silk theatre backdrop
    ctx.save();
    ctx.fillStyle = "rgba(8, 6, 10, 0.82)";
    ctx.fillRect(0, 0, 1280, 720);

    // Close button (top-right of modal)
    function drawCloseBtn(cx, cy) {
      ctx.save();
      ctx.fillStyle = P.vermilionDark;
      ctx.strokeStyle = P.ochreBright;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.paper;
      ctx.font = "bold 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✕", cx, cy + 1);
      ctx.restore();
    }

    if (state.overlay === "panels") {
      // Folk-Tale Panel Reordering Modal
      const mx = 140, my = 86, mw = 1000, mh = 510;
      ctx.fillStyle = "#1c1315";
      ctx.strokeStyle = P.ochre;
      ctx.lineWidth = 3;
      A.roundRect(ctx, mx, my, mw, mh, 12);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 24px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("THE FROZEN FOLK-TALE PANELS", 640, my + 44);
      ctx.fillStyle = P.paperWarm;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Click two panels to swap them into the true chronological legend (clue: Musician's Alcove scroll)", state._touchMode), 640, my + 72);

      const numerals = ["I", "II", "III", "IV"];
      state.panelOrder.forEach((pid, idx) => {
        const px = 200 + idx * 230;
        const py = 205;
        const selected = state.selectedPanelIdx === idx;
        ctx.fillStyle = selected ? P.ochreBright : P.paperWarm;
        ctx.font = "bold 18px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(numerals[idx], px + 95, py - 14);
        A.drawFolkPanelArt(ctx, pid, px, py, 190, 276, selected, state.puzzles.panelsSolved);
      });

      drawCloseBtn(mx + mw - 28, my + 28);
    } else if (state.overlay === "scroll") {
      // Musician's Folk-Story Scroll Modal
      const mx = 260, my = 72, mw = 760, mh = 548;
      // Scroll wooden rollers
      ctx.fillStyle = "#54311e";
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.6;
      A.roundRect(ctx, mx - 28, my - 10, mw + 56, 24, 8); ctx.fill(); ctx.stroke();
      A.roundRect(ctx, mx - 28, my + mh - 14, mw + 56, 24, 8); ctx.fill(); ctx.stroke();

      const sg = ctx.createLinearGradient(mx, my, mx, my + mh);
      sg.addColorStop(0, "#f2e5c9");
      sg.addColorStop(1, "#d9c198");
      ctx.fillStyle = sg;
      ctx.fillRect(mx, my + 10, mw, mh - 20);
      ctx.strokeRect(mx, my + 10, mw, mh - 20);

      ctx.strokeStyle = P.vermilion;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(mx + 22, my + 30, mw - 44, mh - 60);

      ctx.fillStyle = P.vermilionDark;
      ctx.font = "bold 26px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("CHRONICLE OF THE WATER PAVILION", 640, my + 78);

      ctx.fillStyle = P.inkSoft;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText("— Song of the Final Performance, 1971 —", 640, my + 106);

      const verses = [
        ["I.", "First came THE BOY beside the quiet moonlit bank,", "lifting a small red puppet to the night."],
        ["II.", "Then rose THE FLOOD, black waves above the tiled roofs,", "drowning the village in a single breath."],
        ["III.", "Up coiled THE DRAGON, gilded scales beneath the eaves,", "raising the wooden theatre above the dark tide."],
        ["IV.", "Last drifted THE LANTERN, a crimson lotus on still water,", "lighting the passage for the family to return."]
      ];
      verses.forEach((v, i) => {
        const vy = my + 168 + i * 90;
        ctx.fillStyle = P.vermilion;
        ctx.font = "bold 22px Georgia, serif";
        ctx.textAlign = "left";
        ctx.fillText(v[0], mx + 64, vy);

        ctx.fillStyle = P.ink;
        ctx.font = "bold 18px Georgia, serif";
        ctx.fillText(v[1], mx + 114, vy);
        ctx.font = "italic 16px Georgia, serif";
        ctx.fillStyle = "#45332b";
        ctx.fillText(v[2], mx + 114, vy + 26);
      });

      drawCloseBtn(mx + mw - 12, my + 16);
    } else if (state.overlay === "drums") {
      // Traditional Drum-Beat Sequence Overlay
      const mx = 140, my = 86, mw = 1000, mh = 516;
      ctx.fillStyle = "#191114";
      ctx.strokeStyle = P.ochre;
      ctx.lineWidth = 3;
      A.roundRect(ctx, mx, my, mw, mh, 12);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 24px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("STAGE PERCUSSION — THE FOUR-BEAT CALL", 640, my + 46);

      const hasStick = state.collected.drumstick;
      ctx.fillStyle = hasStick ? P.paperWarm : "#e07b6b";
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(
        hasStick
          ? "Strike the four instruments in the spirit's exact order (using your Drumstick)"
          : "You need a Drumstick (Dùi Trống) to strike these instruments properly.",
        640, my + 74
      );

      // 4 progress lacquer beads
      for (let i = 0; i < 4; i++) {
        const bx = 565 + i * 50, by = my + 112;
        const filled = i < state.drumInput.length || state.puzzles.drumsSolved;
        ctx.fillStyle = filled ? P.ochreBright : "#2e2022";
        ctx.strokeStyle = P.ochre;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // 4 Interactive Instrument Cards
      const insts = [
        { id: "trongLon", name: "Trống Lớn", sub: "Large Drum", x: 280 },
        { id: "mo", name: "Mõ", sub: "Wooden Clapper", x: 520 },
        { id: "trongNho", name: "Trống Nhỏ", sub: "Small Drum", x: 760 },
        { id: "chieng", name: "Chiêng", sub: "Bronze Gong", x: 1000 }
      ];

      insts.forEach((inst) => {
        const cy = 346;
        const hitAge = t - (state.anim.lastHit[inst.id] || -10);
        const pulse = hitAge >= 0 && hitAge < 0.5 ? (1 - hitAge / 0.5) : 0;

        // Expanding golden soundwave ripple on strike
        if (pulse > 0) {
          ctx.strokeStyle = `rgba(241, 202, 120, ${pulse})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(inst.x, cy, 86 + (1 - pulse) * 44, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Card circle
        const cg = ctx.createRadialGradient(inst.x, cy, 10, inst.x, cy, 88);
        cg.addColorStop(0, pulse > 0 ? "#7a2c22" : "#3a1e1c");
        cg.addColorStop(1, "#1e1214");
        ctx.fillStyle = cg;
        ctx.strokeStyle = pulse > 0 ? P.ochreBright : P.ochreDark;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(inst.x, cy, 84, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        A.drawDrumGlyph(ctx, inst.id, inst.x, cy, 38, pulse > 0 ? "#fff0be" : P.ochreBright);

        ctx.fillStyle = P.paper;
        ctx.font = "bold 18px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(inst.name, inst.x, cy + 114);
        ctx.fillStyle = P.paperDark;
        ctx.font = "italic 13px Georgia, serif";
        ctx.fillText(inst.sub, inst.x, cy + 135);
      });

      // If Offering Table already solved, show a subtle "Replay Shadow Rhythm" button
      if (state.puzzles.offeringSolved && !state.puzzles.drumsSolved) {
        ctx.fillStyle = "#2b1c1c";
        ctx.strokeStyle = P.ochre;
        ctx.lineWidth = 1.8;
        A.roundRect(ctx, 515, my + mh - 56, 250, 36, 18);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = P.ochreBright;
        ctx.font = "bold 14px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("♪ Hear Spirit's Rhythm Again", 640, my + mh - 33);
      }

      drawCloseBtn(mx + mw - 28, my + 28);
    }

    ctx.restore();
  }

  // =========================================================================
  // TITLE SCREEN
  // =========================================================================
  function renderTitleScreen(ctx, state, t, px, py) {
    if (window.PTAssets && window.PTAssets.get("title_backdrop")) {
      window.PTAssets.drawBackdrop(ctx, "title_backdrop", px, py, 0.22, { overscan: 1.04 });
      for (let i = 0; i < 9; i++) {
        const fx = 160 + i * 120;
        const fl = 0.75 + 0.25 * Math.sin(t * 3.4 + i * 0.9);
        window.PTAssets.drawLightPool(ctx, fx, 646, 52, "rgba(255, 214, 128, 0.42)", "rgba(240, 148, 52, 0.10)", fl * 0.55);
      }
      window.PTAssets.drawProsceniumAndPaper(ctx, t, px, py, "title");
      A.drawAshMotes(ctx, 1280, 720, t, 36, "pavilion");
    } else {
      renderStageFront(ctx, state, t, px * 0.6, py * 0.6);
    }

    // Soft dark radial vignette behind the centre so the painted lotus pond & proscenium breathe
    ctx.save();
    const vg = ctx.createRadialGradient(640, 318, 60, 640, 330, 560);
    vg.addColorStop(0, "rgba(8, 5, 10, 0.70)");
    vg.addColorStop(0.45, "rgba(8, 5, 10, 0.50)");
    vg.addColorStop(0.78, "rgba(8, 5, 10, 0.18)");
    vg.addColorStop(1, "rgba(8, 5, 10, 0)");
    ctx.save();
    ctx.translate(640, 330);
    ctx.scale(1.25, 0.78);
    ctx.translate(-640, -330);
    ctx.fillStyle = vg;
    ctx.fillRect(-200, -200, 1680, 1120);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#e8845a";
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText("R Ố I   N Ư Ớ C     •     T H E   F R O Z E N   P A V I L I O N", 640, 236);

    // thin gilded filigree rules flanking the eyebrow line
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(230, 184, 104, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(372, 258); ctx.lineTo(566, 258); ctx.moveTo(714, 258); ctx.lineTo(908, 258); ctx.stroke();
    ctx.fillStyle = "#e6b868";
    ctx.beginPath(); ctx.moveTo(640, 251); ctx.lineTo(647, 258); ctx.lineTo(640, 265); ctx.lineTo(633, 258); ctx.closePath(); ctx.fill();

    ctx.shadowColor = "rgba(255, 196, 110, 0.35)";
    ctx.shadowBlur = 22;
    const tg = ctx.createLinearGradient(0, 270, 0, 322);
    tg.addColorStop(0, "#fff6dc");
    tg.addColorStop(0.55, "#f3dca6");
    tg.addColorStop(1, "#d9ad5e");
    ctx.fillStyle = tg;
    ctx.font = "bold 60px Georgia, serif";
    ctx.fillText("THE PAPER THEATRE", 640, 318);
    ctx.shadowBlur = 8;
    ctx.shadowColor = "rgba(0, 0, 0, 0.9)";

    ctx.fillStyle = "#f1e0bd";
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText("A water-puppet stage frozen in 1971. Four puppets waiting for their final bow.", 640, 358);
    ctx.shadowBlur = 0;

    // Ornate BEGIN PERFORMANCE button floating directly over the vignette (no card)
    const bx = 505, by = 388, bw = 270, bh = 52;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, P.vermilionBright);
    bg.addColorStop(1, P.vermilionDark);
    ctx.fillStyle = bg;
    A.roundRect(ctx, bx, by, bw, bh, 26);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#f0c878";
    ctx.lineWidth = 2.2;
    A.roundRect(ctx, bx, by, bw, bh, 26);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 226, 160, 0.35)";
    ctx.lineWidth = 1;
    A.roundRect(ctx, bx + 4, by + 4, bw - 8, bh - 8, 22);
    ctx.stroke();
    ctx.fillStyle = "#fff5df";
    ctx.font = "bold 18px Georgia, serif";
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 3;
    ctx.fillText("BEGIN PERFORMANCE", 640, by + 32);
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  // =========================================================================
  // SURREAL ANIMATED FINALE & COMPLETION SCREEN
  // =========================================================================
  function renderFinale(ctx, state, t) {
    const elapsed = Math.max(0, t - state.finaleStartTime);
    drawBackdropGradient(ctx, "#090d18", "#181d2c", "#08121a");

    // Rising golden lotus lanterns across the mirror water
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const seed = i * 73.1;
      const lx = (seed * 41.3) % 1200 + 40;
      const ly = 680 - ((elapsed * (24 + (i % 4) * 9) + seed * 8) % 740);
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
      glow.addColorStop(0, "rgba(255, 224, 138, 0.85)");
      glow.addColorStop(0.5, "rgba(218, 92, 42, 0.28)");
      glow.addColorStop(1, "rgba(20, 12, 18, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx, ly, 36, 0, Math.PI * 2); ctx.fill();
      A.drawItemIcon(ctx, "paperLotus", lx, ly, 12);
    }

    // Calm mirror water at bottom
    A.drawWaterBasin(ctx, 480, 240, t, 3, [260, 640, 1020], false, true);

    // The 4 frozen puppets bow gracefully in unison above the water!
    const bow = Math.min(1, elapsed / 2.2) * 0.22;
    const types = ["teu", "dragon", "buffalo", "phoenix"];
    types.forEach((tp, idx) => {
      const px = 310 + idx * 220;
      const py = 415 + Math.sin(t * 1.4 + idx) * 6;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(idx < 2 ? bow : -bow);
      A.drawPuppet(ctx, tp, 0, 0, 0.92, t, false);
      ctx.restore();
    });

    // Story reveal & completion card
    if (state.__noCard) { ctx.restore(); return; }
    const cardAlpha = Math.min(1, Math.max(0, (elapsed - 0.6) / 1.0));
    ctx.globalAlpha = cardAlpha;
    ctx.fillStyle = "rgba(14, 10, 14, 0.84)";
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 2.4;
    A.roundRect(ctx, 290, 66, 700, 272, 12);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("CURTAIN CALL  •  THE TRAPDOOR OPENS", 640, 104);

    ctx.fillStyle = P.paper;
    ctx.font = "bold 32px Georgia, serif";
    ctx.fillText("THE FINAL SHOW IS COMPLETE", 640, 146);

    ctx.fillStyle = P.paperWarm;
    ctx.font = "italic 16px Georgia, serif";
    ctx.fillText("Beneath the floorboards lay the family's sunken boat—kept dry since the 1971 flood.", 640, 184);
    ctx.fillText("The troupe froze the pavilion until someone remembered their story and played the final beat.", 640, 208);

    // Stats row
    const secs = Math.floor(state.completedSeconds || 0);
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(`TIME: ${mm}:${ss}     •     HINTS USED: ${state.hintsUsed}`, 640, 250);

    // Replay button
    const bx = 540, by = 274, bw = 200, bh = 44;
    ctx.fillStyle = P.vermilion;
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 2;
    A.roundRect(ctx, bx, by, bw, bh, 22);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff4dc";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText("PLAY AGAIN", 640, by + 27);

    ctx.restore();
  }

  window.PTScenes = {
    DRUM_SEQUENCE,
    DRUM_NAMES,
    renderStageFront,
    renderPuppetRack,
    renderMusicianAlcove,
    renderOfferingTable,
    renderOverlay,
    renderTitleScreen,
    renderFinale
  };
})();
