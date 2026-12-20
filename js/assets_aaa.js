(function () {
  "use strict";

  const MANIFEST = {
    // Master shadowbox frame & paper tooth
    proscenium_frame: "assets/art/proscenium_frame.webp",
    do_paper_tooth: "assets/art/do_paper_tooth.webp",

    // Title & Act I backdrops
    title_backdrop: "assets/art/title_backdrop.webp",
    act1_stage_bg: "assets/art/act1_stage_bg.webp",
    act1_stage_pavilion: "assets/art/act1_stage_pavilion.webp",
    act1_alcove_bg: "assets/art/act1_alcove_bg.webp",
    act1_altar_bg: "assets/art/act1_altar_bg.webp",
    act1_rack_bg: "assets/art/act1_rack_bg.webp",

    // Act II backdrops
    act2_workshop_bg: "assets/art/act2_workshop_bg.webp",
    act2_loft_bg: "assets/art/act2_loft_bg.webp",
    act2_storage_bg: "assets/art/act2_storage_bg.webp",
    act2_backroom_bg: "assets/art/act2_backroom_bg.webp",

    // Act III backdrops
    act3_pier_bg: "assets/art/act3_pier_bg.webp",
    act3_boat_bg: "assets/art/act3_boat_bg.webp",
    act3_shrine_bg: "assets/art/act3_shrine_bg.webp",
    act3_grand_stage_bg: "assets/art/act3_grand_stage_bg.webp",

    // Act I Đông Hồ folk panels
    panel_dragon: "assets/art/panel_dragon.webp",
    panel_boy: "assets/art/panel_boy.webp",
    panel_lantern: "assets/art/panel_lantern.webp",
    panel_flood: "assets/art/panel_flood.webp",

    // Transparent cutout hero props & puppets
    prop_dragon_uncarved: "assets/art/prop_dragon_uncarved.webp",
    prop_dragon_carved: "assets/art/prop_dragon_carved.webp",
    prop_lantern_lotus: "assets/art/prop_lantern_lotus.webp",
    prop_lantern_crane: "assets/art/prop_lantern_crane.webp",
    prop_lantern_carp: "assets/art/prop_lantern_carp.webp",
    prop_lantern_moon: "assets/art/prop_lantern_moon.webp",
    prop_puppet_teu: "assets/art/prop_puppet_teu.webp",
    prop_puppet_dragon: "assets/art/prop_puppet_dragon.webp",
    prop_chisel: "assets/art/prop_chisel.webp",
    prop_key: "assets/art/prop_key.webp",
    prop_zodiac_plaque: "assets/art/prop_zodiac_plaque.webp",
    prop_lantern_hook: "assets/art/prop_lantern_hook.webp",
    prop_escutcheon: "assets/art/prop_escutcheon.webp"
  };

  const images = {};
  const keys = Object.keys(MANIFEST);
  let loadedCount = 0;
  let failedCount = 0;
  let started = false;
  let paperPattern = null;

  const PTAssets = {
    ready: false,
    progress: 0,
    total: keys.length,
    loaded: 0,
    failed: 0,

    preload: function () {
      if (started) return;
      started = true;
      keys.forEach((k) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          images[k] = img;
          loadedCount++;
          PTAssets.loaded = loadedCount;
          PTAssets.progress = (loadedCount + failedCount) / keys.length;
          if (loadedCount + failedCount >= keys.length) PTAssets.ready = true;
        };
        img.onerror = () => {
          failedCount++;
          PTAssets.failed = failedCount;
          PTAssets.progress = (loadedCount + failedCount) / keys.length;
          if (loadedCount + failedCount >= keys.length) PTAssets.ready = true;
        };
        img.src = MANIFEST[k];
      });
    },

    get: function (k) {
      const im = images[k];
      return im && im.complete && im.naturalWidth > 0 ? im : null;
    },

    /**
     * Draw a 1280x720 painted backdrop with 2.5D pointer parallax overscan.
     */
    drawBackdrop: function (ctx, key, px, py, depth, opts) {
      const img = PTAssets.get(key);
      if (!img) return false;
      const d = depth == null ? 0.18 : depth;
      const overscan = (opts && opts.overscan) || 1.045;
      const w = 1280 * overscan;
      const h = 720 * overscan;
      const ox = (1280 - w) * 0.5 + (px || 0) * d;
      const oy = (720 - h) * 0.5 + (py || 0) * d * 0.75;

      ctx.save();
      if (opts && opts.alpha != null) ctx.globalAlpha = opts.alpha;
      if (opts && opts.clipRect) {
        const c = opts.clipRect;
        ctx.beginPath();
        ctx.rect(c.x, c.y, c.w, c.h);
        ctx.clip();
      }
      ctx.drawImage(img, ox, oy, w, h);
      ctx.restore();
      return true;
    },

    /**
     * Draw a transparent cutout prop/puppet with multi-plane drop shadow & optional golden glow.
     */
    drawSprite: function (ctx, key, cx, cy, maxW, maxH, opts) {
      const img = PTAssets.get(key);
      if (!img) return false;
      const o = opts || {};
      const aspect = img.naturalWidth / img.naturalHeight;
      let dw = maxW;
      let dh = maxW / aspect;
      if (dh > maxH) {
        dh = maxH;
        dw = maxH * aspect;
      }

      ctx.save();
      ctx.translate(cx, cy);
      if (o.rotation) ctx.rotate(o.rotation);
      if (o.flipX) ctx.scale(-1, 1);
      if (o.alpha != null) ctx.globalAlpha = o.alpha;

      // Optional warm additive aura behind glowing props (lanterns, pickups)
      if (o.glowColor) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const r = Math.max(dw, dh) * (o.glowRadius || 0.78);
        const g = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
        g.addColorStop(0, o.glowColor);
        g.addColorStop(0.55, o.glowColorMid || "rgba(255, 200, 105, 0.14)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Multi-plane cast drop shadow onto backdrop plane
      if (o.shadow !== false) {
        ctx.shadowColor = o.shadowColor || "rgba(6, 3, 10, 0.66)";
        ctx.shadowBlur = o.shadowBlur != null ? o.shadowBlur : 18;
        ctx.shadowOffsetX = o.shadowOffsetX != null ? o.shadowOffsetX : 0;
        ctx.shadowOffsetY = o.shadowOffsetY != null ? o.shadowOffsetY : 10;
      }

      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
      return true;
    },

    /**
     * Draw animated warm theatrical lantern light pool (screen/lighter additive glow).
     */
    drawLightPool: function (ctx, x, y, radius, colorInner, colorOuter, intensity) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = intensity == null ? 0.55 : intensity;
      const g = ctx.createRadialGradient(x, y, radius * 0.05, x, y, radius);
      g.addColorStop(0, colorInner || "rgba(255, 214, 130, 0.65)");
      g.addColorStop(0.45, colorOuter || "rgba(240, 148, 56, 0.20)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    /**
     * Draw the gilded carved Vietnamese dragon-and-lotus proscenium shadowbox frame
     * on the foreground parallax plane, plus tactile dó mulberry paper-tooth & vignette.
     */
    drawProsceniumAndPaper: function (ctx, t, px, py, style) {
      const frame = PTAssets.get("proscenium_frame");
      const tooth = PTAssets.get("do_paper_tooth");

      // 1. Subtle dó mulberry paper-tooth texture across the diorama
      if (tooth) {
        if (!paperPattern) {
          try { paperPattern = ctx.createPattern(tooth, "repeat"); } catch (_) {}
        }
        if (paperPattern) {
          ctx.save();
          ctx.globalCompositeOperation = "soft-light";
          ctx.globalAlpha = style === "river" ? 0.10 : 0.14;
          ctx.fillStyle = paperPattern;
          ctx.fillRect(0, 0, 1280, 720);
          ctx.restore();
        }
      }

      // 2. Warm theatrical vignette grounding the edges of the shadowbox
      ctx.save();
      const vg = ctx.createRadialGradient(640, 355, 360, 640, 360, 790);
      vg.addColorStop(0, "rgba(0, 0, 0, 0)");
      vg.addColorStop(0.75, "rgba(8, 4, 8, 0.22)");
      vg.addColorStop(1, "rgba(5, 2, 6, 0.62)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();

      // 3. Foreground gilded proscenium arch with depth shadow & subtle parallax
      if (frame) {
        ctx.save();
        // Slight scale-out so the ornate arch frames the edges without crowding inner hotspots
        const sx = style === "title" ? 1.03 : 1.18;
        const sy = style === "title" ? 1.03 : 1.10;
        const w = 1280 * sx;
        const h = 720 * sy;
        const ox = (1280 - w) * 0.5 + (px || 0) * 0.58;
        const oy = (720 - h) * 0.5 + (py || 0) * 0.36;
        ctx.globalAlpha = style === "river" ? 0.78 : 0.92;
        ctx.shadowColor = "rgba(3, 1, 6, 0.78)";
        ctx.shadowBlur = 26;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(frame, ox, oy, w, h);
        ctx.restore();
      }
    },

    /**
     * Tasteful museum-grade loading screen shown briefly before all WebP art finishes preloading.
     */
    drawLoadingScreen: function (ctx, t) {
      ctx.save();
      const bg = ctx.createRadialGradient(640, 340, 40, 640, 360, 760);
      bg.addColorStop(0, "#1d1418");
      bg.addColorStop(1, "#090609");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1280, 720);

      // Antique gold rule frame
      ctx.strokeStyle = "rgba(218, 168, 78, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 38, 1204, 644);

      ctx.textAlign = "center";
      ctx.fillStyle = "#d96b43";
      ctx.font = "bold 14px Georgia, serif";
      ctx.fillText("RỐI NƯỚC  •  THE PAPER THEATRE", 640, 296);

      ctx.fillStyle = "#f4e6c8";
      ctx.font = "bold 36px Georgia, serif";
      ctx.fillText("Preparing the Shadowbox Stage…", 640, 344);

      // Progress bar
      const bw = 340, bh = 8, bx = 640 - bw / 2, by = 382;
      ctx.fillStyle = "rgba(255, 232, 188, 0.14)";
      ctx.fillRect(bx, by, bw, bh);
      const p = Math.max(0.06, Math.min(1, PTAssets.progress));
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, "#c85232");
      g.addColorStop(1, "#f2c66d");
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, bw * p, bh);

      ctx.fillStyle = "rgba(244, 230, 200, 0.65)";
      ctx.font = "italic 14px Georgia, serif";
      ctx.fillText(Math.round(p * 100) + "%", 640, 416);
      ctx.restore();
    }
  };

  window.PTAssets = PTAssets;
  PTAssets.preload();
})();
