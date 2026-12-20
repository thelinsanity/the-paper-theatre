// Act II — The Puppeteer's Workshop (4 illustrated woodblock rooms + interactive puzzle overlays)
(function () {
  const A = window.PTArt;
  const P = A.PAL;

  const W = {
    indigoDark: "#0f1526",
    indigoMid: "#1b2844",
    indigoLight: "#2e446b",
    amber: "#e8a848",
    amberBright: "#ffd884",
    woodDark: "#3b2112",
    woodMid: "#6e3f1d",
    woodLight: "#a86832",
    woodWarm: "#c98b49",
    vermilion: "#b83424",
    vermilionHi: "#e24d36",
    cream: "#f3e2be"
  };

  function drawWorkshopBackdrop(ctx, top, mid, bot) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, top);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }

  function drawJackfruitPlanks(ctx, x, y, w, h, step = 76) {
    A.drawWoodPlanks(ctx, x, y, w, h, {
      horizontal: false,
      step,
      colors: ["#351d11", "#412415", "#2d170d", "#482817"],
      seam: "#140905",
      nails: false
    });
    // Atmospheric overhead timber shadow + warm lower bounce
    ctx.save();
    const vg = ctx.createLinearGradient(0, y, 0, y + h);
    vg.addColorStop(0, "rgba(8, 4, 6, 0.52)");
    vg.addColorStop(0.32, "rgba(8, 4, 6, 0.08)");
    vg.addColorStop(0.85, "rgba(20, 10, 6, 0.22)");
    vg.addColorStop(1, "rgba(8, 4, 4, 0.65)");
    ctx.fillStyle = vg;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function drawIndigoWindow(ctx, x, y, w, h, t) {
    ctx.save();
    // Recessed window casing shadow
    A.withPaperShadow(ctx, 2, () => {
      ctx.fillStyle = "#1d100a";
      A.roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 5);
      ctx.fill();
    });

    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#0b1428");
    g.addColorStop(0.58, "#1b3054");
    g.addColorStop(1, "#2a4670");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Distant moonlit ink-wash hillside & roof silhouette outside window
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const mg = ctx.createRadialGradient(x + w * 0.72, y + h * 0.28, 8, x + w * 0.72, y + h * 0.28, 88);
    mg.addColorStop(0, "rgba(255, 238, 178, 0.55)");
    mg.addColorStop(0.5, "rgba(130, 175, 235, 0.16)");
    mg.addColorStop(1, "rgba(20, 34, 61, 0)");
    ctx.fillStyle = mg;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = "#fff1c2";
    ctx.beginPath();
    ctx.arc(x + w * 0.72, y + h * 0.28, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111f3a";
    ctx.beginPath();
    ctx.arc(x + w * 0.72 + 7, y + h * 0.28 - 3, 14, 0, Math.PI * 2);
    ctx.fill();

    // Silhouetted bamboo stalks outside window
    ctx.fillStyle = "#0a1324";
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.35, y + h * 0.68, x + w * 0.68, y + h * 0.8);
    ctx.quadraticCurveTo(x + w * 0.86, y + h * 0.65, x + w, y + h * 0.76);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Carved wooden lattice muntins & sill
    ctx.strokeStyle = "#26140c";
    ctx.lineWidth = 6;
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = "rgba(218, 166, 92, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);

    ctx.strokeStyle = "#24130b";
    ctx.lineWidth = 3.2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w * i) / 4, y);
      ctx.lineTo(x + (w * i) / 4, y + h);
      ctx.stroke();
    }
    for (let j = 1; j < 3; j++) {
      ctx.beginPath();
      ctx.moveTo(x, y + (h * j) / 3);
      ctx.lineTo(x + w, y + (h * j) / 3);
      ctx.stroke();
    }

    // Beveled wooden window sill
    ctx.fillStyle = "#4d2b18";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    A.roundRect(ctx, x - 14, y + h, w + 28, 12, 3);
    ctx.fill(); ctx.stroke();

    // Soft volumetric diagonal moonbeam spill
    const pulse = 0.085 + 0.02 * Math.sin(t * 1.4);
    const beamG = ctx.createLinearGradient(x, y + h, x + 20, y + h + 165);
    beamG.addColorStop(0, "rgba(148, 192, 245, " + pulse + ")");
    beamG.addColorStop(1, "rgba(148, 192, 245, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(x, y + h + 10);
    ctx.lineTo(x + w, y + h + 10);
    ctx.lineTo(x + w + 75, y + h + 165);
    ctx.lineTo(x - 35, y + h + 165);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawWorkshopLamp(ctx, x, y, t) {
    ctx.save();
    const fl = 0.92 + 0.05 * Math.sin(t * 5.2 + x) + 0.03 * Math.sin(t * 11.4 + x);

    // Rich warm multi-layer golden oil-lamp bloom washing onto bench & wall
    const glow = ctx.createRadialGradient(x, y - 6, 6, x, y - 4, 240 * fl);
    glow.addColorStop(0, "rgba(255, 232, 152, 0.65)");
    glow.addColorStop(0.28, "rgba(244, 168, 66, 0.30)");
    glow.addColorStop(0.62, "rgba(210, 96, 36, 0.11)");
    glow.addColorStop(1, "rgba(210, 96, 36, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 4, 240 * fl, 0, Math.PI * 2);
    ctx.fill();

    // Grounded contact shadow under lamp pedestal
    ctx.fillStyle = "rgba(8, 3, 2, 0.65)";
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 25, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ornate carved brass oil reservoir & saucer base
    const baseG = ctx.createLinearGradient(x - 24, y + 10, x + 24, y + 24);
    baseG.addColorStop(0, "#8f5d1e");
    baseG.addColorStop(0.45, "#f3c76a");
    baseG.addColorStop(1, "#6c4214");
    ctx.fillStyle = baseG;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y + 20, 26, 9.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Finger ring handle on left
    ctx.strokeStyle = W.amber;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x - 26, y + 16, 7, 0, Math.PI * 2);
    ctx.stroke();

    // Brass collar
    ctx.fillStyle = "#d9a244";
    A.roundRect(ctx, x - 11, y + 6, 22, 10, 3);
    ctx.fill(); ctx.stroke();

    // Curved glass chimney with warm translucent tint & specular streak
    const glassG = ctx.createRadialGradient(x, y - 8, 2, x, y - 8, 26);
    glassG.addColorStop(0, "rgba(255, 250, 220, 0.92)");
    glassG.addColorStop(0.65, "rgba(255, 206, 122, 0.58)");
    glassG.addColorStop(1, "rgba(255, 175, 85, 0.25)");
    ctx.fillStyle = glassG;
    ctx.strokeStyle = "rgba(42, 22, 14, 0.78)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 28);
    ctx.bezierCurveTo(x - 21, y - 14, x - 19, y + 4, x - 10, y + 8);
    ctx.lineTo(x + 10, y + 8);
    ctx.bezierCurveTo(x + 19, y + 4, x + 21, y - 14, x + 9, y - 28);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Flickering multi-layer flame
    const sway = Math.sin(t * 7.8) * 1.4;
    ctx.fillStyle = "#ff8a24";
    ctx.beginPath();
    ctx.moveTo(x + sway, y - 20);
    ctx.quadraticCurveTo(x + 8, y - 3, x, y + 5);
    ctx.quadraticCurveTo(x - 8, y - 3, x + sway, y - 20);
    ctx.fill();
    ctx.fillStyle = "#fff8cf";
    ctx.beginPath();
    ctx.moveTo(x + sway * 0.6, y - 13);
    ctx.quadraticCurveTo(x + 4, y - 2, x, y + 3);
    ctx.quadraticCurveTo(x - 4, y - 2, x + sway * 0.6, y - 13);
    ctx.fill();

    // Specular highlight on glass chimney
    ctx.strokeStyle = "rgba(255, 255, 245, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 18);
    ctx.quadraticCurveTo(x - 13, y - 8, x - 9, y + 1);
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // ACT II ROOM 1: WOODCARVING BENCH
  // =========================================================================
  function renderWorkshopBench(ctx, state, t, px, py) {
    const A_IMG = window.PTAssets;
    if (A_IMG && A_IMG.get("act2_workshop_bg")) {
      A_IMG.drawBackdrop(ctx, "act2_workshop_bg", px, py, 0.22, { overscan: 1.05 });

      ctx.save();
      ctx.translate(px * 0.26, py * 0.18);

      const flick = 0.88 + 0.12 * Math.sin(t * 5.8) + 0.04 * Math.sin(t * 11.3);
      A_IMG.drawLightPool(ctx, 254, 382, 230, "rgba(255, 210, 118, 0.48)", "rgba(235, 132, 42, 0.16)", 0.72 * flick);
      A_IMG.drawLightPool(ctx, 326, 178, 175, "rgba(165, 204, 248, 0.22)", "rgba(92, 136, 198, 0.07)", 0.65);

      const hovLabel = (state.pointer && state.pointer.hovering) ? (state.pointer.label || "") : "";
      const hovBlueprint = hovLabel === "Inspect Carving Blueprint";
      const hovChisel = hovLabel === "Take Master Chisel";
      const hovDrawer = /Drawer|Lacquer Brush/.test(hovLabel);

      // Carving Blueprint = the painted aged parchment scroll already pinned on the right wall
      // (hotspot a2_blueprint: 938,96,128x226). Moonlit window stays untouched.
      ctx.save();
      const bpPulse = 0.5 + 0.5 * Math.sin(t * 2.2);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const bpGlowA = hovBlueprint ? 0.34 : 0.07 + 0.04 * bpPulse;
      const bg2 = ctx.createRadialGradient(1002, 208, 10, 1002, 208, 130);
      bg2.addColorStop(0, "rgba(255, 206, 120, " + bpGlowA + ")");
      bg2.addColorStop(0.6, "rgba(255, 176, 84, " + (bpGlowA * 0.45) + ")");
      bg2.addColorStop(1, "rgba(255, 160, 70, 0)");
      ctx.fillStyle = bg2;
      ctx.fillRect(860, 70, 290, 280);
      ctx.restore();
      // Hover caption: inked lettering on the lower part of the parchment itself
      if (hovBlueprint) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(58, 32, 14, 0.92)";
        ctx.font = "bold 12px Georgia, serif";
        ctx.fillText("CARVING", 1001, 282);
        ctx.fillText("BLUEPRINT", 1001, 297);
        ctx.font = "italic 10px Georgia, serif";
        ctx.fillText(A.adaptInputCopy("(Click to inspect)", state._touchMode), 1001, 312);
        ctx.restore();
      }
      ctx.restore();

      // Master Chisel — hangs directly on the painted wooden tool rack (hotspot a2_pick_chisel)
      if (!state.collected.carvingChisel) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
        ctx.save();
        ctx.translate(858, 214);
        ctx.rotate(-0.62 + Math.sin(t * 1.1) * 0.006);
        A_IMG.drawSprite(ctx, "prop_chisel", 0, 0, 104, 108, {
          glowColor: hovChisel ? "rgba(255, 214, 124, 0.62)" : "rgba(255, 200, 110, " + (0.16 + 0.08 * pulse) + ")",
          glowRadius: hovChisel ? 0.95 : 0.62,
          shadowColor: "rgba(4, 2, 1, 0.82)", shadowBlur: 12, shadowOffsetX: 5, shadowOffsetY: 7
        });
        ctx.restore();
        if (hovChisel) {
          ctx.save();
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(0,0,0,0.85)";
          ctx.shadowBlur = 5;
          ctx.fillStyle = "#ffe6a8";
          ctx.font = "italic 12px Georgia, serif";
          ctx.fillText("Master Chisel", 858, 292);
          ctx.restore();
        }
      }

      // Hero Dragon Torso on teak bench (hotspot a2_torso: 560,296,160x112)
      const solved = !!state.puzzles.chiselSolved;
      ctx.save();
      ctx.fillStyle = "rgba(8, 3, 1, 0.68)";
      ctx.beginPath();
      ctx.ellipse(640, 444, 116, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      if (solved) {
        A_IMG.drawSprite(ctx, "prop_dragon_carved", 640, 356, 205, 195, {
          glowColor: "rgba(255, 210, 110, 0.50)", glowRadius: 0.72,
          shadowColor: "rgba(5, 2, 1, 0.78)", shadowBlur: 22, shadowOffsetY: 14
        });
      } else {
        A_IMG.drawSprite(ctx, "prop_dragon_uncarved", 640, 368, 224, 152, {
          shadowColor: "rgba(5, 2, 1, 0.78)", shadowBlur: 20, shadowOffsetY: 12
        });
      }
      ctx.restore();

      A.drawSceneBanner(
        ctx,
        solved
          ? "Dragon Torso carved! Open the Workbench Drawer below."
          : (state.collected.carvingChisel ? "Click the Dragon Torso to carve with your Master Chisel" : "Inspect the Blueprint & take the Master Chisel"),
        640,
        452,
        solved ? P.jadeBright : "#f2c66d",
        state
      );

      // Diegetic brass keyhole escutcheon on the workbench drawer front (hotspot a2_drawer)
      {
        const dOpen = !!state.puzzles.drawerOpened;
        ctx.save();
        const ePulse = 0.5 + 0.5 * Math.sin(t * 3.0);
        const glowA = dOpen ? 0.22 : (solved ? 0.30 + 0.18 * ePulse : (hovDrawer ? 0.34 : 0.08));
        A_IMG.drawSprite(ctx, "prop_escutcheon", 640, 520, 40, 54, {
          glowColor: dOpen ? "rgba(140, 240, 190, " + glowA + ")" : "rgba(255, 206, 116, " + glowA + ")",
          glowRadius: 1.25,
          shadowColor: "rgba(4, 2, 1, 0.8)", shadowBlur: 8, shadowOffsetY: 4
        });
        if (dOpen) {
          // drawer pulled slightly open: warm slit of light under the escutcheon
          ctx.fillStyle = "rgba(255, 214, 140, 0.55)";
          ctx.fillRect(600, 548, 80, 2);
        }
        if (hovDrawer || (solved && !dOpen)) {
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(0,0,0,0.9)";
          ctx.shadowBlur = 5;
          ctx.fillStyle = dOpen ? "#b6f3d4" : (solved ? "#ffe5a4" : "#ecdcbd");
          ctx.font = "italic 12px Georgia, serif";
          ctx.fillText(
            dOpen ? "Drawer unlocked — Lacquer Brush claimed" : (solved ? "Workbench Drawer — click to open" : "Locked drawer"),
            640, 562
          );
        }
        ctx.restore();
      }

      ctx.restore();

      A.drawProsceniumFrame(ctx, t, px, py, "workshop");
      A.drawAshMotes(ctx, 1280, 720, t, 28, "workshop");
      return;
    }
    drawWorkshopBackdrop(ctx, W.indigoDark, "#22140f", "#100906");

    // Plane 0: Background Jackfruit timber wall
    ctx.save();
    ctx.translate(px * 0.14, py * 0.1);
    drawJackfruitPlanks(ctx, -30, 32, 1340, 468, 76);
    // Horizontal dado rail across mid-wall
    ctx.fillStyle = "#26140c";
    ctx.fillRect(-30, 326, 1340, 14);
    ctx.fillStyle = "rgba(218, 166, 92, 0.18)";
    ctx.fillRect(-30, 326, 1340, 2);
    ctx.restore();

    // Plane 1 & 2: Wall fixtures & Interactive Workbench
    ctx.save();
    ctx.translate(px * 0.30, py * 0.20);

    // Indigo night lattice window on far left
    drawIndigoWindow(ctx, 78, 108, 210, 185, t);

    // Pinned Carving Blueprint on indigo-backed Do-paper board (left-center)
    ctx.save();
    A.withPaperShadow(ctx, 2, () => {
      const bpG = ctx.createLinearGradient(336, 114, 560, 310);
      bpG.addColorStop(0, "#1c2d4c");
      bpG.addColorStop(1, "#121f38");
      ctx.fillStyle = bpG;
      A.roundRect(ctx, 390, 114, 214, 188, 5);
      ctx.fill();
    });
    ctx.strokeStyle = W.amber;
    ctx.lineWidth = 2.6;
    A.roundRect(ctx, 390, 114, 214, 188, 5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(243, 226, 190, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(343, 121, 210, 182);

    // Brass corner tacks
    [[346, 124], [550, 124], [346, 300], [550, 300]].forEach(([tx, ty]) => {
      ctx.fillStyle = W.amberBright;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(tx, ty, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Blueprint grid & detailed dragon woodcarving diagram
    ctx.strokeStyle = "rgba(243, 226, 190, 0.16)";
    ctx.lineWidth = 1;
    for (let gx = 360; gx < 546; gx += 26) {
      ctx.beginPath(); ctx.moveTo(gx, 148); ctx.lineTo(gx, 276); ctx.stroke();
    }
    for (let gy = 160; gy < 276; gy += 26) {
      ctx.beginPath(); ctx.moveTo(348, gy); ctx.lineTo(548, gy); ctx.stroke();
    }
    // Dragon spine + carved scale arcs
    ctx.strokeStyle = W.amberBright;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(368, 252);
    ctx.quadraticCurveTo(418, 166, 468, 216);
    ctx.quadraticCurveTo(506, 174, 534, 208);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 216, 132, 0.55)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(382, 260);
    ctx.quadraticCurveTo(426, 190, 472, 232);
    ctx.quadraticCurveTo(506, 202, 526, 224);
    ctx.stroke();
    // Scale ticks along blueprint
    for (let si = 0; si < 5; si++) {
      ctx.beginPath();
      ctx.arc(394 + si * 28, 220 - Math.sin(si * 0.9) * 16, 6, Math.PI * 0.15, Math.PI * 0.9);
      ctx.stroke();
    }
    ctx.fillStyle = W.cream;
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("CARVING BLUEPRINT", 448, 140);
    ctx.font = "italic 11px Georgia, serif";
    ctx.fillStyle = W.amberBright;
    ctx.fillText(A.adaptInputCopy("(Click to inspect)", state._touchMode), 448, 294);
    ctx.restore();

    // Carved Wooden Wall Chisel Rack (right-center)
    ctx.save();
    A.withPaperShadow(ctx, 2, () => {
      A.drawWoodPlanks(ctx, 730, 122, 340, 174, {
        horizontal: true,
        step: 35,
        colors: ["#5d351c", "#4e2b16", "#663b20"],
        seam: "#1c0d07",
        nails: false
      });
    });
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.6;
    A.roundRect(ctx, 730, 122, 340, 174, 8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(232, 168, 72, 0.45)";
    ctx.lineWidth = 1.4;
    A.roundRect(ctx, 736, 128, 328, 162, 5);
    ctx.stroke();

    // Dark leather tool-holding strap bar across rack
    ctx.fillStyle = "#2b160d";
    ctx.fillRect(742, 204, 316, 12);
    ctx.strokeStyle = "#120905";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(742, 204, 316, 12);

    ctx.fillStyle = W.amberBright;
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("MASTER CHISEL RACK", 900, 147);

    const chiselNames = ["GOUGE", "V-PART", "SKEW", "BURNISH"];
    const chiselCols = ["#c85a38", "#d49a3a", "#52997a", "#5c7cb8"];
    for (let i = 0; i < 4; i++) {
      const cx = 776 + i * 82;
      // Drop shadow behind chisel
      ctx.fillStyle = "rgba(10, 4, 2, 0.45)";
      A.roundRect(ctx, cx - 8, 170, 21, 90, 5);
      ctx.fill();
      // Turned wood handle with highlight
      const hg = ctx.createLinearGradient(cx - 10, 0, cx + 10, 0);
      hg.addColorStop(0, "#754420");
      hg.addColorStop(0.42, "#c68345");
      hg.addColorStop(1, "#5c3416");
      ctx.fillStyle = hg;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.8;
      A.roundRect(ctx, cx - 10, 166, 20, 44, 6);
      ctx.fill(); ctx.stroke();
      // Colored lacquer collar + brass ferrule
      ctx.fillStyle = chiselCols[i];
      ctx.fillRect(cx - 10, 202, 20, 8);
      ctx.fillStyle = W.amberBright;
      ctx.fillRect(cx - 8, 210, 16, 5);
      // Beveled forged steel blade
      const bg2 = ctx.createLinearGradient(cx - 6, 0, cx + 6, 0);
      bg2.addColorStop(0, "#8c99a8");
      bg2.addColorStop(0.5, "#eef3f8");
      bg2.addColorStop(1, "#707e8e");
      ctx.fillStyle = bg2;
      ctx.fillRect(cx - 5.5, 215, 11, 42);
      ctx.strokeRect(cx - 5.5, 215, 11, 42);
      ctx.fillStyle = W.cream;
      ctx.font = "bold 10px Georgia, serif";
      ctx.fillText(chiselNames[i], cx, 278);
    }
    if (!state.collected.carvingChisel) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 4);
      ctx.fillStyle = "rgba(18, 10, 7, 0.72)";
      A.roundRect(ctx, 1098, 214, 102, 74, 10);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 216, 132, " + pulse + ")";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      A.drawItemIcon(ctx, "carvingChisel", 1149, 250, 24);
      ctx.fillStyle = W.amberBright;
      ctx.font = "italic 11px Georgia, serif";
      ctx.fillText("Master Chisel", 1149, 304);
    }
    ctx.restore();

    // Heavy Jackfruit-Wood Workbench (beveled wood-grain planks + iron brackets + carved apron)
    ctx.save();
    A.withPaperShadow(ctx, 2, () => {
      // Top bevelled butcher-block surface
      A.drawWoodPlanks(ctx, 60, 390, 1160, 52, {
        horizontal: true,
        step: 18,
        colors: ["#9c612e", "#b0723b", "#8a5325"],
        seam: "#2c160a",
        nails: true
      });
      // Front heavy plank apron
      A.drawWoodPlanks(ctx, 60, 442, 1160, 178, {
        horizontal: true,
        step: 36,
        colors: ["#553019", "#482713", "#61371d", "#3c2010"],
        seam: "#190c06",
        nails: true
      });
    });

    // Warm rim highlight along benchtop front lip
    ctx.fillStyle = "rgba(255, 216, 148, 0.25)";
    ctx.fillRect(62, 439, 1156, 3);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(60, 390, 1160, 230);
    ctx.beginPath();
    ctx.moveTo(60, 442); ctx.lineTo(1220, 442);
    ctx.stroke();

    // Forged iron corner L-brackets & bolts
    ctx.fillStyle = "#26282e";
    ctx.strokeStyle = "#101014";
    ctx.lineWidth = 1.6;
    [[60, 442], [1192, 442]].forEach(([bx, by]) => {
      ctx.fillRect(bx, by, 28, 36);
      ctx.strokeRect(bx, by, 28, 36);
      ctx.fillStyle = "#8a929e";
      ctx.beginPath(); ctx.arc(bx + 14, by + 11, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 14, by + 26, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#26282e";
    });

    // Scattered curled jackfruit wood shavings on benchtop
    ctx.strokeStyle = "#d9a662";
    ctx.lineWidth = 2;
    [[415, 422], [452, 412], [795, 418], [842, 428], [505, 426]].forEach(([sx, sy], idx) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + (idx % 2) * 2, 0.2, Math.PI * 1.45);
      ctx.stroke();
    });

    // Unfinished (or finished!) Carved Dragon Puppet Torso in iron bench vice at center
    const solved = !!state.puzzles.chiselSolved;
    ctx.save();
    ctx.translate(640, 378);
    // Grounded contact shadow on benchtop
    ctx.fillStyle = "rgba(12, 5, 2, 0.58)";
    ctx.beginPath();
    ctx.ellipse(2, 48, 108, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy forged iron bench vice + screw handle
    const viceG = ctx.createLinearGradient(-95, 22, -95, 50);
    viceG.addColorStop(0, "#565e6b");
    viceG.addColorStop(1, "#2a2e36");
    ctx.fillStyle = viceG;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    A.roundRect(ctx, -95, 22, 190, 28, 5);
    ctx.fill(); ctx.stroke();
    // Vice screw bar
    ctx.fillStyle = "#9aa4b2";
    ctx.fillRect(92, 31, 24, 10);
    ctx.strokeRect(92, 31, 24, 10);
    ctx.fillStyle = "#d8a048";
    ctx.beginPath(); ctx.arc(118, 36, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Sculpted jackfruit-wood Dragon Torso with directional shading
    A.withPaperShadow(ctx, 2, () => {
      const tg = ctx.createRadialGradient(-16, -24, 10, 4, -14, 78);
      if (solved) {
        tg.addColorStop(0, "#ffd472");
        tg.addColorStop(0.55, "#d8902e");
        tg.addColorStop(1, "#7a4412");
      } else {
        tg.addColorStop(0, "#d69a58");
        tg.addColorStop(0.6, "#a86932");
        tg.addColorStop(1, "#693b18");
      }
      ctx.fillStyle = tg;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-64, 24);
      ctx.quadraticCurveTo(-72, -38, -22, -62);
      ctx.quadraticCurveTo(18, -76, 56, -42);
      ctx.quadraticCurveTo(72, -8, 54, 24);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });

    if (solved) {
      // Intricate gilded dragon scales, jade eye & vermilion dorsal crest
      ctx.strokeStyle = W.vermilionHi;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-38, -34);
      ctx.quadraticCurveTo(0, -58, 40, -26);
      ctx.stroke();
      ctx.fillStyle = W.amberBright;
      ctx.strokeStyle = "#6a3a0e";
      ctx.lineWidth = 1.2;
      for (let s = -28; s <= 28; s += 14) {
        ctx.beginPath(); ctx.arc(s, -6, 6.5, 0, Math.PI); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = P.jadeBright;
      ctx.beginPath(); ctx.arc(24, -30, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(26, -32, 1.8, 0, Math.PI * 2); ctx.fill();
    } else {
      // Round 2: rough-hewn jackfruit/teak timber — clipped to the block silhouette
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-64, 24);
      ctx.quadraticCurveTo(-72, -38, -22, -62);
      ctx.quadraticCurveTo(18, -76, 56, -42);
      ctx.quadraticCurveTo(72, -8, 54, 24);
      ctx.closePath();
      ctx.clip();
      // Long flowing growth-ring grain following the billet
      const rings = [
        [-7, 0.42, 1.5], [1, 0.34, 1.1], [9, 0.38, 1.6], [17, 0.3, 1.0], [-15, 0.3, 1.2], [-24, 0.26, 1.4]
      ];
      rings.forEach(([yy, a, lw], i) => {
        ctx.strokeStyle = `rgba(58, 28, 10, ${a})`;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(-76, yy + 6);
        ctx.bezierCurveTo(-40, yy - 16 - (i % 2) * 4, -6, yy + 8, 20, yy - 6);
        ctx.bezierCurveTo(40, yy - 16, 56, yy - 2, 76, yy - 10);
        ctx.stroke();
        // lighter highlight just under each ring
        ctx.strokeStyle = `rgba(255, 214, 150, ${a * 0.55})`;
        ctx.lineWidth = lw * 0.7;
        ctx.beginPath();
        ctx.moveTo(-76, yy + 8.5);
        ctx.bezierCurveTo(-40, yy - 13.5 - (i % 2) * 4, -6, yy + 10.5, 20, yy - 3.5);
        ctx.bezierCurveTo(40, yy - 13.5, 56, yy + 0.5, 76, yy - 7.5);
        ctx.stroke();
      });
      // Fine fibrous hairlines
      ctx.strokeStyle = "rgba(78, 40, 16, 0.22)";
      ctx.lineWidth = 0.7;
      for (let f = 0; f < 14; f++) {
        const fy = -56 + f * 6.2;
        ctx.beginPath();
        ctx.moveTo(-76, fy);
        ctx.bezierCurveTo(-30, fy - 6 + (f % 3) * 3, 20, fy + 5 - (f % 2) * 4, 76, fy - 3);
        ctx.stroke();
      }
      // Knots
      [[-30, -34, 5.5], [30, 2, 4.2]].forEach(([kx, ky, kr]) => {
        for (let k = 3; k >= 1; k--) {
          ctx.strokeStyle = `rgba(48, 22, 8, ${0.22 + k * 0.08})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(kx, ky, kr * k * 0.55, kr * k * 0.32, -0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(40, 18, 6, 0.55)";
        ctx.beginPath(); ctx.ellipse(kx, ky, kr * 0.45, kr * 0.28, -0.25, 0, Math.PI * 2); ctx.fill();
      });
      // Bark / saw-cut edge shading around the silhouette
      ctx.strokeStyle = "rgba(34, 15, 5, 0.5)";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-64, 24);
      ctx.quadraticCurveTo(-72, -38, -22, -62);
      ctx.quadraticCurveTo(18, -76, 56, -42);
      ctx.quadraticCurveTo(72, -8, 54, 24);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = "rgba(226, 170, 104, 0.22)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-58, -20);
      ctx.quadraticCurveTo(-54, -48, -20, -57);
      ctx.stroke();
      // Saw-cut kerf marks along the flat base
      ctx.strokeStyle = "rgba(40, 18, 6, 0.38)";
      ctx.lineWidth = 1;
      for (let sx = -56; sx <= 50; sx += 7) {
        ctx.beginPath(); ctx.moveTo(sx, 25); ctx.lineTo(sx + 4, 14); ctx.stroke();
      }
      // Chalk carving guide: intended dragon silhouette (arched back, mane, eye, snout)
      ctx.strokeStyle = "rgba(255, 248, 226, 0.78)";
      ctx.setLineDash([4, 3.5]);
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-46, 12);
      ctx.quadraticCurveTo(-40, -30, -8, -40);
      ctx.quadraticCurveTo(14, -46, 30, -32);
      ctx.quadraticCurveTo(44, -22, 40, -8);
      ctx.quadraticCurveTo(30, 2, 14, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-46, 12);
      ctx.quadraticCurveTo(-10, 18, 22, 10);
      ctx.stroke();
      ctx.setLineDash([2.5, 3]);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-26, -36); ctx.lineTo(-32, -50); ctx.lineTo(-18, -42); ctx.lineTo(-16, -54); ctx.lineTo(-6, -44);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255, 248, 226, 0.85)";
      ctx.beginPath(); ctx.arc(24, -26, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Recessed Brass-Locked Workbench Drawer below torso
    ctx.save();
    // Recessed shadow pocket
    ctx.fillStyle = "#160a05";
    A.roundRect(ctx, 509, 466, 262, 108, 8);
    ctx.fill();
    ctx.fillStyle = solved ? "#1a0e09" : "#4a2714";
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.4;
    A.roundRect(ctx, 515, 472, 250, 96, 6);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = W.amber;
    ctx.lineWidth = 2;
    ctx.strokeRect(525, 482, 230, 76);

    // Ornate brass corner brackets on drawer face
    ctx.fillStyle = W.amber;
    [[525, 482], [743, 482], [525, 546], [743, 546]].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, 12, 12);
    });

    if (solved) {
      if (!state.collected.lacquerBrush) {
        A.drawItemIcon(ctx, "lacquerBrush", 640, 520, 24);
        ctx.fillStyle = W.amberBright;
        ctx.font = "bold 12px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("OPEN DRAWER · LACQUER BRUSH", 640, 552);
      } else {
        ctx.fillStyle = "rgba(243, 226, 190, 0.55)";
        ctx.font = "italic 13px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("Drawer emptied", 640, 525);
      }
    } else {
      // Round 2: period Vietnamese antique brass clasp plate with keyhole escutcheon
      ctx.save();
      // drop shadow of the plate on the drawer face
      ctx.fillStyle = "rgba(8, 3, 1, 0.55)";
      A.roundRect(ctx, 612, 493, 58, 50, 6);
      ctx.fill();
      // aged brass backplate with shaped top
      const pg2 = ctx.createLinearGradient(610, 490, 668, 538);
      pg2.addColorStop(0, "#f2d084");
      pg2.addColorStop(0.35, "#c99a45");
      pg2.addColorStop(0.75, "#8f6522");
      pg2.addColorStop(1, "#6a4816");
      ctx.fillStyle = pg2;
      ctx.strokeStyle = "#2a1708";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(610, 538);
      ctx.lineTo(610, 500);
      ctx.quadraticCurveTo(610, 491, 619, 491);
      ctx.quadraticCurveTo(628, 491, 632, 486);
      ctx.quadraticCurveTo(640, 480, 648, 486);
      ctx.quadraticCurveTo(652, 491, 661, 491);
      ctx.quadraticCurveTo(670, 491, 670, 500);
      ctx.lineTo(670, 538);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // patina speckle
      ctx.fillStyle = "rgba(70, 96, 62, 0.28)";
      [[616, 530, 2.2], [664, 506, 1.8], [617, 503, 1.4], [662, 532, 2.0]].forEach(([px2, py2, pr]) => {
        ctx.beginPath(); ctx.arc(px2, py2, pr, 0, Math.PI * 2); ctx.fill();
      });
      // engraved inner border
      ctx.strokeStyle = "rgba(58, 34, 8, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(614, 534); ctx.lineTo(614, 501);
      ctx.quadraticCurveTo(622, 495, 632, 492);
      ctx.quadraticCurveTo(640, 486, 648, 492);
      ctx.quadraticCurveTo(658, 495, 666, 501);
      ctx.lineTo(666, 534);
      ctx.closePath();
      ctx.stroke();
      // riveted corners
      [[616, 506], [664, 506], [616, 532], [664, 532]].forEach(([rx, ry]) => {
        const rg = ctx.createRadialGradient(rx - 0.8, ry - 0.8, 0.3, rx, ry, 2.6);
        rg.addColorStop(0, "#fff0b8"); rg.addColorStop(1, "#6e4a14");
        ctx.fillStyle = rg;
        ctx.strokeStyle = "#2a1708"; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(rx, ry, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // dark vertical keyhole slot with round head
      ctx.fillStyle = "#120a05";
      ctx.strokeStyle = "rgba(255, 224, 150, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(640, 506, 4.6, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(637.4, 508);
      ctx.lineTo(635.6, 526);
      ctx.lineTo(644.4, 526);
      ctx.lineTo(642.6, 508);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // highlight along the upper-left bevel of the plate
      ctx.strokeStyle = "rgba(255, 240, 196, 0.6)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(612, 522); ctx.lineTo(612, 500);
      ctx.quadraticCurveTo(612, 493, 619, 493);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = W.cream;
      ctx.font = "italic 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Locked — finish carving the Dragon Torso", 640, 554);
    }
    ctx.restore();

    // Ornate oil lamp illuminating workbench
    drawWorkshopLamp(ctx, 215, 368, t);

    // Round 2: prompt pill floats on the wall, clearly ABOVE the torso wood block
    A.drawSceneBanner(
      ctx,
      solved ? "Dragon torso carved — the tool drawer has unlatched" : "Click the Dragon Torso to carve with your Master Chisel",
      640,
      447,
      solved ? P.jadeBright : W.amber,
      state
    );

    ctx.restore();

    // Plane 3: Foreground carved timber rafters & corner brackets
    A.drawProsceniumFrame(ctx, t, px, py, "workshop");
    A.drawAshMotes(ctx, 1280, 720, t, 24, "workshop");
  }

  // =========================================================================
  // ACT II ROOM 2: LACQUER DRYING LOFT
  // =========================================================================
  function renderLacquerLoft(ctx, state, t, px, py) {
    drawWorkshopBackdrop(ctx, "#161d30", "#2d1a14", "#120a09");
    if (window.PTAssets && window.PTAssets.get("act2_loft_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act2_loft_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 640, 140, 230, "rgba(255, 212, 124, 0.40)", "rgba(240, 144, 48, 0.12)", 0.7);
    }
    drawJackfruitPlanks(ctx, 0, 55, 1280, 445, 76);

    ctx.save();
    ctx.translate(px * 0.35, py * 0.25);

    // Overhead loft beams + hanging freshly lacquered Vietnamese puppet masks
    ctx.fillStyle = "#2c170d";
    ctx.fillRect(0, 86, 1280, 26);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 86, 1280, 26);

    const masks = [
      { x: 210, col: W.vermilionHi, accent: W.amberBright, name: "General" },
      { x: 400, col: "#2e5a88", accent: "#f3e2be", name: "River King" },
      { x: 590, col: state.puzzles.maskLacquered ? W.vermilionHi : "#b88a58", accent: state.puzzles.maskLacquered ? W.amberBright : "#6e4c2e", name: "Master Mask", special: true },
      { x: 780, col: "#2e6b54", accent: W.amberBright, name: "Forest Spirit" },
      { x: 970, col: "#7a2c38", accent: "#f5d088", name: "Phoenix" }
    ];

    masks.forEach((m, idx) => {
      const sway = Math.sin(t * 1.3 + idx * 1.1) * 0.05;
      ctx.save();
      ctx.translate(m.x, 112);
      ctx.rotate(sway);
      // Hemp cord
      ctx.strokeStyle = "#b89660";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 74); ctx.stroke();
      // Mask oval
      ctx.fillStyle = m.col;
      ctx.strokeStyle = m.special && !state.puzzles.maskLacquered ? W.amberBright : P.ink;
      ctx.lineWidth = m.special ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 124, 42, 54, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Painted eyes & brows
      ctx.strokeStyle = m.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, 108); ctx.quadraticCurveTo(-12, 100, -4, 110);
      ctx.moveTo(4, 110); ctx.quadraticCurveTo(12, 100, 22, 108);
      ctx.stroke();
      ctx.fillStyle = P.ink;
      ctx.beginPath(); ctx.ellipse(-14, 120, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(14, 120, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      // Smile
      ctx.strokeStyle = m.accent;
      ctx.beginPath(); ctx.arc(0, 140, 16, 0.15, Math.PI - 0.15); ctx.stroke();
      if (m.special) {
        ctx.fillStyle = state.puzzles.maskLacquered ? P.jadeBright : W.amberBright;
        ctx.font = "bold 11px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(state.puzzles.maskLacquered ? "LACQUERED" : "RAW WOOD MASK", 0, 196);
      }
      ctx.restore();
    });

    // Hidden Wall Niche on right (slides open when maskLacquered!)
    ctx.save();
    ctx.fillStyle = state.puzzles.maskLacquered ? "#130b09" : "#3a2114";
    ctx.strokeStyle = state.puzzles.maskLacquered ? W.amberBright : P.ink;
    ctx.lineWidth = 2.6;
    A.roundRect(ctx, 1072, 178, 134, 162, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = W.amberBright;
    ctx.font = "bold 11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("GUILD NICHE", 1139, 200);
    if (state.puzzles.maskLacquered) {
      if (!state.collected.brassWeights) {
        A.drawItemIcon(ctx, "brassWeights", 1139, 268, 28);
        ctx.fillStyle = W.amberBright;
        ctx.font = "italic 11px Georgia, serif";
        ctx.fillText("Brass Weights", 1139, 322);
      } else {
        ctx.fillStyle = "rgba(243,226,190,0.5)";
        ctx.font = "italic 12px Georgia, serif";
        ctx.fillText("Claimed", 1139, 272);
      }
    } else {
      ctx.fillStyle = "rgba(243,226,190,0.6)";
      ctx.font = "italic 11px Georgia, serif";
      ctx.fillText("Sealed by", 1139, 256);
      ctx.fillText("Master Mask", 1139, 274);
    }
    ctx.restore();

    // Lacquer Pigment Mixing Table (lower foreground)
    ctx.save();
    ctx.fillStyle = W.woodMid;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(140, 418, 860, 190);
    ctx.strokeRect(140, 418, 860, 190);

    const bowls = [
      { x: 270, col: "#d93424", name: "Cinnabar" },
      { x: 440, col: "#f2c249", name: "Gold Leaf" },
      { x: 610, col: "#252428", name: "Pine Soot" },
      { x: 780, col: "#294f94", name: "Indigo" }
    ];
    bowls.forEach((b) => {
      ctx.fillStyle = "#221614";
      ctx.beginPath(); ctx.arc(b.x, 476, 46, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = b.col;
      ctx.beginPath(); ctx.ellipse(b.x, 476, 44, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = W.cream;
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(b.name, b.x, 542);
    });
    ctx.restore();

    A.drawSilkLantern(ctx, 130, 56, 0.82, t, 0.4, 1.0);
    A.drawSilkLantern(ctx, 1135, 56, 0.82, t, 2.2, 1.0);

    A.drawSceneBanner(
      ctx,
      state.puzzles.pigmentSolved
        ? (state.puzzles.maskLacquered ? "Master Mask glazed — the Guild Niche is open" : "Equip Imperial Lacquer and click the Raw Wood Mask")
        : "Click the 4 Pigment Bowls to mix the Imperial Lacquer",
      540,
      580,
      state.puzzles.pigmentSolved ? P.jadeBright : W.amber,
      state
    );

    ctx.restore();
    A.drawAshMotes(ctx, 1280, 720, t, 18);
  }

  // =========================================================================
  // ACT II ROOM 3: BAMBOO ROD STORAGE
  // =========================================================================
  function renderBambooStorage(ctx, state, t, px, py) {
    drawWorkshopBackdrop(ctx, W.indigoDark, "#1e1a18", "#0e0b0a");
    if (window.PTAssets && window.PTAssets.get("act2_storage_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act2_storage_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 640, 180, 250, "rgba(255, 214, 128, 0.45)", "rgba(240, 148, 52, 0.14)", 0.72);
    }
    drawJackfruitPlanks(ctx, 0, 60, 1280, 460, 88);

    ctx.save();
    ctx.translate(px * 0.35, py * 0.25);

    // Tall racks of bundled bamboo control poles (left side)
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const bx = 92 + i * 26;
      const g = ctx.createLinearGradient(bx, 0, bx + 16, 0);
      g.addColorStop(0, "#7c612a");
      g.addColorStop(0.5, "#caa858");
      g.addColorStop(1, "#6b5020");
      ctx.fillStyle = g;
      ctx.fillRect(bx, 110, 16, 440);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, 110, 16, 440);
      // Bamboo node rings
      for (let ny = 170; ny < 520; ny += 88) {
        ctx.beginPath(); ctx.moveTo(bx - 1, ny); ctx.lineTo(bx + 17, ny); ctx.stroke();
      }
    }
    // Red silk binding strap
    ctx.fillStyle = W.vermilion;
    ctx.fillRect(80, 320, 260, 24);
    ctx.strokeRect(80, 320, 260, 24);
    ctx.restore();

    // Brass Counterweight Pulley (center)
    const solved = !!state.puzzles.pulleySolved;
    ctx.save();
    // Overhead pulley wheel
    ctx.strokeStyle = W.amberBright;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(460, 120); ctx.lineTo(790, 120); ctx.stroke();
    [520, 640, 760].forEach((wx, idx) => {
      ctx.fillStyle = W.amber;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(wx, 148, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const val = (state.a2Pulley && state.a2Pulley[idx]) || 1;
      const drop = solved ? 290 : 250 + val * 14;
      // Hemp rope
      ctx.strokeStyle = "#c8a96e";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(wx, 170); ctx.lineTo(wx, drop); ctx.stroke();
      // Brass pan
      ctx.fillStyle = W.amberBright;
      ctx.strokeStyle = P.ink;
      ctx.beginPath();
      ctx.moveTo(wx - 34, drop);
      ctx.lineTo(wx + 34, drop);
      ctx.lineTo(wx + 24, drop + 18);
      ctx.lineTo(wx - 24, drop + 18);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ink;
      ctx.font = "bold 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(String(val), wx, drop + 13);
    });

    // Lowered Articulated Dragon Cutout frame (appears once pulleySolved!)
    if (solved && !state.collected.shadowCutout) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 4);
      ctx.fillStyle = "rgba(18, 12, 16, 0.88)";
      ctx.strokeStyle = "rgba(255, 216, 132, " + pulse + ")";
      ctx.lineWidth = 3;
      A.roundRect(ctx, 560, 412, 160, 118, 10);
      ctx.fill(); ctx.stroke();
      A.drawItemIcon(ctx, "shadowCutout", 640, 464, 30);
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("DRAGON CUTOUT", 640, 514);
    }
    ctx.restore();

    // Guild Cipher Plaque (right wall)
    ctx.save();
    ctx.fillStyle = W.indigoMid;
    ctx.strokeStyle = W.amberBright;
    ctx.lineWidth = 3.2;
    A.roundRect(ctx, 908, 146, 260, 290, 8);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255, 216, 132, 0.35)";
    ctx.lineWidth = 1.4;
    A.roundRect(ctx, 920, 158, 236, 266, 4);
    ctx.stroke();
    ctx.fillStyle = W.amberBright;
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("GUILD CIPHER PLAQUE", 1038, 194);
    ctx.fillStyle = W.cream;
    ctx.font = "italic 13px Georgia, serif";
    ctx.fillText("Counterweight & Shadow", 1038, 222);
    ctx.fillText("Equilibrium Record", 1038, 242);
    // Decorative bamboo notches
    ctx.strokeStyle = W.amber;
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(960, 286 + k * 28);
      ctx.lineTo(1116, 286 + k * 28);
      ctx.stroke();
    }
    ctx.fillStyle = W.amberBright;
    ctx.font = "italic 12px Georgia, serif";
    ctx.fillText(A.adaptInputCopy("(Click to read plaque)", state._touchMode), 1038, 412);
    ctx.restore();

    // Plank floor
    ctx.fillStyle = "#1c100a";
    ctx.fillRect(0, 520, 1280, 200);

    A.drawSceneBanner(
      ctx,
      solved ? "Pulley balanced — the Dragon Cutout has been lowered" : "Click the Brass Counterweight Pulley to balance the 3 pans",
      640,
      572,
      solved ? P.jadeBright : W.amber,
      state
    );

    ctx.restore();
    A.drawAshMotes(ctx, 1280, 720, t, 18);
  }

  // =========================================================================
  // ACT II ROOM 4: SHADOW-SCREEN BACKROOM
  // =========================================================================
  function renderShadowBackroom(ctx, state, t, px, py) {
    drawWorkshopBackdrop(ctx, "#101422", "#1e1214", "#0c0708");
    if (window.PTAssets && window.PTAssets.get("act2_backroom_bg")) {
      window.PTAssets.drawBackdrop(ctx, "act2_backroom_bg", px, py, 0.22, { overscan: 1.05 });
      window.PTAssets.drawLightPool(ctx, 540, 260, 240, "rgba(255, 216, 136, 0.36)", "rgba(235, 146, 54, 0.10)", 0.65);
    }
    drawJackfruitPlanks(ctx, 0, 50, 1280, 440, 82);

    ctx.save();
    ctx.translate(px * 0.35, py * 0.25);

    const solved = !!state.puzzles.shadowSolved;
    const mounted = !!state.a2CutoutMounted;

    // Large Glowing Rice-Paper Shadow Screen (center)
    ctx.save();
    ctx.fillStyle = W.vermilion;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3.5;
    A.roundRect(ctx, 270, 96, 560, 340, 8);
    ctx.fill(); ctx.stroke();

    const sg = ctx.createRadialGradient(550, 266, 20, 550, 266, 280);
    sg.addColorStop(0, solved ? "#fff3c4" : "#f7d48c");
    sg.addColorStop(0.65, solved ? "#e8a848" : "#c88636");
    sg.addColorStop(1, "#6e3d1a");
    ctx.fillStyle = sg;
    ctx.fillRect(292, 118, 516, 296);

    // 3 Silhouette discs projected on screen
    const rots = state.a2ShadowRot || [1, 2, 1];
    const labels = ["Moon-Gate", "Phoenix", "Dragon"];
    for (let i = 0; i < 3; i++) {
      const sx = 382 + i * 168;
      const sy = 266;
      ctx.save();
      ctx.translate(sx, sy);
      if (i === 2 && !mounted) {
        ctx.strokeStyle = "rgba(40, 20, 10, 0.55)";
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#3a1e0e";
        ctx.font = "italic 12px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("Missing Cutout", 0, 4);
      } else {
        ctx.rotate((rots[i] || 0) * Math.PI * 0.5);
        ctx.fillStyle = solved ? "#5c1814" : "#1b1012";
        ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.fill();
        // Directional notch pointing to top of disc (0 deg = 12 o'clock)
        ctx.fillStyle = solved ? W.amberBright : "#f5d48a";
        ctx.beginPath();
        ctx.moveTo(0, -48); ctx.lineTo(12, -24); ctx.lineTo(-12, -24);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 4, 14, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = "#2b140c";
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(labels[i], sx, 344);
    }
    ctx.restore();

    // Oil Lamp on side table (left)
    ctx.fillStyle = W.woodMid;
    ctx.fillRect(92, 340, 130, 150);
    ctx.strokeStyle = P.ink;
    ctx.strokeRect(92, 340, 130, 150);
    drawWorkshopLamp(ctx, 156, 318, t);

    // Gilded Wall Reliquary Box (right)
    ctx.save();
    ctx.fillStyle = solved ? "#180d0a" : "#4a2416";
    ctx.strokeStyle = solved ? P.jadeBright : W.amberBright;
    ctx.lineWidth = 2.8;
    A.roundRect(ctx, 906, 170, 210, 190, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = W.amberBright;
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SHADOW RELIQUARY", 1011, 200);
    if (solved) {
      if (!state.collected.workshopKey) {
        A.drawItemIcon(ctx, "workshopKey", 1011, 274, 30);
        ctx.fillStyle = W.amberBright;
        ctx.font = "bold 12px Georgia, serif";
        ctx.fillText("GUILD BRASS KEY", 1011, 336);
      } else {
        ctx.fillStyle = "rgba(243,226,190,0.5)";
        ctx.font = "italic 12px Georgia, serif";
        ctx.fillText("Key Claimed", 1011, 278);
      }
    } else {
      ctx.fillStyle = "rgba(243,226,190,0.65)";
      ctx.font = "italic 12px Georgia, serif";
      ctx.fillText("Align all 3 silhouettes", 1011, 274);
    }
    ctx.restore();

    // Floorboards + Brass-Bound Workshop Trapdoor
    ctx.fillStyle = "#22130d";
    ctx.fillRect(0, 488, 1280, 232);
    ctx.save();
    ctx.fillStyle = state.puzzles.trapdoorOpened ? "#08141e" : "#4c2b18";
    ctx.strokeStyle = W.amber;
    ctx.lineWidth = 3.2;
    A.roundRect(ctx, 450, 514, 380, 106, 8);
    ctx.fill(); ctx.stroke();
    // Brass corner straps
    ctx.fillStyle = W.amberBright;
    ctx.fillRect(450, 514, 380, 10);
    ctx.fillRect(450, 610, 380, 10);
    ctx.fillStyle = W.cream;
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(
      state.puzzles.trapdoorOpened ? "WORKSHOP TRAPDOOR OPEN — TO THE RIVER!" : "WORKSHOP TRAPDOOR (BRASS LOCK)",
      640,
      572
    );
    ctx.restore();

    A.drawSceneBanner(
      ctx,
      !mounted
        ? "Equip the Dragon Cutout on the Shadow Screen"
        : (solved ? "Use the Guild Brass Key on the Workshop Trapdoor" : "Click the Shadow Screen to align the 3 silhouettes"),
      550,
      462,
      solved ? P.jadeBright : W.amber,
      state
    );

    ctx.restore();
    A.drawAshMotes(ctx, 1280, 720, t, 20);
  }

  // =========================================================================
  // ACT II OVERLAYS (Desktop 1280x720)
  // =========================================================================
  function renderAct2Overlay(ctx, state, t) {
    ctx.save();
    ctx.fillStyle = "rgba(8, 6, 12, 0.80)";
    ctx.fillRect(0, 0, 1280, 720);

    const mx = 140, my = 80, mw = 1000, mh = 540;
    ctx.fillStyle = "#1c1316";
    ctx.strokeStyle = W.amber;
    ctx.lineWidth = 3;
    A.roundRect(ctx, mx, my, mw, mh, 12);
    ctx.fill(); ctx.stroke();

    // Close button
    ctx.fillStyle = W.vermilion;
    A.roundRect(ctx, 1090, 92, 46, 46, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff5df";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✕", 1113, 116);
    ctx.textBaseline = "alphabetic";

    if (state.overlay === "a2_blueprint") {
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("MASTER CARVING BLUEPRINT & GLAZE RECIPE", 640, my + 56);
      ctx.fillStyle = W.cream;
      ctx.font = "italic 16px Georgia, serif";
      ctx.fillText("Traditional Jackfruit-Wood Dragon Torso — 4-Chisel Sequence:", 640, my + 104);

      const steps = ["1. GOUGE", "2. V-PARTING", "3. SKEW BLADE", "4. BURNISH"];
      steps.forEach((st, i) => {
        const bx = 215 + i * 218;
        ctx.fillStyle = W.indigoMid;
        ctx.strokeStyle = W.amberBright;
        ctx.lineWidth = 2;
        A.roundRect(ctx, bx, my + 132, 190, 92, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = W.amberBright;
        ctx.font = "bold 17px Georgia, serif";
        ctx.fillText(st, bx + 95, my + 184);
      });

      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 20px Georgia, serif";
      ctx.fillText("IMPERIAL LACQUER GLAZE (3 PIGMENTS, IN ORDER)", 640, my + 292);
      ctx.fillStyle = W.cream;
      ctx.font = "18px Georgia, serif";
      ctx.fillText("I. CINNABAR   →   II. INDIGO   →   III. GOLD LEAF", 640, my + 334);
      ctx.fillStyle = "#e69b88";
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText("(Never add Pine Soot — it dulls the imperial sheen!)", 640, my + 372);

    } else if (state.overlay === "a2_chisel") {
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("CARVE THE DRAGON TORSO", 640, my + 56);
      ctx.fillStyle = W.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Click the 4 chisels in the exact blueprint sequence", state._touchMode), 640, my + 90);

      const chisels = [
        { id: "gouge", label: "GOUGE", sub: "Hollow the heart", col: "#c85a38" },
        { id: "vpart", label: "V-PARTING", sub: "Carve the scales", col: "#d49a3a" },
        { id: "skew", label: "SKEW BLADE", sub: "Shape the crest", col: "#52997a" },
        { id: "burnish", label: "BURNISH", sub: "Smooth the grain", col: "#5c7cb8" }
      ];
      const inp = state.a2ChiselInput || [];
      chisels.forEach((c, i) => {
        const cx = 200 + i * 230;
        const used = inp.includes(c.id);
        ctx.fillStyle = used ? "#2b3b2e" : "#26181a";
        ctx.strokeStyle = used ? P.jadeBright : c.col;
        ctx.lineWidth = 3;
        A.roundRect(ctx, cx, 235, 190, 210, 12);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = c.col;
        A.roundRect(ctx, cx + 76, 268, 38, 86, 8);
        ctx.fill();
        ctx.fillStyle = "#fff5df";
        ctx.font = "bold 17px Georgia, serif";
        ctx.fillText(c.label, cx + 95, 388);
        ctx.fillStyle = W.cream;
        ctx.font = "italic 13px Georgia, serif";
        ctx.fillText(c.sub, cx + 95, 414);
      });
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillText("Carved steps: " + inp.length + " / 4", 640, 505);

    } else if (state.overlay === "a2_pigment") {
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("MIX IMPERIAL LACQUER GLAZE", 640, my + 56);
      ctx.fillStyle = W.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Click 3 pigments in order (check the Carving Blueprint in Room 1)", state._touchMode), 640, my + 90);

      const bowls = [
        { id: "cinnabar", label: "Cinnabar", col: "#d93424" },
        { id: "gold", label: "Gold Leaf", col: "#f2c249" },
        { id: "soot", label: "Pine Soot", col: "#2a2930" },
        { id: "indigo", label: "Indigo", col: "#294f94" }
      ];
      const inp = state.a2PigmentInput || [];
      bowls.forEach((b, i) => {
        const bx = 280 + i * 240;
        ctx.fillStyle = "#221614";
        ctx.strokeStyle = inp.includes(b.id) ? P.jadeBright : W.amber;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(bx, 340, 74, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.arc(bx, 340, 52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff5df";
        ctx.font = "bold 16px Georgia, serif";
        ctx.fillText(b.label, bx, 445);
      });
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillText("Mortar mix: " + (inp.length ? inp.map((x) => x.toUpperCase()).join(" → ") : "(empty)"), 640, 515);

    } else if (state.overlay === "a2_plaque") {
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("WATER-PUPPET GUILD CIPHER PLAQUE", 640, my + 56);
      ctx.fillStyle = W.cream;
      ctx.font = "bold 18px Georgia, serif";
      ctx.fillText("I. BAMBOO PULLEY EQUILIBRIUM", 640, my + 128);
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 28px Georgia, serif";
      ctx.fillText("LEFT: 3    •    CENTER: 5    •    RIGHT: 2", 640, my + 174);
      ctx.fillStyle = W.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText("Balance the three brass pans to lower the Dragon Cutout.", 640, my + 210);

      ctx.fillStyle = W.cream;
      ctx.font = "bold 18px Georgia, serif";
      ctx.fillText("II. SHADOW-LAMP SACRED ALIGNMENT", 640, my + 296);
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 22px Georgia, serif";
      ctx.fillText("MOON-GATE: 12 o'clock (0°)   •   PHOENIX: 3 o'clock (90°)   •   DRAGON: 9 o'clock (270°)", 640, my + 344);
      ctx.fillStyle = W.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText("Point each silhouette's golden arrow to its true hour.", 640, my + 382);

    } else if (state.overlay === "a2_pulley") {
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("BRASS COUNTERWEIGHT PULLEY", 640, my + 56);
      ctx.fillStyle = W.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Click each brass weight pan to cycle 1–6 until balanced (clue: Guild Plaque)", state._touchMode), 640, my + 90);

      const vals = state.a2Pulley || [1, 1, 1];
      const names = ["LEFT PAN", "CENTER PAN", "RIGHT PAN"];
      for (let i = 0; i < 3; i++) {
        const px2 = 340 + i * 300;
        ctx.fillStyle = "#26181a";
        ctx.strokeStyle = W.amberBright;
        ctx.lineWidth = 3;
        A.roundRect(ctx, px2 - 96, 225, 192, 220, 14);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = W.amberBright;
        ctx.font = "bold 16px Georgia, serif";
        ctx.fillText(names[i], px2, 265);
        ctx.fillStyle = "#fff5df";
        ctx.font = "bold 64px Georgia, serif";
        ctx.fillText(String(vals[i]), px2, 360);
        ctx.fillStyle = W.cream;
        ctx.font = "italic 13px Georgia, serif";
        ctx.fillText(A.adaptInputCopy("Click to add weight", state._touchMode), px2, 418);
      }

    } else if (state.overlay === "a2_shadow") {
      ctx.fillStyle = W.amberBright;
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillText("SHADOW-LAMP SILHOUETTE ALIGNMENT", 640, my + 56);
      ctx.fillStyle = W.cream;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText(A.adaptInputCopy("Click each silhouette disc to rotate 90° clockwise (clue: Guild Plaque)", state._touchMode), 640, my + 90);

      const rots = state.a2ShadowRot || [1, 2, 1];
      const names = ["MOON-GATE", "PHOENIX", "DRAGON"];
      const hrs = ["12 o'clock (0°)", "3 o'clock (90°)", "6 o'clock (180°)", "9 o'clock (270°)"];
      for (let i = 0; i < 3; i++) {
        const sx = 340 + i * 300;
        const r = rots[i] || 0;
        ctx.save();
        ctx.translate(sx, 332);
        ctx.fillStyle = "#f2c66d";
        ctx.strokeStyle = W.amberBright;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.rotate(r * Math.PI * 0.5);
        ctx.fillStyle = "#1b1012";
        ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = W.amberBright;
        ctx.beginPath();
        ctx.moveTo(0, -70); ctx.lineTo(18, -32); ctx.lineTo(-18, -32);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#fff5df";
        ctx.font = "bold 16px Georgia, serif";
        ctx.fillText(names[i], sx, 456);
        ctx.fillStyle = W.amberBright;
        ctx.font = "italic 14px Georgia, serif";
        ctx.fillText(hrs[r], sx, 482);
      }
    }

    ctx.restore();
  }

  window.PTScenesAct2 = {
    renderWorkshopBench,
    renderLacquerLoft,
    renderBambooStorage,
    renderShadowBackroom,
    renderAct2Overlay
  };
})();
