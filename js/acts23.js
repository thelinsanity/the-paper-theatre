// Round 3 — Acts II & III (room data, hotspots, puzzles, portrait modals), 3-Act Anthology Hub,
// per-act persistence, midgame ads between acts, and the Grand Anthology Finale.
// Loaded right before game.js; game.js calls PTActs23.install(core) once its internals exist.
(function () {
  "use strict";
  const A = window.PTArt;
  const P = A.PAL;
  const S2 = window.PTScenesAct2;
  const S3 = window.PTScenesAct3;

  const ACT_INFO = [
    null,
    { n: 1, roman: "I", title: "The Frozen Pavilion", cls: "a1",
      desc: "A water-puppet stage frozen since the 1971 flood. Restore the legend and open the trapdoor beneath the altar." },
    { n: 2, roman: "II", title: "The Puppeteer's Workshop", cls: "a2",
      desc: "Behind the pavilion, the master carver's workshop waits. Carve, lacquer and balance the guild's hidden mechanisms." },
    { n: 3, roman: "III", title: "The Moonlit River Finale", cls: "a3",
      desc: "Drift out onto the moonlit river. Light the lantern constellation and raise the Grand River Curtain." }
  ];

  const ROOMS23 = {
    2: [
      { id: "a2_bench", name: "The Carver's Workbench" },
      { id: "a2_loft", name: "The Lacquer Drying Loft" },
      { id: "a2_bamboo", name: "The Bamboo Rod Storage" },
      { id: "a2_backroom", name: "The Shadow-Screen Backroom" }
    ],
    3: [
      { id: "a3_pier", name: "The Lotus Pier" },
      { id: "a3_boat", name: "The Lantern Boat" },
      { id: "a3_shrine", name: "The Floating Shrine" },
      { id: "a3_grand", name: "The Grand River Stage" }
    ]
  };

  const ITEMS23 = {
    carvingChisel: { name: "Master Chisel", desc: "The guild master's tempered carving chisel." },
    lacquerBrush: { name: "Lacquer Brush", desc: "A fine horsehair brush for imperial lacquer glaze." },
    brassWeights: { name: "Brass Weights", desc: "A set of guild counterweights for the bamboo pulley." },
    shadowCutout: { name: "Dragon Cutout", desc: "An articulated leather dragon silhouette for the shadow screen." },
    workshopKey: { name: "Guild Brass Key", desc: "Opens the brass-bound workshop trapdoor." },
    lanternHook: { name: "Bamboo Lantern Hook", desc: "A long bamboo hook tipped with a taper for lighting lanterns." },
    rudderPin: { name: "Brass Rudder Pin", desc: "The missing axle pin of the sampan rudder." },
    bellMallet: { name: "Jade Bell Mallet", desc: "A mallet with a polished jade head for temple bells." },
    spiritMask: { name: "Spirit Mask", desc: "A porcelain river-spirit mask from the water-chest." },
    lotusIncense: { name: "Moon-Lotus Incense", desc: "Incense sticks scented with night-blooming lotus." },
    riverMedallion: { name: "River Medallion", desc: "The Grand River Medallion, key to the final curtain." }
  };

  const ANTH_KEY = "paperTheatre_anthology_v3";

  let C = null; // core from game.js
  let anth = null;
  let hubOpen = false;
  let hubMsg = "";

  // ------------------------------------------------------------------ storage
  function defaultAnth() {
    return { v: 3, unlocked: { 1: true, 2: false, 3: false }, completed: { 1: false, 2: false, 3: false },
      best: { 1: 0, 2: 0, 3: 0 }, progress: { 1: null, 2: null, 3: null }, lastAct: 1 };
  }
  function loadAnth() {
    const d = defaultAnth();
    try {
      const raw = localStorage.getItem(ANTH_KEY);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && typeof o === "object") {
          [1, 2, 3].forEach((n) => {
            if (o.unlocked && o.unlocked[n]) d.unlocked[n] = true;
            if (o.completed && o.completed[n]) d.completed[n] = true;
            if (o.best && typeof o.best[n] === "number") d.best[n] = o.best[n];
            if (o.progress && o.progress[n] && typeof o.progress[n] === "object") d.progress[n] = o.progress[n];
          });
          if (o.lastAct >= 1 && o.lastAct <= 3) d.lastAct = o.lastAct;
        }
      }
    } catch (e) {}
    d.unlocked[1] = true;
    // Migration: a Round 2 Act I save / best time counts for Act I.
    try {
      const legacy = C.readSave();
      if (legacy) {
        if (legacy.progress && legacy.progress.mode === "play" && (!legacy.progress.act || legacy.progress.act === 1) && !legacy.progress.collected.carvingChisel && !legacy.progress.collected.lanternHook && !d.progress[1]) d.progress[1] = Object.assign({ act: 1 }, legacy.progress);
        if (legacy.bestTime > 0 && (!d.best[1] || legacy.bestTime < d.best[1])) d.best[1] = legacy.bestTime;
      }
    } catch (e) {}
    return d;
  }
  function saveAnth() {
    try { localStorage.setItem(ANTH_KEY, JSON.stringify(anth)); } catch (e) {}
  }
  function ensureAnth() { if (!anth) anth = loadAnth(); return anth; }

  // ------------------------------------------------------------------ state
  function initActFields(s, act) {
    s.act = act;
    if (act === 2) {
      Object.assign(s.collected, { carvingChisel: false, lacquerBrush: false, brassWeights: false, shadowCutout: false, workshopKey: false });
      Object.assign(s.puzzles, { chiselSolved: false, pigmentSolved: false, maskLacquered: false, pulleySolved: false, shadowSolved: false, trapdoorOpened: false });
      s.a2ChiselInput = [];
      s.a2PigmentInput = [];
      s.a2Pulley = [1, 1, 1];
      s.a2ShadowRot = [1, 2, 1];
      s.a2CutoutMounted = false;
    } else if (act === 3) {
      Object.assign(s.collected, { lanternHook: false, rudderPin: false, bellMallet: false, spiritMask: false, lotusIncense: false, riverMedallion: false });
      Object.assign(s.puzzles, { lanternsSolved: false, rudderSolved: false, bellsSolved: false, curtainOpened: false });
      s.a3LanternInput = [];
      s.a3Rudder = [2, 3, 0];
      s.a3PinAttached = false;
      s.a3BellInput = [];
      s.a3MaskPlaced = false;
      s.a3IncenseLit = false;
    }
  }
  function newActState(act) {
    const s = C.createInitialState();
    initActFields(s, act);
    return s;
  }
  function snapshot(s) {
    const p = {
      act: s.act || 1, mode: "play", roomIdx: s.roomIdx,
      inventory: s.inventory.slice(), equipped: s.equipped,
      collected: Object.assign({}, s.collected), puzzles: Object.assign({}, s.puzzles),
      hintsUsed: s.hintsUsed | 0, hintUnlock: Object.assign({}, s.hintUnlock || {}),
      elapsed: C.getElapsed()
    };
    if (p.act === 1) {
      p.panelOrder = s.panelOrder.slice(); p.waterLevel = s.waterLevel; p.sluiceAttached = s.sluiceAttached;
      p.placed = Object.assign({}, s.placed);
    } else if (p.act === 2) {
      p.a2ChiselInput = (s.a2ChiselInput || []).slice(); p.a2PigmentInput = (s.a2PigmentInput || []).slice();
      p.a2Pulley = (s.a2Pulley || [1, 1, 1]).slice(); p.a2ShadowRot = (s.a2ShadowRot || [1, 2, 1]).slice();
      p.a2CutoutMounted = !!s.a2CutoutMounted;
    } else {
      p.a3LanternInput = (s.a3LanternInput || []).slice(); p.a3Rudder = (s.a3Rudder || [2, 3, 0]).slice();
      p.a3PinAttached = !!s.a3PinAttached; p.a3BellInput = (s.a3BellInput || []).slice();
      p.a3MaskPlaced = !!s.a3MaskPlaced; p.a3IncenseLit = !!s.a3IncenseLit;
    }
    return p;
  }
  function restoreSnapshot(p) {
    const act = p.act >= 2 && p.act <= 3 ? p.act : 1;
    const s = newActState(act);
    s.mode = "play";
    s.roomIdx = Math.max(0, Math.min(3, p.roomIdx | 0));
    if (Array.isArray(p.inventory)) s.inventory = p.inventory.filter((id) => C.ITEM_META[id]);
    s.equipped = p.equipped && s.inventory.includes(p.equipped) ? p.equipped : null;
    Object.keys(s.collected).forEach((k) => { if (p.collected && k in p.collected) s.collected[k] = !!p.collected[k]; });
    Object.keys(s.puzzles).forEach((k) => { if (p.puzzles && k in p.puzzles) s.puzzles[k] = !!p.puzzles[k]; });
    s.hintsUsed = p.hintsUsed | 0;
    s.hintUnlock = Object.assign({}, p.hintUnlock || {});
    s.elapsedBase = Math.max(0, +p.elapsed || 0);
    s.startTime = C.now();
    if (act === 1) {
      if (Array.isArray(p.panelOrder) && p.panelOrder.length === 4) s.panelOrder = p.panelOrder.slice();
      s.waterLevel = Math.max(0, Math.min(3, p.waterLevel | 0));
      s.sluiceAttached = !!p.sluiceAttached;
      s.anim.targetSluiceAngle = s.waterLevel * Math.PI * 0.65;
      s.anim.sluiceAngle = s.anim.targetSluiceAngle;
      Object.assign(s.placed, p.placed || {});
    } else if (act === 2) {
      if (Array.isArray(p.a2Pulley)) s.a2Pulley = p.a2Pulley.slice(0, 3);
      if (Array.isArray(p.a2ShadowRot)) s.a2ShadowRot = p.a2ShadowRot.slice(0, 3);
      s.a2CutoutMounted = !!p.a2CutoutMounted;
    } else {
      if (Array.isArray(p.a3Rudder)) s.a3Rudder = p.a3Rudder.slice(0, 3);
      s.a3PinAttached = !!p.a3PinAttached;
      s.a3MaskPlaced = !!p.a3MaskPlaced;
      s.a3IncenseLit = !!p.a3IncenseLit;
    }
    return s;
  }

  // Called by game.js saveProgress(): persist the live act's progress.
  function onSaveProgress() {
    ensureAnth();
    const s = C.getState();
    if (s.mode === "play") {
      const act = s.act || 1;
      anth.progress[act] = snapshot(s);
      anth.lastAct = act;
      saveAnth();
    }
  }
  function hasAnySave() {
    ensureAnth();
    return [1, 2, 3].some((n) => anth.progress[n] && anth.unlocked[n]);
  }
  function continueAct() {
    ensureAnth();
    if (anth.progress[anth.lastAct] && anth.unlocked[anth.lastAct]) return anth.lastAct;
    for (let n = 3; n >= 1; n--) if (anth.progress[n] && anth.unlocked[n]) return n;
    return 0;
  }

  // ------------------------------------------------------------------ act flow
  function beginAct(act, fresh, caption) {
    ensureAnth();
    const cur = C.getState();
    if (cur.mode === "play") onSaveProgress();
    let s = null;
    if (!fresh && anth.progress[act]) s = restoreSnapshot(anth.progress[act]);
    if (!s) { s = newActState(act); anth.progress[act] = null; }
    s.mode = "play";
    if (!s.startTime || fresh) s.startTime = C.now();
    C.setState(s);
    anth.lastAct = act;
    saveAnth();
    C.SFX.playUnlockChime();
    const intro = caption || (act === 2
      ? "Act II · The Puppeteer's Workshop. Inspect the Carving Blueprint on the workbench wall."
      : act === 3
        ? "Act III · The Moonlit River Finale. Take the Bamboo Lantern Hook from the pier rail."
        : "The pavilion water is still. Reorder the legend to wake the frozen stage.");
    C.showCaption(intro, 5.5);
    C.CG.gameplayStart();
    C.setPanHint();
    C.applyLayout();
    C.saveProgress();
  }

  function markCompleted(act, secs) {
    ensureAnth();
    anth.completed[act] = true;
    if (act < 3) anth.unlocked[act + 1] = true;
    if (!anth.best[act] || secs < anth.best[act]) anth.best[act] = secs;
    anth.progress[act] = null;
    saveAnth();
  }

  function reachActFinale(act) {
    const s = C.getState();
    s.completedSeconds = Math.max(1, Math.floor(C.getElapsed()));
    s.finaleStartTime = C.now();
    s.finaleAct = act;
    s.overlay = null;
    s.mode = act === 3 ? "grandfinale" : "actend";
  }

  function continueToNextAct(next) {
    C.CG.requestMidgameAd(() => {
      beginAct(next, false, next === 2
        ? "Act II · The Puppeteer's Workshop. Inspect the Carving Blueprint on the workbench wall."
        : "Act III · The Moonlit River Finale. Take the Bamboo Lantern Hook from the pier rail.");
    });
  }

  function goTitle() {
    const s = C.createInitialState();
    s.mode = "title";
    C.setState(s);
    C.refreshSaveInfo();
    C.applyLayout();
  }

  // ------------------------------------------------------------------ hub
  function fmt(secs) { return C.fmtTime(secs); }
  function renderHub() {
    ensureAnth();
    const grid = document.getElementById("actGrid");
    if (!grid) return;
    const cur = C.getState();
    grid.innerHTML = "";
    [1, 2, 3].forEach((n) => {
      const info = ACT_INFO[n];
      const unlocked = !!anth.unlocked[n];
      const done = !!anth.completed[n];
      const prog = anth.progress[n];
      const tile = document.createElement("div");
      tile.className = "actTile " + info.cls + (unlocked ? "" : " locked");
      tile.dataset.act = String(n);
      const pill = done ? '<span class="actPill done">★ COMPLETED</span>'
        : unlocked ? '<span class="actPill open">UNLOCKED</span>'
          : '<span class="actPill lock">🔒 LOCKED</span>';
      const meta = [];
      if (anth.best[n]) meta.push("Best time " + fmt(anth.best[n]));
      if (prog) meta.push("In progress · " + fmt(prog.elapsed || 0));
      if (!meta.length) meta.push(unlocked ? "Not started yet" : "Finish Act " + ACT_INFO[n - 1].roman + " to unlock");
      const isCurrent = cur.mode === "play" && (cur.act || 1) === n;
      let btns = "";
      if (unlocked) {
        if (prog) {
          btns += '<button class="actBtn" data-hub="continue" data-act="' + n + '">' + (isCurrent ? "Resume Act " + info.roman : "Continue Act " + info.roman) + "</button>";
          btns += '<button class="actBtn secondary" data-hub="replay" data-act="' + n + '">Replay from Start</button>';
        } else {
          btns += '<button class="actBtn" data-hub="play" data-act="' + n + '">' + (done ? "Replay Act " + info.roman : "Play Act " + info.roman) + "</button>";
        }
      } else {
        btns += '<button class="actBtn adUnlock" data-hub="unlock" data-act="' + n + '">▶ Unlock Early — Watch Ad</button>';
      }
      tile.innerHTML = '<div class="actBadgeRow"><span class="actNum">Act ' + info.roman + " · 4 Rooms · 5 Puzzles</span>" + pill + "</div>" +
        "<h3>" + info.title + "</h3>" +
        '<div class="actDesc">' + info.desc + "</div>" +
        '<div class="actMeta">' + meta.join(" · ") + "</div>" +
        '<div class="actBtns">' + btns + "</div>";
      grid.appendChild(tile);
    });
    let msg = document.getElementById("hubMsg");
    if (!msg) {
      msg = document.createElement("div");
      msg.id = "hubMsg";
      msg.style.cssText = "text-align:center;color:#f1c878;font:italic 14px Georgia,serif;margin-top:10px;min-height:18px";
      grid.parentNode.insertBefore(msg, document.getElementById("hubClose"));
    }
    msg.textContent = hubMsg;
  }
  function openHub() {
    ensureAnth();
    if (C.getState().mode === "play") onSaveProgress();
    hubMsg = "";
    hubOpen = true;
    renderHub();
    const m = document.getElementById("actHubModal");
    if (m) m.classList.add("show");
    C.SFX.playPaperRustle();
  }
  function closeHub() {
    hubOpen = false;
    const m = document.getElementById("actHubModal");
    if (m) m.classList.remove("show");
  }
  function onHubClick(ev) {
    const b = ev.target.closest("[data-hub]");
    if (!b) return;
    ev.preventDefault();
    const n = parseInt(b.dataset.act, 10);
    const kind = b.dataset.hub;
    C.SFX.init();
    if (kind === "unlock") {
      if (C.CG.adActive) return;
      hubMsg = "Loading rewarded ad… Act " + ACT_INFO[n].roman + " unlocks when the ad finishes.";
      renderHub();
      C.CG.requestRewardedAd(
        () => { ensureAnth(); anth.unlocked[n] = true; saveAnth(); hubMsg = "Act " + ACT_INFO[n].roman + " · " + ACT_INFO[n].title + " unlocked!"; renderHub(); },
        () => { hubMsg = "Ad not available — no unlock granted. Please try again."; renderHub(); }
      );
      return;
    }
    if (!anth.unlocked[n]) return;
    closeHub();
    if (kind === "continue") {
      const cur = C.getState();
      if (cur.mode === "play" && (cur.act || 1) === n) return;
      beginAct(n, false, "Welcome back to Act " + ACT_INFO[n].roman + " · " + ACT_INFO[n].title + ".");
    } else if (kind === "replay") {
      C.CG.requestMidgameAd(() => beginAct(n, true));
    } else {
      beginAct(n, !anth.progress[n]);
    }
  }

  // ------------------------------------------------------------------ helpers
  function st() { return C.getState(); }
  function sfx() { return C.SFX; }
  function cap(t, d) { C.showCaption(C.adaptCopy(t), d); }
  function err(t) { sfx().playError(); if (t) cap(t, 4.2); }
  function later(fn, ms) { setTimeout(fn, ms); }
  function seqPush(arr, id, target, onDone, wrongMsg) {
    arr.push(id);
    const k = arr.length - 1;
    if (arr[k] !== target[k]) {
      arr.length = 0;
      later(() => sfx().playError(), 160);
      cap(wrongMsg, 4.2);
      return false;
    }
    if (arr.length === target.length) { onDone(); return true; }
    return false;
  }
  function closeLater(name) { later(() => { if (st().overlay === name) st().overlay = null; }, 650); }

  // ------------------------------------------------------------------ ACT II hotspots
  function act2Hotspots(s, room, ov) {
    if (s.overlay) {
      ov.push({ id: "close_overlay", x: 1090, y: 92, w: 46, h: 46, label: "Close" });
      const o = s.overlay;
      if (o === "a2_chisel") ["gouge", "vpart", "skew", "burnish"].forEach((c, i) => ov.push({ id: "a2ch_" + c, x: 200 + i * 230, y: 235, w: 190, h: 210, label: "Use Chisel" }));
      else if (o === "a2_pigment") ["cinnabar", "gold", "soot", "indigo"].forEach((c, i) => ov.push({ id: "a2pg_" + c, x: 280 + i * 240 - 74, y: 266, w: 148, h: 148, label: "Add Pigment" }));
      else if (o === "a2_pulley") for (let i = 0; i < 3; i++) ov.push({ id: "a2pl_" + i, x: 340 + i * 300 - 96, y: 225, w: 192, h: 220, label: "Add Weight" });
      else if (o === "a2_shadow") for (let i = 0; i < 3; i++) ov.push({ id: "a2sh_" + i, x: 340 + i * 300 - 90, y: 242, w: 180, h: 180, label: "Rotate Silhouette" });
      return;
    }
    if (room === "a2_bench") {
      ov.push({ id: "a2_blueprint", x: 938, y: 96, w: 128, h: 226, label: "Inspect Carving Blueprint" });
      if (!s.collected.carvingChisel) ov.push({ id: "a2_pick_chisel", x: 806, y: 150, w: 104, h: 128, label: "Take Master Chisel" });
      ov.push({ id: "a2_torso", x: 560, y: 296, w: 160, h: 112, label: s.puzzles.chiselSolved ? "Carved Dragon Torso" : "Carve the Dragon Torso" });
      ov.push({ id: "a2_drawer", x: 515, y: 472, w: 250, h: 96, label: s.puzzles.chiselSolved ? (s.collected.lacquerBrush ? "Empty Drawer" : "Take Lacquer Brush") : "Locked Tool Drawer" });
    } else if (room === "a2_loft") {
      ov.push({ id: "a2_bowls", x: 160, y: 420, w: 800, h: 180, label: s.puzzles.pigmentSolved ? "Mixed Imperial Lacquer" : "Mix Pigments" });
      ov.push({ id: "a2_mask", x: 540, y: 180, w: 104, h: 150, label: s.puzzles.maskLacquered ? "Lacquered Master Mask" : "Raw Wood Master Mask" });
      ov.push({ id: "a2_niche", x: 1072, y: 178, w: 134, h: 162, label: s.puzzles.maskLacquered ? (s.collected.brassWeights ? "Empty Guild Niche" : "Take Brass Weights") : "Sealed Guild Niche" });
    } else if (room === "a2_bamboo") {
      ov.push({ id: "a2_pulley", x: 470, y: 120, w: 330, h: 280, label: "Brass Counterweight Pulley" });
      if (s.puzzles.pulleySolved && !s.collected.shadowCutout) ov.push({ id: "a2_pick_cutout", x: 560, y: 412, w: 160, h: 118, label: "Take Dragon Cutout" });
      ov.push({ id: "a2_plaque", x: 908, y: 146, w: 260, h: 290, label: "Read Guild Cipher Plaque" });
    } else if (room === "a2_backroom") {
      ov.push({ id: "a2_screen", x: 270, y: 96, w: 560, h: 340, label: !s.a2CutoutMounted ? "Shadow Screen (missing Dragon Cutout)" : "Shadow Screen" });
      ov.push({ id: "a2_reliquary", x: 906, y: 170, w: 210, h: 190, label: s.puzzles.shadowSolved ? (s.collected.workshopKey ? "Empty Reliquary" : "Take Guild Brass Key") : "Shadow Reliquary" });
      ov.push({ id: "a2_trapdoor", x: 450, y: 514, w: 380, h: 106, label: "Workshop Trapdoor" });
    }
  }

  function act3Hotspots(s, room, ov) {
    if (s.overlay) {
      ov.push({ id: "close_overlay", x: 1090, y: 92, w: 46, h: 46, label: "Close" });
      const o = s.overlay;
      if (o === "a3_lanterns") ["lotus", "crane", "carp", "moon"].forEach((c, i) => ov.push({ id: "a3ln_" + c, x: 200 + i * 230, y: 235, w: 190, h: 210, label: "Light Lantern" }));
      else if (o === "a3_rudder") for (let i = 0; i < 3; i++) ov.push({ id: "a3rd_" + i, x: 340 + i * 300 - 98, y: 225, w: 196, h: 220, label: "Turn Tidal Ring" });
      else if (o === "a3_bells") ["daiHong", "tieuChung", "khanhDong", "chiengTrang"].forEach((c, i) => ov.push({ id: "a3bl_" + c, x: 280 + i * 240 - 78, y: 258, w: 156, h: 156, label: "Strike Bell" }));
      return;
    }
    if (room === "a3_pier") {
      ov.push({ id: "a3_zodiac", x: 172, y: 410, w: 82, h: 150, label: "Read River Zodiac Plaque" });
      if (!s.collected.lanternHook) ov.push({ id: "a3_pick_hook", x: 292, y: 528, w: 160, h: 48, label: "Take Bamboo Lantern Hook" });
      ov.push({ id: "a3_lanterns", x: 390, y: 330, w: 540, h: 110, label: s.puzzles.lanternsSolved ? "Lantern Constellation" : "Floating Paper Lanterns" });
      if (s.puzzles.lanternsSolved && !s.collected.rudderPin) ov.push({ id: "a3_pick_pin", x: 565, y: 444, w: 150, h: 96, label: "Take Brass Rudder Pin" });
    } else if (room === "a3_boat") {
      ov.push({ id: "a3_rudder", x: 326, y: 340, w: 190, h: 200, label: s.a3PinAttached ? "Brass Rudder Wheel" : "Rudder Wheel (missing pin)" });
      ov.push({ id: "a3_chest", x: 735, y: 392, w: 235, h: 134, label: s.puzzles.rudderSolved ? (s.collected.spiritMask ? "Empty Water-Chest" : "Take Spirit Mask") : "River Water-Chest" });
      if (!s.collected.bellMallet) ov.push({ id: "a3_pick_mallet", x: 1012, y: 410, w: 130, h: 108, label: "Take Jade Bell Mallet" });
    } else if (room === "a3_shrine") {
      ov.push({ id: "a3_scroll", x: 174, y: 240, w: 184, h: 204, label: "Read Temple Harmony Scroll" });
      ov.push({ id: "a3_bells", x: 680, y: 240, w: 410, h: 160, label: "Temple Bells & Moon Gong" });
      if (s.puzzles.bellsSolved && !s.collected.lotusIncense && !s.a3IncenseLit) ov.push({ id: "a3_pick_incense", x: 820, y: 410, w: 130, h: 80, label: "Take Moon-Lotus Incense" });
      ov.push({ id: "a3_niche", x: 405, y: 246, w: 220, h: 150, label: s.a3MaskPlaced ? "Spirit Mask in Niche" : "Spirit Mask Niche" });
      ov.push({ id: "a3_altar", x: 440, y: 396, w: 150, h: 86, label: s.a3IncenseLit ? (s.collected.riverMedallion ? "Incense Altar" : "Take Grand River Medallion") : "River Incense Altar" });
    } else if (room === "a3_grand") {
      ov.push({ id: "a3_curtain", x: 268, y: 202, w: 744, h: 240, label: s.puzzles.curtainOpened ? "The Grand Finale" : "Grand River Curtain" });
      ov.push({ id: "a3_pulley", x: 882, y: 434, w: 210, h: 118, label: "Grand Curtain Pulley" });
    }
  }

  // ------------------------------------------------------------------ actions
  const CHISEL_SEQ = ["gouge", "vpart", "skew", "burnish"];
  const PIGMENT_SEQ = ["cinnabar", "indigo", "gold"];
  const LANTERN_SEQ = ["lotus", "crane", "carp", "moon"];
  const BELL_SEQ = ["daiHong", "khanhDong", "tieuChung", "chiengTrang"];

  function pick(s, id, text) { C.addItem(id); cap(text, 4.5); }

  function handle2(s, id) {
    // overlays
    if (id.startsWith("a2ch_")) {
      if (s.puzzles.chiselSolved) return true;
      sfx().playWoodClick();
      const c = id.slice(5);
      if (s.a2ChiselInput.includes(c)) return true;
      seqPush(s.a2ChiselInput, c, CHISEL_SEQ, () => {
        s.puzzles.chiselSolved = true;
        later(() => { sfx().playUnlockChime(); cap("The dragon scales gleam! The brass lock on the tool drawer springs open.", 5); closeLater("a2_chisel"); C.saveProgress(); }, 300);
      }, "The grain splits the wrong way. Check the blueprint sequence and start again.");
      return true;
    }
    if (id.startsWith("a2pg_")) {
      if (s.puzzles.pigmentSolved) return true;
      sfx().playWoodClick();
      const c = id.slice(5);
      if (c === "soot") { s.a2PigmentInput = []; err("Pine soot dulls the imperial sheen! The mortar is emptied."); return true; }
      if (s.a2PigmentInput.includes(c)) return true;
      seqPush(s.a2PigmentInput, c, PIGMENT_SEQ, () => {
        s.puzzles.pigmentSolved = true;
        later(() => { sfx().playUnlockChime(); cap("The Imperial Lacquer is mixed! Equip the Lacquer Brush and glaze the Raw Wood Master Mask.", 5.2); closeLater("a2_pigment"); C.saveProgress(); }, 300);
      }, "The glaze turns muddy. Follow the blueprint recipe and mix again.");
      return true;
    }
    if (id.startsWith("a2pl_")) {
      if (s.puzzles.pulleySolved) return true;
      const i = +id.slice(5);
      s.a2Pulley[i] = (s.a2Pulley[i] % 6) + 1;
      sfx().playWoodClick();
      if (s.a2Pulley[0] === 3 && s.a2Pulley[1] === 5 && s.a2Pulley[2] === 2) {
        s.puzzles.pulleySolved = true;
        later(() => { sfx().playUnlockChime(); cap("The pans balance! The pulley lowers an articulated Dragon Cutout.", 5); closeLater("a2_pulley"); C.saveProgress(); }, 300);
      }
      return true;
    }
    if (id.startsWith("a2sh_")) {
      if (s.puzzles.shadowSolved) return true;
      const i = +id.slice(5);
      s.a2ShadowRot[i] = (s.a2ShadowRot[i] + 1) % 4;
      sfx().playWoodClick();
      const r = s.a2ShadowRot;
      if (r[0] === 0 && r[1] === 1 && r[2] === 3) {
        s.puzzles.shadowSolved = true;
        later(() => { sfx().playUnlockChime(); cap("The three silhouettes align with their sacred hours! The Shadow Reliquary clicks open.", 5); closeLater("a2_shadow"); C.saveProgress(); }, 300);
      }
      return true;
    }
    switch (id) {
      case "a2_blueprint": s.overlay = "a2_blueprint"; sfx().playPaperRustle(); return true;
      case "a2_pick_chisel": pick(s, "carvingChisel", "Collected the Master Chisel. Now carve the Dragon Torso in the vice."); return true;
      case "a2_torso":
        if (s.puzzles.chiselSolved) { cap("The dragon torso is fully carved and burnished.", 3); return true; }
        if (!s.collected.carvingChisel) { err("The torso is rough and unfinished. You need the Master Chisel from the rack."); return true; }
        s.overlay = "a2_chisel"; s.a2ChiselInput = []; sfx().playPaperRustle(); return true;
      case "a2_drawer":
        if (!s.puzzles.chiselSolved) { err("The drawer is locked with a brass clasp. Finish carving the Dragon Torso first."); return true; }
        if (!s.collected.lacquerBrush) pick(s, "lacquerBrush", "Collected the Lacquer Brush from the tool drawer.");
        else cap("The drawer is empty.", 3);
        return true;
      case "a2_bowls":
        if (s.puzzles.pigmentSolved) { cap("The Imperial Lacquer is ready in the mortar.", 3); return true; }
        s.overlay = "a2_pigment"; s.a2PigmentInput = []; sfx().playPaperRustle(); return true;
      case "a2_mask":
        if (s.puzzles.maskLacquered) { cap("The Master Mask gleams with imperial lacquer.", 3); return true; }
        if (!s.puzzles.pigmentSolved) { err("The mask is bare raw wood. Mix the Imperial Lacquer at the pigment table first."); return true; }
        if (s.equipped !== "lacquerBrush") { err("Equip the Lacquer Brush to glaze the Master Mask."); return true; }
        s.puzzles.maskLacquered = true; sfx().playUnlockChime();
        cap("You glaze the Master Mask in vermilion lacquer. A hidden wall panel slides open — the Guild Niche!", 5.2);
        return true;
      case "a2_niche":
        if (!s.puzzles.maskLacquered) { err("The Guild Niche is sealed. The Master Mask seems to guard it."); return true; }
        if (!s.collected.brassWeights) pick(s, "brassWeights", "Collected the Brass Weights from the Guild Niche.");
        else cap("The niche is empty.", 3);
        return true;
      case "a2_pulley":
        if (s.puzzles.pulleySolved) { cap("The counterweight pulley is balanced.", 3); return true; }
        if (!s.collected.brassWeights) { err("The brass pans are empty. Find the guild's Brass Weights first."); return true; }
        s.overlay = "a2_pulley"; sfx().playPaperRustle(); return true;
      case "a2_pick_cutout": pick(s, "shadowCutout", "Collected the articulated Dragon Cutout."); return true;
      case "a2_plaque": s.overlay = "a2_plaque"; sfx().playPaperRustle(); return true;
      case "a2_screen":
        if (!s.a2CutoutMounted) {
          if (s.equipped === "shadowCutout") {
            C.consumeItem("shadowCutout"); s.a2CutoutMounted = true; sfx().playWoodClick();
            cap("You mount the Dragon Cutout on the shadow screen. Now align the three silhouettes.", 4.6);
          } else err("One silhouette is missing from the shadow screen. It needs the Dragon Cutout.");
          return true;
        }
        if (s.puzzles.shadowSolved) { cap("The silhouettes rest in perfect alignment.", 3); return true; }
        s.overlay = "a2_shadow"; sfx().playPaperRustle(); return true;
      case "a2_reliquary":
        if (!s.puzzles.shadowSolved) { err("The gilded reliquary is locked. Align all three silhouettes on the shadow screen."); return true; }
        if (!s.collected.workshopKey) pick(s, "workshopKey", "Collected the Guild Brass Key from the Shadow Reliquary.");
        else cap("The reliquary is empty.", 3);
        return true;
      case "a2_trapdoor":
        if (s.equipped === "workshopKey") {
          C.consumeItem("workshopKey"); s.puzzles.trapdoorOpened = true; sfx().playTrapdoorOpen();
          reachActFinale(2);
        } else err("The brass-bound workshop trapdoor is locked. It needs the Guild Brass Key.");
        return true;
    }
    return false;
  }

  function handle3(s, id) {
    if (id.startsWith("a3ln_")) {
      if (s.puzzles.lanternsSolved) return true;
      sfx().playPluck(520, 0.5, 0.12);
      const c = id.slice(5);
      if (s.a3LanternInput.includes(c)) return true;
      seqPush(s.a3LanternInput, c, LANTERN_SEQ, () => {
        s.puzzles.lanternsSolved = true;
        later(() => { sfx().playUnlockChime(); cap("The lantern constellation blazes! A golden lantern drifts to the pier carrying a Brass Rudder Pin.", 5.2); closeLater("a3_lanterns"); C.saveProgress(); }, 300);
      }, "The lanterns flicker out. Follow the River Zodiac order and light them again.");
      return true;
    }
    if (id.startsWith("a3rd_")) {
      if (s.puzzles.rudderSolved) return true;
      const i = +id.slice(5);
      s.a3Rudder[i] = (s.a3Rudder[i] + 1) % 4;
      sfx().playWaterTurn();
      if (s.a3Rudder[0] === 0 && s.a3Rudder[1] === 1 && s.a3Rudder[2] === 2) {
        s.puzzles.rudderSolved = true;
        later(() => { sfx().playUnlockChime(); cap("The tidal gates align and the current parts! The River Water-Chest unlatches.", 5); closeLater("a3_rudder"); C.saveProgress(); }, 300);
      }
      return true;
    }
    if (id.startsWith("a3bl_")) {
      if (s.puzzles.bellsSolved) return true;
      const c = id.slice(5);
      sfx().playInstrument(c === "chiengTrang" ? "chieng" : c === "tieuChung" ? "trongNho" : "trongLon");
      if (s.a3BellInput.includes(c)) return true;
      seqPush(s.a3BellInput, c, BELL_SEQ, () => {
        s.puzzles.bellsSolved = true;
        later(() => { sfx().playUnlockChime(); cap("The temple harmony rings across the water! Moon-Lotus Incense appears beneath the bells.", 5.2); closeLater("a3_bells"); C.saveProgress(); }, 400);
      }, "The note clashes with the harmony. Read the Temple Harmony Scroll and begin again.");
      return true;
    }
    switch (id) {
      case "a3_zodiac": s.overlay = "a3_zodiac"; sfx().playPaperRustle(); return true;
      case "a3_pick_hook": pick(s, "lanternHook", "Collected the Bamboo Lantern Hook."); return true;
      case "a3_lanterns":
        if (s.puzzles.lanternsSolved) { cap("The four lanterns glow in constellation.", 3); return true; }
        if (!s.collected.lanternHook) { err("The lanterns float too far from the pier. You need the Bamboo Lantern Hook."); return true; }
        s.overlay = "a3_lanterns"; s.a3LanternInput = []; sfx().playPaperRustle(); return true;
      case "a3_pick_pin": pick(s, "rudderPin", "Collected the Brass Rudder Pin."); return true;
      case "a3_rudder":
        if (!s.a3PinAttached) {
          if (s.equipped === "rudderPin") { C.consumeItem("rudderPin"); s.a3PinAttached = true; sfx().playWoodClick(); cap("You fit the Brass Rudder Pin. The rudder wheel turns freely now.", 4.4); }
          else err("The rudder wheel spins loosely — its brass axle pin is missing.");
          return true;
        }
        if (s.puzzles.rudderSolved) { cap("The tidal sluices are aligned.", 3); return true; }
        s.overlay = "a3_rudder"; sfx().playPaperRustle(); return true;
      case "a3_chest":
        if (!s.puzzles.rudderSolved) { err("The barnacled Water-Chest is shut tight. Align the Tidal Rudder to release it."); return true; }
        if (!s.collected.spiritMask) pick(s, "spiritMask", "Collected the Porcelain Spirit Mask.");
        else cap("The chest is empty.", 3);
        return true;
      case "a3_pick_mallet": pick(s, "bellMallet", "Collected the Jade-Tipped Bell Mallet."); return true;
      case "a3_scroll": sfx().playPaperRustle(); cap("Temple Harmony: 1. Đại Hồng Chung → 2. Khánh Đồng → 3. Tiểu Chung → 4. Chiêng Trăng. Strike with the Jade Mallet.", 6.5); return true;
      case "a3_bells":
        if (s.puzzles.bellsSolved) { cap("The bells rest in harmony.", 3); return true; }
        if (!s.collected.bellMallet) { err("You need the Jade Bell Mallet to strike the temple bells."); return true; }
        s.overlay = "a3_bells"; s.a3BellInput = []; sfx().playPaperRustle(); return true;
      case "a3_pick_incense": pick(s, "lotusIncense", "Collected the Moon-Lotus Incense."); return true;
      case "a3_niche":
        if (s.a3MaskPlaced) { cap("The Spirit Mask watches over the shrine.", 3); return true; }
        if (s.equipped === "spiritMask") { C.consumeItem("spiritMask"); s.a3MaskPlaced = true; sfx().playWoodClick(); cap("You place the Spirit Mask in its niche." + (s.a3IncenseLit ? "" : " Now light the incense at the altar below."), 4.6); }
        else err("An empty niche carved for a porcelain spirit mask.");
        return true;
      case "a3_altar":
        if (s.a3IncenseLit) {
          if (!s.collected.riverMedallion) pick(s, "riverMedallion", "Collected the Grand River Medallion from the incense ashes!");
          else cap("Fragrant lotus smoke drifts over the river.", 3);
          return true;
        }
        if (!s.a3MaskPlaced) { err("Place the Spirit Mask in its niche before lighting the incense."); return true; }
        if (s.equipped !== "lotusIncense" && !s.collected.lotusIncense) { err("The incense burner is empty. The temple bells may reveal some incense."); return true; }
        if (s.equipped !== "lotusIncense") { err("Equip the Moon-Lotus Incense to light it at the altar."); return true; }
        C.consumeItem("lotusIncense"); s.a3IncenseLit = true; sfx().playIncenseLight();
        cap("Moon-lotus smoke curls upward — and a golden medallion glints in the ashes!", 5.2);
        return true;
      case "a3_curtain":
        if (!s.puzzles.curtainOpened) cap("The Grand River Curtain awaits the Grand River Medallion on the curtain pulley.", 4.2);
        return true;
      case "a3_pulley":
        if (s.puzzles.curtainOpened) return true;
        if (s.equipped !== "riverMedallion") { err("The curtain pulley has a round medallion socket."); return true; }
        C.consumeItem("riverMedallion"); s.puzzles.curtainOpened = true; sfx().playTrapdoorOpen();
        reachActFinale(3);
        return true;
    }
    return false;
  }

  function handleAction(id) {
    const s = st();
    if (id === "acts_btn" || id === "hub_btn") { openHub(); return true; }
    if (id === "next_act_btn") {
      const fa = s.finaleAct || 1;
      if (s.mode === "actend" && fa < 3) continueToNextAct(fa + 1);
      return true;
    }
    if (id === "title_btn") { goTitle(); return true; }
    if (s.mode !== "play") return false;
    const act = s.act || 1;
    if (act === 2) return handle2(s, id);
    if (act === 3) return handle3(s, id);
    return false;
  }

  // ------------------------------------------------------------------ hints
  function H(key, a, b, c) { return { key, tiers: [a, b, c] }; }
  function hint2(s) {
    const p = s.puzzles, col = s.collected;
    if (!p.chiselSolved) {
      if (!col.carvingChisel) return H("a2_chisel_get", "Nudge: A master tool rests on the chisel rack beside the workbench.", "Room: Take the Master Chisel from the lower peg of the Master Chisel Rack.", "Solution: Click the glowing Master Chisel on the right side of the chisel rack, then click the Dragon Torso.");
      return H("a2_chisel", "Nudge: The carving blueprint shows the order of the four chisels.", "Room: Read the Carving Blueprint on the workbench wall, then carve the Dragon Torso.", "Solution: Carve in order: 1. GOUGE → 2. V-PARTING → 3. SKEW BLADE → 4. BURNISH.");
    }
    if (!col.lacquerBrush) return H("a2_brush", "Nudge: Carving the torso unlatched something below the bench.", "Room: Open the tool drawer beneath the Dragon Torso.", "Solution: Click the open drawer under the torso to take the Lacquer Brush.");
    if (!p.pigmentSolved) return H("a2_pigment", "Nudge: The blueprint also holds the imperial glaze recipe.", "Room: Read the Carving Blueprint, then mix the pigment bowls in the Lacquer Drying Loft.", "Solution: Mix in order: CINNABAR → INDIGO → GOLD LEAF. Never add Pine Soot.");
    if (!p.maskLacquered) return H("a2_mask", "Nudge: One mask in the loft is still bare raw wood.", "Room: Equip the Lacquer Brush and glaze the Raw Wood Master Mask in the Lacquer Drying Loft.", "Solution: Equip the Lacquer Brush and click the middle Master Mask hanging in the loft.");
    if (!col.brassWeights) return H("a2_weights", "Nudge: Glazing the mask opened a hidden panel.", "Room: Inspect the Guild Niche on the right wall of the Lacquer Drying Loft.", "Solution: Click the open Guild Niche to take the Brass Weights.");
    if (!p.pulleySolved) return H("a2_pulley", "Nudge: The Guild Cipher Plaque records the pulley equilibrium.", "Room: Read the Guild Cipher Plaque in the Bamboo Rod Storage, then balance the three pans.", "Solution: Set LEFT = 3, CENTER = 5, RIGHT = 2.");
    if (!col.shadowCutout) return H("a2_cutout", "Nudge: The balanced pulley lowered something.", "Room: Look below the pulley pans in the Bamboo Rod Storage.", "Solution: Click the Dragon Cutout beneath the pulley.");
    if (!s.a2CutoutMounted) return H("a2_mount", "Nudge: The shadow screen is missing its third silhouette.", "Room: Equip the Dragon Cutout and place it on the Shadow Screen in the Backroom.", "Solution: Equip the Dragon Cutout and click the Shadow Screen.");
    if (!p.shadowSolved) return H("a2_shadow", "Nudge: The Guild Cipher Plaque lists each silhouette's sacred hour.", "Room: Read the Guild Cipher Plaque in the Bamboo Rod Storage, then rotate the discs.", "Solution: Moon-Gate → 12 o'clock, Phoenix → 3 o'clock, Dragon → 9 o'clock.");
    if (!col.workshopKey) return H("a2_key", "Nudge: The aligned shadows unlocked the gilded box.", "Room: Open the Shadow Reliquary on the right wall of the Backroom.", "Solution: Click the Shadow Reliquary to take the Guild Brass Key.");
    return H("a2_trap", "Nudge: The way to the river lies beneath the floorboards.", "Room: Equip the Guild Brass Key and open the Workshop Trapdoor.", "Solution: Equip the Guild Brass Key and click the brass-bound trapdoor.");
  }
  function hint3(s) {
    const p = s.puzzles, col = s.collected;
    if (!p.lanternsSolved) {
      if (!col.lanternHook) return H("a3_hook", "Nudge: A long bamboo tool lies on the pier rail.", "Room: Take the Bamboo Lantern Hook on the left of the Lotus Pier.", "Solution: Click the glowing Lantern Hook on the left pier rail, then click the floating lanterns.");
      return H("a3_lanterns", "Nudge: The River Zodiac Plaque names a lantern order.", "Room: Read the River Zodiac Plaque on the Lotus Pier, then light the lanterns.", "Solution: Light in order: 1. LOTUS → 2. CRANE → 3. CARP → 4. MOON.");
    }
    if (!col.rudderPin && !s.a3PinAttached) return H("a3_pin", "Nudge: A golden lantern drifted to the pier.", "Room: Take the Brass Rudder Pin from the golden lantern at the Lotus Pier.", "Solution: Click the golden lantern at the pier to take the Brass Rudder Pin.");
    if (!s.a3PinAttached) return H("a3_attach", "Nudge: The sampan rudder spins loosely.", "Room: Equip the Brass Rudder Pin on the Lantern Boat rudder wheel.", "Solution: Equip the Brass Rudder Pin and click the Brass Rudder Wheel.");
    if (!p.rudderSolved) return H("a3_rudder", "Nudge: The River Zodiac Plaque also shows the tidal compass.", "Room: Read the River Zodiac Plaque on the Lotus Pier, then align the rudder rings.", "Solution: OUTER RING: NORTH • MIDDLE RING: EAST • INNER RING: SOUTH.");
    if (!col.spiritMask && !s.a3MaskPlaced) return H("a3_mask", "Nudge: The unlatched water-chest holds a porcelain face.", "Room: Open the River Water-Chest on the Lantern Boat.", "Solution: Click the River Water-Chest to take the Spirit Mask.");
    if (!p.bellsSolved) {
      if (!col.bellMallet) return H("a3_mallet", "Nudge: A jade-tipped mallet lies on the sampan's forward thwart.", "Room: Take the Bell Mallet on the right side of the Lantern Boat.", "Solution: Click the Bell Mallet on the Lantern Boat, then play the shrine bells.");
      return H("a3_bells", "Nudge: The shrine scroll lists the temple harmony.", "Room: Read the Temple Harmony Scroll at the Floating Shrine, then strike the bells.", "Solution: Strike: 1. Đại Hồng Chung → 2. Khánh Đồng → 3. Tiểu Chung → 4. Chiêng Trăng.");
    }
    if (!s.a3MaskPlaced) return H("a3_niche", "Nudge: The shrine niche waits for its spirit.", "Room: Equip the Spirit Mask and place it in the Spirit Mask Niche.", "Solution: Equip the Spirit Mask and click the Spirit Mask Niche.");
    if (!s.a3IncenseLit) {
      if (!col.lotusIncense) return H("a3_incense", "Nudge: The bells revealed an offering beneath their rack.", "Room: Take the Moon-Lotus Incense beneath the bells at the Floating Shrine.", "Solution: Click the Moon-Lotus Incense under the bell rack.");
      return H("a3_light", "Nudge: The altar below the mask is ready for incense.", "Room: Equip the Moon-Lotus Incense and light it at the River Incense Altar.", "Solution: Equip the Moon-Lotus Incense and click the incense burner below the niche.");
    }
    if (!col.riverMedallion) return H("a3_medal", "Nudge: Something golden glints in the incense ashes.", "Room: Take the Grand River Medallion from the incense altar.", "Solution: Click the incense altar to take the Grand River Medallion.");
    return H("a3_curtain", "Nudge: The final curtain has a medallion socket.", "Room: Go to the Grand River Stage and use the medallion on the Grand Curtain Pulley.", "Solution: Equip the Grand River Medallion and click the Grand Curtain Pulley.");
  }
  function getHint(s) {
    const act = s.act || 1;
    if (act === 2) return hint2(s);
    if (act === 3) return hint3(s);
    return null;
  }

  // ------------------------------------------------------------------ rendering
  function roomsFor(act) { return ROOMS23[act] || null; }
  function drawRoom(ctx, s, t, px, py) {
    const act = s.act || 1;
    const rooms = ROOMS23[act];
    if (!rooms) return false;
    const room = rooms[s.roomIdx] ? rooms[s.roomIdx].id : rooms[0].id;
    if (act === 2) {
      if (room === "a2_bench") S2.renderWorkshopBench(ctx, s, t, px, py);
      else if (room === "a2_loft") S2.renderLacquerLoft(ctx, s, t, px, py);
      else if (room === "a2_bamboo") S2.renderBambooStorage(ctx, s, t, px, py);
      else S2.renderShadowBackroom(ctx, s, t, px, py);
    } else {
      if (room === "a3_pier") S3.renderLotusPier(ctx, s, t, px, py);
      else if (room === "a3_boat") S3.renderLanternBoat(ctx, s, t, px, py);
      else if (room === "a3_shrine") S3.renderFloatingShrine(ctx, s, t, px, py);
      else S3.renderGrandRiverStage(ctx, s, t, px, py);
    }
    return true;
  }
  function isActOverlay(o) { return typeof o === "string" && (o.startsWith("a2_") || o.startsWith("a3_")); }
  function drawOverlayDesktop(ctx, s, t) {
    if (!isActOverlay(s.overlay)) return false;
    if (s.overlay.startsWith("a2_")) S2.renderAct2Overlay(ctx, s, t);
    else S3.renderAct3Overlay(ctx, s, t);
    return true;
  }

  // Portrait overlays: the 1280x720 desktop modal, fitted to the phone stage width (readable, letterboxed).
  function portraitFit(view) {
    const W = view.cssW, H = view.cssH;
    const sc = Math.min(W / 1280, H / 720);
    return { sc, ox: (W - 1280 * sc) / 2, oy: (H - 720 * sc) / 2 };
  }
  function portraitToDesktop(x, y, view) {
    const f = portraitFit(view);
    return { x: (x - f.ox) / f.sc, y: (y - f.oy) / f.sc };
  }
  function drawOverlayPortrait(ctx, s, t, view) {
    if (!isActOverlay(s.overlay)) return false;
    if (OV[s.overlay]) return drawPortraitOverlay(ctx, s, t, view);
    const f = portraitFit(view);
    ctx.save();
    ctx.fillStyle = s.overlay.startsWith("a3_") ? "#050e14" : "#08060c";
    ctx.fillRect(0, 0, view.cssW, view.cssH);
    ctx.translate(f.ox, f.oy);
    ctx.scale(f.sc, f.sc);
    drawOverlayDesktop(ctx, s, t);
    ctx.restore();
    return true;
  }

  // ------------------------------------------------------------------ end screens
  function drawCard(ctx, x, y, w, h, stroke) {
    ctx.fillStyle = "rgba(12, 8, 12, 0.93)";
    ctx.strokeStyle = stroke || P.ochreBright;
    ctx.lineWidth = 2.6;
    A.roundRect(ctx, x, y, w, h, 14);
    ctx.fill(); ctx.stroke();
  }
  function drawButton(ctx, b, primary) {
    ctx.save();
    const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    if (primary === false) { g.addColorStop(0, "#2a1d21"); g.addColorStop(1, "#1a1216"); }
    else { g.addColorStop(0, P.vermilionBright || "#c8402e"); g.addColorStop(1, P.vermilionDark || "#7a241a"); }
    ctx.fillStyle = g;
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 2.2;
    A.roundRect(ctx, b.x, b.y, b.w, b.h, b.h / 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = primary === false ? P.paperWarm : "#fff5df";
    ctx.font = "bold " + (b.font || 17) + "px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.restore();
  }

  function endButtons(s, view) {
    const act = s.finaleAct || 1;
    const grand = s.mode === "grandfinale";
    const out = [];
    if (!view.portrait) {
      if (grand) {
        out.push({ id: "replay_btn", x: 400, y: 528, w: 230, h: 52, label: "PLAY AGAIN", primary: true });
        out.push({ id: "acts_btn", x: 650, y: 528, w: 230, h: 52, label: "🎭  ACT SELECT", primary: false });
      } else {
        out.push({ id: "next_act_btn", x: 380, y: 452, w: 520, h: 58, label: "CONTINUE TO ACT " + ACT_INFO[act + 1].roman + "  →", primary: true, font: 20 });
        out.push({ id: "acts_btn", x: 470, y: 524, w: 340, h: 46, label: "🎭  ACT SELECT", primary: false });
      }
    } else {
      const W = view.cssW, H = view.cssH;
      const bw = Math.min(330, W - 48), bx = (W - bw) / 2;
      if (grand) {
        out.push({ id: "replay_btn", x: bx, y: Math.round(H * 0.66), w: bw, h: 54, label: "PLAY AGAIN", primary: true });
        out.push({ id: "acts_btn", x: bx, y: Math.round(H * 0.66) + 66, w: bw, h: 50, label: "🎭  ACT SELECT", primary: false });
      } else {
        out.push({ id: "next_act_btn", x: bx, y: Math.round(H * 0.64), w: bw, h: 58, label: "CONTINUE TO ACT " + ACT_INFO[act + 1].roman + "  →", primary: true, font: 18 });
        out.push({ id: "acts_btn", x: bx, y: Math.round(H * 0.64) + 70, w: bw, h: 50, label: "🎭  ACT SELECT", primary: false });
      }
    }
    return out;
  }

  function drawEndScreen(ctx, s, t, view) {
    ensureAnth();
    const act = s.finaleAct || 1;
    const grand = s.mode === "grandfinale";
    const info = ACT_INFO[act];
    const portrait = view.portrait;
    const W = portrait ? view.cssW : 1280, Hh = portrait ? view.cssH : 720;
    ctx.save();
    // backdrop: the act's final room, dimmed
    const bg = Object.assign({}, s, { mode: "play" });
    ctx.save();
    if (portrait) {
      const sc = Math.max(W / 1280, Hh / 720);
      ctx.translate(W / 2 - 640 * sc, Hh - 720 * sc);
      ctx.scale(sc, sc);
    }
    if (act === 2) S2.renderShadowBackroom(ctx, bg, t, 0, 0);
    else if (act === 3) S3.renderGrandRiverStage(ctx, bg, t, 0, 0);
    else window.PTScenes.renderStageFront(ctx, bg, t, 0, 0);
    ctx.restore();
    ctx.fillStyle = grand ? "rgba(4, 8, 16, 0.62)" : "rgba(8, 5, 9, 0.66)";
    ctx.fillRect(0, 0, W, Hh);

    const cx = W / 2;
    const cardW = portrait ? W - 28 : 860;
    const cardX = cx - cardW / 2;
    const cardY = portrait ? Math.round(Hh * 0.07) : 120;
    const cardH = portrait ? Math.round(Hh * 0.84) : 490;
    drawCard(ctx, cardX, cardY, cardW, cardH, grand ? "#f5ca74" : P.ochre);
    ctx.textAlign = "center";
    let y = cardY + (portrait ? 44 : 52);
    ctx.fillStyle = grand ? "#f5ca74" : P.vermilionBright;
    ctx.font = "bold " + (portrait ? 14 : 16) + "px Georgia, serif";
    ctx.fillText(grand ? "GRAND ANTHOLOGY FINALE  •  RỐI NƯỚC" : "ACT " + info.roman + " COMPLETE  •  CURTAIN CALL", cx, y);
    y += portrait ? 52 : 60;
    ctx.fillStyle = P.paper;
    ctx.font = "bold " + (portrait ? 30 : 44) + "px Georgia, serif";
    if (grand) {
      ctx.fillText("THE MOONLIT RIVER", cx, y);
      y += portrait ? 38 : 50;
      ctx.fillText("FINALE", cx, y);
    } else {
      const lines = portrait ? ["THE PUPPETEER'S", "WORKSHOP"] : ["THE PUPPETEER'S WORKSHOP"];
      if (act === 1) { lines.length = 0; (portrait ? ["THE FROZEN", "PAVILION"] : ["THE FROZEN PAVILION"]).forEach((l) => lines.push(l)); }
      lines.forEach((l, i) => ctx.fillText(l, cx, y + i * (portrait ? 38 : 0)));
      y += (lines.length - 1) * (portrait ? 38 : 0);
    }
    y += portrait ? 36 : 44;
    ctx.fillStyle = P.paperWarm;
    ctx.font = "italic " + (portrait ? 15 : 17) + "px Georgia, serif";
    const story = grand
      ? "The Grand River Curtain rises on the moonlit water. Tễu, the Dragon and the Phoenix bow together as every lantern on the river drifts into the constellation. Three acts, one troupe, one story remembered at last."
      : act === 1
        ? "Beneath the altar floorboards lay the troupe's sunken boat. Its hatch opens onto a ladder — down to the master puppeteer's workshop."
        : "The workshop trapdoor opens onto moonlit water. A lantern boat waits at the pier for the final performance.";
    C.wrapText(ctx, story, cardW - (portrait ? 40 : 90)).forEach((ln) => { ctx.fillText(ln, cx, y); y += portrait ? 21 : 25; });
    y += portrait ? 14 : 16;
    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold " + (portrait ? 16 : 18) + "px Georgia, serif";
    ctx.fillText("TIME: " + fmt(s.completedSeconds) + "    •    HINTS USED: " + (s.hintsUsed | 0), cx, y);
    y += portrait ? 24 : 28;
    if (anth.best[act]) ctx.fillText("BEST TIME: " + fmt(anth.best[act]), cx, y);
    if (grand) {
      y += portrait ? 28 : 32;
      ctx.font = "bold " + (portrait ? 14 : 16) + "px Georgia, serif";
      ctx.fillStyle = "#f5ca74";
      const total = [1, 2, 3].reduce((a, n) => a + (anth.best[n] || 0), 0);
      ctx.fillText([1, 2, 3].map((n) => "ACT " + ACT_INFO[n].roman + (anth.completed[n] ? " ★ " : " · ") + (anth.best[n] ? fmt(anth.best[n]) : "--:--")).join("     "), cx, y);
      y += portrait ? 22 : 26;
      ctx.fillText("ANTHOLOGY BEST TOTAL: " + fmt(total), cx, y);
    }
    endButtons(s, view).forEach((b) => drawButton(ctx, b, b.primary));
    ctx.restore();
  }

  // ------------------------------------------------------------------ title extras
  function titleActsButton(view, titleBtns) {
    const last = titleBtns[titleBtns.length - 1];
    if (view.portrait) {
      return { id: "acts_btn", x: last.x, y: last.y + last.h + 12, w: last.w, h: 50, label: "🎭  Act Select · 3 Acts", primary: false };
    }
    return { id: "acts_btn", x: last.x, y: last.y + last.h + 10, w: last.w, h: 42, label: "🎭  Act Select · 3 Acts", primary: false };
  }
  function drawTitleActs(ctx, view, titleBtns, hasSaveDesktop) {
    const b = titleActsButton(view, titleBtns);
    // Backing card extension so the button sits on the title card
    ctx.save();
    drawButton(ctx, Object.assign({ font: view.portrait ? 16 : 15 }, b), false);
    ctx.restore();
    return b;
  }

  // ---------------- Portrait act overlays (screen-space, finger-sized) ----------------
  const OV = {
    a2_blueprint: { title: "MASTER CARVING BLUEPRINT", kind: "text", lines: [
      ["h", "4-CHISEL SEQUENCE"], ["b", "1. GOUGE  →  2. V-PARTING"], ["b", "3. SKEW BLADE  →  4. BURNISH"], ["s", " "],
      ["h", "IMPERIAL LACQUER GLAZE"], ["b", "I. CINNABAR → II. INDIGO"], ["b", "III. GOLD LEAF"], ["i", "(Never add Pine Soot!)"] ] },
    a2_plaque: { title: "GUILD CIPHER PLAQUE", kind: "text", lines: [
      ["h", "I. PULLEY EQUILIBRIUM"], ["b", "LEFT: 3  •  CENTER: 5"], ["b", "RIGHT: 2"], ["s", " "],
      ["h", "II. SHADOW ALIGNMENT"], ["b", "MOON-GATE: 12 o'clock"], ["b", "PHOENIX: 3 o'clock"], ["b", "DRAGON: 9 o'clock"] ] },
    a3_zodiac: { title: "RIVER ZODIAC PLAQUE", kind: "text", lines: [
      ["h", "I. LANTERN CONSTELLATION"], ["b", "1. LOTUS → 2. CRANE"], ["b", "3. CARP → 4. MOON"], ["s", " "],
      ["h", "II. TIDAL RUDDER"], ["b", "OUTER RING: NORTH"], ["b", "MIDDLE RING: EAST"], ["b", "INNER RING: SOUTH"] ] },
    a2_chisel: { title: "CARVE THE DRAGON TORSO", kind: "seq", sub: "Tap the 4 chisels in the blueprint sequence", cols: 2,
      items: [["a2ch_gouge", "GOUGE", "#c85a38"], ["a2ch_vpart", "V-PARTING", "#d49a3a"], ["a2ch_skew", "SKEW BLADE", "#52997a"], ["a2ch_burnish", "BURNISH", "#5c7cb8"]],
      used: (s) => s.a2ChiselInput || [], key: (id) => id.slice(5), foot: (s) => "Carved steps: " + (s.a2ChiselInput || []).length + " / 4" },
    a2_pigment: { title: "MIX IMPERIAL LACQUER", kind: "seq", sub: "Tap 3 pigments in order (see Blueprint)", cols: 2,
      items: [["a2pg_cinnabar", "CINNABAR", "#d93424"], ["a2pg_gold", "GOLD LEAF", "#f2c249"], ["a2pg_soot", "PINE SOOT", "#3a3940"], ["a2pg_indigo", "INDIGO", "#294f94"]],
      used: (s) => s.a2PigmentInput || [], key: (id) => id.slice(5), foot: (s) => "Mix: " + ((s.a2PigmentInput || []).map((x) => x.toUpperCase()).join(" → ") || "(empty)") },
    a3_lanterns: { title: "LANTERN CONSTELLATION", kind: "seq", sub: "Tap the lanterns in the Zodiac order", cols: 2,
      items: [["a3ln_lotus", "LOTUS", "#f08aa8"], ["a3ln_crane", "CRANE", "#88d8d0"], ["a3ln_carp", "CARP", "#f2c249"], ["a3ln_moon", "MOON", "#f6efd0"]],
      used: (s) => s.a3LanternInput || [], key: (id) => id.slice(5), foot: (s) => "Lit lanterns: " + (s.a3LanternInput || []).length + " / 4" },
    a3_bells: { title: "TEMPLE BELL HARMONY", kind: "seq", sub: "Strike the bells in the Scroll order", cols: 2,
      items: [["a3bl_daiHong", "ĐẠI HỒNG CHUNG", "#d9a441"], ["a3bl_tieuChung", "TIỂU CHUNG", "#d9a441"], ["a3bl_khanhDong", "KHÁNH ĐỒNG", "#d9a441"], ["a3bl_chiengTrang", "CHIÊNG TRĂNG", "#d9a441"]],
      used: (s) => s.a3BellInput || [], key: (id) => id.slice(5), foot: (s) => "Harmony notes: " + (s.a3BellInput || []).length + " / 4" },
    a2_pulley: { title: "COUNTERWEIGHT PULLEY", kind: "cycle", sub: "Tap each pan to cycle 1–6 (clue: Guild Plaque)", prefix: "a2pl_",
      names: ["LEFT PAN", "CENTER PAN", "RIGHT PAN"], hint: "Tap to add weight", val: (s, i) => String((s.a2Pulley || [1, 1, 1])[i]) },
    a2_shadow: { title: "SHADOW SILHOUETTES", kind: "cycle", sub: "Tap a disc to rotate 90° (clue: Guild Plaque)", prefix: "a2sh_",
      names: ["MOON-GATE", "PHOENIX", "DRAGON"], hint: "Tap to rotate", val: (s, i) => ["12:00", "3:00", "6:00", "9:00"][(s.a2ShadowRot || [1, 2, 1])[i] % 4], dial: (s, i) => (s.a2ShadowRot || [1, 2, 1])[i] % 4 },
    a3_rudder: { title: "TIDAL RUDDER RINGS", kind: "cycle", sub: "Tap a ring to turn N/E/S/W (clue: Zodiac Plaque)", prefix: "a3rd_",
      names: ["OUTER RING", "MIDDLE RING", "INNER RING"], hint: "Tap to turn gate", val: (s, i) => ["NORTH", "EAST", "SOUTH", "WEST"][(s.a3Rudder || [2, 3, 0])[i] % 4] }
  };

  function portraitLayout(s, view) {
    const W = view.cssW, H = view.cssH;
    const L = { W, H, close: { id: "close_overlay", x: W - 60, y: 12, w: 48, h: 48, label: "Close" }, items: [] };
    const d = OV[s.overlay];
    if (!d) return L;
    const top = 118, bot = H - 70;
    if (d.kind === "seq") {
      const gap = 14;
      const cols = d.cols, rows = Math.ceil(d.items.length / cols);
      const cw = (W - 36 - gap * (cols - 1)) / cols;
      const ch = Math.min(150, (bot - top - gap * (rows - 1)) / rows);
      d.items.forEach((it, i) => {
        L.items.push({ id: it[0], label: it[1], col: it[2], x: 18 + (i % cols) * (cw + gap), y: top + Math.floor(i / cols) * (ch + gap), w: cw, h: ch });
      });
    } else if (d.kind === "cycle") {
      const gap = 14;
      const rh = Math.min(128, (bot - top - gap * 2) / 3);
      for (let i = 0; i < 3; i++) L.items.push({ id: d.prefix + i, i, x: 22, y: top + i * (rh + gap), w: W - 44, h: rh });
    }
    return L;
  }
  function portraitHotspots(s, view) {
    const L = portraitLayout(s, view);
    return [L.close].concat(L.items.map((it) => ({ id: it.id, x: it.x, y: it.y, w: it.w, h: it.h, label: it.label || "Adjust" })));
  }
  function drawPortraitOverlay(ctx, s, t, view) {
    const d = OV[s.overlay];
    if (!d) return false;
    const L = portraitLayout(s, view);
    const W = L.W, H = L.H;
    const river = s.overlay.startsWith("a3_");
    ctx.save();
    ctx.fillStyle = river ? "#050e14" : "#08060c";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = river ? "#0e222c" : "#1c1316";
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 3;
    A.roundRect(ctx, 8, 6, W - 16, H - 12, 12);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd884";
    ctx.font = "bold 21px Georgia, serif";
    const tl = C.wrapText(ctx, d.title, W - 130);
    tl.forEach((ln, i) => ctx.fillText(ln, W / 2 - 22, 40 + i * 25));
    // close
    const c = L.close;
    ctx.fillStyle = "#8a2a20";
    ctx.beginPath(); ctx.arc(c.x + 24, c.y + 24, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff5df"; ctx.font = "bold 22px Georgia, serif"; ctx.textBaseline = "middle";
    ctx.fillText("✕", c.x + 24, c.y + 25); ctx.textBaseline = "alphabetic";
    if (d.sub) {
      ctx.fillStyle = "#f3e2be"; ctx.font = "italic 14px Georgia, serif";
      C.wrapText(ctx, d.sub, W - 44).forEach((ln, i) => ctx.fillText(ln, W / 2, 86 + i * 18));
    }
    if (d.kind === "text") {
      let y = 140;
      d.lines.forEach(([k, txt]) => {
        if (k === "h") { ctx.fillStyle = "#f08aa8"; ctx.font = "bold 17px Georgia, serif"; }
        else if (k === "b") { ctx.fillStyle = "#ffd884"; ctx.font = "bold 22px Georgia, serif"; }
        else if (k === "i") { ctx.fillStyle = "#e69b88"; ctx.font = "italic 15px Georgia, serif"; }
        ctx.fillText(txt, W / 2, y);
        y += k === "h" ? 36 : k === "s" ? 22 : 34;
      });
    } else if (d.kind === "seq") {
      const used = d.used(s);
      L.items.forEach((it) => {
        const on = used.includes(d.key(it.id));
        ctx.fillStyle = on ? "#234a36" : "#26181a";
        ctx.strokeStyle = on ? P.jadeBright : it.col;
        ctx.lineWidth = 3;
        A.roundRect(ctx, it.x, it.y, it.w, it.h, 12);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = it.col;
        ctx.beginPath(); ctx.arc(it.x + it.w / 2, it.y + it.h * 0.4, Math.min(34, it.h * 0.26), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1a0e09"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#fff5df"; ctx.font = "bold 16px Georgia, serif";
        ctx.fillText(it.label, it.x + it.w / 2, it.y + it.h * 0.8);
        if (on) { ctx.fillStyle = P.jadeBright; ctx.font = "bold 13px Georgia, serif"; ctx.fillText("✓ " + (used.indexOf(d.key(it.id)) + 1), it.x + it.w / 2, it.y + it.h * 0.8 + 18); }
      });
    } else if (d.kind === "cycle") {
      L.items.forEach((it) => {
        ctx.fillStyle = river ? "#122e3a" : "#26181a";
        ctx.strokeStyle = "#ffd884"; ctx.lineWidth = 3;
        A.roundRect(ctx, it.x, it.y, it.w, it.h, 14);
        ctx.fill(); ctx.stroke();
        ctx.textAlign = "left";
        ctx.fillStyle = "#f3e2be"; ctx.font = "bold 16px Georgia, serif";
        ctx.fillText(d.names[it.i], it.x + 20, it.y + it.h / 2 - 6);
        ctx.fillStyle = "#c9b18e"; ctx.font = "italic 13px Georgia, serif";
        ctx.fillText(d.hint, it.x + 20, it.y + it.h / 2 + 18);
        ctx.textAlign = "center";
        const vx = it.x + it.w - 70;
        if (d.dial) {
          ctx.save();
          ctx.translate(vx, it.y + it.h / 2);
          ctx.fillStyle = "#f2c66d"; ctx.beginPath(); ctx.arc(0, 0, it.h * 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.rotate(d.dial(s, it.i) * Math.PI * 0.5);
          ctx.fillStyle = "#1b1012"; ctx.beginPath(); ctx.arc(0, 0, it.h * 0.33, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffd884"; ctx.beginPath(); ctx.moveTo(0, -it.h * 0.3); ctx.lineTo(9, -it.h * 0.12); ctx.lineTo(-9, -it.h * 0.12); ctx.closePath(); ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = "#ffd884"; ctx.font = "bold " + (d.val(s, it.i).length > 2 ? 24 : 44) + "px Georgia, serif";
          ctx.fillText(d.val(s, it.i), vx, it.y + it.h / 2 + 12);
        }
      });
      if (d.dial) {
        ctx.fillStyle = "#ffd884"; ctx.font = "bold 14px Georgia, serif";
        ctx.fillText([0, 1, 2].map((i) => d.names[i].split("-")[0] + " " + d.val(s, i)).join("  •  "), W / 2, H - 36);
      }
    }
    if (d.foot) {
      ctx.fillStyle = "#ffd884"; ctx.font = "bold 16px Georgia, serif";
      ctx.fillText(d.foot(s), W / 2, H - 36);
    }
    ctx.restore();
    return true;
  }

  // ------------------------------------------------------------------ install
  function install(core) {
    C = core;
    Object.assign(C.ITEM_META, ITEMS23);
    anth = loadAnth();

    const grid = document.getElementById("actGrid");
    if (grid) grid.addEventListener("click", onHubClick);
    const close = document.getElementById("hubClose");
    if (close) close.addEventListener("click", (e) => { e.preventDefault(); closeHub(); });
    const modal = document.getElementById("actHubModal");
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeHub(); });
    const mHub = document.getElementById("mHubBtn");
    if (mHub) mHub.addEventListener("click", (e) => { e.preventDefault(); C.SFX.init(); openHub(); });

    return {
      ACT_INFO, ROOMS23,
      roomsFor,
      isHubOpen: () => hubOpen,
      closeHub, openHub,
      beginAct, reachActFinale, markCompleted, continueToNextAct, goTitle,
      onSaveProgress, hasAnySave, continueAct,
      getAnth: () => { ensureAnth(); return anth; },
      bestFor: (n) => { ensureAnth(); return anth.best[n] || 0; },
      handleAction,
      getHint,
      act2Hotspots, act3Hotspots,
      drawRoom, drawOverlayDesktop, drawOverlayPortrait, isActOverlay, portraitToDesktop, portraitHotspots,
      drawEndScreen, endButtons,
      titleActsButton, drawTitleActs,
      newActState, initActFields
    };
  }

  window.PTActs23 = { install };
})();
