"use strict";

/* =========================================================
   Son : tout est synthétisé (aucun fichier audio)
   Moteur (hauteur selon les tours), crissement des pneus, vent, pluie, chocs, bips
   ========================================================= */
const Sound = {
  ac: null, master: null, noiseBuf: null, voices: [], rain: null, wind: null, muted: false, allowed: true,

  init() {
    if (!this.allowed) return;
    if (this.ac) { if (this.ac.state === "suspended") this.ac.resume(); return; }
    if (typeof AudioContext === "undefined") return;
    try {
      const ac = new AudioContext();
      this.ac = ac;
      this.master = ac.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(ac.destination);
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.voices = [this.makeVoice(), this.makeVoice(), this.makeVoice(), this.makeVoice()];
      this.rain = this.makeNoise("lowpass", 2200);
      this.wind = this.makeNoise("bandpass", 500);
    } catch (e) { this.ac = null; }
  },

  makeNoise(type, freq) {
    const ac = this.ac;
    const src = ac.createBufferSource();
    src.buffer = this.noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start();
    return { f, g };
  },

  // Moteur V10 atmosphérique des années 90-2000 : 5 explosions par tour, 3 500 -> 18 000 tr/min,
  // soit une fondamentale de ~300 Hz au ralenti à ~1 500 Hz à fond (le fameux hurlement aigu)
  makeVoice() {
    const ac = this.ac;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    const dest = pan || this.master;
    if (pan) pan.connect(this.master);

    const o1 = ac.createOscillator(); o1.type = "sawtooth";   // fréquence d'allumage (fondamentale)
    const o2 = ac.createOscillator(); o2.type = "square";     // 2e harmonique (mordant)
    const o3 = ac.createOscillator(); o3.type = "sawtooth";   // demi-régime : le "corps" du moteur
    const g1 = ac.createGain(); g1.gain.value = 0.55;
    const g2 = ac.createGain(); g2.gain.value = 0.16;
    const g3 = ac.createGain(); g3.gain.value = 0.22;
    // irrégularités de combustion : léger vibrato rapide qui rend le son "vivant"
    const lfo = ac.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 9;
    const lfoG = ac.createGain(); lfoG.gain.value = 0;
    lfo.connect(lfoG); lfoG.connect(o1.frequency); lfoG.connect(o3.frequency);

    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4000; lp.Q.value = 1.8;
    const peak = ac.createBiquadFilter(); peak.type = "peaking"; peak.frequency.value = 2600; peak.gain.value = 7; peak.Q.value = 1.2;
    const out = ac.createGain(); out.gain.value = 0;
    o1.connect(g1); o2.connect(g2); o3.connect(g3);
    g1.connect(lp); g2.connect(lp); g3.connect(lp);
    lp.connect(peak); peak.connect(out); out.connect(dest);

    // "rasp" métallique : bruit filtré autour des harmoniques
    const rs = ac.createBufferSource(); rs.buffer = this.noiseBuf; rs.loop = true;
    const rbp = ac.createBiquadFilter(); rbp.type = "bandpass"; rbp.frequency.value = 3000; rbp.Q.value = 1.5;
    const rg = ac.createGain(); rg.gain.value = 0;
    rs.connect(rbp); rbp.connect(rg); rg.connect(dest);

    // crissement des pneus
    const ns = ac.createBufferSource(); ns.buffer = this.noiseBuf; ns.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 6;
    const sg = ac.createGain(); sg.gain.value = 0;
    ns.connect(bp); bp.connect(sg); sg.connect(dest);

    o1.start(); o2.start(); o3.start(); lfo.start(); rs.start(); ns.start();
    return { o1, o2, o3, lfoG, lp, peak, out, pan, rbp, rg, bp, sg, lastGear: 1, cutUntil: 0, prevThr: 0 };
  },

  // Pétarades à la décélération (échappement qui claque)
  crackle(vol) {
    if (!this.ac || this.muted || vol < 0.15) return;
    const n = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) setTimeout(() => this.pop(vol), i * (40 + Math.random() * 90));
  },
  pop(vol) {
    const ac = this.ac, t = ac.currentTime;
    const src = ac.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 700 + Math.random() * 900; bp.Q.value = 0.8;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.18 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    src.connect(bp); bp.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 1.5, 0.09);
  },

  update() {
    const ac = this.ac;
    if (!ac || !player1) return;
    const t = ac.currentTime;
    this.master.gain.setTargetAtTime(this.muted || paused ? 0 : 0.5, t, 0.05);
    // Une voix pour chaque humain, les autres voix pour les voitures les plus proches de P1
    const targets = [player1];
    if (player2) targets.push(player2);
    const rest = cars.filter((c) => !targets.includes(c))
      .sort((a, b) => Math.hypot(a.x - player1.x, a.y - player1.y) - Math.hypot(b.x - player1.x, b.y - player1.y));
    while (targets.length < this.voices.length && rest.length) targets.push(rest.shift());
    for (let i = 0; i < this.voices.length; i++) {
      const p = targets[i], v = this.voices[i];
      if (!p) { v.out.gain.setTargetAtTime(0, t, 0.05); v.sg.gain.setTargetAtTime(0, t, 0.05); continue; }
      let vol = 1, pan = 0;
      if (p === player1) { pan = player2 ? -0.6 : 0; vol = player2 ? 0.75 : 1; }
      else if (p.human) { pan = 0.6; vol = 0.75; }
      else {
        const d = Math.hypot(p.x - player1.x, p.y - player1.y);
        vol = Math.max(0, 1 - d / 700) * 0.7;
        pan = Math.max(-1, Math.min(1, (p.x - player1.x) / 500));
      }
      const rpm = p.rpm, thr = p.thr;
      const real = 3500 + clamp((rpm - 0.3) / 0.7, 0, 1.15) * 14500;     // tr/min réels
      const f0 = real / 60 * 5;                                          // V10 : 5 explosions par tour
      v.o1.frequency.setTargetAtTime(f0, t, 0.02);
      v.o2.frequency.setTargetAtTime(f0 * 2, t, 0.02);
      v.o3.frequency.setTargetAtTime(f0 * 0.5, t, 0.02);
      v.lfoG.gain.setTargetAtTime(f0 * 0.004 * (0.5 + thr), t, 0.1);
      v.lp.frequency.setTargetAtTime(2200 + rpm * 4000 + thr * 1500, t, 0.04);
      v.peak.frequency.setTargetAtTime(1800 + rpm * 2800, t, 0.05);
      // coupure d'allumage très brève à chaque montée de rapport
      if (p.gear > v.lastGear) v.cutUntil = t + 0.07;
      v.lastGear = p.gear;
      const cut = t < v.cutUntil ? 0.2 : 1;
      const live = started && !p.finished ? 1 : thr > 0.5 ? 0.7 : 0.35;
      v.out.gain.setTargetAtTime(vol * live * cut * (0.022 + 0.055 * thr * (0.4 + 0.6 * rpm)), t, 0.015);
      v.rbp.frequency.setTargetAtTime(f0 * 3, t, 0.03);
      v.rg.gain.setTargetAtTime(vol * live * cut * (0.004 + 0.03 * thr) * rpm, t, 0.03);
      if (v.prevThr > 0.6 && thr < 0.1 && rpm > 0.65) this.crackle(vol);
      v.prevThr = thr;
      if (v.pan) v.pan.pan.setTargetAtTime(pan, t, 0.05);
      v.bp.frequency.setTargetAtTime(1300 + p.velocity * 350, t, 0.05);
      v.sg.gain.setTargetAtTime(vol * Math.max(0, Math.min(0.2, (p.skid - 0.25) * 0.28)), t, 0.05);
    }
    const sp = Math.min(1, player1.velocity / TOP_REF);
    this.wind.g.gain.setTargetAtTime(0.035 * sp * sp, t, 0.1);
    this.wind.f.frequency.setTargetAtTime(400 + sp * 1200, t, 0.1);
    this.rain.g.gain.setTargetAtTime(weather === "rain" ? 0.06 : 0, t, 0.3);
  },

  beep(freq, dur, type, gain) {
    if (!this.ac || this.muted) return;
    const ac = this.ac, t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "square";
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },

  thud(power) {
    if (!this.ac || this.muted) return;
    const ac = this.ac, t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    g.gain.setValueAtTime(0.5 * power, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.32);
    const src = ac.createBufferSource(); src.buffer = this.noiseBuf;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    const gn = ac.createGain();
    gn.gain.setValueAtTime(0.4 * power, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    src.connect(lp); lp.connect(gn); gn.connect(this.master);
    src.start(t, Math.random(), 0.25);
  },

  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.beep(f, 0.22, "triangle", 0.22), i * 150));
  }
};
