// CrazyGames SDK v3 bridge (CGBridge) — Round 4: no module getter access before init() resolves; hardened with init() await, >=1100ms throttle/dedup,
// full promise .catch(() => {}) guards, and offline / file:// safe fallback ad preview.
(function () {
  const SFX = window.PTAudio;
  const PREVIEW_MS = 1200;
  const THROTTLE_MS = 1150;

  const B = {
    sdk: null,
    sdkReady: false,
    sdkInitStarted: false,
    sdkLoadState: "skipped", // skipped | loading | loaded | failed
    adActive: false,
    gameplayActive: false,
    sdkGameplaySent: null,   // null | true | false (what was last sent to SDK)
    lastGpCallAt: 0,
    gpTimer: null,
    lastHappyAt: 0,
    log: [],
    hooks: { onAdStart: null, onAdEnd: null, onMuteChange: null }
  };

  function note(evt) {
    B.log.push(evt);
    if (B.log.length > 100) B.log.shift();
  }

  function safeCall(fn) {
    try {
      const res = fn();
      if (res && typeof res.catch === "function") {
        res.catch(function () {});
      }
      return res;
    } catch (e) {
      return undefined;
    }
  }

  function sdkUsable() {
    try {
      return !!(B.sdkReady && B.sdk && sdkModulesUsable(B.sdk));
    } catch (e) {
      return false;
    }
  }

  function flushGameplayToSdk() {
    if (B.gpTimer) {
      clearTimeout(B.gpTimer);
      B.gpTimer = null;
    }
    if (!sdkUsable() || !B.sdk.game) return;
    const want = !!B.gameplayActive;
    if (B.sdkGameplaySent === want) return;
    const now = Date.now();
    const wait = THROTTLE_MS - (now - B.lastGpCallAt);
    if (wait > 0 && B.lastGpCallAt > 0) {
      B.gpTimer = setTimeout(flushGameplayToSdk, wait + 20);
      return;
    }
    B.lastGpCallAt = now;
    B.sdkGameplaySent = want;
    if (want) {
      if (typeof B.sdk.game.gameplayStart === "function") {
        safeCall(function () { return B.sdk.game.gameplayStart(); });
      }
    } else {
      if (typeof B.sdk.game.gameplayStop === "function") {
        safeCall(function () { return B.sdk.game.gameplayStop(); });
      }
    }
  }

  // ---- Live CrazyGames SDK v3 hardening (Round 4) ----
  // SDK v3 exposes .ad/.game/.user/.data/.banner/.environment as getters that THROW
  // { code: "sdkNotInitialized" } (and log "CrazySDK is not initialized yet") until init() resolves.
  // Presence checks therefore only look at window.CrazyGames.SDK itself, never at its module getters.
  function hasLiveSDK() {
    try { return !!(window.CrazyGames && window.CrazyGames.SDK); } catch (e) { return false; }
  }

  // Only call AFTER init() resolved cleanly. Returns false if modules are unreadable/disabled.
  function sdkModulesUsable(sdk) {
    try {
      if (!sdk) return false;
      if (sdk.environment === "disabled") return false;
      const g = sdk.game;
      const a = sdk.ad;
      if (!g || !a) return false;
      try { void sdk.data; } catch (e) { return false; }
      return true;
    } catch (e) {
      return false;
    }
  }

  let initSettled = false;
  let initWatchdog = null;
  let pendingSdk = null;

  function markInitFailed(reason) {
    initSettled = true;
    if (initWatchdog) { clearTimeout(initWatchdog); initWatchdog = null; }
    B.sdk = null;
    B.sdkReady = false;
    B.sdkLoadState = "failed";
    note(reason || "sdk:init_failed");
  }

  function markInitOk(sdk) {
    initSettled = true;
    if (initWatchdog) { clearTimeout(initWatchdog); initWatchdog = null; }
    if (!sdkModulesUsable(sdk)) { markInitFailed("sdk:modules_unusable"); return; }
    B.sdk = sdk;
    B.sdkReady = true;
    B.sdkLoadState = "loaded";
    note("sdk:ready");
    safeCall(function () {
      const st = sdk.game && sdk.game.settings;
      if (st && typeof st.muteAudio === "boolean" && st.muteAudio && B.hooks.onMuteChange) {
        B.hooks.onMuteChange(true);
      }
    });
    safeCall(function () {
      if (sdk.game && typeof sdk.game.addSettingsChangeListener === "function") {
        sdk.game.addSettingsChangeListener(function (ns) {
          if (ns && typeof ns.muteAudio === "boolean" && B.hooks.onMuteChange) {
            B.hooks.onMuteChange(ns.muteAudio);
          }
        });
      }
    });
    // Flush any gameplayStart()/gameplayStop() that was queued while init() was pending.
    flushGameplayToSdk();
  }

  function attachSdkInstance(sdk) {
    if (!sdk || B.sdkInitStarted) return;
    B.sdkInitStarted = true;
    pendingSdk = sdk;
    B.sdkReady = false;
    B.sdkLoadState = "loading";
    let initFn = null;
    try { initFn = sdk.init; } catch (e) { initFn = null; }
    if (typeof initFn !== "function") { markInitFailed("sdk:no_init"); return; }
    let p;
    try {
      p = initFn.call(sdk);            // synchronous throw -> caught here
    } catch (e) {
      markInitFailed("sdk:init_threw");
      return;
    }
    // Promise.resolve adopts thenables; the rejection handler guarantees no unhandled rejection
    // even if init() rejects with a plain object ({ code: ... }).
    Promise.resolve(p).then(function () {
      markInitOk(sdk);
    }, function () {
      markInitFailed("sdk:init_rejected");
    }).catch(function () {});
    // Safety net: if init() never settles, don't keep the SDK in limbo.
    initWatchdog = setTimeout(function () {
      if (!initSettled) markInitFailed("sdk:init_timeout");
    }, 15000);
  }

  // ---- Safe dynamic SDK load: also picks up pre-injected window.CrazyGames.SDK ----
  function loadSdk() {
    if (hasLiveSDK()) {
      try { attachSdkInstance(window.CrazyGames.SDK); } catch (e) { markInitFailed("sdk:attach_error"); }
      return;
    }

    let proto = "";
    try { proto = String(location.protocol || ""); } catch (e) { proto = ""; }
    if (!proto.startsWith("http")) { B.sdkLoadState = "skipped"; return; }
    let host = "";
    try { host = String(location.hostname || "").toLowerCase(); } catch (e) { host = ""; }
    const forced = /[?&]cg=1\b/.test(String(location.search || ""));
    if (!forced && !(host === "crazygames.com" || host.endsWith(".crazygames.com"))) {
      B.sdkLoadState = "skipped";
      return;
    }
    try {
      const s = document.createElement("script");
      s.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
      s.async = true;
      B.sdkLoadState = "loading";
      s.onerror = function () { B.sdkLoadState = "failed"; };
      s.onload = function () {
        try {
          if (hasLiveSDK()) attachSdkInstance(window.CrazyGames.SDK);
          else B.sdkLoadState = "failed";
        } catch (e) { B.sdkLoadState = "failed"; }
      };
      (document.head || document.documentElement).appendChild(s);
    } catch (e) { B.sdkLoadState = "failed"; }
  }

  function adBegin() {
    B.adActive = true;
    safeCall(function () { if (SFX && SFX.suspendForAd) SFX.suspendForAd(); });
    safeCall(function () { if (B.hooks.onAdStart) B.hooks.onAdStart(); });
  }
  function adEnd() {
    B.adActive = false;
    safeCall(function () { if (SFX && SFX.resumeAfterAd) SFX.resumeAfterAd(); });
    safeCall(function () { if (B.hooks.onAdEnd) B.hooks.onAdEnd(); });
  }

  function showPreview(kind, finish) {
    const ov = document.getElementById("adPreview");
    if (!ov) { setTimeout(finish, PREVIEW_MS); return; }
    const label = ov.querySelector(".adKind");
    const fill = ov.querySelector(".adFill");
    if (label) label.textContent = kind === "rewarded" ? "Rewarded Ad Preview" : "Ad Break Preview";
    if (fill) { fill.style.transition = "none"; fill.style.width = "0%"; }
    ov.classList.add("show");
    ov.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () {
      if (fill) { fill.style.transition = "width " + PREVIEW_MS + "ms linear"; fill.style.width = "100%"; }
    });
    setTimeout(function () {
      ov.classList.remove("show");
      ov.setAttribute("aria-hidden", "true");
      finish();
    }, PREVIEW_MS);
  }

  const CGBridge = {
    isSdkActive: function () { return sdkUsable(); },
    get loadState() { return B.sdkLoadState; },
    get adActive() { return B.adActive; },
    get log() { return B.log.slice(); },

    gameplayStart: function () {
      if (B.gameplayActive) return;
      B.gameplayActive = true;
      note("gameplayStart");
      flushGameplayToSdk();
    },
    gameplayStop: function () {
      if (!B.gameplayActive) { note("gameplayStop(noop)"); return; }
      B.gameplayActive = false;
      note("gameplayStop");
      flushGameplayToSdk();
    },
    happytime: function () {
      const now = Date.now();
      if (now - B.lastHappyAt < THROTTLE_MS) return;
      B.lastHappyAt = now;
      note("happytime");
      if (sdkUsable() && B.sdk.game && typeof B.sdk.game.happytime === "function") {
        safeCall(function () { return B.sdk.game.happytime(); });
      }
    },

    requestRewardedAd: function (onReward, onError) {
      onReward = typeof onReward === "function" ? onReward : function () {};
      onError = typeof onError === "function" ? onError : function () {};
      if (B.adActive) { onError("busy"); return; }
      note("requestRewardedAd");
      const wasPlaying = B.gameplayActive;
      CGBridge.gameplayStop();
      adBegin();
      let settled = false;
      const settle = function (ok, err) {
        if (settled) return;
        settled = true;
        adEnd();
        if (wasPlaying) CGBridge.gameplayStart();
        if (ok) { note("rewarded:granted"); onReward(); }
        else { note("rewarded:error"); onError(err); }
      };
      if (sdkUsable() && B.sdk.ad && typeof B.sdk.ad.requestAd === "function") {
        try {
          const pr = B.sdk.ad.requestAd("rewarded", {
            adStarted: function () { adBegin(); },
            adFinished: function () { settle(true); },
            adError: function (e) { settle(false, e); }
          });
          if (pr && typeof pr.catch === "function") {
            pr.catch(function (e) { settle(false, e); });
          }
          return;
        } catch (e) { /* fall through to preview */ }
      }
      showPreview("rewarded", function () { settle(true); });
    },

    requestMidgameAd: function (onDone) {
      onDone = typeof onDone === "function" ? onDone : function () {};
      if (B.adActive) { onDone(); return; }
      note("requestMidgameAd");
      CGBridge.gameplayStop();
      adBegin();
      let settled = false;
      const settle = function () {
        if (settled) return;
        settled = true;
        adEnd();
        note("midgame:done");
        onDone();
      };
      if (sdkUsable() && B.sdk.ad && typeof B.sdk.ad.requestAd === "function") {
        try {
          const pr = B.sdk.ad.requestAd("midgame", {
            adStarted: function () { adBegin(); },
            adFinished: function () { settle(); },
            adError: function () { settle(); }
          });
          if (pr && typeof pr.catch === "function") {
            pr.catch(function () { settle(); });
          }
          return;
        } catch (e) { /* fall through to preview */ }
      }
      showPreview("midgame", settle);
    },

    _hooks: B.hooks
  };

  window.CGBridge = CGBridge;
  loadSdk();
})();
