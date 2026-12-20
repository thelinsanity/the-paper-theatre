// Core Game Loop, 5-Puzzle State Machine, UX, Hints & Input for The Paper Theatre
(function () {
  const A = window.PTArt;
  const P = A.PAL;
  const S = window.PTScenes;
  const SFX = window.PTAudio;

  const ROOMS = [
    { id: "stage", name: "The Water Pavilion Stage" },
    { id: "alcove", name: "The Musician's Alcove" },
    { id: "altar", name: "The Ancestral Offering Table" },
    { id: "rack", name: "The Puppet Rack" }
  ];

  const ITEM_META = {
    teuHead: { name: "Wooden Tễu Head", desc: "A painted carved wooden head of Chú Tễu." },
    sluiceCrank: { name: "Brass Sluice Crank", desc: "Fits the water-wheel valve in the Musician's Alcove." },
    waxSeal: { name: "Red Wax Seal", desc: "The family troupe's vermilion lacquer stamp." },
    drumstick: { name: "Drumstick (Dùi Trống)", desc: "Rosewood percussion mallet with a red silk tassel." },
    paperLotus: { name: "Paper Lotus", desc: "A delicate folded rice-paper lotus offering." },
    ironKey: { name: "Ornate Iron Key", desc: "Heavy wrought-iron key for the stage trapdoor." }
  };

  function createInitialState() {
    return {
      mode: "title", // "title" | "play" | "finale"
      roomIdx: 0,
      overlay: null, // null | "panels" | "scroll" | "drums"
      panelOrder: ["dragon", "boy", "lantern", "flood"], // Scrambled! True order: boy, flood, dragon, lantern
      selectedPanelIdx: -1,
      waterLevel: 0, // 0..3
      sluiceAttached: false,
      drumInput: [],
      inventory: [],
      equipped: null,
      collected: {
        teuHead: false,
        sluiceCrank: false,
        waxSeal: false,
        drumstick: false,
        paperLotus: false,
        ironKey: false
      },
      placed: {
        teuHead: false,
        waxSeal: false,
        paperLotus: false
      },
      puzzles: {
        panelsSolved: false,
        capsuleOpened: false,
        offeringSolved: false,
        drumsSolved: false,
        trapdoorOpened: false
      },
      caption: { text: "", until: 0 },
      hintState: { stepKey: "", tier: 0, text: "", until: 0 },
      hintsUsed: 0,
      hintUnlock: {},
      elapsedBase: 0,
      startTime: 0,
      completedSeconds: 0,
      finaleStartTime: 0,
      pointer: { x: 640, y: 360, hovering: false, label: "" },
      anim: {
        curtainOpen: 0,
        sluiceAngle: 0,
        targetSluiceAngle: 0,
        fadeAlpha: 0,
        transT: 0,
        transDir: 1,
        px: 0,
        py: 0,
        lastHit: {}
      }
    };
  }

  let state = createInitialState();
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  let nowSec = 0;
  function showCaption(text, duration = 4.6) {
    state.caption = { text: adaptCopy(text), until: nowSec + duration };
  }

  // ---------- Touch detection: swap "Click" -> "Tap" on touch / portrait ----------
  let coarsePointer = false;
  try { coarsePointer = window.matchMedia && window.matchMedia("(pointer: coarse)").matches; } catch (e) {}
  let sawTouch = false;
  window.addEventListener("pointerdown", (ev) => { if (ev.pointerType === "touch") sawTouch = true; }, true);
  function isTouchDevice() {
    return !!(coarsePointer || sawTouch || isPortraitViewport() || document.body.classList.contains("portrait"));
  }
  function adaptCopy(text) {
    if (!text) return text;
    return isTouchDevice() ? A.adaptInputCopy(String(text), true) : String(text);
  }

  function addItem(id) {
    if (state.collected[id]) return;
    state.collected[id] = true;
    state.inventory.push(id);
    SFX.playItemPickup();
    if (A.spawnBurst) A.spawnBurst(state.pointer ? state.pointer.x : 640, state.pointer ? state.pointer.y : 360, 22, "#ffd97d");
  }

  function consumeItem(id) {
    state.inventory = state.inventory.filter((x) => x !== id);
    if (state.equipped === id) state.equipped = null;
  }

  function curRooms() {
    const r = ACTS && ACTS.roomsFor(state.act || 1);
    return r || ROOMS;
  }

  function switchRoom(dir) {
    if (state.overlay) return;
    const rooms = curRooms();
    state.roomIdx = (state.roomIdx + dir + rooms.length) % rooms.length;
    state.anim.fadeAlpha = 0;
    state.anim.transT = 1.0;
    state.anim.transDir = dir >= 0 ? 1 : -1;
    if (SFX.playWoodClick) SFX.playWoodClick();
    if (view.portrait) {
      const mem = panMemory[curRooms()[state.roomIdx].id];
      view.panTarget = mem !== undefined ? mem : (1280 - view.visW) / 2;
      clampPan();
      view.panX = view.panTarget;
    }
    SFX.playPaperRustle();
  }

  // =========================================================================
  // 3-TIER CONTEXTUAL HINT SYSTEM (CrazyGames-ready)
  // =========================================================================
  function getCurrentHintStep() {
    if (ACTS && (state.act || 1) !== 1) {
      const h = ACTS.getHint(state);
      if (h) return h;
    }
    if (!state.puzzles.panelsSolved) {
      return {
        key: "panels",
        tiers: [
          "Nudge: The four hanging paper panels tell a story that has been scrambled out of time.",
          "Room: Read the painted Folk-Story Scroll in the Musician's Alcove (right), then reorder the panels on the Water Pavilion Stage.",
          "Solution: Arrange the 4 panels left-to-right as: THE BOY → THE FLOOD → THE DRAGON → THE LANTERN."
        ]
      };
    }
    if (!state.collected.teuHead || !state.collected.sluiceCrank) {
      return {
        key: "collect_stage",
        tiers: [
          "Nudge: Now that the bamboo curtain has parted, look closely at the wooden stage ledge.",
          "Room: On the Water Pavilion Stage, collect both the Wooden Tễu Head and the Brass Sluice Crank.",
          "Solution: Click the smiling wooden head and the brass crank resting on the stage ledge above the water."
        ]
      };
    }
    if (state.waterLevel < 3) {
      return {
        key: "sluice",
        tiers: [
          "Nudge: Something glints beneath the murky pavilion water. Raising the water level will float it up.",
          "Room: Go to the Musician's Alcove (right) and attach your Brass Sluice Crank to the stone water-wheel valve.",
          "Solution: Equip the Brass Sluice Crank, click the valve on the left wall, then turn it 3 times until all 3 jade lights glow."
        ]
      };
    }
    if (!state.puzzles.capsuleOpened) {
      return {
        key: "capsule",
        tiers: [
          "Nudge: The risen water has lifted a sealed crimson object to the surface.",
          "Room: Return to the Water Pavilion Stage and inspect the floating Lacquered Lotus Capsule in the water basin.",
          "Solution: Click the glowing red lotus capsule floating on the water to claim the Red Wax Seal and Drumstick."
        ]
      };
    }
    if (!state.collected.paperLotus && !state.placed.paperLotus) {
      return {
        key: "lotus",
        tiers: [
          "Nudge: One folded paper offering is hidden backstage among the carved wooden puppets.",
          "Room: Visit the Puppet Rack (left) and look closely behind the crimson Phoenix puppet.",
          "Solution: Click the glowing folded Paper Lotus tucked behind the Phoenix puppet's tail on the right side of the rack."
        ]
      };
    }
    if (!state.puzzles.offeringSolved) {
      return {
        key: "offering",
        tiers: [
          "Nudge: The patron spirit's altar awaits three offerings before the incense will reveal its shadow-play.",
          "Room: Go to the Ancestral Offering Table (back). Place the Wooden Tễu Head, Red Wax Seal, and Paper Lotus on their matching glyphs, then light the incense.",
          "Solution: Equip & place Tễu Head (left glyph), Red Wax Seal (center glyph), Paper Lotus (right glyph), then click the green ceramic Incense Burner."
        ]
      };
    }
    if (!state.puzzles.drumsSolved) {
      return {
        key: "drums",
        tiers: [
          "Nudge: The spirit's shadow-play reveals a four-beat rhythm for the stage percussion.",
          "Room: Go to the Musician's Alcove, open the stage instruments, and strike them in the exact 4-beat order with your Drumstick.",
          "Solution: Strike in order: 1. Trống Lớn (Large Drum) → 2. Mõ (Wooden Clapper) → 3. Trống Nhỏ (Small Drum) → 4. Chiêng (Bronze Gong)."
        ]
      };
    }
    if (!state.collected.ironKey) {
      return {
        key: "chest",
        tiers: [
          "Nudge: The four-beat call unlocked something backstage.",
          "Room: Go to the Puppet Rack and inspect the red lacquer prop chest below the puppets.",
          "Solution: Click the unlatched red lacquer chest to take the Ornate Iron Trapdoor Key."
        ]
      };
    }
    return {
      key: "trapdoor",
      tiers: [
        "Nudge: One final iron lock seals the floorboards beneath the altar.",
        "Room: Go to the Ancestral Offering Table and use the Ornate Iron Key on the stage trapdoor.",
        "Solution: Equip the Ornate Iron Key in your inventory bar and click the wooden trapdoor in the floorboards."
      ]
    };
  }

  // =========================================================================
  // MONETIZATION / PERSISTENCE / MOBILE PORTRAIT EXTENSIONS
  // =========================================================================
  const CG = window.CGBridge;
  const SAVE_KEY = "paperTheatre_save_v2";
  const $ = (id) => document.getElementById(id);
  const UI = {
    mTop: $("mTop"), mBottom: $("mBottom"), mRoomName: $("mRoomName"), mDots: $("mDots"),
    mHintBtn: $("mHintBtn"), mMuteBtn: $("mMuteBtn"), mFsBtn: $("mFsBtn"),
    mPrev: $("mPrev"), mNext: $("mNext"), mCaption: $("mCaption"), mInv: $("mInv"),
    panL: $("panL"), panR: $("panR"), panHint: $("panHint"),
    hintModal: $("hintModal"), hintT1: $("hintT1"), hintT2: $("hintT2"), hintT3: $("hintT3"),
    hintOut: $("hintOut"), hintClose: $("hintClose"),
    actHub: $("actHubModal")
  };
  let ACTS = null;

  let hintOpen = false;
  let adPaused = false;
  let frozenNow = 0;
  let hasSave = false;
  let bestTime = 0;
  let lastSaveAt = 0;

  // ---------- localStorage (try/catch safe) ----------
  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      return o && typeof o === "object" ? o : null;
    } catch (e) { return null; }
  }
  function writeSave(o) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); return true; } catch (e) { return false; }
  }
  function refreshSaveInfo() {
    const o = readSave();
    bestTime = o && typeof o.bestTime === "number" ? o.bestTime : 0;
    hasSave = !!(o && o.progress && o.progress.mode === "play" && (!o.progress.act || o.progress.act === 1));
    if (ACTS && ACTS.hasAnySave()) hasSave = true;
  }
  function getElapsed() {
    if (state.mode !== "play") return state.elapsedBase || 0;
    return (state.elapsedBase || 0) + Math.max(0, nowSec - state.startTime);
  }
  function saveProgress() {
    const prev = readSave() || {};
    const o = { v: 2, bestTime: Math.max(bestTime, prev.bestTime || 0), progress: null };
    if (state.mode === "play") {
      o.progress = {
        act: state.act || 1,
        mode: "play",
        roomIdx: state.roomIdx,
        panelOrder: state.panelOrder.slice(),
        waterLevel: state.waterLevel,
        sluiceAttached: state.sluiceAttached,
        inventory: state.inventory.slice(),
        equipped: state.equipped,
        collected: Object.assign({}, state.collected),
        placed: Object.assign({}, state.placed),
        puzzles: Object.assign({}, state.puzzles),
        hintsUsed: state.hintsUsed,
        hintUnlock: Object.assign({}, state.hintUnlock || {}),
        elapsed: getElapsed()
      };
    }
    writeSave(o);
    refreshSaveInfo();
    if (ACTS) ACTS.onSaveProgress();
  }
  function clearProgressKeepBest() {
    const prev = readSave() || {};
    writeSave({ v: 2, bestTime: Math.max(bestTime, prev.bestTime || 0), progress: null });
    refreshSaveInfo();
  }
  function restoreProgress() {
    const o = readSave();
    if (!o || !o.progress) return false;
    const p = o.progress;
    if (p.act && p.act !== 1) return false;
    const s = createInitialState();
    s.act = 1;
    s.mode = "play";
    s.roomIdx = Math.max(0, Math.min(ROOMS.length - 1, p.roomIdx | 0));
    if (Array.isArray(p.panelOrder) && p.panelOrder.length === 4) s.panelOrder = p.panelOrder.slice();
    s.waterLevel = Math.max(0, Math.min(3, p.waterLevel | 0));
    s.sluiceAttached = !!p.sluiceAttached;
    s.anim.targetSluiceAngle = s.waterLevel * Math.PI * 0.65;
    s.anim.sluiceAngle = s.anim.targetSluiceAngle;
    if (Array.isArray(p.inventory)) s.inventory = p.inventory.filter((id) => ITEM_META[id]);
    s.equipped = p.equipped && s.inventory.includes(p.equipped) ? p.equipped : null;
    Object.assign(s.collected, p.collected || {});
    Object.assign(s.placed, p.placed || {});
    Object.assign(s.puzzles, p.puzzles || {});
    s.hintsUsed = p.hintsUsed | 0;
    s.hintUnlock = Object.assign({}, p.hintUnlock || {});
    s.elapsedBase = Math.max(0, +p.elapsed || 0);
    s.startTime = nowSec;
    state = s;
    return true;
  }

  // ---------- Layout: portrait detection + canvas sizing ----------
  const view = { portrait: false, dpr: 1, cssW: 1280, cssH: 720, scale: 1, visW: 1280, panX: 0, panTarget: 0, full: false };
  const panMemory = {};

  function isPortraitViewport() {
    return window.innerWidth < window.innerHeight;
  }

  function applyLayout() {
    const portrait = isPortraitViewport();
    const playing = state.mode === "play";
    document.body.classList.toggle("portrait", portrait);
    document.body.classList.toggle("playing", portrait && playing && !state.overlay);
    document.body.classList.toggle("touch", isTouchDevice());
    if (!playing) { UI.panL.classList.remove("show"); UI.panR.classList.remove("show"); UI.panHint.classList.remove("show"); }
    view.portrait = portrait;
    view.dpr = Math.min(3, window.devicePixelRatio || 1);
    requestAnimationFrame(() => {
      let cw, ch;
      if (portrait) {
        const r = canvas.parentElement.getBoundingClientRect();
        cw = Math.max(1, r.width); ch = Math.max(1, r.height);
      } else {
        cw = 1280; ch = 720;
        canvas.style.width = ""; canvas.style.height = "";
      }
      view.cssW = cw; view.cssH = ch;
      const bw = Math.round(cw * view.dpr), bh = Math.round(ch * view.dpr);
      if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
      if (portrait && playing) {
        // Fill stage height with the 720-tall scene; crop horizontally and allow panning
        view.scale = ch / 720;
        view.visW = Math.min(1280, cw / view.scale);
        if (view.visW >= 1279) { // stage wider than scene: fit width instead
          view.scale = cw / 1280; view.visW = 1280;
        }
        const mem = panMemory[curRooms()[state.roomIdx].id];
        view.panTarget = mem !== undefined ? mem : (1280 - view.visW) / 2;
        clampPan();
        view.panX = view.panTarget;
      }
      syncMobileUI(true);
    });
  }
  function clampPan() {
    const maxPan = Math.max(0, 1280 - view.visW);
    view.panTarget = Math.max(0, Math.min(maxPan, view.panTarget));
  }

  // Round 2: short mobile-portrait room titles (all 12 rooms)
  const ROOM_SHORT = {
    stage: "Water Pavilion",
    alcove: "Musician's Alcove",
    altar: "Offering Table",
    rack: "Puppet Rack",
    a2_bench: "Carver's Bench",
    a2_loft: "Lacquer Loft",
    a2_bamboo: "Bamboo Storage",
    a2_backroom: "Shadow Backroom",
    a3_pier: "Lotus Pier",
    a3_boat: "Lantern Boat",
    a3_shrine: "Floating Shrine",
    a3_grand: "Grand River Stage"
  };
  function fitMobileRoomName() {
    const el = UI.mRoomName;
    if (!el) return;
    el.style.fontSize = "";
    let px = 12;
    while (el.scrollWidth > el.clientWidth && px > 9) { px -= 0.5; el.style.fontSize = px + "px"; }
  }

  // ---------- Mobile bottom UI sync ----------
  let lastInvSig = "";
  let panHintUntil = 0;
  function syncMobileUI(force) {
    if (!view.portrait) return;
    if (state.mode !== "play") return;
    // Round 2: concise mobile room title that never truncates (full name kept as tooltip/aria)
    const roomDef = curRooms()[state.roomIdx];
    const actNum = state.act || 1;
    const shortName = ROOM_SHORT[roomDef.id] || roomDef.name.replace(/^The\s+/i, "");
    UI.mRoomName.textContent = ["", "I", "II", "III"][actNum] + " · " + shortName;
    UI.mRoomName.title = ("ACT " + ["", "I", "II", "III"][actNum] + " · " + roomDef.name).toUpperCase();
    fitMobileRoomName();
    Array.from(UI.mDots.children).forEach((d, i) => d.classList.toggle("on", i === state.roomIdx));
    UI.mMuteBtn.textContent = SFX.muted ? "OFF" : "ON";
    UI.mMuteBtn.setAttribute("aria-label", SFX.muted ? "Unmute" : "Mute");

    // caption
    let txt = "", cls = "";
    if (state.caption.until > nowSec && state.caption.text) { txt = state.caption.text; }
    else { txt = "Tap an object to inspect it · drag the stage to look around"; cls = "idle"; }
    if (UI.mCaption.textContent !== txt) UI.mCaption.textContent = txt;
    UI.mCaption.className = cls;

    // inventory
    const sig = state.inventory.join(",") + "|" + state.equipped;
    if (force || sig !== lastInvSig) {
      lastInvSig = sig;
      UI.mInv.innerHTML = "";
      for (let i = 0; i < 6; i++) {
        const itemId = state.inventory[i];
        const slot = document.createElement("div");
        slot.className = "mSlot" + (itemId && state.equipped === itemId ? " eq" : "");
        if (itemId) {
          const c = document.createElement("canvas");
          c.width = 80; c.height = 80;
          const g = c.getContext("2d");
          g.scale(2, 2);
          A.drawItemIcon(g, itemId, 20, 20, 17);
          slot.appendChild(c);
          const lab = document.createElement("span");
          lab.textContent = ITEM_META[itemId].name.replace(" (Dùi Trống)", "").replace("Wooden ", "").replace("Ornate ", "");
          slot.appendChild(lab);
          slot.dataset.item = itemId;
          slot.setAttribute("role", "button");
          slot.setAttribute("aria-label", ITEM_META[itemId].name);
        }
        UI.mInv.appendChild(slot);
      }
    }

    // pan arrows
    const canPan = !state.overlay && view.visW < 1279;
    const maxPan = Math.max(0, 1280 - view.visW);
    UI.panL.classList.toggle("show", canPan && view.panX > 4);
    UI.panR.classList.toggle("show", canPan && view.panX < maxPan - 4);
    UI.panHint.classList.toggle("show", canPan && nowSec < panHintUntil);
  }

  // ---------- Hints (Tier 1 free, Tier 2/3 rewarded) ----------
  function unlockedTier(stepKey) {
    state.hintUnlock = state.hintUnlock || {};
    return state.hintUnlock[stepKey] || 0;
  }
  function refreshHintModal() {
    const step = getCurrentHintStep();
    const un = unlockedTier(step.key);
    const rows = [UI.hintT1, UI.hintT2, UI.hintT3];
    rows.forEach((row, i) => {
      const tier = i + 1;
      row.classList.toggle("done", un >= tier);
      row.classList.toggle("locked", tier > 1 && un < tier - 1);
      const tag = row.querySelector(".tag");
      if (un >= tier) tag.textContent = "REVEALED";
      else tag.textContent = tier === 1 ? "FREE" : "▶ AD";
    });
    if (state.hintState.stepKey === step.key && state.hintState.tier > 0 && un >= state.hintState.tier) {
      const names = ["", "TIER 1 · GENTLE NUDGE", "TIER 2 · ROOM CLUE", "TIER 3 · SOLUTION"];
      UI.hintOut.innerHTML = "";
      const l = document.createElement("span"); l.className = "tierLbl"; l.textContent = names[state.hintState.tier];
      UI.hintOut.appendChild(l);
      UI.hintOut.appendChild(document.createTextNode(adaptCopy(step.tiers[state.hintState.tier - 1])));
    } else if (!UI.hintOut.dataset.msg) {
      UI.hintOut.innerHTML = '<span class="tierLbl">NO HINT REVEALED YET</span>Choose a hint above. The gentle nudge is always free.';
    }
  }
  function openHintModal() {
    if (state.mode !== "play") return;
    hintOpen = true;
    UI.hintOut.dataset.msg = "";
    refreshHintModal();
    UI.hintModal.classList.add("show");
  }
  function closeHintModal() {
    hintOpen = false;
    UI.hintModal.classList.remove("show");
  }
  function revealHint(tier) {
    const step = getCurrentHintStep();
    state.hintUnlock = state.hintUnlock || {};
    state.hintUnlock[step.key] = Math.max(state.hintUnlock[step.key] || 0, tier);
    state.hintState = { stepKey: step.key, tier, text: adaptCopy(step.tiers[tier - 1]), until: nowSec + 12 };
    state.hintsUsed++;
    UI.hintOut.dataset.msg = "";
    SFX.playPluck(440, 0.7, 0.14);
    refreshHintModal();
    saveProgress();
  }
  function requestHintTier(tier) {
    if (adPaused || (CG && CG.adActive)) return;
    const step = getCurrentHintStep();
    const un = unlockedTier(step.key);
    if (un >= tier) { // already unlocked: re-show for free
      state.hintState = { stepKey: step.key, tier, text: step.tiers[tier - 1], until: nowSec + 12 };
      refreshHintModal();
      return;
    }
    if (tier > 1 && un < tier - 1) return; // must unlock previous tier first
    if (tier === 1) { revealHint(1); return; }
    const reqKey = step.key;
    UI.hintOut.dataset.msg = "1";
    UI.hintOut.innerHTML = '<span class="tierLbl">LOADING REWARDED AD…</span>Your hint unlocks when the ad finishes.';
    CG.requestRewardedAd(
      () => {
        UI.hintOut.dataset.msg = "";
        const cur = getCurrentHintStep();
        if (cur.key === reqKey) revealHint(tier);
        else refreshHintModal();
      },
      () => {
        UI.hintOut.dataset.msg = "1";
        UI.hintOut.innerHTML = '<span class="tierLbl">AD NOT AVAILABLE</span>No reward was granted. Please try again in a moment.';
        refreshHintModalKeepMsg();
      }
    );
  }
  function refreshHintModalKeepMsg() {
    const step = getCurrentHintStep();
    const un = unlockedTier(step.key);
    [UI.hintT1, UI.hintT2, UI.hintT3].forEach((row, i) => {
      row.classList.toggle("done", un >= i + 1);
      row.classList.toggle("locked", i + 1 > 1 && un < i);
    });
  }

  // ---------- Mute persistence (Round 4, try/catch guarded) ----------
  const MUTE_KEY = "paperTheatre.muted.v1";
  function saveMutePref(m) {
    try { localStorage.setItem(MUTE_KEY, m ? "1" : "0"); } catch (e) {}
  }
  function restoreMutePref() {
    try {
      const v = localStorage.getItem(MUTE_KEY);
      if (v === "1") SFX.setMuted(true);
      else if (v === "0") SFX.setMuted(false);
    } catch (e) {}
    syncMuteButtons();
  }
  function syncMuteButtons() {
    try {
      if (UI.mMuteBtn) {
        UI.mMuteBtn.textContent = SFX.muted ? "OFF" : "ON";
        UI.mMuteBtn.setAttribute("aria-label", SFX.muted ? "Unmute" : "Mute");
      }
    } catch (e) {}
  }

  function toggleMuteUI() {
    SFX.init();
    SFX.toggleMute();
    saveMutePref(SFX.muted);
    syncMuteButtons();
    syncMobileUI(true);
  }

  function startNewPerformance(captionText) {
    state = createInitialState();
    state.act = 1;
    state.mode = "play";
    state.startTime = nowSec;
    state.elapsedBase = 0;
    SFX.playUnlockChime();
    showCaption(captionText, 5.5);
    CG.gameplayStart();
    saveProgress();
    panHintUntil = nowSec + 5;
    applyLayout();
  }

  function continuePerformance() {
    if (ACTS) {
      const n = ACTS.continueAct();
      if (n) { ACTS.beginAct(n, false, "Welcome back to the Paper Theatre. The performance resumes where you left it."); return; }
    }
    if (!restoreProgress()) { startNewPerformance("The pavilion water is still. Reorder the legend to wake the frozen stage."); return; }
    SFX.playUnlockChime();
    showCaption("Welcome back to the pavilion. The performance resumes where you left it.", 4.5);
    CG.gameplayStart();
    panHintUntil = nowSec + 5;
    applyLayout();
  }

  function fmtTime(secs) {
    secs = Math.floor(secs || 0);
    return String(Math.floor(secs / 60)).padStart(2, "0") + ":" + String(secs % 60).padStart(2, "0");
  }

  function triggerHint() {
    const step = getCurrentHintStep();
    if (state.hintState.stepKey !== step.key) {
      state.hintState = { stepKey: step.key, tier: 1, text: step.tiers[0], until: nowSec + 8.5 };
    } else {
      const nextTier = Math.min(3, state.hintState.tier + 1);
      state.hintState = { stepKey: step.key, tier: nextTier, text: step.tiers[nextTier - 1], until: nowSec + 9.5 };
    }
    state.hintsUsed++;
    SFX.playPluck(440, 0.7, 0.14);
  }

  // =========================================================================
  // HOTSPOT DEFINITIONS PER SCENE (unified for click + hover cursor)
  // =========================================================================
  function getSceneHotspots() {
    if (ACTS && ACTS.isHubOpen()) return [];
    if (state.mode === "title") {
      const tb = titleButtons().map((b) => Object.assign({}, b));
      if (ACTS) tb.push(ACTS.titleActsButton(view, tb));
      return tb;
    }
    if (state.mode === "finale") {
      return [finaleButton()];
    }
    if (ACTS && (state.mode === "actend" || state.mode === "grandfinale")) {
      return ACTS.endButtons(state, view);
    }
    if (view.portrait && state.overlay) {
      if (ACTS && ACTS.isActOverlay(state.overlay)) return actOverlayPortraitHotspots();
      return portraitOverlayHotspots();
    }

    const act = state.act || 1;
    // Top HUD & Navigation arrows (always active when no overlay)
    const hud = [
      { id: "acts_btn", x: 884, y: 16, w: 132, h: 36, label: "Select Act" },
      { id: "hint_btn", x: 1030, y: 16, w: 128, h: 36, label: "Hint" },
      { id: "mute_btn", x: 1170, y: 16, w: 90, h: 36, label: SFX.muted ? "Unmute" : "Mute" }
    ];

    if (state.overlay && ACTS && ACTS.isActOverlay(state.overlay)) {
      const ov = [];
      if (act === 2) ACTS.act2Hotspots(state, curRooms()[state.roomIdx].id, ov);
      else ACTS.act3Hotspots(state, curRooms()[state.roomIdx].id, ov);
      return [...ov, ...hud];
    }
    if (state.overlay) {
      const ov = [];
      if (state.overlay === "panels") {
        ov.push({ id: "close_overlay", x: 1090, y: 92, w: 46, h: 46, label: "Close" });
        for (let i = 0; i < 4; i++) {
          ov.push({ id: `panel_${i}`, x: 200 + i * 230, y: 205, w: 190, h: 276, label: "Swap Panel" });
        }
      } else if (state.overlay === "scroll") {
        ov.push({ id: "close_overlay", x: 984, y: 66, w: 46, h: 46, label: "Close" });
      } else if (state.overlay === "drums") {
        ov.push({ id: "close_overlay", x: 1090, y: 92, w: 46, h: 46, label: "Close" });
        const xs = [
          ["drum_trongLon", 280, "Strike Trống Lớn"],
          ["drum_mo", 520, "Strike Mõ"],
          ["drum_trongNho", 760, "Strike Trống Nhỏ"],
          ["drum_chieng", 1000, "Strike Chiêng"]
        ];
        xs.forEach(([id, cx, label]) => {
          ov.push({ id, x: cx - 84, y: 262, w: 168, h: 168, label });
        });
        if (state.puzzles.offeringSolved && !state.puzzles.drumsSolved) {
          ov.push({ id: "replay_rhythm", x: 515, y: 546, w: 250, h: 36, label: "Hear Spirit's Rhythm" });
        }
      }
      return [...ov, ...hud];
    }

    // Inventory bar slots (bottom y: 636..712)
    const invSpots = [];
    const slotW = 86, gap = 12;
    const totalW = 6 * slotW + 5 * gap;
    const startX = (1280 - totalW) * 0.5;
    state.inventory.forEach((itemId, idx) => {
      invSpots.push({
        id: `inv_${itemId}`,
        x: startX + idx * (slotW + gap),
        y: 640,
        w: slotW,
        h: 68,
        label: ITEM_META[itemId].name
      });
    });

    const nav = [
      { id: "nav_left", x: 16, y: 295, w: 54, h: 100, label: "Turn Left" },
      { id: "nav_right", x: 1210, y: 295, w: 54, h: 100, label: "Turn Right" }
    ];

    const room = curRooms()[state.roomIdx].id;
    const spots = [];
    if (act === 2) ACTS.act2Hotspots(state, room, spots);
    else if (act === 3) ACTS.act3Hotspots(state, room, spots);
    else if (room === "stage") {
      if (!state.puzzles.panelsSolved) {
        spots.push({ id: "stage_panels", x: 332, y: 218, w: 616, h: 185, label: "Inspect Folk-Tale Panels" });
      } else {
        if (!state.collected.teuHead) {
          spots.push({ id: "pickup_teuHead", x: 486, y: 392, w: 68, h: 64, label: "Take Wooden Tễu Head" });
        }
        if (!state.collected.sluiceCrank) {
          spots.push({ id: "pickup_sluiceCrank", x: 716, y: 396, w: 68, h: 64, label: "Take Brass Sluice Crank" });
        }
      }
      if (state.waterLevel >= 3 && !state.puzzles.capsuleOpened) {
        spots.push({ id: "stage_capsule", x: 760, y: 492, w: 112, h: 96, label: "Open Lacquered Lotus Capsule" });
      } else if (!state.puzzles.capsuleOpened) {
        spots.push({ id: "stage_submerged", x: 760, y: 505, w: 112, h: 88, label: "Inspect Submerged Brass Latch" });
      }
    } else if (room === "rack") {
      spots.push({ id: "rack_note", x: 92, y: 218, w: 118, h: 150, label: "Read 1971 Troupe Log" });
      spots.push({ id: "rack_teu", x: 375, y: 175, w: 94, h: 215, label: "Inspect Chú Tễu Puppet" });
      if (!state.collected.paperLotus) {
        spots.push({ id: "pickup_paperLotus", x: 985, y: 304, w: 72, h: 72, label: "Take Folded Paper Lotus" });
      }
      spots.push({
        id: "rack_chest",
        x: 465,
        y: 444,
        w: 290,
        h: 145,
        label: state.puzzles.drumsSolved ? (state.collected.ironKey ? "Open Prop Chest" : "Take Ornate Iron Key") : "Inspect Red Lacquer Prop Chest"
      });
    } else if (room === "alcove") {
      spots.push({ id: "alcove_scroll", x: 676, y: 92, w: 228, h: 238, label: "Read Folk-Story Scroll" });
      spots.push({ id: "alcove_sluice", x: 160, y: 385, w: 172, h: 168, label: state.sluiceAttached ? "Turn Brass Sluice Valve" : "Inspect Sluice Valve" });
      spots.push({ id: "alcove_drums", x: 475, y: 350, w: 575, h: 205, label: "Play Stage Percussion" });
    } else if (room === "altar") {
      spots.push({ id: "altar_incense", x: 596, y: 214, w: 88, h: 98, label: "Ceramic Incense Burner" });
      spots.push({ id: "altar_slot_teuHead", x: 390, y: 290, w: 96, h: 58, label: "Mask Glyph" });
      spots.push({ id: "altar_slot_waxSeal", x: 592, y: 296, w: 96, h: 58, label: "Seal Glyph" });
      spots.push({ id: "altar_slot_paperLotus", x: 794, y: 290, w: 96, h: 58, label: "Lotus Glyph" });
      spots.push({ id: "altar_trapdoor", x: 472, y: 492, w: 336, h: 118, label: "Locked Stage Trapdoor" });
    }

    if (view.portrait) return spots;
    return [...spots, ...nav, ...invSpots, ...hud];
  }

  function actOverlayPortraitHotspots() {
    if (ACTS.portraitHotspots) return ACTS.portraitHotspots(state, view);
    const ov = [];
    const act = state.act || 1;
    if (act === 2) ACTS.act2Hotspots(state, curRooms()[state.roomIdx].id, ov);
    else ACTS.act3Hotspots(state, curRooms()[state.roomIdx].id, ov);
    return ov.map((o) => Object.assign({ desktopSpace: true }, o));
  }

  function hitTest(x, y) {
    const spots = getSceneHotspots();
    let dx = x, dy = y;
    if (view.portrait && state.overlay && ACTS && ACTS.isActOverlay(state.overlay) && spots.length && spots[0].desktopSpace) {
      const d = ACTS.portraitToDesktop(x, y, view);
      dx = d.x; dy = d.y;
    }
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      // enlarge the small desktop close button for fingers
      const pad = s.desktopSpace && s.id === "close_overlay" ? 14 : 0;
      if (dx >= s.x - pad && dx <= s.x + s.w + pad && dy >= s.y - pad && dy <= s.y + s.h + pad) return s;
    }
    return null;
  }

  // =========================================================================
  // INTERACTION HANDLER
  // =========================================================================
  function handleAction(id) {
    SFX.init();

    if (adPaused || hintOpen) return;
    if (ACTS && ACTS.isHubOpen()) return;
    if (ACTS && ACTS.handleAction(id)) return;
    if (id === "start_btn" || id === "new_btn") {
      startNewPerformance("The pavilion water is still. Reorder the legend to wake the frozen stage.");
      return;
    }
    if (id === "continue_btn") {
      continuePerformance();
      return;
    }
    if (id === "replay_btn") {
      // Midgame ad on replay, then restart
      const fa = state.finaleAct || 1;
      CG.requestMidgameAd(() => {
        if (ACTS && fa !== 1) { ACTS.beginAct(fa, true, "The lanterns rekindle. Once more, from the beginning of Act " + fa + "."); return; }
        startNewPerformance("The lanterns rekindle. Once more, from the beginning.");
      });
      return;
    }
    if (id === "hint_btn") {
      openHintModal();
      return;
    }
    if (id === "mute_btn") {
      toggleMuteUI();
      return;
    }
    if (id === "nav_left") {
      switchRoom(-1);
      return;
    }
    if (id === "nav_right") {
      switchRoom(1);
      return;
    }
    if (id === "close_overlay") {
      state.overlay = null;
      state.selectedPanelIdx = -1;
      SFX.playPaperRustle();
      return;
    }

    // Inventory click (equip / unequip)
    if (id.startsWith("inv_")) {
      const itemId = id.slice(4);
      state.equipped = state.equipped === itemId ? null : itemId;
      SFX.playWoodClick();
      if (state.equipped) {
        showCaption(`Equipped: ${ITEM_META[itemId].name} — ${ITEM_META[itemId].desc}`, 3.5);
      }
      return;
    }

    // PUZZLE 1: FOLK-TALE PANELS
    if (id === "stage_panels") {
      state.overlay = "panels";
      SFX.playPaperRustle();
      return;
    }
    if (id.startsWith("panel_")) {
      const idx = parseInt(id.slice(6), 10);
      if (state.puzzles.panelsSolved) return;
      if (state.selectedPanelIdx === -1) {
        state.selectedPanelIdx = idx;
        SFX.playWoodClick();
      } else if (state.selectedPanelIdx === idx) {
        state.selectedPanelIdx = -1;
        SFX.playWoodClick();
      } else {
        const tmp = state.panelOrder[state.selectedPanelIdx];
        state.panelOrder[state.selectedPanelIdx] = state.panelOrder[idx];
        state.panelOrder[idx] = tmp;
        state.selectedPanelIdx = -1;
        SFX.playPaperRustle();

        // Check true chronological order: Boy -> Flood -> Dragon -> Lantern
        const target = ["boy", "flood", "dragon", "lantern"];
        if (state.panelOrder.every((p, i) => p === target[i])) {
          state.puzzles.panelsSolved = true;
          SFX.playUnlockChime();
          showCaption("The legend aligns! The bamboo curtain parts, dropping two objects onto the stage ledge.", 5.5);
          setTimeout(() => {
            if (state.overlay === "panels") state.overlay = null;
          }, 650);
        }
      }
      return;
    }

    if (id === "pickup_teuHead") {
      addItem("teuHead");
      showCaption("Collected Carved Wooden Tễu Head. His smiling face was missing backstage.", 4.5);
      return;
    }
    if (id === "pickup_sluiceCrank") {
      addItem("sluiceCrank");
      showCaption("Collected Brass Sluice Crank. It should fit a water-wheel valve.", 4.5);
      return;
    }
    if (id === "stage_submerged") {
      showCaption("A lacquered capsule is wedged beneath the murky water. Raising the basin water might float it free.", 4.8);
      SFX.playWoodClick();
      return;
    }
    if (id === "stage_capsule") {
      state.puzzles.capsuleOpened = true;
      addItem("waxSeal");
      addItem("drumstick");
      SFX.playUnlockChime();
      showCaption("You unseal the Lacquered Lotus Capsule—inside lie the Red Wax Seal and a Drumstick (Dùi Trống)!", 5.5);
      return;
    }

    // SCENE 1: PUPPET RACK
    if (id === "rack_note") {
      SFX.playPaperRustle();
      showCaption("1971 Troupe Log: 'When the flood came, we sealed our boat beneath the altar floorboards and froze the final show.'", 6.2);
      return;
    }
    if (id === "rack_teu") {
      SFX.playWoodClick();
      showCaption("Chú Tễu stands headless on the bamboo rack. His carved head belongs to the spirit's offering.", 4.6);
      return;
    }
    if (id === "pickup_paperLotus") {
      addItem("paperLotus");
      showCaption("Found a folded Paper Lotus tucked behind the Phoenix puppet's golden plumes!", 4.6);
      return;
    }
    if (id === "rack_chest") {
      if (!state.puzzles.drumsSolved) {
        SFX.playError();
        showCaption("The Red Lacquer Prop Chest is sealed by four percussion glyphs. Play the spirit's rhythm in the Alcove.", 5.0);
      } else if (!state.collected.ironKey) {
        addItem("ironKey");
        SFX.playUnlockChime();
        showCaption("Inside the unlatched prop chest rests the heavy Ornate Iron Trapdoor Key!", 5.0);
      } else {
        showCaption("The red lacquer chest is now empty.", 3.0);
      }
      return;
    }

    // SCENE 2: MUSICIAN'S ALCOVE
    if (id === "alcove_scroll") {
      state.overlay = "scroll";
      SFX.playPaperRustle();
      return;
    }
    if (id === "alcove_sluice") {
      if (!state.sluiceAttached) {
        if (state.equipped === "sluiceCrank") {
          consumeItem("sluiceCrank");
          state.sluiceAttached = true;
          SFX.playWoodClick();
          showCaption("You fit the Brass Sluice Crank into the valve! Turn it 3 times to raise the pavilion basin.", 4.8);
        } else {
          SFX.playError();
          showCaption("A brass water-wheel sluice valve—its crank handle is missing.", 4.2);
        }
      } else if (state.waterLevel < 3) {
        state.waterLevel++;
        state.anim.targetSluiceAngle += Math.PI * 0.65;
        SFX.playWaterTurn();
        if (state.waterLevel === 3) {
          SFX.playUnlockChime();
          showCaption("The basin water swells to the brim! Something has floated to the surface on the Water Pavilion Stage.", 5.5);
        } else {
          showCaption(`Water rushes through the stone sluice (${state.waterLevel}/3)...`, 3.2);
        }
      } else {
        showCaption("The basin water is fully raised (3/3).", 3.0);
      }
      return;
    }
    if (id === "alcove_drums") {
      state.overlay = "drums";
      SFX.playPaperRustle();
      return;
    }
    if (id === "replay_rhythm") {
      S.DRUM_SEQUENCE.forEach((inst, idx) => {
        setTimeout(() => {
          SFX.playInstrument(inst);
          state.anim.lastHit[inst] = nowSec;
        }, idx * 460);
      });
      return;
    }
    if (id.startsWith("drum_")) {
      const inst = id.slice(5);
      if (!state.collected.drumstick) {
        SFX.playError();
        showCaption("You need the Drumstick (Dùi Trống) to strike the stage percussion.", 4.2);
        return;
      }
      SFX.playInstrument(inst);
      state.anim.lastHit[inst] = nowSec;
      if (state.puzzles.drumsSolved) return;

      state.drumInput.push(inst);
      const step = state.drumInput.length - 1;
      if (state.drumInput[step] !== S.DRUM_SEQUENCE[step]) {
        // Wrong beat — gentle reset after a short beat
        state.drumInput = [];
        setTimeout(() => SFX.playError(), 180);
        showCaption("The rhythm falters. Listen to the spirit's four-beat shadow-play and try again.", 4.2);
      } else if (state.drumInput.length === 4) {
        state.puzzles.drumsSolved = true;
        setTimeout(() => {
          SFX.playUnlockChime();
          showCaption("A distant brass latch clicks open backstage! The Red Lacquer Prop Chest is unlocked.", 5.5);
          if (state.overlay === "drums") state.overlay = null;
        }, 520);
      }
      return;
    }

    // SCENE 3: ANCESTRAL OFFERING TABLE & TRAPDOOR
    if (id.startsWith("altar_slot_")) {
      const need = id.slice(11);
      if (state.placed[need]) {
        showCaption(`${ITEM_META[need].name} rests peacefully on its glyph.`, 3.0);
        return;
      }
      if (state.equipped === need) {
        consumeItem(need);
        state.placed[need] = true;
        SFX.playWoodClick();
        const allPlaced = state.placed.teuHead && state.placed.waxSeal && state.placed.paperLotus;
        if (allPlaced) {
          showCaption("All three offerings are in place! Now click the ceramic Incense Burner to light the joss sticks.", 5.2);
        } else {
          showCaption(`Placed ${ITEM_META[need].name} onto the altar glyph.`, 3.6);
        }
      } else {
        SFX.playError();
        const glyphNames = { teuHead: "a carved smiling mask", waxSeal: "a vermilion wax stamp", paperLotus: "a folded paper lotus" };
        showCaption(`This recessed lacquer glyph calls for ${glyphNames[need]}.`, 4.0);
      }
      return;
    }
    if (id === "altar_incense") {
      if (state.puzzles.offeringSolved) {
        showCaption("Fragrant smoke curls upward. The spirit's rhythm: Trống Lớn → Mõ → Trống Nhỏ → Chiêng.", 5.2);
        return;
      }
      const allPlaced = state.placed.teuHead && state.placed.waxSeal && state.placed.paperLotus;
      if (!allPlaced) {
        SFX.playError();
        showCaption("Place all three offerings (Wooden Tễu Head, Red Wax Seal, Paper Lotus) on their glyphs before lighting the incense.", 4.8);
      } else {
        state.puzzles.offeringSolved = true;
        SFX.playIncenseLight();
        showCaption("Incense smoke awakens the patron spirit! A ghostly shadow-play reveals the 4-beat Drum Rhythm!", 6.0);
      }
      return;
    }
    if (id === "altar_trapdoor") {
      if (state.equipped === "ironKey") {
        consumeItem("ironKey");
        state.puzzles.trapdoorOpened = true;
        if (ACTS) { ACTS.reachActFinale(1); return; }
        state.mode = "finale";
        state.completedSeconds = Math.max(1, nowSec - state.startTime);
        state.finaleStartTime = nowSec;
        SFX.playTrapdoorOpen();
      } else {
        SFX.playError();
        showCaption("The heavy stage trapdoor is locked with an ornate iron keyhole.", 4.2);
      }
      return;
    }
  }

  // =========================================================================
  // HUD RENDERING (Top Compass, Hint, Mute, Nav Arrows, Captions, Inventory)
  // =========================================================================
  function renderHUD(ctx) {
    if (state.mode !== "play") return;

    ctx.save();
    // Top-left room title pill & compass dots
    ctx.fillStyle = "rgba(14, 10, 14, 0.78)";
    ctx.strokeStyle = P.ochreDark;
    ctx.lineWidth = 1.5;
    A.roundRect(ctx, 18, 16, 392, 38, 19);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(("ACT " + ["", "I", "II", "III"][state.act || 1] + " · " + curRooms()[state.roomIdx].name).toUpperCase(), 38, 40);

    // 4 room indicator dots
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === state.roomIdx ? P.vermilionBright : "#4a3a36";
      ctx.beginPath();
      ctx.arc(342 + i * 14, 35, i === state.roomIdx ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Acts button
    ctx.fillStyle = "rgba(38, 23, 29, 0.9)";
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 1.6;
    A.roundRect(ctx, 884, 16, 132, 36, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f8d98a";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("🎭 ACTS", 950, 39);

    // Top-right 3-tier Hint button
    ctx.fillStyle = "rgba(110, 32, 24, 0.88)";
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 1.6;
    A.roundRect(ctx, 1030, 16, 128, 36, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff1d0";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`HINT (${state.hintsUsed})`, 1094, 39);

    // Mute button
    ctx.fillStyle = "rgba(22, 16, 18, 0.82)";
    ctx.strokeStyle = P.ochreDark;
    ctx.lineWidth = 1.5;
    A.roundRect(ctx, 1170, 16, 90, 36, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.paperWarm;
    ctx.fillText(SFX.muted ? "SOUND: OFF" : "SOUND: ON", 1215, 39);

    // Left & Right Navigation Arrows (when no overlay open)
    if (!state.overlay) {
      function drawNavArrow(x, y, dir) {
        ctx.save();
        ctx.fillStyle = "rgba(16, 11, 14, 0.72)";
        ctx.strokeStyle = P.ochre;
        ctx.lineWidth = 1.8;
        A.roundRect(ctx, x, y, 54, 100, 12);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = P.ochreBright;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const cx = x + 27, cy = y + 50;
        ctx.beginPath();
        ctx.moveTo(cx + dir * -7, cy - 16);
        ctx.lineTo(cx + dir * 9, cy);
        ctx.lineTo(cx + dir * -7, cy + 16);
        ctx.stroke();
        ctx.restore();
      }
      drawNavArrow(16, 295, -1);
      drawNavArrow(1210, 295, 1);
    }

    // Active Hint Toast (top-center)
    if (state.hintState.until > nowSec && state.hintState.text) {
      ctx.fillStyle = "rgba(24, 14, 16, 0.92)";
      ctx.strokeStyle = P.ochreBright;
      ctx.lineWidth = 2;
      A.roundRect(ctx, 210, 66, 860, 48, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(state.hintState.text, 640, 95);
    }

    // Story Caption Banner (above inventory)
    if (state.caption.until > nowSec && state.caption.text) {
      const fade = Math.min(1, (state.caption.until - nowSec) * 1.8);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = "rgba(12, 8, 12, 0.88)";
      ctx.strokeStyle = P.ochre;
      ctx.lineWidth = 1.5;
      A.roundRect(ctx, 180, 586, 920, 40, 8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.paper;
      ctx.font = "italic 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(state.caption.text, 640, 611);
      ctx.restore();
    }

    // Hover tooltip (subtle golden pill near top of inventory if no caption)
    if (state.pointer.hovering && state.pointer.label && state.caption.until <= nowSec && !state.overlay) {
      // Round 4: cursor-following pill. Bottom edge is always <= 578, safely above the
      // caption bar (y 586..626) and the inventory bar (y 632+). It is placed above the
      // cursor by default and flips below it near the top HUD, and in Act II Room 1 it is
      // kept clear of the blueprint's "(Click to inspect)" line (y ~284..302).
      ctx.font = "bold 13px Georgia, serif";
      const tipW = Math.max(180, Math.ceil(ctx.measureText(state.pointer.label).width + 36));
      const tipH = 28;
      const SAFE_BOTTOM = 578;
      let tipCx = state.pointer.x;
      let tipTop = state.pointer.y - 24 - tipH;
      if (tipTop < 62) tipTop = state.pointer.y + 24;
      const a2bench = (state.act || 1) === 2 && state.roomIdx === 0;
      if (a2bench) {
        const avoid = { x0: 330, y0: 276, x1: 566, y1: 312 };
        const overlapsAvoid = (t) => (tipCx + tipW / 2 > avoid.x0 && tipCx - tipW / 2 < avoid.x1 && t + tipH > avoid.y0 && t < avoid.y1);
        if (overlapsAvoid(tipTop)) {
          const above = avoid.y0 - 6 - tipH;
          tipTop = (above >= 62 && !overlapsAvoid(above)) ? above : avoid.y1 + 6;
        }
      }
      if (tipTop + tipH > SAFE_BOTTOM) tipTop = SAFE_BOTTOM - tipH;
      if (tipTop < 62) tipTop = 62;
      tipCx = Math.max(80 + tipW / 2, Math.min(1200 - tipW / 2, tipCx));
      const tipX = Math.round(tipCx - tipW / 2);
      tipTop = Math.round(tipTop);
      ctx.fillStyle = "rgba(14, 10, 14, 0.84)";
      ctx.strokeStyle = "rgba(241, 200, 120, 0.6)";
      ctx.lineWidth = 1.2;
      A.roundRect(ctx, tipX, tipTop, tipW, tipH, 14);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ochreBright;
      ctx.textAlign = "center";
      ctx.fillText(state.pointer.label, Math.round(tipCx), tipTop + 18);
    }

    // Bottom Inventory Bar
    ctx.fillStyle = "rgba(14, 9, 12, 0.92)";
    ctx.fillRect(0, 632, 1280, 88);
    ctx.strokeStyle = P.ochreDark;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 632); ctx.lineTo(1280, 632); ctx.stroke();

    const slotW = 86, gap = 12;
    const totalW = 6 * slotW + 5 * gap;
    const startX = (1280 - totalW) * 0.5;

    for (let i = 0; i < 6; i++) {
      const sx = startX + i * (slotW + gap);
      const sy = 640;
      const itemId = state.inventory[i];
      const equipped = itemId && state.equipped === itemId;

      if (equipped) {
        // Golden halo around equipped item
        const hg = ctx.createRadialGradient(sx + slotW * 0.5, sy + 34, 8, sx + slotW * 0.5, sy + 34, 54);
        hg.addColorStop(0, "rgba(248, 206, 110, 0.52)");
        hg.addColorStop(1, "rgba(248, 206, 110, 0)");
        ctx.fillStyle = hg;
        ctx.fillRect(sx - 12, sy - 8, slotW + 24, 84);
      }

      ctx.fillStyle = equipped ? "#3a221b" : "#1d1416";
      ctx.strokeStyle = equipped ? P.ochreBright : "#574035";
      ctx.lineWidth = equipped ? 2.6 : 1.5;
      A.roundRect(ctx, sx, sy, slotW, 68, 8);
      ctx.fill(); ctx.stroke();

      if (itemId) {
        A.drawItemIcon(ctx, itemId, sx + slotW * 0.5, sy + 26, 20);
        ctx.fillStyle = equipped ? P.ochreBright : P.paperWarm;
        ctx.font = "bold 9.5px Georgia, serif";
        ctx.textAlign = "center";
        const shortName = ITEM_META[itemId].name.replace(" (Dùi Trống)", "").replace("Wooden ", "").replace("Ornate ", "");
        ctx.fillText(shortName, sx + slotW * 0.5, sy + 59);
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // MAIN RENDER LOOP
  // =========================================================================
  let lastTs = 0;
  let lastMode = state.mode;
  let lastOverlay = state.overlay;
  let completionRecorded = false;

  function drawRoom(px, py) {
    state._touchMode = isTouchDevice();
    state._view = view;
    if (ACTS && (state.act || 1) !== 1) { ACTS.drawRoom(ctx, state, nowSec, px, py); return; }
    const room = ROOMS[state.roomIdx].id;
    if (room === "stage") S.renderStageFront(ctx, state, nowSec, px, py);
    else if (room === "rack") S.renderPuppetRack(ctx, state, nowSec, px, py);
    else if (room === "alcove") S.renderMusicianAlcove(ctx, state, nowSec, px, py);
    else if (room === "altar") S.renderOfferingTable(ctx, state, nowSec, px, py);
  }

  function onFinaleReached() {
    CG.gameplayStop();
    CG.happytime();
    if (ACTS && state.finaleAct) {
      ACTS.markCompleted(state.finaleAct, Math.max(1, Math.floor(state.completedSeconds || 0)));
      clearProgressKeepBest();
      applyLayout();
      return;
    }
    const secs = Math.max(1, Math.floor(state.completedSeconds || 0));
    if (!bestTime || secs < bestTime) bestTime = secs;
    state.bestTimeShown = bestTime;
    clearProgressKeepBest();
    bestTime = Math.min(bestTime || secs, secs);
    applyLayout();
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    const paused = adPaused || hintOpen;
    if (!paused) nowSec += dt;
    if (paused && state.mode === "play") {
      // freeze timers while an ad or the hint sheet is open
      state.startTime += dt;
      if (state.caption.until > 0) state.caption.until += dt;
      if (state.hintState.until > 0) state.hintState.until += dt;
    }

    if (window.PTAssets && !window.PTAssets.ready) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(canvas.width / 1280, canvas.height / 720);
      window.PTAssets.drawLoadingScreen(ctx, nowSec);
      ctx.restore();
      requestAnimationFrame(tick);
      return;
    }
    const isEnd = (m) => m === "finale" || m === "actend" || m === "grandfinale";
    if (isEnd(state.mode) && !isEnd(lastMode)) onFinaleReached();
    if (state.mode !== lastMode && !isEnd(state.mode)) applyLayout();
    state._touchMode = isTouchDevice();
    state._view = view;
    if (state.overlay !== lastOverlay) { lastOverlay = state.overlay; applyLayout(); }
    lastMode = state.mode;

    // Smooth animations
    if (!paused) {
      const targetCurtain = state.puzzles.panelsSolved ? 1 : 0;
      state.anim.curtainOpen += (targetCurtain - state.anim.curtainOpen) * Math.min(1, dt * 3.8);
      state.anim.sluiceAngle += (state.anim.targetSluiceAngle - state.anim.sluiceAngle) * Math.min(1, dt * 6);
      if (state.anim.fadeAlpha > 0) state.anim.fadeAlpha = Math.max(0, state.anim.fadeAlpha - dt * 2.4);
      if (state.anim.transT > 0) state.anim.transT = Math.max(0, state.anim.transT - dt * 3.55); // ~280ms crisp wipe
      // smooth pan
      view.panX += (view.panTarget - view.panX) * Math.min(1, dt * 12);
    }

    // Smoothly damped shadowbox parallax (pointer on desktop, gentle idle breathing sway on touch/portrait)
    const targetPx = view.portrait ? Math.sin(nowSec * 0.55) * 6 : ((state.pointer.x - 640) / 640) * -16;
    const targetPy = view.portrait ? Math.cos(nowSec * 0.42) * 3 : ((state.pointer.y - 360) / 360) * -9;
    state.anim.px = (state.anim.px || 0) + (targetPx - (state.anim.px || 0)) * Math.min(1, dt * 7.5);
    state.anim.py = (state.anim.py || 0) + (targetPy - (state.anim.py || 0)) * Math.min(1, dt * 7.5);
    const px = state.anim.px;
    const py = state.anim.py;

    const dpr = view.dpr || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!view.portrait) {
      ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
      if (state.mode === "title") {
        S.renderTitleScreen(ctx, state, nowSec, px, py);
        if (hasSave) renderTitleDesktopSaved(ctx);
        drawDesktopTitleActs(ctx);
      } else if (ACTS && (state.mode === "actend" || state.mode === "grandfinale")) {
        ACTS.drawEndScreen(ctx, state, nowSec, view);
      } else if (state.mode === "finale") {
        S.renderFinale(ctx, state, nowSec);
        if (bestTime > 0) {
          ctx.save();
          ctx.fillStyle = P.ochreBright;
          ctx.font = "bold 14px Georgia, serif";
          ctx.textAlign = "center";
          ctx.fillText(`BEST TIME: ${fmtTime(bestTime)}`, 1120, 690);
          ctx.restore();
        }
      } else {
        drawRoom(px, py);
        if (state.overlay) {
          if (!(ACTS && ACTS.drawOverlayDesktop(ctx, state, nowSec))) S.renderOverlay(ctx, state, nowSec);
        }
        renderHUD(ctx);
        syncTooltipProbe();
      }
      if (A.updateAndDrawBursts) A.updateAndDrawBursts(ctx, paused ? 0 : dt);
      A.applyPaperOverlay(ctx, 1280, 720, 0.17);
      if (state.anim.transT > 0.01) {
        const p = state.anim.transT;
        const ease = p * p * (3 - 2 * p);
        const dir = state.anim.transDir || 1;
        const cw = 1280 * ease;
        const cx = dir > 0 ? 1280 - cw : 0;
        ctx.save();
        const cg = ctx.createLinearGradient(cx, 0, cx + cw, 0);
        cg.addColorStop(0, "rgba(28, 10, 12, 0.94)");
        cg.addColorStop(0.5, "rgba(96, 24, 20, 0.96)");
        cg.addColorStop(1, "rgba(24, 9, 11, 0.94)");
        ctx.fillStyle = cg;
        ctx.fillRect(cx, 0, cw, 720);
        ctx.fillStyle = "#f1ca78";
        ctx.fillRect(dir > 0 ? cx : cx + cw - 5, 0, 5, 720);
        ctx.restore();
      }
      if (state.anim.fadeAlpha > 0.01) {
        ctx.fillStyle = `rgba(10, 7, 10, ${state.anim.fadeAlpha})`;
        ctx.fillRect(0, 0, 1280, 720);
      }
    } else {
      // ---------- PORTRAIT ----------
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (state.mode === "title") {
        renderTitlePortrait(ctx, nowSec);
        A.applyPaperOverlay(ctx, view.cssW, view.cssH, 0.13);
      } else if (ACTS && (state.mode === "actend" || state.mode === "grandfinale")) {
        ACTS.drawEndScreen(ctx, state, nowSec, view);
        A.applyPaperOverlay(ctx, view.cssW, view.cssH, 0.13);
      } else if (state.mode === "finale") {
        renderFinalePortrait(ctx, nowSec);
        A.applyPaperOverlay(ctx, view.cssW, view.cssH, 0.13);
      } else {
        const sc = view.scale;
        // vertical centring if the stage is wider than the scene
        const drawnH = 720 * sc;
        const oy = Math.max(0, (view.cssH - drawnH) / 2);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, view.cssW, view.cssH);
        ctx.clip();
        ctx.setTransform(dpr * sc, 0, 0, dpr * sc, -view.panX * sc * dpr, oy * dpr);
        drawRoom(px, py);
        if (A.updateAndDrawBursts) A.updateAndDrawBursts(ctx, paused ? 0 : dt);
        A.applyPaperOverlay(ctx, 1280, 720, 0.17);
        if (state.anim.transT > 0.01) {
          const p = state.anim.transT;
          const ease = p * p * (3 - 2 * p);
          const dir = state.anim.transDir || 1;
          const cw = 1280 * ease;
          const cx = dir > 0 ? 1280 - cw : 0;
          ctx.fillStyle = "rgba(86, 22, 18, 0.92)";
          ctx.fillRect(cx, 0, cw, 720);
          ctx.fillStyle = "#f1ca78";
          ctx.fillRect(dir > 0 ? cx : cx + cw - 6, 0, 6, 720);
        }
        if (state.anim.fadeAlpha > 0.01) {
          ctx.fillStyle = `rgba(10, 7, 10, ${state.anim.fadeAlpha})`;
          ctx.fillRect(0, 0, 1280, 720);
        }
        ctx.restore();
        if (state.overlay) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          if (!(ACTS && ACTS.drawOverlayPortrait(ctx, state, nowSec, view))) renderPortraitOverlay(ctx, nowSec);
        }
        syncTooltipProbe();
      }
      syncMobileUI(false);
    }

    // periodic autosave
    if (state.mode === "play" && !paused && nowSec - lastSaveAt > 3) {
      lastSaveAt = nowSec;
      saveProgress();
    }

    if (window.PTAssets) window.PTAssets.preload();
  requestAnimationFrame(tick);
  }

  // =========================================================================
  // RESPONSIVE POINTER & KEYBOARD INPUT
  // =========================================================================
  function clientToCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left, sy = clientY - rect.top;
    if (!view.portrait) {
      return { x: (sx / rect.width) * 1280, y: (sy / rect.height) * 720 };
    }
    if (state.mode !== "play" || state.overlay) {
      return { x: sx, y: sy }; // screen-space portrait UI
    }
    const drawnH = 720 * view.scale;
    const oy = Math.max(0, (view.cssH - drawnH) / 2);
    return { x: sx / view.scale + view.panX, y: (sy - oy) / view.scale };
  }
  function getCanvasCoords(ev) {
    const t = ev.touches && ev.touches[0] ? ev.touches[0] : (ev.changedTouches && ev.changedTouches[0] ? ev.changedTouches[0] : ev);
    return clientToCoords(t.clientX, t.clientY);
  }

  canvas.addEventListener("mousemove", (ev) => {
    const p = getCanvasCoords(ev);
    state.pointer.x = p.x;
    state.pointer.y = p.y;
    if (mouseDrag && mouseDrag.active) return;
    const hit = hitTest(p.x, p.y);
    state.pointer.hovering = !!hit;
    state.pointer.label = hit ? hit.label : "";
    canvas.style.cursor = hit ? "pointer" : "default";
  });

  // Drag-to-pan (portrait) + tap handling, unified for mouse & touch via pointer events
  let drag = null;
  let mouseDrag = null;
  function canPanNow() {
    return view.portrait && state.mode === "play" && !state.overlay && view.visW < 1279 && !hintOpen && !adPaused;
  }
  canvas.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    drag = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, pan0: view.panTarget, moved: false, pan: canPanNow() };
    mouseDrag = drag;
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!drag || drag.id !== ev.pointerId || !drag.pan) return;
    const dx = ev.clientX - drag.x0;
    if (Math.abs(dx) > 7) drag.moved = true;
    if (drag.moved) {
      view.panTarget = drag.pan0 - dx / view.scale;
      clampPan();
      view.panX = view.panTarget;
      panMemory[curRooms()[state.roomIdx].id] = view.panTarget;
    }
  });
  function endPointer(ev, cancelled) {
    if (!drag || drag.id !== ev.pointerId) return;
    const wasDrag = drag.moved;
    drag = null; mouseDrag = null;
    if (cancelled || wasDrag) return;
    if (window.PTAssets && !window.PTAssets.ready) return;
    const p = clientToCoords(ev.clientX, ev.clientY);
    state.pointer.x = p.x; state.pointer.y = p.y;
    const hit = hitTest(p.x, p.y);
    if (hit) {
      handleAction(hit.id);
      if (state.mode === "play") saveProgress();
    }
  }
  canvas.addEventListener("pointerup", (ev) => endPointer(ev, false));
  canvas.addEventListener("pointercancel", (ev) => endPointer(ev, true));
  canvas.addEventListener("touchstart", (ev) => { ev.preventDefault(); }, { passive: false });

  window.addEventListener("keydown", (ev) => {
    if (ev.key === "m" || ev.key === "M") {
      toggleMuteUI();
      return;
    }
    if (ev.key === "Escape" && hintOpen) { closeHintModal(); return; }
    if (ACTS && ACTS.isHubOpen()) {
      if (ev.key === "Escape") ACTS.closeHub();
      return;
    }
    if (state.mode === "title" && (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar")) {
      ev.preventDefault();
      SFX.init();
      if (hasSave) continuePerformance();
      else handleAction("start_btn");
      return;
    }
    if (state.mode !== "play" || hintOpen || adPaused) return;
    if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") switchRoom(-1);
    if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") switchRoom(1);
    if (ev.key === "Escape" && state.overlay) handleAction("close_overlay");
    if (ev.key === "h" || ev.key === "H") openHintModal();
  });

  // ---------- Mobile HTML controls ----------
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener("click", (e) => { e.preventDefault(); fn(); });
  }
  bindTap(UI.mHintBtn, () => openHintModal());
  bindTap(UI.mMuteBtn, () => toggleMuteUI());
  bindTap(UI.mPrev, () => { SFX.init(); handleAction("nav_left"); saveProgress(); });
  bindTap(UI.mNext, () => { SFX.init(); handleAction("nav_right"); saveProgress(); });
  bindTap(UI.mFsBtn, () => {
    try {
      const d = document;
      if (!d.fullscreenElement && d.documentElement.requestFullscreen) {
        const pr = d.documentElement.requestFullscreen();
        if (pr && pr.catch) pr.catch(() => {});
      } else if (d.fullscreenElement && d.exitFullscreen) {
        const pr = d.exitFullscreen();
        if (pr && pr.catch) pr.catch(() => {});
      }
    } catch (e) {}
    try {
      if (screen.orientation && screen.orientation.lock) {
        const want = window.innerWidth < window.innerHeight ? "landscape" : "portrait";
        const pr = screen.orientation.lock(want);
        if (pr && pr.catch) pr.catch(() => {});
      }
    } catch (e) {}
  });
  function panBy(frac) {
    view.panTarget += frac * view.visW;
    clampPan();
    panMemory[curRooms()[state.roomIdx].id] = view.panTarget;
  }
  bindTap(UI.panL, () => panBy(-0.55));
  bindTap(UI.panR, () => panBy(0.55));
  UI.mInv.addEventListener("click", (e) => {
    const slot = e.target.closest(".mSlot");
    if (slot && slot.dataset.item) { handleAction("inv_" + slot.dataset.item); saveProgress(); lastInvSig = ""; }
  });

  // ---------- Hint modal ----------
  bindTap(UI.hintT1, () => requestHintTier(1));
  bindTap(UI.hintT2, () => requestHintTier(2));
  bindTap(UI.hintT3, () => requestHintTier(3));
  bindTap(UI.hintClose, () => closeHintModal());
  UI.hintModal.addEventListener("click", (e) => { if (e.target === UI.hintModal) closeHintModal(); });

  // ---------- Ad lifecycle hooks ----------
  if (CG) {
    CG._hooks.onAdStart = () => {
      adPaused = true;
      CG.gameplayStop();
    };
    CG._hooks.onAdEnd = () => {
      adPaused = false;
      if (state.mode === "play") CG.gameplayStart();
    };
    CG._hooks.onMuteChange = (m) => { SFX.setMuted(m); saveMutePref(SFX.muted); syncMuteButtons(); syncMobileUI(true); };
  }

  // ---------- Resize / persistence lifecycle ----------
  window.addEventListener("resize", () => applyLayout());
  window.addEventListener("orientationchange", () => setTimeout(applyLayout, 120));
  window.addEventListener("pagehide", () => { if (state.mode === "play") saveProgress(); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (state.mode === "play") { saveProgress(); CG.gameplayStop(); }
    } else if (state.mode === "play" && !adPaused) {
      CG.gameplayStart();
    }
  });

  if (window.PTActs23) {
    ACTS = window.PTActs23.install({
      getState: () => state,
      setState: (s) => { state = s; },
      createInitialState, ITEM_META, SFX, CG,
      showCaption: (t, d) => showCaption(t, d),
      addItem, consumeItem,
      now: () => nowSec,
      getElapsed, saveProgress, readSave, refreshSaveInfo, applyLayout,
      fmtTime, wrapText,
      adaptCopy,
      setPanHint: () => { panHintUntil = nowSec + 5; },
      view
    });
  }

  refreshSaveInfo();
  applyLayout();

  // =========================================================================
  // TITLE / FINALE BUTTON LAYOUTS (shared by drawing + hit-testing)
  // =========================================================================
  function titleButtons() {
    const btns = [];
    if (view.portrait) {
      const W = view.cssW, H = view.cssH;
      const bw = Math.min(310, W - 56);
      const bx = (W - bw) / 2;
      const baseY = Math.round(H * 0.585);
      if (hasSave) {
        btns.push({ id: "continue_btn", x: bx, y: baseY, w: bw, h: 58, label: "Continue", primary: true });
        btns.push({ id: "new_btn", x: bx, y: baseY + 72, w: bw, h: 54, label: "New Performance", primary: false });
      } else {
        btns.push({ id: "start_btn", x: bx, y: baseY, w: bw, h: 60, label: "Begin Performance", primary: true });
      }
    } else if (hasSave) {
      btns.push({ id: "continue_btn", x: 505, y: 372, w: 270, h: 48, label: "Continue", primary: true });
      btns.push({ id: "new_btn", x: 505, y: 428, w: 270, h: 44, label: "New Performance", primary: false });
    } else {
      btns.push({ id: "start_btn", x: 505, y: 388, w: 270, h: 52, label: "Begin Performance", primary: true });
    }
    return btns;
  }
  function finaleButton() {
    if (view.portrait) {
      const W = view.cssW, H = view.cssH;
      const bw = Math.min(260, W - 80);
      return { id: "replay_btn", x: (W - bw) / 2, y: Math.round(H * 0.47), w: bw, h: 56, label: "Play Again" };
    }
    return { id: "replay_btn", x: 540, y: 274, w: 200, h: 44, label: "Play Again" };
  }

  function drawBtn(ctx, b, fontPx) {
    ctx.save();
    if (b.primary === false) {
      ctx.fillStyle = "rgba(30, 20, 22, 0.92)";
      ctx.strokeStyle = P.ochre;
    } else {
      const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      bg.addColorStop(0, P.vermilionBright || P.vermilion);
      bg.addColorStop(1, P.vermilionDark || P.vermilion);
      ctx.fillStyle = bg;
      ctx.strokeStyle = P.ochreBright;
    }
    ctx.lineWidth = 2.2;
    A.roundRect(ctx, b.x, b.y, b.w, b.h, b.h / 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.primary === false ? P.paperWarm : "#fff5df";
    ctx.font = `bold ${fontPx}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(b.label.toUpperCase(), b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.restore();
  }

  function wrapText(ctx, text, maxW) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // =========================================================================
  // PORTRAIT TITLE & FINALE (drawn in CSS-pixel screen space)
  // =========================================================================
  function drawCoverScene(ctx, W, H, t, focusX) {
    const s = Math.max(W / 1280, H / 720);
    let ox = W / 2 - focusX * s;
    ox = Math.min(0, Math.max(W - 1280 * s, ox));
    const oy = (H - 720 * s) / 2;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(s, s);
    S.renderStageFront(ctx, state, t, 0, 0);
    ctx.restore();
  }

  // Desktop title: the Acts button sits just under the title card; extend the card so it has a backing.
  function drawDesktopTitleActs(ctx) {
    if (!ACTS) return;
    const tb = titleButtons();
    const b = ACTS.titleActsButton(view, tb);
    ACTS.drawTitleActs(ctx, view, tb);
    const best = Math.max(bestTime || 0, ACTS.bestFor(1) || 0);
    if (best > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(14, 10, 14, 0.78)";
      ctx.strokeStyle = P.ochreDark;
      ctx.lineWidth = 1.5;
      A.roundRect(ctx, 540, b.y + b.h + 26, 200, 34, 17);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(`BEST TIME  ${fmtTime(best)}`, 640, b.y + b.h + 48);
      ctx.restore();
    }
  }

  // Mirrors the in-scene stage banner rectangle into a DOM element (for layout QA / accessibility).
  function syncTooltipProbe() {
    const el = document.getElementById("stageTooltip");
    if (!el) return;
    const lb = A.lastBanner;
    if (!lb || state.mode !== "play" || state.overlay) { el.style.display = "none"; return; }
    const r = canvas.getBoundingClientRect();
    const wr = document.getElementById("stageWrap").getBoundingClientRect();
    let x, y, w, h;
    if (view.portrait) {
      const sc = view.scale;
      const oy = Math.max(0, (view.cssH - 720 * sc) / 2);
      x = r.left - wr.left + (lb.x - view.panX) * sc;
      y = r.top - wr.top + oy + lb.y * sc;
      w = lb.w * sc; h = lb.h * sc;
    } else {
      const k = r.width / 1280;
      x = r.left - wr.left + lb.x * k; y = r.top - wr.top + lb.y * k; w = lb.w * k; h = lb.h * k;
    }
    el.style.display = "block";
    el.style.left = x + "px"; el.style.top = y + "px";
    el.style.width = w + "px"; el.style.height = h + "px";
    if (el.textContent !== lb.text) el.textContent = lb.text;
  }

  function renderTitlePortrait(ctx, t) {
    const W = view.cssW, H = view.cssH;
    drawCoverScene(ctx, W, H, t, 640);
    const vg = ctx.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, "rgba(10, 7, 12, 0.62)");
    vg.addColorStop(0.5, "rgba(10, 7, 12, 0.42)");
    vg.addColorStop(1, "rgba(8, 6, 10, 0.86)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    const btns = titleButtons();
    const cardX = 18, cardW = W - 36;
    const cardY = Math.round(H * 0.17);
    let last = btns[btns.length - 1];
    const actsB = ACTS ? ACTS.titleActsButton(view, btns) : null;
    if (actsB) last = actsB;
    const cardB = last.y + last.h + 26 + (bestTime > 0 ? 30 : 0);
    ctx.fillStyle = "rgba(18, 11, 14, 0.84)";
    ctx.strokeStyle = P.ochre;
    ctx.lineWidth = 2.4;
    A.roundRect(ctx, cardX, cardY, cardW, cardB - cardY, 12);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(212, 154, 58, 0.35)";
    ctx.lineWidth = 1;
    A.roundRect(ctx, cardX + 8, cardY + 8, cardW - 16, cardB - cardY - 16, 8);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = P.vermilionBright;
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText("RỐI NƯỚC  •  THE FROZEN PAVILION", W / 2, cardY + 52);

    ctx.fillStyle = P.paper;
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText("THE PAPER", W / 2, cardY + 118);
    ctx.fillText("THEATRE", W / 2, cardY + 170);

    ctx.fillStyle = P.paperWarm;
    ctx.font = "italic 17px Georgia, serif";
    const lines = wrapText(ctx, "A water-puppet stage frozen in 1971. Four puppets waiting for their final bow.", cardW - 56);
    lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cardY + 212 + i * 24));

    btns.forEach((b) => drawBtn(ctx, b, b.primary === false ? 17 : 19));
    if (actsB) drawBtn(ctx, actsB, 16);

    if (bestTime > 0) {
      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillText(`BEST TIME  ${fmtTime(bestTime)}`, W / 2, last.y + last.h + 36);
    }

    ctx.fillStyle = "rgba(243, 228, 198, 0.75)";
    ctx.font = "italic 14px Georgia, serif";
    ctx.fillText("Tap objects to inspect · drag to look around", W / 2, H - 34);
  }

  function renderTitleDesktopSaved(ctx) {
    // Desktop title with saved progress: taller card + Continue / New Performance
    // Saved-progress title: cover the plain BEGIN button with the vignette, then draw Continue / New
    ctx.save();
    const svg = ctx.createRadialGradient(640, 400, 40, 640, 410, 380);
    svg.addColorStop(0, "rgba(8, 5, 10, 0.88)");
    svg.addColorStop(0.6, "rgba(8, 5, 10, 0.6)");
    svg.addColorStop(1, "rgba(8, 5, 10, 0)");
    ctx.fillStyle = svg;
    ctx.fillRect(260, 300, 760, 260);
    ctx.textAlign = "center";
    ctx.fillStyle = P.vermilionBright;
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText("RỐI NƯỚC  •  THE FROZEN PAVILION", 640, 246);
    ctx.fillStyle = P.paper;
    ctx.font = "bold 54px Georgia, serif";
    ctx.fillText("THE PAPER THEATRE", 640, 312);
    ctx.fillStyle = P.paperWarm;
    ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("A water-puppet stage frozen in 1971. Four puppets waiting for their final bow.", 640, 352);
    titleButtons().forEach((b) => drawBtn(ctx, b, b.primary === false ? 15 : 18));
    ctx.restore();
    if (bestTime > 0) drawBestTimeDesktop(ctx);
  }
  function drawBestTimeDesktop(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(14, 10, 14, 0.78)";
    ctx.strokeStyle = P.ochreDark;
    ctx.lineWidth = 1.5;
    A.roundRect(ctx, 540, 534, 200, 34, 17);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`BEST TIME  ${fmtTime(bestTime)}`, 640, 556);
    ctx.restore();
  }

  function renderFinalePortrait(ctx, t) {
    const W = view.cssW, H = view.cssH;
    const elapsed = Math.max(0, t - state.finaleStartTime);
    // Draw the finale composition scaled to cover, focused on centre
    const s = Math.max(W / 1280, H / 720) * 1.0;
    ctx.save();
    ctx.translate(W / 2 - 640 * s, H - 720 * s);
    ctx.scale(s, s);
    S.renderFinale(ctx, Object.assign({}, state, { finaleStartTime: t - elapsed, __noCard: true }), t);
    ctx.restore();
    ctx.fillStyle = "rgba(8, 6, 12, 0.35)";
    ctx.fillRect(0, 0, W, H);

    const fb = finaleButton();
    const cardX = 16, cardW = W - 32;
    const cardY = Math.round(H * 0.08);
    const cardB = fb.y + fb.h + 24;
    const alpha = Math.min(1, Math.max(0, (elapsed - 0.4) / 1.0));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(14, 10, 14, 0.95)";
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 2.4;
    A.roundRect(ctx, cardX, cardY, cardW, cardB - cardY, 12);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText("CURTAIN CALL  •  THE TRAPDOOR OPENS", W / 2, cardY + 40);
    ctx.fillStyle = P.paper;
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillText("THE FINAL SHOW", W / 2, cardY + 86);
    ctx.fillText("IS COMPLETE", W / 2, cardY + 122);
    ctx.fillStyle = P.paperWarm;
    ctx.font = "italic 16px Georgia, serif";
    const story = "Beneath the floorboards lay the family's sunken boat—kept dry since the 1971 flood. The troupe froze the pavilion until someone remembered their story and played the final beat.";
    wrapText(ctx, story, cardW - 44).forEach((ln, i) => ctx.fillText(ln, W / 2, cardY + 160 + i * 22));
    ctx.fillStyle = P.ochreBright;
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(`TIME: ${fmtTime(state.completedSeconds)}   •   HINTS USED: ${state.hintsUsed}`, W / 2, fb.y - 40);
    if (bestTime > 0) {
      ctx.font = "bold 15px Georgia, serif";
      ctx.fillText(`BEST TIME: ${fmtTime(bestTime)}`, W / 2, fb.y - 16);
    }
    drawBtn(ctx, Object.assign({ primary: true }, fb), 18);
    ctx.restore();
  }

  // =========================================================================
  // PORTRAIT PUZZLE OVERLAYS (screen-space, readable on a tall phone)
  // =========================================================================
  function portraitOverlayLayout() {
    const W = view.cssW, H = view.cssH;
    const L = { W, H, close: null, panels: [], drums: [], rhythm: null };
    L.close = { id: "close_overlay", x: W - 60, y: 12, w: 48, h: 48, label: "Close" };
    if (state.overlay === "panels") {
      const gap = 14;
      const pw = Math.min((W - 36 - gap) / 2, 190);
      const ph = pw * (276 / 190);
      const x0 = (W - (pw * 2 + gap)) / 2;
      const y0 = 132;
      for (let i = 0; i < 4; i++) {
        L.panels.push({ i, x: x0 + (i % 2) * (pw + gap), y: y0 + Math.floor(i / 2) * (ph + 40), w: pw, h: ph });
      }
    } else if (state.overlay === "drums") {
      const r = Math.min(72, W * 0.19);
      const cols = [W * 0.28, W * 0.72];
      const rows = [Math.max(150 + r, H * 0.33), Math.min(H - 150 - r, H * 0.68)];
      const ids = [["trongLon", "Trống Lớn", "Large Drum"], ["mo", "Mõ", "Wooden Clapper"], ["trongNho", "Trống Nhỏ", "Small Drum"], ["chieng", "Chiêng", "Bronze Gong"]];
      ids.forEach((d, i) => {
        const cx = cols[i % 2], cy = rows[Math.floor(i / 2)];
        L.drums.push({ id: d[0], name: d[1], sub: d[2], cx, cy, r, x: cx - r, y: cy - r, w: r * 2, h: r * 2 });
      });
      if (state.puzzles.offeringSolved && !state.puzzles.drumsSolved) {
        const bw = Math.min(280, W - 60);
        L.rhythm = { id: "replay_rhythm", x: (W - bw) / 2, y: H - 78, w: bw, h: 48, label: "Hear Spirit's Rhythm" };
      }
    }
    return L;
  }

  function portraitOverlayHotspots() {
    const L = portraitOverlayLayout();
    const out = [L.close];
    L.panels.forEach((p) => out.push({ id: `panel_${p.i}`, x: p.x, y: p.y, w: p.w, h: p.h, label: "Swap Panel" }));
    L.drums.forEach((d) => out.push({ id: `drum_${d.id}`, x: d.x, y: d.y, w: d.w, h: d.h, label: `Strike ${d.name}` }));
    if (L.rhythm) out.push(L.rhythm);
    return out;
  }

  function drawCloseCircle(ctx, b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    ctx.save();
    ctx.fillStyle = P.vermilionDark || P.vermilion;
    ctx.strokeStyle = P.ochreBright;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✕", cx, cy + 1);
    ctx.restore();
  }

  function renderPortraitOverlay(ctx, t) {
    if (!state.overlay) return;
    const L = portraitOverlayLayout();
    const W = L.W, H = L.H;
    ctx.save();
    ctx.fillStyle = "rgba(8, 6, 10, 0.9)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";

    if (state.overlay === "panels") {
      ctx.fillStyle = "#1c1315";
      ctx.strokeStyle = P.ochre;
      ctx.lineWidth = 3;
      A.roundRect(ctx, 8, 6, W - 16, H - 12, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 21px Georgia, serif";
      ctx.fillText("THE FROZEN FOLK-TALE", W / 2 - 20, 36);
      ctx.fillText("PANELS", W / 2 - 20, 62);
      ctx.fillStyle = P.paperWarm;
      ctx.font = "italic 14px Georgia, serif";
      ctx.fillText("Tap two panels to swap them into order", W / 2, 90);
      ctx.fillText("(clue: the scroll in the Musician's Alcove)", W / 2, 107);
      const numerals = ["I", "II", "III", "IV"];
      L.panels.forEach((p) => {
        ctx.fillStyle = state.selectedPanelIdx === p.i ? P.ochreBright : P.paperWarm;
        ctx.font = "bold 18px Georgia, serif";
        ctx.fillText(numerals[p.i], p.x + p.w / 2, p.y - 8);
        A.drawFolkPanelArt(ctx, state.panelOrder[p.i], p.x, p.y, p.w, p.h, state.selectedPanelIdx === p.i, state.puzzles.panelsSolved);
      });
    } else if (state.overlay === "scroll") {
      const mx = 22, my = 22, mw = W - 44, mh = H - 44;
      ctx.fillStyle = "#54311e";
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2.6;
      A.roundRect(ctx, mx - 10, my - 12, mw + 20, 22, 8); ctx.fill(); ctx.stroke();
      A.roundRect(ctx, mx - 10, my + mh - 10, mw + 20, 22, 8); ctx.fill(); ctx.stroke();
      const sg = ctx.createLinearGradient(mx, my, mx, my + mh);
      sg.addColorStop(0, "#f2e5c9");
      sg.addColorStop(1, "#d9c198");
      ctx.fillStyle = sg;
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = P.vermilion;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(mx + 12, my + 12, mw - 24, mh - 24);

      ctx.fillStyle = P.vermilionDark;
      ctx.font = "bold 24px Georgia, serif";
      ctx.fillText("CHRONICLE OF THE", W / 2, my + 62);
      ctx.fillText("WATER PAVILION", W / 2, my + 92);
      ctx.fillStyle = P.inkSoft;
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText("— Song of the Final Performance, 1971 —", W / 2, my + 120);

      const verses = [
        ["I.", "First came THE BOY beside the quiet moonlit bank, lifting a small red puppet to the night."],
        ["II.", "Then rose THE FLOOD, black waves above the tiled roofs, drowning the village in a single breath."],
        ["III.", "Up coiled THE DRAGON, gilded scales beneath the eaves, raising the wooden theatre above the dark tide."],
        ["IV.", "Last drifted THE LANTERN, a crimson lotus on still water, lighting the passage for the family to return."]
      ];
      let vy = my + 160;
      const textW = mw - 84;
      verses.forEach((v) => {
        ctx.textAlign = "left";
        ctx.fillStyle = P.ink;
        ctx.font = "bold 17px Georgia, serif";
        const lines = wrapText(ctx, v[1], textW);
        ctx.fillStyle = P.vermilion;
        ctx.font = "bold 22px Georgia, serif";
        ctx.fillText(v[0], mx + 24, vy);
        ctx.fillStyle = P.ink;
        ctx.font = "bold 17px Georgia, serif";
        lines.forEach((ln, i) => ctx.fillText(ln, mx + 60, vy + i * 23));
        vy += lines.length * 23 + 22;
      });
      ctx.textAlign = "center";
    } else if (state.overlay === "drums") {
      ctx.fillStyle = "#191114";
      ctx.strokeStyle = P.ochre;
      ctx.lineWidth = 3;
      A.roundRect(ctx, 8, 6, W - 16, H - 12, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ochreBright;
      ctx.font = "bold 22px Georgia, serif";
      ctx.fillText("STAGE PERCUSSION", W / 2 - 20, 38);
      ctx.fillText("THE FOUR-BEAT CALL", W / 2 - 20, 64);
      const hasStick = state.collected.drumstick;
      ctx.fillStyle = hasStick ? P.paperWarm : "#e07b6b";
      ctx.font = "italic 14px Georgia, serif";
      const sub = hasStick ? "Strike the four instruments in the spirit's exact order" : "You need a Drumstick (Dùi Trống) to strike these.";
      wrapText(ctx, sub, W - 60).forEach((ln, i) => ctx.fillText(ln, W / 2, 92 + i * 18));
      for (let i = 0; i < 4; i++) {
        const bx = W / 2 - 75 + i * 50, by = 136;
        const filled = i < state.drumInput.length || state.puzzles.drumsSolved;
        ctx.fillStyle = filled ? P.ochreBright : "#2e2022";
        ctx.strokeStyle = P.ochre;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      L.drums.forEach((d) => {
        const hitAge = t - (state.anim.lastHit[d.id] || -10);
        const pulse = hitAge >= 0 && hitAge < 0.5 ? (1 - hitAge / 0.5) : 0;
        if (pulse > 0) {
          ctx.strokeStyle = `rgba(241, 202, 120, ${pulse})`;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(d.cx, d.cy, d.r + 2 + (1 - pulse) * 36, 0, Math.PI * 2); ctx.stroke();
        }
        const cg = ctx.createRadialGradient(d.cx, d.cy, 10, d.cx, d.cy, d.r);
        cg.addColorStop(0, pulse > 0 ? "#7a2c22" : "#3a1e1c");
        cg.addColorStop(1, "#1e1214");
        ctx.fillStyle = cg;
        ctx.strokeStyle = pulse > 0 ? P.ochreBright : P.ochreDark;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(d.cx, d.cy, d.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        A.drawDrumGlyph(ctx, d.id, d.cx, d.cy, d.r * 0.45, pulse > 0 ? "#fff0be" : P.ochreBright);
        ctx.fillStyle = P.paper;
        ctx.font = "bold 18px Georgia, serif";
        ctx.fillText(d.name, d.cx, d.cy + d.r + 26);
        ctx.fillStyle = P.paperDark;
        ctx.font = "italic 13px Georgia, serif";
        ctx.fillText(d.sub, d.cx, d.cy + d.r + 45);
      });
      if (L.rhythm) {
        const b = L.rhythm;
        ctx.fillStyle = "#2b1c1c";
        ctx.strokeStyle = P.ochre;
        ctx.lineWidth = 1.8;
        A.roundRect(ctx, b.x, b.y, b.w, b.h, 24);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = P.ochreBright;
        ctx.font = "bold 16px Georgia, serif";
        ctx.textBaseline = "middle";
        ctx.fillText("♪ Hear Spirit's Rhythm Again", b.x + b.w / 2, b.y + b.h / 2 + 1);
        ctx.textBaseline = "alphabetic";
      }
    }
    drawCloseCircle(ctx, L.close);
    ctx.restore();
  }

  // =========================================================================
  // DEBUG / VERIFICATION HOOK
  // =========================================================================
  window.__PAPER_THEATRE_DEBUG = {
    getState: () => state,
    getActs: () => (ACTS ? ACTS.getAnth() : null),
    isTouch: () => isTouchDevice(),
    getBanner: () => A.lastBanner || null,
    action: (id) => handleAction(id),
    setShot: (shotName) => {
      for (const k in panMemory) delete panMemory[k];
      view.panTarget = (1280 - view.visW) / 2; clampPan(); view.panX = view.panTarget;
      if (shotName === "title") {
        state = createInitialState();
        state.mode = "title";
      } else if (shotName === "stage_front") {
        state = createInitialState();
        state.mode = "play";
        state.roomIdx = 0;
        state.caption = { text: "", until: 0 };
      } else if (shotName === "puppet_rack") {
        state = createInitialState();
        state.mode = "play";
        state.roomIdx = 3; // rack
        state.inventory = ["teuHead", "sluiceCrank"];
        state.collected.teuHead = true;
        state.collected.sluiceCrank = true;
      } else if (shotName === "musician_alcove") {
        state = createInitialState();
        state.mode = "play";
        state.roomIdx = 1; // alcove
        state.sluiceAttached = true;
        state.waterLevel = 2;
        state.inventory = ["teuHead", "drumstick"];
        state.collected.teuHead = true;
        state.collected.drumstick = true;
      } else if (shotName === "offering_trapdoor") {
        state = createInitialState();
        state.mode = "play";
        state.roomIdx = 2; // altar
        state.placed = { teuHead: true, waxSeal: true, paperLotus: true };
        state.puzzles.offeringSolved = true;
        state.inventory = ["drumstick", "ironKey"];
        state.collected.drumstick = true;
        state.collected.ironKey = true;
        state.equipped = "ironKey";
      } else if (shotName === "finale") {
        state = createInitialState();
        state.mode = "finale";
        state.completedSeconds = 512;
        state.hintsUsed = 1;
        state.finaleStartTime = nowSec - 3;
      }
    }
  };

  restoreMutePref();
  requestAnimationFrame(tick);
})();
