// Procedural Web Audio Engine for The Paper Theatre
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.ambienceStarted = false;
      this.masterGain = null;
      this.ambienceGain = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended" && !this.adPaused) this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.startAmbience();
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.05);
      }
      return this.muted;
    }

    // Ad lifecycle: suspend the whole AudioContext while an ad plays, restore afterwards
    suspendForAd() {
      this.adPaused = true;
      if (this.masterGain && this.ctx) {
        try { this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02); } catch (e) {}
      }
      if (this.ctx && this.ctx.state === "running") {
        try { const pr = this.ctx.suspend(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
      }
    }

    resumeAfterAd() {
      if (!this.adPaused) return;
      this.adPaused = false;
      if (this.ctx && this.ctx.state === "suspended") {
        try { const pr = this.ctx.resume(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
      }
      if (this.masterGain && this.ctx) {
        try { this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.05); } catch (e) {}
      }
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.masterGain && this.ctx && !this.adPaused) {
        try { this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.05); } catch (e) {}
      }
      return this.muted;
    }

    startAmbience() {
      if (!this.ctx || this.ambienceStarted) return;
      this.ambienceStarted = true;
      const ctx = this.ctx;

      // Gentle rippling water basin noise (filtered brown/pink noise)
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.03 * w) / 1.03;
        data[i] = last * 2.2;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 340;
      filter.Q.value = 1.4;

      // Subtle LFO modulating water ripple frequency
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.19;
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      this.ambienceGain = ctx.createGain();
      this.ambienceGain.gain.value = 0.11;

      src.connect(filter);
      filter.connect(this.ambienceGain);
      this.ambienceGain.connect(this.masterGain);
      src.start();

      // Subtle low wooden hall drone (D2 = 73.4 Hz)
      const drone = ctx.createOscillator();
      drone.type = "sine";
      drone.frequency.value = 73.42;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.035;
      drone.connect(droneGain);
      droneGain.connect(this.masterGain);
      drone.start();
    }

    // Plucked Dan Tranh pentatonic note (D, F, G, A, C)
    playPluck(freq = 293.66, duration = 1.1, vol = 0.22) {
      this.init();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc.type = "triangle";
      osc2.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2.002, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(freq * 6, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + duration);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    playPaperRustle() {
      this.init();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const dur = 0.16;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        const env = Math.sin((i / d.length) * Math.PI);
        d[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 1800;
      f.Q.value = 0.9;
      const g = ctx.createGain();
      g.gain.value = 0.25;
      src.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      src.start(now);
    }

    playWoodClick() {
      this.init();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playWaterTurn() {
      this.init();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      // Mechanical brass crank creak + water rush
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.linearRampToValueAtTime(195, now + 0.22);
      osc.frequency.linearRampToValueAtTime(110, now + 0.45);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 420;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.5);

      // Water splash burst
      const dur = 0.65;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        const env = Math.pow(Math.sin((i / d.length) * Math.PI), 0.7);
        d[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
      const nsrc = ctx.createBufferSource();
      nsrc.buffer = buf;
      const nf = ctx.createBiquadFilter();
      nf.type = "bandpass";
      nf.frequency.setValueAtTime(600, now);
      nf.frequency.exponentialRampToValueAtTime(240, now + dur);
      nf.Q.value = 1.2;
      const ng = ctx.createGain();
      ng.gain.value = 0.28;
      nsrc.connect(nf);
      nf.connect(ng);
      ng.connect(this.masterGain);
      nsrc.start(now + 0.08);
    }

    // 4 Traditional Vietnamese Stage Percussion Instruments
    playInstrument(id) {
      this.init();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      if (id === "trongLon") {
        // Large stage drum: deep pitch-bending membrane + warm boom
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.75);

        const body = ctx.createOscillator();
        body.type = "triangle";
        body.frequency.setValueAtTime(98, now);
        body.frequency.exponentialRampToValueAtTime(52, now + 0.45);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.58, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

        osc.connect(g);
        body.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        body.start(now);
        osc.stop(now + 0.88);
        body.stop(now + 0.5);
      } else if (id === "mo") {
        // Mo (hollow carved wooden clapper): crisp resonant wood knock
        const freqs = [780, 1240, 1890];
        freqs.forEach((fr, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(fr, now);
          osc.frequency.exponentialRampToValueAtTime(fr * 0.94, now + 0.09);
          const g = ctx.createGain();
          g.gain.setValueAtTime(idx === 0 ? 0.38 : 0.16, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + (idx === 0 ? 0.14 : 0.08));
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 0.16);
        });
      } else if (id === "trongNho") {
        // Small drum: taut higher snap
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(195, now + 0.09);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.45, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.26);

        // Rim snap noise
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.045), ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const ns = ctx.createBufferSource();
        ns.buffer = buf;
        const ng = ctx.createGain();
        ng.gain.value = 0.2;
        ns.connect(ng);
        ng.connect(this.masterGain);
        ns.start(now);
      } else if (id === "chieng") {
        // Bronze gong: shimmering inharmonic partials with slow bloom
        const partials = [
          { f: 218, v: 0.32, d: 2.3 },
          { f: 312, v: 0.22, d: 1.9 },
          { f: 458, v: 0.15, d: 1.5 },
          { f: 685, v: 0.10, d: 1.1 },
          { f: 990, v: 0.06, d: 0.7 }
        ];
        partials.forEach((p) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(p.f, now);
          osc.frequency.linearRampToValueAtTime(p.f * 0.992, now + p.d);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(p.v, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0008, now + p.d);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + p.d + 0.05);
        });
      }
    }

    playUnlockChime() {
      const notes = [293.66, 349.23, 440.0, 587.33]; // D4 F4 A4 D5
      notes.forEach((n, i) => {
        setTimeout(() => this.playPluck(n, 1.3, 0.2), i * 115);
      });
    }

    playItemPickup() {
      this.playPluck(523.25, 0.55, 0.16);
      setTimeout(() => this.playPluck(659.25, 0.65, 0.14), 75);
    }

    playIncenseLight() {
      this.init();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const dur = 0.45;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.15));
      }
      const ns = ctx.createBufferSource();
      ns.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = "highpass";
      f.frequency.value = 2400;
      const g = ctx.createGain();
      g.gain.value = 0.24;
      ns.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      ns.start(now);
      setTimeout(() => this.playInstrument("chieng"), 220);
    }

    playTrapdoorOpen() {
      this.init();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(88, now);
      osc.frequency.linearRampToValueAtTime(142, now + 0.55);
      osc.frequency.linearRampToValueAtTime(64, now + 1.15);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 290;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      osc.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.3);

      // Haunting pentatonic finale arpeggio
      const melody = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 880.0];
      melody.forEach((n, idx) => {
        setTimeout(() => this.playPluck(n, 2.2, 0.16), 450 + idx * 240);
      });
    }

    playError() {
      this.playPluck(164.81, 0.35, 0.16);
      setTimeout(() => this.playPluck(146.83, 0.45, 0.16), 110);
    }
  }

  window.PTAudio = new SoundEngine();
})();
