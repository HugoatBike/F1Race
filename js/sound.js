"use strict";

/* =========================================================
   Son : tout est synthétisé (aucun fichier audio)
   - moteur : simulation explosion par explosion (js/engine-audio.js, AudioWorklet), ancien moteur en secours
   - pneus, vent, pluie, collisions (impact, carbone, débris, rail métallique), feux, radio, public
   - volume (jauge 0-100, flèches gauche/droite dans le menu et la pause) et coupure (bouton haut-parleur, M, croix ↑)
   ========================================================= */
const MUTE_KEY = "divebomb.muted";
const VOLUME_KEY = "divebomb.volume";
const MASTER_LEVEL = 0.6;          // niveau général à 100 %

// Icône haut-parleur : 0 = coupé (croix), 1 = faible, 2 = fort
function volIconSvg(level) {
  const waves = level === 0 ? "M16 9l6 6M22 9l-6 6" : level === 1 ? "M16 9a4 4 0 0 1 0 6" : "M16 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12";
  return `<svg class="volSvg" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="${waves}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}
const Sound = {
  ac: null, master: null, bus: null, noiseBuf: null, engineWave: null, voices: [], rain: null, wind: null,
  muted: false, allowed: true, volume: 0.8, worklet: false, building: false,

  init() {
    if (!this.allowed) return;
    if (this.ac) { if (this.ac.state === "suspended") this.ac.resume(); return; }
    if (typeof AudioContext === "undefined") return;
    try {
      const ac = new AudioContext();
      this.ac = ac;
      this.master = ac.createGain();
      this.master.gain.value = this.level();
      // compresseur doux : évite la saturation quand plusieurs voitures et effets se superposent
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
      this.master.connect(comp); comp.connect(ac.destination);
      this.bus = this.master;
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.rain = this.makeNoise("lowpass", 1800);
      this.wind = this.makeNoise("lowpass", 500);
      this.buildVoices();
    } catch (e) { this.ac = null; }
  },

  // Moteur explosion par explosion si le navigateur le permet, sinon ancien moteur (oscillateurs)
  buildVoices() {
    const ac = this.ac;
    this.building = true;
    const fallback = () => {
      this.worklet = false;
      this.engineWave = this.makeEngineWave();
      this.shaper = this.makeCurve(2.2);
      this.voices = [0, 1, 2, 3].map(() => this.makeVoice());
      this.building = false;
    };
    if (!ac.audioWorklet || typeof ENGINE_WORKLET !== "function" || typeof AudioWorkletNode === "undefined") return fallback();
    let url;
    try { url = URL.createObjectURL(new Blob(["(" + ENGINE_WORKLET.toString() + ")();"], { type: "application/javascript" })); }
    catch (e) { return fallback(); }
    ac.audioWorklet.addModule(url).then(() => {
      this.worklet = true;
      this.voices = [0, 1, 2, 3].map((i) => this.makeVoice(i));
      this.building = false;
    }).catch(fallback);
  },

  /* ---------- Volume et coupure ---------- */
  level() { return this.muted ? 0 : MASTER_LEVEL * this.volume * this.volume; },   // courbe "à l'oreille"
  applyLevel(fast) { if (this.ac) this.master.gain.setTargetAtTime(this.level(), this.ac.currentTime, fast ? 0.02 : 0.05); },

  setMuted(m, noSave) {
    this.muted = !!m;
    if (!noSave) storeSet(MUTE_KEY, this.muted);
    if (this.muted === false && !this.allowed) { this.allowed = true; this.init(); }   // réactive le son même s'il était décoché
    this.applyLevel(true);
    const b = document.querySelector("#muteBtn");
    if (b) { b.innerHTML = volIconSvg(this.muted ? 0 : 2); b.title = this.muted ? L("Unmute (M)", "Activer le son (M)") : L("Mute (M)", "Couper le son (M)"); b.setAttribute("aria-pressed", String(this.muted)); }
    this.syncVolumeUI();
  },
  toggleMute() {
    this.setMuted(!this.muted);
    if (typeof toast === "function" && started) toast(this.muted ? L("Sound off", "Son coupé") : L("Sound on", "Son activé"), "info", 1400);
  },
  // volume de 0 à 1 (par pas de 5 %)
  setVolume(v, noSave) {
    this.volume = Math.round(clamp(v, 0, 1) * 20) / 20;
    if (!noSave) storeSet(VOLUME_KEY, this.volume);
    if (this.volume > 0 && this.muted) this.setMuted(false);           // monter le volume remet le son
    this.applyLevel(true);
    this.syncVolumeUI();
  },
  stepVolume(dir) {
    this.init();
    this.setVolume(this.volume + dir * 0.05);
    if (!this.muted) this.beep(660, 0.06, "sine", 0.12);               // petit repère sonore au niveau choisi
  },
  syncVolumeUI() {
    const pct = Math.round(this.volume * 100);
    document.querySelectorAll(".volSlider").forEach((s) => { s.value = pct; s.style.setProperty("--fill", pct + "%"); });
    document.querySelectorAll(".volValue").forEach((o) => { o.textContent = this.muted ? L("muted", "muet") : pct + " %"; });
    document.querySelectorAll(".volIcon").forEach((b) => { b.innerHTML = volIconSvg(this.muted || pct === 0 ? 0 : pct < 50 ? 1 : 2); });
  },

  makeNoise(type, freq) {
    const ac = this.ac;
    const src = ac.createBufferSource();
    src.buffer = this.noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(this.bus);
    src.start();
    return { f, g };
  },

  // Saturation douce (tanh)
  makeCurve(drive) {
    const n = 1024, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(x * drive) / Math.tanh(drive); }
    return c;
  },

  // (moteur de secours) forme d'onde d'un cycle moteur V6
  makeEngineWave() {
    const N = 64, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let n = 1; n <= N; n++) {
      let a = n % 6 === 0 ? 1 : n % 3 === 0 ? 0.5 : n % 2 === 0 ? 0.3 : 0.18 + 0.2 * rnd();
      if (n <= 3) a = 0.7;
      a /= Math.pow(n, 0.75);
      const ph = rnd() * Math.PI * 2;
      re[n] = a * Math.cos(ph); im[n] = a * Math.sin(ph);
    }
    return this.ac.createPeriodicWave(re, im);
  },

  makeVoice(i) {
    const ac = this.ac;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    const dest = pan || this.bus;
    if (pan) pan.connect(this.bus);
    const v = { pan, lastGear: 1, cutUntil: 0, prevThr: 0 };

    if (this.worklet) {
      // chaque voiture a son propre moteur (graine différente = petites différences de son)
      v.node = new AudioWorkletNode(ac, "f1-engine", { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { seed: 1234 + (i || 0) * 7919 } });
      v.node.connect(dest);
      const P = v.node.parameters;
      v.rpm = P.get("rpm"); v.load = P.get("load"); v.gain = P.get("gain"); v.tone = P.get("tone"); v.cut = P.get("cut");
    } else {
      const o1 = ac.createOscillator(); o1.setPeriodicWave(this.engineWave);
      const o2 = ac.createOscillator(); o2.setPeriodicWave(this.engineWave);
      const g1 = ac.createGain(); g1.gain.value = 0.6;
      const g2 = ac.createGain(); g2.gain.value = 0.4;
      const drive = ac.createGain(); drive.gain.value = 1.2;
      const ws = ac.createWaveShaper(); ws.curve = this.shaper; ws.oversample = "2x";
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.6;
      const out = ac.createGain(); out.gain.value = 0;
      o1.connect(g1); o2.connect(g2); g1.connect(drive); g2.connect(drive);
      drive.connect(ws); ws.connect(lp); lp.connect(out); out.connect(dest);
      o1.start(); o2.start();
      Object.assign(v, { o1, o2, lp, out });
    }

    // crissement des pneus : deux bandes étroites, légèrement modulées par la vitesse
    const ns = ac.createBufferSource(); ns.buffer = this.noiseBuf; ns.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 9;
    const bp2 = ac.createBiquadFilter(); bp2.type = "bandpass"; bp2.frequency.value = 1350; bp2.Q.value = 9;
    const sg = ac.createGain(); sg.gain.value = 0;
    ns.connect(bp); ns.connect(bp2); bp.connect(sg); bp2.connect(sg); sg.connect(dest);
    ns.start();
    Object.assign(v, { bp, bp2, sg });
    return v;
  },

  // (moteur de secours) pétarades au lever de pied
  crackle(vol) {
    if (!this.ac || this.muted || vol < 0.15) return;
    const n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) setTimeout(() => this.burst("lowpass", 500 + Math.random() * 500, 0.7, 0.3 * vol, 0.06), i * (50 + Math.random() * 110));
  },

  update() {
    const ac = this.ac;
    if (!ac || !player1 || !this.voices.length) return;
    const t = ac.currentTime;
    this.master.gain.setTargetAtTime(this.level(), t, 0.05);
    // Une voix pour chaque humain, les autres voix pour les voitures les plus proches de P1
    const targets = [player1];
    if (player2) targets.push(player2);
    const rest = cars.filter((c) => !targets.includes(c) && !c.gone)
      .sort((a, b) => Math.hypot(a.x - player1.x, a.y - player1.y) - Math.hypot(b.x - player1.x, b.y - player1.y));
    while (targets.length < this.voices.length && rest.length) targets.push(rest.shift());
    for (let i = 0; i < this.voices.length; i++) {
      const p = paused ? null : targets[i], v = this.voices[i];   // en pause : moteurs coupés (on entend le réglage du volume)
      if (!p) {
        if (v.gain) v.gain.setTargetAtTime(0, t, 0.05); else v.out.gain.setTargetAtTime(0, t, 0.05);
        v.sg.gain.setTargetAtTime(0, t, 0.05);
        continue;
      }
      let vol = 1, pan = 0, tone = 1;
      if (p === player1) { pan = player2 ? -0.6 : 0; vol = player2 ? 0.75 : 1; }
      else if (p.human) { pan = 0.6; vol = 0.75; }
      else {
        const d = Math.hypot(p.x - player1.x, p.y - player1.y);
        vol = Math.max(0, 1 - d / 700) * 0.75;
        tone = Math.max(0, 1 - d / 550);                                   // de loin : surtout les graves
        pan = Math.max(-1, Math.min(1, (p.x - player1.x) / 500));
      }
      const rpm = p.rpm, thr = p.thr;
      const real = 4000 + clamp((rpm - 0.3) / 0.7, 0, 1.12) * 8500;     // 4 000 -> 12 500 tr/min
      if (p.gear > v.lastGear) v.cutUntil = t + 0.05;                    // coupure d'allumage au passage de rapport
      v.lastGear = p.gear;
      const cutting = t < v.cutUntil;
      const live = started && !p.finished ? 1 : thr > 0.5 ? 0.7 : 0.4;
      if (v.node) {
        v.rpm.setTargetAtTime(real, t, 0.03);
        v.load.setTargetAtTime(thr, t, 0.03);
        v.gain.setTargetAtTime(0.16 * vol * live, t, 0.03);
        v.tone.setTargetAtTime(tone, t, 0.1);
        v.cut.setValueAtTime(cutting ? 1 : 0, t);
      } else {
        const f0 = real / 120;
        v.o1.frequency.setTargetAtTime(f0, t, 0.025);
        v.o2.frequency.setTargetAtTime(f0 * 1.007, t, 0.025);
        v.lp.frequency.setTargetAtTime((700 + rpm * 1900 + thr * 900) * (0.45 + 0.55 * tone), t, 0.05);
        v.out.gain.setTargetAtTime(vol * live * (cutting ? 0.25 : 1) * (0.05 + 0.1 * thr * (0.5 + 0.5 * rpm)), t, 0.02);
        if (v.prevThr > 0.6 && thr < 0.1 && rpm > 0.65) this.crackle(vol);
      }
      v.prevThr = thr;
      if (v.pan) v.pan.pan.setTargetAtTime(pan, t, 0.05);
      v.bp.frequency.setTargetAtTime(700 + p.velocity * 90, t, 0.05);
      v.bp2.frequency.setTargetAtTime(1050 + p.velocity * 130, t, 0.05);
      v.sg.gain.setTargetAtTime(vol * Math.max(0, Math.min(0.12, (p.skid - 0.3) * 0.2)), t, 0.06);
    }
    const sp = paused ? 0 : Math.min(1, player1.velocity / TOP_REF);
    this.wind.g.gain.setTargetAtTime(0.05 * sp * sp, t, 0.15);
    this.wind.f.frequency.setTargetAtTime(250 + sp * 700, t, 0.15);
    this.rain.g.gain.setTargetAtTime(weather === "rain" && !paused ? 0.05 : 0, t, 0.3);
  },

  /* ---------- Petits sons ---------- */
  beep(freq, dur, type, gain) {
    if (!this.ac || this.muted) return;
    const ac = this.ac, t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type === "square" ? "sine" : (type || "sine");
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime((gain || 0.15) * 0.7, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.bus);
    o.start(t); o.stop(t + dur + 0.02);
  },

  // bruit filtré bref (base des clics, relais, radio, impacts)
  burst(type, freq, q, gain, dur, delay, dest) {
    if (!this.ac || this.muted || gain <= 0) return;
    const ac = this.ac, t = ac.currentTime + (delay || 0);
    const src = ac.createBufferSource(); src.buffer = this.noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest || this.bus);
    src.start(t, Math.random() * 1.5, dur + 0.02);
  },

  // sinus amorti (résonance d'une pièce qui vibre)
  ring(freq, gain, dur, delay, dest, drop) {
    const ac = this.ac, t = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    if (drop) o.frequency.exponentialRampToValueAtTime(freq * drop, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.bus);
    o.start(t); o.stop(t + dur + 0.02);
  },

  // feu rouge qui s'allume : "clac" d'un relais
  light() {
    if (!this.ac || this.muted) return;
    this.burst("bandpass", 2400, 1.2, 0.35, 0.03);
    this.burst("lowpass", 300, 0.7, 0.25, 0.08);
    this.ring(100, 0.05, 0.35);
  },
  lightsOut() {
    this.burst("bandpass", 1800, 1, 0.3, 0.04);
    this.burst("lowpass", 220, 0.7, 0.3, 0.1, 0.01);
  },

  // radio d'équipe : clic du micro + souffle (meilleur tour = 2 clics)
  radio(best) {
    if (!this.ac || this.muted) return;
    this.burst("bandpass", 1800, 2.5, 0.22, 0.03);
    this.burst("bandpass", 1500, 0.8, 0.06, 0.35, 0.03);
    if (best) this.burst("bandpass", 1800, 2.5, 0.22, 0.03, 0.42);
  },

  pitTone() {
    if (!this.ac || this.muted) return;
    this.beep(760, 0.07, "sine", 0.09);
    setTimeout(() => this.beep(760, 0.07, "sine", 0.09), 110);
  },

  /* ---------- Collisions ----------
     power 0..1 · kind "wall" (rail / mur) ou "car" (contact entre voitures) · pan -1..1 */
  impact(power, kind, pan) {
    if (!this.ac || this.muted || power < 0.03) return;
    const ac = this.ac;
    const P = Math.min(1, power);
    let dest = this.bus;
    if (pan && ac.createStereoPanner) { dest = ac.createStereoPanner(); dest.pan.value = clamp(pan, -1, 1); dest.connect(this.bus); }
    // 1) choc sourd : la coque encaisse (grave qui tombe)
    this.ring(kind === "car" ? 85 : 70, 0.55 * P, 0.22 + 0.2 * P, 0, dest, 0.45);
    this.burst("lowpass", 260, 0.8, 0.7 * P, 0.12 + 0.1 * P, 0, dest);
    // 2) craquement du carbone / de la fibre (bruit médium très sec)
    this.burst("bandpass", 1100 + Math.random() * 500, 1.4, 0.45 * P, 0.07, 0.004, dest);
    this.burst("bandpass", 2600 + Math.random() * 900, 1.2, 0.25 * P, 0.05, 0.01, dest);
    // 3) débris qui volent : petits éclats aléatoires
    const shards = Math.round(2 + P * 9);
    for (let k = 0; k < shards; k++) {
      this.burst("bandpass", 2500 + Math.random() * 4500, 3, (0.05 + Math.random() * 0.1) * P, 0.015 + Math.random() * 0.03, 0.02 + Math.random() * (0.15 + 0.25 * P), dest);
    }
    if (kind === "car") {
      // frottement des carrosseries + petit claquement de plastique
      this.burst("bandpass", 700, 0.9, 0.12 * P, 0.18, 0.02, dest);
      this.ring(420 + Math.random() * 120, 0.05 * P, 0.08, 0.005, dest);
    } else {
      // rail métallique (glissière) : partiels inharmoniques qui résonnent
      const base = 180 + Math.random() * 60;
      [[1, 0.09], [2.76, 0.06], [5.4, 0.035], [8.93, 0.02]].forEach(([m, a], j) => this.ring(base * m, a * P, 0.35 + 0.5 * P - j * 0.06, 0.003, dest));
      if (P > 0.5) this.burst("highpass", 3500, 0.7, 0.12 * P, 0.4, 0.05, dest);   // raclement
    }
  },
  thud(power) { this.impact(power, "wall"); },

  // arrivée : clameur du public qui monte puis retombe
  fanfare() {
    if (!this.ac || this.muted) return;
    const ac = this.ac, t = ac.currentTime;
    const src = ac.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 0.6;
    const g = ac.createGain();
    const am = ac.createOscillator(), amG = ac.createGain();
    am.frequency.value = 3.3; amG.gain.value = 0.03;
    am.connect(amG); amG.connect(g.gain);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.8);
    g.gain.setValueAtTime(0.14, t + 2.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);
    src.connect(f); f.connect(g); g.connect(this.bus);
    src.start(t); am.start(t); src.stop(t + 4.6); am.stop(t + 4.6);
  }
};

Sound.muted = !!storeGet(MUTE_KEY, false);
Sound.volume = clamp(Number(storeGet(VOLUME_KEY, 0.8)), 0, 1);
if (!Number.isFinite(Sound.volume)) Sound.volume = 0.8;
(function () {
  const b = document.querySelector("#muteBtn");
  if (b) {
    b.addEventListener("mousedown", (e) => e.preventDefault());       // ne prend pas le focus (espace / flèches restent au jeu)
    b.addEventListener("click", () => { Sound.init(); Sound.toggleMute(); });
  }
  // jauges de volume (menu principal et menu pause)
  document.querySelectorAll(".volSlider").forEach((s) => {
    s.addEventListener("input", () => { Sound.init(); Sound.setVolume(s.value / 100); });
    s.addEventListener("keydown", (e) => e.stopPropagation());       // les flèches sont gérées par la jauge elle-même
  });
  document.querySelectorAll(".volIcon").forEach((ic) => {
    ic.addEventListener("mousedown", (e) => e.preventDefault());
    ic.addEventListener("click", () => { Sound.init(); Sound.toggleMute(); });
  });
  Sound.setMuted(Sound.muted, true);                                  // icônes et jauges de départ
})();
