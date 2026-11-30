"use strict";

/* =========================================================
   Réglages
   ========================================================= */
const STEP = 1 / 60;            // la physique tourne TOUJOURS à 60 mises à jour/seconde
const MAX_FRAME_TIME = 0.1;
const PX_PER_M = 3.6;           // échelle réelle : 1 m = 3,6 px  ->  1 px/mise à jour = 60 km/h
const KMH_PER_PX = 60;
const TOP_REF = 5.4;            // vitesse de référence pour la barre du HUD
const CAR_LENGTH = 20;          // 5,6 m de long
const COLORS = { p1: "#ff4d4d", p2: "#4da6ff" };

// --- Caméra ---
// Zoom : plus la valeur est PETITE, plus la caméra est LOIN (on voit plus de circuit).
const CAM_ZOOM_SLOW = 1.35;     // zoom quand la voiture est à l'arrêt / lente
const CAM_ZOOM_FAST = 0.90;     // zoom à pleine vitesse
const CAM_LEAD = 14;            // la caméra regarde devant la voiture (0 = centrée sur la voiture)

// --- Ambiance et gameplay ---
const WET_GRIP = 0.72;          // adhérence sur piste mouillée (pluie)
const GEARS = 8;                // nombre de rapports (boîte F1)
const DRS_DRAG = 0.6;           // traînée avec l'aileron ouvert (DRS)

// --- Stratégie : pneus, stands, pénalités ---
const COMPOUNDS = [
  { id: "S", name: "Tendres", color: "#ff3b3b", grip: 1.07, wear: 1.5 },   // plus d'adhérence, s'usent vite
  { id: "M", name: "Médiums", color: "#ffd23f", grip: 1.00, wear: 1.0 },
  { id: "H", name: "Durs", color: "#f2f2f2", grip: 0.94, wear: 0.65 }      // moins d'adhérence, durent longtemps
];
const WEAR_BASE = 1.6e-5;       // usure normale par mise à jour
const WEAR_SLIP = 8.0e-5;       // usure en plus quand ça glisse / patine
const WEAR_LAT = 1.2e-5;        // usure en plus dans les virages rapides
const PIT_W = 34;               // largeur de la voie des stands (px)
const PIT_LIMIT = 1.3;          // limiteur de vitesse dans la voie (~78 km/h)
const PIT_TIME = 2600;          // durée d'un arrêt (ms)
const PIT_S0 = -620;            // début de la voie des stands (px avant la ligne d'arrivée)
const PIT_S1 = 700;             // fin de la voie des stands (px après la ligne)
const PIT_BAY0 = -300;          // position du premier emplacement
const PIT_BAY_GAP = 36;         // espace entre deux emplacements
const PEN_WARN_COOLDOWN = 4000; // délai minimum entre deux avertissements de limites de piste

// --- Physique F1 (unités : pixels et "par mise à jour", échelle réelle) ---
const GRIP_BASE = 0.028;        // ~1,8 g d'adhérence mécanique
const DOWNFORCE = 0.00144;      // adhérence en plus avec la vitesse² (appui aéro, ~5,5 g à 320 km/h)
const ENGINE = 0.02;            // poussée moteur (patine à basse vitesse)
const TOP_SPEED = 7;
const BRAKE = 0.05;             // ~5 g de freinage
const REVERSE_ENGINE = 0.01;
const REVERSE_TOP = 0.8;
const ENGINE_BRAKE = 0.003;
const DRAG = 0.00016;           // traînée aéro (limite la vitesse max à ~318 km/h)
const ROLL = 0.0004;
const WHEELBASE = 12.6;         // 3,5 m
const SLIP_PEAK = 0.12;         // angle de dérive (rad) où le pneu donne son adhérence maximale
const SLIDE_RATIO = 0.8;        // adhérence restante quand le pneu glisse franchement

// --- Circuit ---
const TRACK_HALF_W = 52;        // piste de ~18 m de large
const DS = 6;                   // distance entre deux points de la ligne centrale
const CH = 256;                 // taille d'un morceau pré-dessiné du circuit
const CELL = 128;               // grille de recherche pour les collisions
const WORLD_MARGIN = 420;

/* Silverstone (Grand Prix) : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)] */
const SILVERSTONE = [
  ["S", "pit", 317.2920],
  ["A", "Abbey", 280, 47.39988],
  ["S", "s1", 40.4769],
  ["A", "Farm", 320, -41.52341],
  ["S", "s2", 122.9501],
  ["A", "Village", 55, 83.27101],
  ["S", "s3", 92.9400],
  ["A", "The Loop", 50, -130.62429],
  ["S", "s4", 60.4442],
  ["A", "Aintree", 110, -46.75275],
  ["S", "Wellington", 551.7803],
  ["A", "Brooklands", 75, -72.58082],
  ["S", "s5", 71.2130],
  ["A", "Luffield", 70, 173.35152],
  ["S", "s6", 102.1992],
  ["A", "Woodcote", 260, 61.19305],
  ["S", "NatPits", 429.8136],
  ["A", "Copse", 170, 86.45781],
  ["S", "s7", 92.6650],
  ["A", "Maggotts", 220, -37.23454],
  ["S", "s8", 25.2317],
  ["A", "Becketts", 130, 63.70337],
  ["S", "s9", 25.1725],
  ["A", "Becketts2", 130, -58.34056],
  ["S", "s10", 25.2299],
  ["A", "Chapel", 160, 55.44641],
  ["S", "Hangar", 800.0000],
  ["A", "Stowe", 150, 100.38078],
  ["S", "s11", 173.1958],
  ["A", "Vale", 65, -51.85203],
  ["S", "s12", 112.1127],
  ["A", "Club", 70, 127.70457],
  ["S", "s13", 207.6851]
];

/* =========================================================
   Éléments du DOM
   ========================================================= */
const menu = document.querySelector("#menu");
const menuError = document.querySelector("#menuError");
const lapSelect = document.querySelector("#lapSelect");
const gameBox = document.querySelector("#game");
const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const results = document.querySelector("#results");
const pauseOverlay = document.querySelector("#pauseOverlay");
const raceTimeEl = document.querySelector("#raceTime");
const fpsEl = document.querySelector("#fps");
const weatherSelect = document.querySelector("#weatherSelect");
const toastsEl = document.querySelector("#toasts");

document.querySelector("#onePlayer").addEventListener("click", () => startGame(1));
document.querySelector("#twoPlayers").addEventListener("click", () => startGame(2));

/* =========================================================
   État global
   ========================================================= */
let playerCount = 0;
let botEnabled = false;
let totalLaps = 3;

let keys = {};
let gameTime = 0;
let accumulator = 0;
let lastTs = 0;
let fps = 0;
let loopID = 0;
let stepCount = 0;

let started = false;
let paused = false;
let raceOver = false;
let raceOverAt = 0;
let lightsOn = 0;
let lightsVisible = false;
let weather = "day";          // day | rain | night
let frameDt = 0;
let lastLeader = 0;
const hudLeds = {};
const boardEl = document.querySelector("#board");
const botSelect = document.querySelector("#botSelect");
const diffSelect = document.querySelector("#diffSelect");
const tyreSelect = document.querySelector("#tyreSelect");
const recordInfo = document.querySelector("#recordInfo");
// Fonctionnalités activables depuis le menu (cases à cocher "opt_xxx")
const OPT = { sound: true, radio: true, fx: true, drs: true, tyres: true, penalties: true, collisions: true, minimap: true, board: true, gearbox: true, ghost: true };
function readOptions() {
  for (const k of Object.keys(OPT)) {
    const el = document.querySelector("#opt_" + k);
    if (el) OPT[k] = !!el.checked;
  }
}
const SETTINGS_KEY = "f1race.settings", RECORDS_KEY = "f1race.records", AUTO_KEY = "f1race.auto";
let records = {};
let startTyre = 1;
let timeTrial = false;            // contre-la-montre (sans bots) : un fantôme rejoue ton meilleur tour
const ghost = { rec: [], play: null, dur: 0 };

let views = [];
const particles = [];
const skids = [];
const MAX_SKIDS = 2500;
let skidPos = 0;

/* =========================================================
   Clavier
   ========================================================= */
window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (!e.repeat && (e.code === "Escape" || e.code === "KeyP")) togglePause();
  if (!e.repeat && player1) {
    const m1 = { Digit1: 0, Digit2: 1, Digit3: 2 }, m2 = { Digit8: 0, Digit9: 1, Digit0: 2 };
    if (e.code in m1) setNextComp(player1, m1[e.code]);
    if (player2 && e.code in m2) setNextComp(player2, m2[e.code]);
  }
  if (!e.repeat && e.code === "KeyM" && Sound.allowed) { Sound.muted = !Sound.muted; toast(Sound.muted ? "Son coupé" : "Son activé", "info", 1500); }
  keys[e.code.toLowerCase()] = true;
});
window.addEventListener("keyup", (e) => {
  keys[e.code.toLowerCase()] = false;
});
window.addEventListener("blur", () => {
  keys = {};
  if (started && !raceOver && !paused) togglePause();
});

/* =========================================================
   Manette (PS4 / Xbox / autres, via l'API Gamepad)
   Stick gauche ou croix = direction, R2 / X = accélérer, L2 / Carré = freiner, Options = pause
   ========================================================= */
const PAD_DEADZONE = 0.12;
let padPausePrev = false;
const padInfo = document.querySelector("#padInfo");

function getPads() {
  if (typeof navigator === "undefined" || !navigator.getGamepads) return [];
  return Array.from(navigator.getGamepads()).filter((p) => p && p.connected);
}
function getPad(i) { return i === undefined ? null : getPads()[i] || null; }

function updatePadInfo() {
  if (!padInfo) return;
  const pads = getPads();
  padInfo.textContent = pads.length
    ? `🎮 Manette détectée : ${pads[0].id.split("(")[0].trim()}`
    : "🎮 Manette : appuie sur un bouton pour la détecter";
}
window.addEventListener("gamepadconnected", updatePadInfo);
window.addEventListener("gamepaddisconnected", updatePadInfo);
updatePadInfo();

function rumble(padIndex, strong, weak, ms) {
  const pad = getPad(padIndex);
  const act = pad && pad.vibrationActuator;
  if (act && act.playEffect) {
    act.playEffect("dual-rumble", { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => { });
  }
}

// Fusionne clavier et manette : gaz / frein de 0 à 1, direction de -1 à 1
function readInput(c, padIndex) {
  if (c.ai) return { throttle: c.ai.throttle, brake: c.ai.brake, steer: c.ai.steer, analog: true };   // pilote IA
  let throttle = c.forward && keys[c.forward] ? 1 : 0;
  let brake = c.backward && keys[c.backward] ? 1 : 0;
  let steer = (c.right && keys[c.right] ? 1 : 0) - (c.left && keys[c.left] ? 1 : 0);
  let analog = false;
  const pad = getPad(padIndex);
  if (pad) {
    const dz = (v) => (Math.abs(v) < PAD_DEADZONE ? 0 : (v - Math.sign(v) * PAD_DEADZONE) / (1 - PAD_DEADZONE));
    const ax = dz(pad.axes[0] || 0);
    const dpad = (pad.buttons[15] && pad.buttons[15].pressed ? 1 : 0) - (pad.buttons[14] && pad.buttons[14].pressed ? 1 : 0);
    if (ax) { steer = ax; analog = true; } else if (dpad) steer = dpad;
    const val = (i) => (pad.buttons[i] ? pad.buttons[i].value : 0);
    throttle = Math.max(throttle, val(7), val(0));
    brake = Math.max(brake, val(6), val(2));
  }
  return { throttle, brake, steer, analog };
}

function pollPadPause() {
  const pad = getPads()[0];
  const pressed = !!(pad && pad.buttons[9] && pad.buttons[9].pressed);
  if (pressed && !padPausePrev) togglePause();
  padPausePrev = pressed;
}

function setNextComp(p, i) {
  if (!OPT.tyres) return;
  p.nextComp = i;
  toast(`${p.name} · Prochains pneus : ${COMPOUNDS[i].name}`, "info", 1600);
}

// Manette : L1 / R1 changent le prochain train de pneus
const padTyrePrev = {};
function pollPadTyres() {
  getPads().forEach((pad, idx) => {
    const h = humans[idx];
    if (!h) return;
    for (const [b, dir] of [[4, -1], [5, 1]]) {
      const down = !!(pad.buttons[b] && pad.buttons[b].pressed), key = idx + ":" + b;
      if (down && !padTyrePrev[key]) setNextComp(h, (h.nextComp + dir + 3) % 3);
      padTyrePrev[key] = down;
    }
  });
}

function togglePause() {
  if (!started || raceOver) return;
  paused = !paused;
  pauseOverlay.hidden = !paused;
  lastTs = 0;
}

/* =========================================================
   Messages radio (en haut de l'écran)
   ========================================================= */
function toast(text, kind, ms) {
  if (!toastsEl || !OPT.radio) return;
  const el = document.createElement("div");
  el.className = "toast " + (kind || "info");
  el.textContent = text;
  toastsEl.appendChild(el);
  while (toastsEl.children.length > 3) toastsEl.removeChild(toastsEl.firstChild);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, ms || 2600);
}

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

/* =========================================================
   Joueurs
   ========================================================= */
const createPlayer = (x, y, angle, imgSrc) => ({
  x, y, angle,
  px: x, py: y, pa: angle,        // position précédente (interpolation)
  img: Object.assign(new Image(), { src: imgSrc }),
  lap: 0,
  sector: 0,
  lapStart: 0,
  sectorTimes: [0, 0, 0],
  bestSectors: [Infinity, Infinity, Infinity],
  bestLap: null,
  lastLap: null,
  velocity: 0,
  vx: 0, vy: 0,
  steer: 0,
  yawRate: 0,
  skid: 0,
  lastSkid: null,
  totalTime: 0,
  finished: false,
  ti: 0,                          // index du point de piste le plus proche
  idx: 0,                         // (bot) progression sur la ligne
  zoom: 1,
  leadX: 0, leadY: 0,
  gear: 1, rpm: 0.3, thr: 0, brk: 0,   // boîte de vitesses et pédales (son + HUD)
  draft: 0, drs: false, drsAvail: false, // aspiration et DRS
  zone: 0, shake: 0,                   // surface sous la voiture, tremblement de l'écran
  human: true, name: "", color: "#fff", hudId: null, sprite: null, brain: null, rank: 1,
  comp: 1, nextComp: 1, wear: 0, tyreGrip: 1,            // pneus
  pitMode: false, pitTimer: 0, pitStops: 0, bay: 0, inPit: false, warnedWear: false,   // stands
  penalty: 0, warns: 0, lastWarn: 0, wasOff: false       // limites de piste
});

let player1 = null;               // pilote humain 1
let player2 = null;               // pilote humain 2 (null en mode 1 joueur)
let cars = [];                    // TOUTES les voitures (humains + bots)
let humans = [];
let standings = [];               // classement en direct
let frameCount = 0;
const rankMemo = {};

/* =========================================================
   Construction du circuit
   ========================================================= */
let track = null;

function buildTrack() {
  // 1) On "roule" le tracé : lignes droites et arcs de cercle
  let x = 0, y = 0, h = 0;
  const px = [0], py = [0];
  const corners = [];
  const marks = [];
  const drsRaw = [];
  for (const seg of SILVERSTONE) {
    const a = px.length - 1;
    if (seg[0] === "S") {
      const len = seg[2] * PX_PER_M;
      const n = Math.max(1, Math.round(len / DS));
      for (let k = 0; k < n; k++) {
        x += Math.cos(h) * len / n;
        y += Math.sin(h) * len / n;
        px.push(x); py.push(y);
      }
      if (/^(pit|Wellington|NatPits|Hangar)$/.test(seg[1])) marks.push({ name: seg[1], i: Math.round((a + px.length - 1) / 2) });
      if (/^(pit|Wellington|Hangar|s13)$/.test(seg[1])) drsRaw.push([a + 6, px.length - 1 - 6]);
    } else {
      const R = seg[2] * PX_PER_M;
      const th = seg[3] * Math.PI / 180;
      const n = Math.max(2, Math.round(Math.abs(th) * R / DS));
      const d = th / n;
      const chord = 2 * R * Math.sin(Math.abs(d) / 2);
      for (let k = 0; k < n; k++) {
        const hm = h + d / 2;
        x += chord * Math.cos(hm);
        y += chord * Math.sin(hm);
        h += d;
        px.push(x); py.push(y);
      }
      corners.push({ name: seg[1], i: Math.round((a + px.length - 1) / 2), turn: Math.sign(th), r: R });
    }
  }

  // 2) Fermeture de la boucle (on répartit l'erreur résiduelle)
  const ex = px.pop(), ey = py.pop();
  const N = px.length;
  for (let i = 0; i < N; i++) { px[i] -= ex * i / N; py[i] -= ey * i / N; }

  // 3) Lissage (courbure progressive, comme une vraie piste)
  let ax = px, ay = py;
  for (let pass = 0; pass < 8; pass++) {
    const bx = new Array(N), by = new Array(N);
    for (let i = 0; i < N; i++) {
      const p = (i - 1 + N) % N, q = (i + 1) % N;
      bx[i] = 0.25 * ax[p] + 0.5 * ax[i] + 0.25 * ax[q];
      by[i] = 0.25 * ay[p] + 0.5 * ay[i] + 0.25 * ay[q];
    }
    ax = bx; ay = by;
  }

  // 4) Placement dans le monde
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < N; i++) {
    minX = Math.min(minX, ax[i]); maxX = Math.max(maxX, ax[i]);
    minY = Math.min(minY, ay[i]); maxY = Math.max(maxY, ay[i]);
  }
  const X = new Float64Array(N), Y = new Float64Array(N);
  for (let i = 0; i < N; i++) { X[i] = ax[i] - minX + WORLD_MARGIN; Y[i] = ay[i] - minY + WORLD_MARGIN; }
  const W = maxX - minX + 2 * WORLD_MARGIN;
  const H = maxY - minY + 2 * WORLD_MARGIN;

  // 5) Repères locaux : tangente, normale (à droite), distance parcourue, courbure
  const tx = new Float64Array(N), ty = new Float64Array(N), nx = new Float64Array(N), ny = new Float64Array(N);
  const s = new Float64Array(N);
  let length = 0;
  for (let i = 0; i < N; i++) {
    const p = (i - 1 + N) % N, q = (i + 1) % N;
    let dx = X[q] - X[p], dy = Y[q] - Y[p];
    const l = Math.hypot(dx, dy) || 1;
    tx[i] = dx / l; ty[i] = dy / l;
    nx[i] = -ty[i]; ny[i] = tx[i];
    s[i] = length;
    length += Math.hypot(X[q] - X[i], Y[q] - Y[i]);
  }
  const kRaw = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const p = (i - 1 + N) % N, q = (i + 1) % N;
    const a1 = Math.atan2(ty[p], tx[p]), a2 = Math.atan2(ty[q], tx[q]);
    const da = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
    kRaw[i] = da / (Math.hypot(X[q] - X[p], Y[q] - Y[p]) || 1);
  }
  const k = smoothLoop(kRaw, 4);

  // 6) Zones : asphalte / vibreur / gravier / herbe / mur (plus large dans les virages serrés)
  const cfRaw = new Float64Array(N);
  for (let i = 0; i < N; i++) cfRaw[i] = Math.min(1, Math.max(0, (Math.abs(k[i]) - 0.0010) / 0.0012));
  const cf = smoothLoop(cfRaw, 25);
  const e1 = new Float64Array(N), e2 = new Float64Array(N), e3 = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    e1[i] = TRACK_HALF_W + 7 * cf[i];
    e2[i] = e1[i] + 32 * cf[i];
    e3[i] = e2[i] + 52 - 14 * cf[i];
  }

  // 7) Grille de recherche rapide
  const grid = new Map();
  for (let i = 0; i < N; i++) {
    const key = (Math.floor(X[i] / CELL) + 64) * 8192 + (Math.floor(Y[i] / CELL) + 64);
    let arr = grid.get(key);
    if (!arr) { arr = []; grid.set(key, arr); }
    arr.push(i);
  }

  track = { N, x: X, y: Y, tx, ty, nx, ny, s, k, cf, e1, e2, e3, grid, length, W, H, corners, marks, gates: [], drsZones: OPT.drs ? drsRaw.map(([a, b]) => [a, Math.min(b, N - 1)]) : [], lights: [] };
  for (let i = 0; i < N; i += 60) track.lights.push({ x: X[i], y: Y[i] });

  // Voie des stands (côté intérieur de la ligne droite des stands) et emplacements
  const sRel = new Float64Array(N);
  const pitIdx = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    sRel[i] = s[i] > length * 0.5 ? s[i] - length : s[i];
    if (sRel[i] >= PIT_S0 && sRel[i] <= PIT_S1) pitIdx[i] = 1;
  }
  track.sRel = sRel;
  track.pitIdx = pitIdx;
  track.bays = [];
  for (let kb = 0; kb < 12; kb++) {
    const sb = PIT_BAY0 + kb * PIT_BAY_GAP;
    let ib = 0, bd = Infinity;
    for (let m = 0; m < N; m++) { const d = Math.abs(sRel[m] - sb); if (d < bd) { bd = d; ib = m; } }
    track.bays.push({
      i: ib, sRel: sb,
      x: X[ib] + nx[ib] * (TRACK_HALF_W + 20), y: Y[ib] + ny[ib] * (TRACK_HALF_W + 20),
      angle: Math.atan2(ty[ib], tx[ib])
    });
  }

  // 8) Portes des secteurs (ligne d'arrivée = porte 2)
  const idxAt = (frac) => { let i = 0; while (i < N - 1 && s[i] < length * frac) i++; return i; };
  track.gates = [idxAt(0.34), idxAt(0.68), 0].map((i) => ({
    x: X[i], y: Y[i], tx: tx[i], ty: ty[i], nx: nx[i], ny: ny[i], hw: e3[i], i
  }));

  buildSpeedProfile();
  return track;
}

function smoothLoop(arr, w) {
  const N = arr.length, out = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    let sum = 0;
    for (let j = -w; j <= w; j++) sum += arr[(i + j + N) % N];
    out[i] = sum / (2 * w + 1);
  }
  return out;
}

// Vitesse conseillée pour le bot en chaque point (freinage et accélération réalistes)
let speedProfile = null;
function buildSpeedProfile() {
  const N = track.N;
  const prof = new Float64Array(N);
  const mu = 0.92 * (weather === "rain" ? WET_GRIP : 1), vTop = 5.0;
  for (let i = 0; i < N; i++) {
    const denom = Math.abs(track.k[i]) - mu * DOWNFORCE;
    const v = denom <= 1e-6 ? vTop : Math.sqrt(mu * GRIP_BASE / denom);
    prof[i] = Math.min(vTop, Math.max(0.7, v));
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = N - 1; i >= 0; i--) {
      const j = (i + 1) % N;
      prof[i] = Math.min(prof[i], Math.sqrt(prof[j] * prof[j] + 2 * (weather === "rain" ? 0.022 : 0.032) * DS));
    }
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < N; i++) {
      const j = (i - 1 + N) % N;
      prof[i] = Math.min(prof[i], Math.sqrt(prof[j] * prof[j] + 2 * 0.007 * DS));
    }
  }
  speedProfile = prof;
}

/* ---------- Recherche du point de piste le plus proche ---------- */
const LOC = { i: -1, d: 0, dist: 1e9, zone: 4 };
const SURFACES = [
  { grip: 1.0, drag: 1.0 },       // 0 asphalte
  { grip: 0.93, drag: 0.9995 },   // 1 vibreur
  { grip: 0.40, drag: 0.990 },    // 2 gravier (freine fort)
  { grip: 0.55, drag: 0.997 },    // 3 herbe
  { grip: 0.50, drag: 0.990 }     // 4 hors zone
];

function locate(x, y) {
  const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
  let best = -1, bd = 1e18;
  for (let a = -1; a <= 1; a++) {
    for (let b = -1; b <= 1; b++) {
      const arr = track.grid.get((gx + a + 64) * 8192 + (gy + b + 64));
      if (!arr) continue;
      for (let m = 0; m < arr.length; m++) {
        const i = arr[m];
        const dx = x - track.x[i], dy = y - track.y[i];
        const d2 = dx * dx + dy * dy;
        if (d2 < bd) { bd = d2; best = i; }
      }
    }
  }
  LOC.i = best;
  LOC.pit = false;
  if (best < 0) { LOC.zone = 4; LOC.d = 1e9; LOC.dist = 1e9; return LOC; }
  const dist = Math.sqrt(bd);
  LOC.dist = dist;
  LOC.d = (x - track.x[best]) * track.nx[best] + (y - track.y[best]) * track.ny[best];
  LOC.zone = dist <= TRACK_HALF_W ? 0 : dist <= track.e1[best] ? 1 : dist <= track.e2[best] ? 2 : dist <= track.e3[best] - 5 ? 3 : 4;
  if (OPT.tyres && track.pitIdx[best] && LOC.d > 0 && dist > TRACK_HALF_W && dist <= TRACK_HALF_W + PIT_W) { LOC.zone = 0; LOC.pit = true; }   // voie des stands = asphalte
  return LOC;
}

/* =========================================================
   Dessin du circuit (pré-dessiné par morceaux)
   ========================================================= */
let patterns = null;       // petites textures
const patCache = new WeakMap();
const chunks = new Map();
let trackPaths = null;
let miniCanvas = null;
let miniInfo = null;

function makeNoise(w, base, spread, dots) {
  const c = document.createElement("canvas");
  c.width = c.height = w;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, w, w);
  let seed = 12345;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < dots; i++) {
    const v = Math.floor((rnd() - 0.5) * spread);
    g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`;
    g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * w), 2, 2);
  }
  return c;
}

function patternFor(g, name) {
  if (!patterns) {
    patterns = {
      grass: makeNoise(128, "#28662d", 70, 900),
      asphalt: makeNoise(128, "#3c3e43", 40, 700),
      gravel: makeNoise(128, "#bba982", 90, 900)
    };
  }
  let m = patCache.get(g);
  if (!m) { m = {}; patCache.set(g, m); }
  if (!m[name]) m[name] = g.createPattern(patterns[name], "repeat");
  return m[name];
}

// Bande autour de la piste de demi-largeur "off" (tableau), à remplir en "evenodd"
function stripPath(off, add) {
  const p = new Path2D();
  const N = track.N;
  for (const sg of [1, -1]) {
    for (let i = 0; i < N; i++) {
      const o = (off[i] + (add || 0)) * sg;
      const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
      if (i === 0) p.moveTo(X, Y); else p.lineTo(X, Y);
    }
    p.closePath();
  }
  return p;
}

function loopPath(offFn, sg) {
  const p = new Path2D();
  const N = track.N;
  for (let i = 0; i < N; i++) {
    const o = offFn(i) * sg;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (i === 0) p.moveTo(X, Y); else p.lineTo(X, Y);
  }
  p.closePath();
  return p;
}

function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function standPaths(i0, i1, side, offA, offB, rnd) {
  const palette = ["#c0392b", "#2c6fb7", "#e5e5e5", "#f0b429", "#6b7280"];
  const paths = palette.map(() => new Path2D());
  const N = track.N;
  for (let i = i0; i < i1; i += 3) {
    const a = (i + N) % N, b = (i + 3 + N) % N;
    const pa1 = [track.x[a] + track.nx[a] * side * (track.e3[a] + offA), track.y[a] + track.ny[a] * side * (track.e3[a] + offA)];
    const pa2 = [track.x[a] + track.nx[a] * side * (track.e3[a] + offB), track.y[a] + track.ny[a] * side * (track.e3[a] + offB)];
    const pb1 = [track.x[b] + track.nx[b] * side * (track.e3[b] + offA), track.y[b] + track.ny[b] * side * (track.e3[b] + offA)];
    const pb2 = [track.x[b] + track.nx[b] * side * (track.e3[b] + offB), track.y[b] + track.ny[b] * side * (track.e3[b] + offB)];
    const p = paths[Math.floor(rnd() * palette.length)];
    p.moveTo(pa1[0], pa1[1]); p.lineTo(pb1[0], pb1[1]); p.lineTo(pb2[0], pb2[1]); p.lineTo(pa2[0], pa2[1]); p.closePath();
  }
  return { palette, paths };
}

function prepareTrackPaths() {
  const N = track.N;
  const e0 = new Float64Array(N).fill(TRACK_HALF_W);
  const P = {};
  P.wall = stripPath(track.e3, 6);
  P.grass = stripPath(track.e3, 0);
  P.gravel = stripPath(track.e2, 0);
  P.kerbBase = stripPath(track.e1, 0);
  P.asphalt = stripPath(e0, 0);

  // vibreurs rouges
  P.kerbRed = new Path2D();
  for (const sg of [1, -1]) {
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      if (track.e1[i] - TRACK_HALF_W < 1.2) continue;
      if (Math.floor(track.s[i] / 14) % 2 !== 0) continue;
      const q = [[i, TRACK_HALF_W], [j, TRACK_HALF_W], [j, track.e1[j]], [i, track.e1[i]]];
      q.forEach(([m, o], n) => {
        const X = track.x[m] + track.nx[m] * o * sg, Y = track.y[m] + track.ny[m] * o * sg;
        if (n === 0) P.kerbRed.moveTo(X, Y); else P.kerbRed.lineTo(X, Y);
      });
      P.kerbRed.closePath();
    }
  }

  P.edgeL = loopPath(() => TRACK_HALF_W - 2, 1);
  P.edgeR = loopPath(() => TRACK_HALF_W - 2, -1);
  P.armcoL = loopPath((i) => track.e3[i] + 3, 1);
  P.armcoR = loopPath((i) => track.e3[i] + 3, -1);
  P.centre = loopPath(() => 0, 1);

  // piles de pneus dans les virages
  P.tyres = new Path2D();
  for (const sg of [1, -1]) {
    for (let i = 0; i < N; i += 3) {
      if (track.cf[i] < 0.5) continue;
      const o = (track.e3[i] + 8) * sg;
      const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
      P.tyres.moveTo(X + 3.5, Y);
      P.tyres.arc(X, Y, 3.5, 0, Math.PI * 2);
    }
  }

  // tribunes et bâtiment des stands
  const rnd = mulberry(7);
  P.stands = [];
  const L = track.length;
  const idxS = (sv) => { let i = 0; while (i < N - 1 && track.s[i] < (sv + L) % L) i++; return i; };
  P.stands.push(standPaths(idxS(-450), idxS(-450) + 110, -1, 14, 38, rnd));
  P.stands.push(standPaths(idxS(-100), idxS(-100) + 90, -1, 14, 38, rnd));
  for (const nm of ["Abbey", "Copse", "Stowe", "Club", "Luffield"]) {
    const c = track.corners.find((q) => q.name === nm);
    P.stands.push(standPaths(c.i - 25, c.i + 25, -c.turn, 56, 78, rnd));
  }
  // bâtiment des stands (côté intérieur, le long de la ligne droite des stands)
  P.pits = new Path2D();
  const i0 = idxS(-520), i1 = i0 + 190;
  for (let m = i0; m <= i1; m++) {
    const i = (m + N) % N, o = track.e3[i] + 40;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (m === i0) P.pits.moveTo(X, Y); else P.pits.lineTo(X, Y);
  }
  for (let m = i1; m >= i0; m--) {
    const i = (m + N) % N, o = track.e3[i] + 100;
    P.pits.lineTo(track.x[i] + track.nx[i] * o, track.y[i] + track.ny[i] * o);
  }
  P.pits.closePath();

  // arbres
  P.trees = [new Path2D(), new Path2D(), new Path2D()];
  const tr = mulberry(99);
  for (let i = 0; i < N; i += 5) {
    for (const sg of [1, -1]) {
      if (tr() > 0.8) continue;
      const off = track.e3[i] + 95 + tr() * 110;
      const X = track.x[i] + track.nx[i] * off * sg + (tr() - 0.5) * 30;
      const Y = track.y[i] + track.ny[i] * off * sg + (tr() - 0.5) * 30;
      const l = locate(X, Y);
      if (l.i >= 0 && l.dist < track.e3[l.i] + 70) continue;
      const r = 6 + tr() * 8;
      const p = P.trees[Math.floor(tr() * 3)];
      p.moveTo(X + r, Y);
      p.arc(X, Y, r, 0, Math.PI * 2);
    }
  }
  // voie des stands : bande d'asphalte à droite de la ligne droite
  P.pitLane = new Path2D();
  P.pitOuter = new Path2D();
  const laneIdx = [];
  for (let i = 0; i < N; i++) if (track.pitIdx[i]) laneIdx.push(i);
  laneIdx.sort((a, b) => track.sRel[a] - track.sRel[b]);     // dans l'ordre de la course (l'indice 0 est au milieu)
  laneIdx.forEach((i, n) => {
    const X = track.x[i] + track.nx[i] * TRACK_HALF_W, Y = track.y[i] + track.ny[i] * TRACK_HALF_W;
    if (n === 0) P.pitLane.moveTo(X, Y); else P.pitLane.lineTo(X, Y);
  });
  for (let n = laneIdx.length - 1; n >= 0; n--) {
    const i = laneIdx[n], o = TRACK_HALF_W + PIT_W;
    P.pitLane.lineTo(track.x[i] + track.nx[i] * o, track.y[i] + track.ny[i] * o);
  }
  P.pitLane.closePath();
  laneIdx.forEach((i, n) => {
    const o = TRACK_HALF_W + PIT_W;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    if (n === 0) P.pitOuter.moveTo(X, Y); else P.pitOuter.lineTo(X, Y);
  });
  P.pitEntry = laneIdx[0];
  trackPaths = P;
}

function drawTrackLayers(g) {
  const P = trackPaths;
  // mur
  g.fillStyle = "#454a52"; g.fill(P.wall, "evenodd");
  // herbe de dégagement
  g.fillStyle = patternFor(g, "grass"); g.fill(P.grass, "evenodd");
  // gravier
  g.fillStyle = patternFor(g, "gravel"); g.fill(P.gravel, "evenodd");
  // base blanche des vibreurs puis asphalte
  g.fillStyle = "#ececec"; g.fill(P.kerbBase, "evenodd");
  g.fillStyle = patternFor(g, "asphalt"); g.fill(P.asphalt, "evenodd");
  g.fillStyle = "#d62828"; g.fill(P.kerbRed);
  if (OPT.tyres) {
    // voie des stands, ligne jaune, emplacements numérotés et flèche d'entrée
    g.fillStyle = patternFor(g, "asphalt"); g.fill(P.pitLane);
    g.fillStyle = "rgba(255,255,255,0.05)"; g.fill(P.pitLane);
    g.strokeStyle = "rgba(255,210,60,0.9)"; g.lineWidth = 1.8; g.stroke(P.pitOuter);
    g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.5; g.font = "bold 11px Arial"; g.textAlign = "center";
    track.bays.forEach((b, kb) => {
      g.save();
      g.translate(b.x, b.y); g.rotate(b.angle);
      g.strokeRect(-16, -13, 32, 26);
      g.fillStyle = "rgba(255,255,255,0.7)"; g.fillText(String(kb + 1), 0, 4);
      g.restore();
    });
    {
      const i = P.pitEntry, o = TRACK_HALF_W + 17;
      g.save();
      g.translate(track.x[i] + track.nx[i] * o, track.y[i] + track.ny[i] * o);
      g.rotate(Math.atan2(track.ty[i], track.tx[i]));
      g.fillStyle = "rgba(255,210,60,0.9)"; g.font = "bold 13px Arial"; g.textAlign = "left";
      g.fillText("PIT ▶", 20, 5);
      g.restore();
    }
  }
  // trajectoire (gomme)
  g.strokeStyle = "rgba(0,0,0,0.10)"; g.lineWidth = 16; g.stroke(P.centre);
  // lignes de bord
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 1.6;
  g.stroke(P.edgeL); g.stroke(P.edgeR);
  // glissières
  g.strokeStyle = "#a9b0b9"; g.lineWidth = 3;
  g.stroke(P.armcoL); g.stroke(P.armcoR);
  g.fillStyle = "#17181a"; g.fill(P.tyres);
  g.strokeStyle = "#f2f2f2"; g.lineWidth = 0.8; g.stroke(P.tyres);

  // bâtiment des stands
  g.fillStyle = "#d3d8de"; g.fill(P.pits);
  g.strokeStyle = "#7b838c"; g.lineWidth = 2; g.stroke(P.pits);

  // tribunes
  for (const st of P.stands) {
    st.paths.forEach((p, k) => { g.fillStyle = st.palette[k]; g.fill(p); });
  }

  // arbres
  const cols = ["#1d4a28", "#245c32", "#2d6e3b"];
  P.trees.forEach((p, k) => { g.fillStyle = cols[k]; g.fill(p); });

  // ligne d'arrivée (damier) + cases de la grille de départ
  const i0 = 0;
  const ang = Math.atan2(track.ty[i0], track.tx[i0]);
  g.save();
  g.translate(track.x[i0], track.y[i0]);
  g.rotate(ang);
  const cell = (2 * TRACK_HALF_W) / 11;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 11; c++) {
      g.fillStyle = (r + c) % 2 ? "#111" : "#f5f5f5";
      g.fillRect(r * cell - cell, -TRACK_HALF_W + c * cell, cell, cell);
    }
  }
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 1.5;
  for (const [so, lat] of [[-28, -12], [-60, 12]]) {
    g.strokeRect(so - 11, lat - 6, 20, 12);
  }
  g.restore();

  // portes de secteur (discrètes)
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    const gt = track.gates[k];
    g.beginPath();
    g.moveTo(gt.x - gt.nx * TRACK_HALF_W, gt.y - gt.ny * TRACK_HALF_W);
    g.lineTo(gt.x + gt.nx * TRACK_HALF_W, gt.y + gt.ny * TRACK_HALF_W);
    g.stroke();
  }

  // zones DRS : repère vert + inscription au sol
  for (const z of track.drsZones) {
    const i = z[0];
    g.save();
    g.translate(track.x[i], track.y[i]);
    g.rotate(Math.atan2(track.ty[i], track.tx[i]));
    g.fillStyle = "rgba(90,255,150,0.55)";
    g.fillRect(0, -TRACK_HALF_W, 4, 2 * TRACK_HALF_W);
    g.font = "bold 22px Arial";
    g.textAlign = "left";
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.fillText("DRS", 14, 8);
    g.restore();
  }

  // noms des virages et des lignes droites
  g.font = "bold 30px Arial";
  g.textAlign = "center";
  g.lineWidth = 4;
  const labels = { Becketts2: "", "The Loop": "The Loop" };
  for (const c of track.corners) {
    const name = c.name in labels ? labels[c.name] : c.name;
    if (!name) continue;
    const i = c.i, o = (track.e3[i] + 44) * -c.turn;
    const X = track.x[i] + track.nx[i] * o, Y = track.y[i] + track.ny[i] * o;
    g.strokeStyle = "rgba(0,0,0,0.55)"; g.strokeText(name, X, Y);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.fillText(name, X, Y);
  }
  const straightNames = { pit: "Hamilton Straight", Wellington: "Wellington Straight", NatPits: "National Pits Straight", Hangar: "Hangar Straight" };
  g.font = "bold 24px Arial";
  for (const m of track.marks) {
    const i = m.i, o = track.e3[i] + 34;
    const X = track.x[i] - track.nx[i] * o, Y = track.y[i] - track.ny[i] * o;
    g.strokeStyle = "rgba(0,0,0,0.5)"; g.strokeText(straightNames[m.name], X, Y);
    g.fillStyle = "rgba(255,255,255,0.7)"; g.fillText(straightNames[m.name], X, Y);
  }
}

function renderChunk(cx, cy) {
  const c = document.createElement("canvas");
  c.width = c.height = CH + 2;
  const g = c.getContext("2d");
  g.translate(1 - cx * CH, 1 - cy * CH);
  g.fillStyle = patternFor(g, "grass");
  g.fillRect(cx * CH - 1, cy * CH - 1, CH + 2, CH + 2);
  drawTrackLayers(g);
  return c;
}

function chunkKey(cx, cy) { return cx * 1000 + cy; }

function chunkNearTrack(cx, cy) {
  const mx = cx * CH + CH / 2, my = cy * CH + CH / 2;
  const lim = CH * 0.72 + 290;
  for (let i = 0; i < track.N; i += 4) {
    if (Math.abs(track.x[i] - mx) < lim && Math.abs(track.y[i] - my) < lim) {
      if (Math.hypot(track.x[i] - mx, track.y[i] - my) < lim) return true;
    }
  }
  return false;
}

async function prepareChunks(onProgress) {
  const cols = Math.ceil(track.W / CH), rows = Math.ceil(track.H / CH);
  const list = [];
  for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) if (chunkNearTrack(cx, cy)) list.push([cx, cy]);
  for (let n = 0; n < list.length; n++) {
    const [cx, cy] = list[n];
    chunks.set(chunkKey(cx, cy), renderChunk(cx, cy));
    if (n % 4 === 0) {
      if (onProgress) onProgress((n + 1) / list.length);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
}

function drawWorld(g, x0, y0, x1, y1) {
  g.fillStyle = patternFor(g, "grass");
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let cx = Math.floor(x0 / CH); cx <= Math.floor(x1 / CH); cx++) {
    for (let cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) {
      const ch = chunks.get(chunkKey(cx, cy));
      if (ch) g.drawImage(ch, cx * CH - 1, cy * CH - 1);
    }
  }
}

function buildMinimap() {
  const MW = 230, MH = 130, pad = 8;
  const scale = Math.min((MW - 2 * pad) / track.W, (MH - 2 * pad) / track.H) * 1.0;
  const ox = (MW - track.W * scale) / 2, oy = (MH - track.H * scale) / 2;
  miniCanvas = document.createElement("canvas");
  miniCanvas.width = MW; miniCanvas.height = MH;
  const g = miniCanvas.getContext("2d");
  g.fillStyle = "rgba(10,12,16,0.7)";
  g.fillRect(0, 0, MW, MH);
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.lineWidth = 3; g.lineJoin = "round";
  g.beginPath();
  for (let i = 0; i < track.N; i += 3) {
    const X = ox + track.x[i] * scale, Y = oy + track.y[i] * scale;
    if (i === 0) g.moveTo(X, Y); else g.lineTo(X, Y);
  }
  g.closePath(); g.stroke();
  g.fillStyle = "#fff";
  g.fillRect(ox + track.x[0] * scale - 2, oy + track.y[0] * scale - 2, 4, 4);
  miniInfo = { MW, MH, scale, ox, oy };
}

/* =========================================================
   Placement sur la grille
   ========================================================= */
function gridSpot(sOff, lat) {
  const target = track.length + sOff;
  let i = 0;
  while (i < track.N - 1 && track.s[i] < target) i++;
  return {
    x: track.x[i] + track.nx[i] * lat,
    y: track.y[i] + track.ny[i] * lat,
    angle: Math.atan2(track.ty[i], track.tx[i]),
    i
  };
}

/* =========================================================
   Physique (appelée à pas fixe : STEP)
   ========================================================= */
function updatePlayer(player, controls, padIndex) {
  const c = player.finished ? {} : controls;
  const input = player.finished ? { throttle: 0, brake: 0, steer: 0, analog: false } : readInput(c, padIndex);
  const throttle = input.throttle > 0.03 ? input.throttle : 0;
  const brakeKey = input.brake > 0.03 ? input.brake : 0;
  const steerIn = input.steer;
  player.thr = throttle;
  player.brk = brakeKey;

  const cos = Math.cos(player.angle);
  const sin = Math.sin(player.angle);
  let vF = player.vx * cos + player.vy * sin;     // vitesse vers l'avant
  let vL = -player.vx * sin + player.vy * cos;    // vitesse latérale (glissement)
  const speed = Math.hypot(player.vx, player.vy);

  const here = locate(player.x, player.y);
  const surf = SURFACES[here.zone];
  if (here.i >= 0) player.ti = here.i;
  player.zone = here.zone;
  player.inPit = here.pit;
  // entrée / sortie de la voie des stands (le limiteur ne s'active que si on y entre vraiment)
  const rsHere = track.sRel[here.i >= 0 ? here.i : player.ti];
  if (!player.pitMode) {
    if (here.pit && here.dist > TRACK_HALF_W + 8 && rsHere >= PIT_S0 && rsHere <= PIT_S0 + 300) player.pitMode = true;
  } else if (!here.pit || rsHere > PIT_S1) {
    player.pitMode = false;
  }

  const wet = weather === "rain" ? (here.zone <= 1 ? WET_GRIP : 0.85) : 1;
  const grip = (GRIP_BASE + DOWNFORCE * speed * speed) * surf.grip * wet * player.tyreGrip;

  // ---------- Direction : le braquage max dépend de l'adhérence disponible ----------
  const maxLock = Math.min(0.5, Math.atan(1.25 * WHEELBASE * grip / (speed * speed + 0.3)));
  player.steer += (steerIn * maxLock - player.steer) * (input.analog ? 0.35 : steerIn ? 0.12 : 0.3);
  player.steer = Math.max(-maxLock, Math.min(maxLock, player.steer));
  player.maxLock = maxLock;                                   // (les bots s'en servent pour doser le volant)
  let yaw = (vF / WHEELBASE) * Math.tan(player.steer);

  // ---------- Force longitudinale voulue ----------
  let wanted;
  if (player.finished) {
    wanted = -Math.sign(vF) * Math.min(Math.abs(vF), BRAKE * 0.5);
  } else if (throttle) {
    wanted = vF < 0 ? BRAKE * throttle : ENGINE * throttle * Math.max(0, 1 - vF / TOP_SPEED);
  } else if (brakeKey) {
    wanted = vF > 0.05 ? -BRAKE * brakeKey : -REVERSE_ENGINE * brakeKey * Math.max(0, 1 + vF / REVERSE_TOP);
  } else {
    wanted = -Math.sign(vF) * Math.min(Math.abs(vF), ENGINE_BRAKE);
  }

  // ---------- Traction (propulsion) ----------
  const driving = wanted > 0 && vF >= 0;
  const cap = driving ? grip * 0.85 : grip * 1.1;
  const applied = Math.max(-cap, Math.min(cap, wanted));
  const wheelspin = driving ? Math.max(0, wanted / cap - 1) : 0;
  const lockup = !driving && wanted < 0 && vF > 0.05 ? Math.max(0, -wanted / cap - 1) : 0;

  // ---------- Cercle d'adhérence ----------
  const used = Math.min(grip, Math.abs(applied));
  let budget = Math.max(Math.sqrt(grip * grip - used * used), grip * 0.25);
  budget *= 1 - Math.min(0.4, (wheelspin + lockup) * 0.3);

  // ---------- Force latérale : courbe de pneu (pic puis glissement) ----------
  const slip = Math.atan2(vL, Math.max(Math.abs(vF), 0.8));
  const x = Math.abs(slip) / SLIP_PEAK;
  const frac = x <= 1 ? x : x < 2 ? 1 - (1 - SLIDE_RATIO) * (x - 1) : SLIDE_RATIO;
  let latForce = -Math.sign(vL) * budget * frac;
  if (Math.abs(latForce) > Math.abs(vL)) latForce = -vL;
  const sliding = x > 1;

  // Survirage : l'arrière qui glisse fait tourner la voiture encore plus
  if (sliding) yaw += -vL * (throttle ? 0.008 : 0.003);

  // ---------- Application ----------
  const aero = (1 - 0.4 * player.draft) * (player.drs ? DRS_DRAG : 1);   // aspiration + aileron ouvert
  vF += applied - DRAG * aero * vF * Math.abs(vF) - Math.sign(vF) * Math.min(Math.abs(vF), ROLL);
  vL += latForce;
  vF *= surf.drag;
  vL *= surf.drag;

  player.vx = vF * cos - vL * sin;
  player.vy = vF * sin + vL * cos;

  // limiteur de vitesse de la voie des stands (freinage progressif)
  if (player.pitMode) {
    const sp = Math.hypot(player.vx, player.vy);
    if (sp > PIT_LIMIT) {
      const k = (sp - Math.min(sp - PIT_LIMIT, 0.04)) / sp;
      player.vx *= k; player.vy *= k;
    }
  }

  player.yawRate += (yaw - player.yawRate) * 0.4;
  player.angle += player.yawRate;

  // ---------- Déplacement ----------
  let nx = player.x + player.vx;
  let ny = player.y + player.vy;

  // ---------- Mur : on ne traverse pas, on rebondit ----------
  const there = locate(nx, ny);
  if (there.i >= 0 && there.zone === 4) {
    const i = there.i;
    const sg = there.d >= 0 ? 1 : -1;
    const wx = track.nx[i] * sg, wy = track.ny[i] * sg;           // normale vers l'extérieur
    const wallPos = track.e3[i] - 5;
    const vn = player.vx * wx + player.vy * wy;
    if (vn > 0) {
      player.vx -= 1.2 * vn * wx;                                  // rebond amorti
      player.vy -= 1.2 * vn * wy;
      player.vx *= 0.85; player.vy *= 0.85;                        // frottement
      player.yawRate *= 0.5;
      if (vn > 0.4) {
        rumble(padIndex, Math.min(1, vn / 3), 0.6, 150);
        player.shake = Math.max(player.shake, Math.min(10, vn * 5));
        if (player.human || (player1 && Math.hypot(player.x - player1.x, player.y - player1.y) < 600)) Sound.thud(Math.min(1, vn / 3));
        if (vn > 1.5 && player.human && (!player.lastHit || gameTime - player.lastHit > 3000)) { player.lastHit = gameTime; toast("Contact avec le mur !", "warn"); }
        for (let k = 0; OPT.fx && k < 8 && particles.length < 300; k++) {
          particles.push({ x: nx, y: ny, vx: -wx * Math.random() * 1.5 + (Math.random() - 0.5) * 1.5, vy: -wy * Math.random() * 1.5 + (Math.random() - 0.5) * 1.5, life: 1, size: 1.5, spark: true });
        }
      }
    }
    nx = track.x[i] + wx * (wallPos - 0.5);
    ny = track.y[i] + wy * (wallPos - 0.5);
  }

  player.x = nx;
  player.y = ny;
  player.velocity = Math.hypot(player.vx, player.vy);
  pitLogic(player);

  // ---------- Intensité de patinage (traces, fumée, HUD) ----------
  const slideSkid = sliding && speed > 0.6 ? Math.min(1, 0.3 + (x - 1) * 0.7) : 0;
  player.skid = Math.max(slideSkid, Math.min(1, wheelspin * 0.7), Math.min(1, lockup * 0.8));

  // ---------- Usure des pneus : plus on glisse et on attaque, plus ils s'usent ----------
  const cmp = COMPOUNDS[player.comp];
  if (OPT.tyres && !player.pitTimer) {
    const latG = Math.abs(player.yawRate * vF);
    player.wear = Math.min(1, player.wear + cmp.wear * (WEAR_BASE * (0.3 + speed / TOP_REF) + WEAR_SLIP * player.skid + WEAR_LAT * Math.min(2, latG / 0.03)));
  }
  player.tyreGrip = OPT.tyres ? cmp.grip * (1 - 0.28 * player.wear * player.wear) : 1;   // l'adhérence s'effondre vers la fin
  if (player.skid > 0.5 && stepCount % 8 === 0) rumble(padIndex, 0.15, player.skid * 0.5, 130);
  if (here.zone >= 1 && here.zone <= 3 && speed > 1.5) player.shake = Math.max(player.shake, here.zone === 1 ? 0.9 : 1.4);
}

// Arrêt aux stands : on s'immobilise dans son emplacement et les mécaniciens changent les pneus
function pitLogic(p) {
  if (!p.pitMode || p.finished) { p.pitTimer = 0; p.pitServed = false; return; }
  const bay = track.bays[p.bay];
  if (!bay) return;
  const dx = p.x - bay.x, dy = p.y - bay.y;
  const along = dx * Math.cos(bay.angle) + dy * Math.sin(bay.angle);
  const lateral = -dx * Math.sin(bay.angle) + dy * Math.cos(bay.angle);
  if (p.pitServed) {                                  // arrêt déjà fait : on repart, on ne se refait pas servir
    if (Math.abs(along) > 20) p.pitServed = false;
    return;
  }
  if (Math.abs(along) < 14 && Math.abs(lateral) < 12 && Math.hypot(p.vx, p.vy) < 0.35) {
    p.pitTimer += STEP * 1000;
    p.vx *= 0.7; p.vy *= 0.7;
    if (p.pitTimer >= PIT_TIME) changeTyres(p);
  } else {
    p.pitTimer = 0;
  }
}

function changeTyres(p) {
  p.comp = p.nextComp;
  p.wear = 0;
  p.tyreGrip = COMPOUNDS[p.comp].grip;
  p.warnedWear = false;
  p.pitStops++;
  p.pitTimer = 0;
  p.pitDone = true;
  p.pitServed = true;
  if (p.human) {
    toast(`${p.name} · Pneus changés : ${COMPOUNDS[p.comp].name}`, "good", 2600);
    Sound.beep(1200, 0.05, "square", 0.12);
    setTimeout(() => Sound.beep(1200, 0.05, "square", 0.12), 90);
  } else {
    p.nextComp = p.comp === 0 ? 2 : p.comp === 2 ? 1 : (Math.random() < 0.5 ? 0 : 2);
  }
  for (let k = 0; k < 10 && particles.length < 380; k++) {
    particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 2.5, vy: (Math.random() - 0.5) * 2.5, life: 1, size: 1.5, spark: true });
  }
}

// Limites de piste : sortir sur l'herbe/le gravier à pleine vitesse = avertissement, 3 avertissements = +5 s
function trackLimits(p) {
  if (!OPT.penalties) return;
  const off = p.zone >= 2;
  if (off && !p.wasOff && started && gameTime > 6000 && !p.finished && !p.pitMode && p.velocity > 1.2 && gameTime - p.lastWarn > PEN_WARN_COOLDOWN) {
    p.lastWarn = gameTime;
    p.warns++;
    if (p.warns % 3 === 0) {
      p.penalty += 5000;
      if (p.human) toast(`${p.name} · Pénalité +5 s (limites de piste)`, "warn", 3200);
    } else if (p.human) {
      toast(`${p.name} · Limites de piste : avertissement ${p.warns % 3}/3`, "warn", 2200);
    }
  }
  p.wasOff = off;
}

/* =========================================================
   Pilotes IA : de vrais bots qui conduisent avec la MÊME physique que toi
   (ils freinent, patinent, glissent, tapent les murs, s'aspirent, doublent...)
   ========================================================= */
const BOT_NAMES = ["Verstappen", "Leclerc", "Hamilton", "Norris", "Piastri", "Russell", "Antonelli", "Alonso", "Stroll", "Gasly", "Colapinto", "Sainz", "Albon", "Hulkenberg", "Bortoleto", "Ocon", "Bearman", "Hadjar", "Lawson", "Perez"];
const BOT_COLORS = ["#200be4", "#d61010", "#d61010", "#e68a22", "#15d6dd", "#15d6dd", "#0e8855", "#116bbe", "#dfdfdf", "#5b7e16", "#504b4d", "#b08968"];
const HUMAN_GRID_POS = 6;       // les humains partent en milieu de grille (pour avoir des dépassements à faire)
const DIFFICULTY = {
  easy: { pace: 0.94, mistake: 0.10 },
  normal: { pace: 1.0, mistake: 0.07 },
  hard: { pace: 1.025, mistake: 0.04 }
};
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function makeBotBrain(skill, diff) {
  return {
    skill,
    pace: (0.9 + 0.1 * skill) * diff.pace * (weather === "rain" ? 0.96 : 1),   // les bots lents roulent ~10 % moins vite
    lineSkill: 0.6 + 0.4 * skill,                 // précision de la trajectoire
    aggr: 0.3 + Math.random() * 0.7,              // envie de doubler
    mistakeProb: diff.mistake * (1.3 - skill),    // risque d'erreur par virage
    reaction: 150 + Math.random() * 450,          // temps de réaction au départ (ms)
    passSide: Math.random() < 0.5 ? -1 : 1,
    bias: (Math.random() - 0.5) * 8,
    lineOff: 0, stuck: 0, recover: 0, mistake: 1, lastCorner: -1,
    mode: "race", pitAt: 0.55 + Math.random() * 0.2          // stratégie : arrêt aux stands quand les pneus sont usés
  };
}

function latOf(c) {
  const i = c.ti;
  return (c.x - track.x[i]) * track.nx[i] + (c.y - track.y[i]) * track.ny[i];
}

// Le "cerveau" : lit la situation et renvoie des commandes (gaz, frein, volant) comme le ferait un joueur
function botControls(bot) {
  const br = bot.brain, N = track.N;
  const i0 = bot.ti;
  const v = bot.velocity;
  const lat = latOf(bot);
  const lim = TRACK_HALF_W - 10;
  const rs = track.sRel[i0];

  // Stratégie : si les pneus sont usés, on rentre aux stands au prochain passage
  if (br.mode === "race") {
    if (OPT.tyres && !bot.finished && bot.wear > br.pitAt && bot.lap < totalLaps - 1 && bot.pitStops < 3 && rs > PIT_S0 - 200 && rs < PIT_S0 - 110) br.mode = "in";
  } else if (br.mode === "in" && bot.pitDone) {
    br.mode = "out"; bot.pitDone = false;
  } else if (br.mode === "out" && rs > PIT_S1 - 80) {
    br.mode = "race";
  }
  if (br.mode !== "race" && (rs > PIT_S1 || rs < PIT_S0 - 320)) br.mode = "race";

  // Marche arrière pour se dégager (voiture bloquée contre un mur / en tête-à-queue)
  const jj = (i0 + 10) % N;
  const dLine = wrapA(Math.atan2(track.y[jj] - bot.y, track.x[jj] - bot.x) - bot.angle);
  if (br.recover > 0) {
    br.recover--;
    return { ai: { throttle: 0, brake: 1, steer: -clamp(dLine * 2, -1, 1) } };
  }
  if (started && gameTime > 3000 && v < 0.12 && !bot.finished && !bot.pitMode) br.stuck++; else br.stuck = 0;
  if (br.stuck > 90) { br.recover = 110; br.stuck = 0; }

  // Ligne idéale : on se décale vers l'intérieur du virage à venir
  const ahead = Math.round((24 + v * 26) / DS);
  const j = (i0 + ahead) % N;
  let kAvg = 0;
  for (let m = -10; m <= 40; m += 5) kAvg += track.k[(j + m + N) % N];
  kAvg /= 11;
  let off = clamp(kAvg * 9000 * br.lineSkill + br.bias, -lim, lim);

  // Trafic : voiture devant (on la double si on peut), voitures à côté (on laisse de la place)
  const myProg = progress(bot);
  let front = null, frontGap = 1e9, side = 0;
  for (const c of cars) {
    if (c === bot) continue;
    const ds = progress(c) - myProg;
    const dl = latOf(c) - lat;
    if (ds > 0 && ds < 170 && Math.abs(dl) < 34 && ds < frontGap) { front = c; frontGap = ds; }
    if (Math.abs(ds) < 26 && Math.abs(dl) < 32) side += (dl > 0 ? -1 : dl < 0 ? 1 : br.passSide) * (32 - Math.abs(dl));
  }
  let vCap = Infinity;
  if (front) {
    const fl = latOf(front);
    const dl = fl - lat;
    let dir = dl > 6 ? -1 : dl < -6 ? 1 : br.passSide;
    if (Math.abs(fl + dir * 29) > lim + 4) dir = -dir;                       // pas de place de ce côté
    const wantLat = clamp(fl + dir * 29, -lim, lim);
    const commit = frontGap < 70 + 90 * br.aggr;
    if (commit && Math.abs(track.k[j]) < 0.0035) off = wantLat;               // pas de dépassement dans une épingle
    if (frontGap < 60 && Math.abs(dl) < 22) vCap = front.velocity * (1 + 0.04 * br.aggr) + (frontGap - 22) * 0.004;
  }
  off = clamp(off + side * 0.6, -lim, lim);
  if (bot.zone >= 2 && br.mode === "race") { off = 0; vCap = Math.min(vCap, 1.4); }   // hors piste : on revient doucement

  // Dans les stands : on file dans la voie, on freine jusqu'au limiteur et on s'arrête dans son emplacement
  let vPit = Infinity;
  if (br.mode !== "race") {
    const bay = track.bays[bot.bay];
    off = off + (TRACK_HALF_W + 20 - off) * clamp((rs - (PIT_S0 - 260)) / 200, 0, 1);   // on glisse progressivement vers la voie
    if (br.mode === "out" && rs > PIT_S1 - 140) off = 0;                       // on se réinsère en bout de voie
    vPit = Math.sqrt(PIT_LIMIT * PIT_LIMIT + 2 * 0.03 * Math.max(0, PIT_S0 + 20 - rs));
    if (rs > PIT_S0) vPit = Math.min(vPit, PIT_LIMIT * 0.92);
    if (br.mode === "in" && bay) {
      const ds = bay.sRel - rs;
      if (ds > -3) vPit = Math.min(vPit, Math.sqrt(2 * 0.012 * Math.max(0, ds - 6)) + 0.03);
      if (ds < 10 && ds > -14 && v < 0.3 && bot.pitMode) return { ai: { throttle: 0, brake: 1, steer: 0 } };   // arrêt au stand
    }
  }
  br.lineOff += (off - br.lineOff) * 0.1;

  // Erreur de pilotage : parfois on aborde un virage trop vite
  for (let ci = 0; ci < track.corners.length; ci++) {
    const c = track.corners[ci];
    const d = (c.i - i0 + N) % N;
    if (d > 18 && d < 26 && br.lastCorner !== ci) {
      br.lastCorner = ci;
      br.mistake = c.r < 700 && Math.random() < br.mistakeProb ? 1.05 + Math.random() * 0.08 : 1;
    } else if (br.lastCorner === ci && ((i0 - c.i + N) % N) > 8 && ((i0 - c.i + N) % N) < 40) {
      br.mistake = 1;
    }
  }

  // Volant : on vise un point devant, avec amortissement ; contre-braquage si la voiture glisse
  const tx = track.x[j] + track.nx[j] * br.lineOff;
  const ty = track.y[j] + track.ny[j] * br.lineOff;
  const diff = wrapA(Math.atan2(ty - bot.y, tx - bot.x) - bot.angle);
  const Ld = Math.max(20, Math.hypot(tx - bot.x, ty - bot.y));
  const kappa = 1.25 * 2 * Math.sin(diff) / Ld;                              // poursuite pure : courbure à suivre
  let steer = Math.atan(WHEELBASE * kappa) / Math.max(0.012, bot.maxLock || 0.2) - bot.yawRate * 6;
  if (v > 1 && bot.skid > 0.3) {
    const dv = wrapA(Math.atan2(bot.vy, bot.vx) - bot.angle);
    steer = steer * 0.5 + clamp(dv * 3, -1, 1);
  }
  steer = clamp(steer, -1, 1);

  // Vitesse : profil de la piste x niveau du pilote x erreur éventuelle
  let vT = speedProfile[(i0 + Math.round(v * 5)) % N] * br.pace * br.mistake * Math.sqrt(bot.tyreGrip);   // pneus usés = moins vite
  vT = Math.min(vT, vCap, vPit);
  if (br.mode === "race") vT *= 1 - Math.min(0.5, Math.max(0, Math.abs(diff) - 0.22) * 1.4);   // on lève le pied si on est vraiment de travers
  const err = vT - v;
  let throttle = err > 0.004 ? Math.min(1, err * 10) : 0;
  let brake = err < -0.02 ? Math.min(1, (-err - 0.02) * 14) : 0;
  if (throttle > 0 && bot.skid > 0.4) throttle *= 0.5;                         // on dose les gaz si ça patine
  if (gameTime < br.reaction) { throttle = 0; brake = 0; }                     // temps de réaction au départ
  return { ai: { throttle, brake, steer } };
}

function carCollisions() {
  if (!OPT.collisions) return;
  for (let a = 0; a < cars.length; a++) {
    for (let b = a + 1; b < cars.length; b++) {
      const A = cars[a], B = cars[b];
      const dx = B.x - A.x, dy = B.y - A.y;
      if (Math.abs(dx) > 20 || Math.abs(dy) > 20) continue;
      const dist = Math.hypot(dx, dy);
      const minDist = 18;
      if (!(dist > 0 && dist < minDist)) continue;
      const ux = dx / dist, uy = dy / dist;
      const push = (minDist - dist) / 2;
      A.x -= ux * push; A.y -= uy * push;
      B.x += ux * push; B.y += uy * push;
      const vn = (B.vx - A.vx) * ux + (B.vy - A.vy) * uy;       // vitesse de rapprochement
      if (vn < 0) {
        const j = -(1 + 0.2) * vn / 2;                           // choc presque mou
        A.vx -= j * ux; A.vy -= j * uy;
        B.vx += j * ux; B.vy += j * uy;
        const sev = -vn;
        A.yawRate += (Math.random() - 0.5) * 0.02 * Math.min(1, sev);
        B.yawRate += (Math.random() - 0.5) * 0.02 * Math.min(1, sev);
        if (sev > 0.25 && gameTime - (A.lastBump || 0) > 400) {
          A.lastBump = B.lastBump = gameTime;
          for (const q of [A, B]) {
            if (q.human) q.shake = Math.max(q.shake, Math.min(6, sev * 5));
            if (q.human && sev > 0.6 && (!q.lastToast || gameTime - q.lastToast > 3000)) { q.lastToast = gameTime; toast("Contact !", "warn", 1500); }
          }
          if (player1 && Math.hypot(A.x - player1.x, A.y - player1.y) < 600) Sound.thud(Math.min(0.6, sev / 2));
          for (let k = 0; k < 5 && particles.length < 380; k++) {
            particles.push({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 1, size: 1.5, spark: true });
          }
        }
      }
    }
  }
}

/* ---------- Traces de pneus + fumée ---------- */
function emitSkid(p) {
  if (p.skid > 0.25) {
    const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
    const rx = p.x - cos * 7, ry = p.y - sin * 7;
    const pts = [[rx - sin * 4, ry + cos * 4], [rx + sin * 4, ry - cos * 4]];
    if (p.lastSkid) {
      for (let i = 0; i < 2; i++) {
        const seg = [p.lastSkid[i][0], p.lastSkid[i][1], pts[i][0], pts[i][1]];
        if (skids.length < MAX_SKIDS) skids.push(seg);
        else { skids[skidPos] = seg; skidPos = (skidPos + 1) % MAX_SKIDS; }
      }
    }
    p.lastSkid = pts;
    if (OPT.fx && p.skid > 0.5 && particles.length < 300 && stepCount % 2 === 0) {
      particles.push({ x: rx, y: ry, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, life: 1, size: 3 + Math.random() * 3 });
    }
  } else {
    p.lastSkid = null;
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const q = particles[i];
    q.x += q.vx; q.y += q.vy;
    if (q.spark) q.life -= 0.06; else { q.size += 0.15; q.life -= 0.03; }
    if (q.life <= 0) particles.splice(i, 1);
  }
}

function inDrsZone(i) {
  for (const z of track.drsZones) if (i >= z[0] && i <= z[1]) return true;
  return false;
}

// Aspiration (derrière une autre voiture) et DRS (dans les zones, à moins de ~90 m derrière la voiture de devant)
function updateAero(p) {
  if (!OPT.drs) { p.draft = 0; p.drs = false; p.drsAvail = false; return; }
  const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
  const mp = progress(p);
  let draftT = 0, gapMin = Infinity;
  for (const o of cars) {
    if (o === p || o.finished) continue;
    const dx = o.x - p.x, dy = o.y - p.y;
    if (Math.abs(dx) < 200 && Math.abs(dy) < 200) {
      const df = dx * cos + dy * sin, dl = -dx * sin + dy * cos;
      if (df > 12 && df < 140 && Math.abs(dl) < 24) draftT = Math.max(draftT, 1 - df / 140);
    }
    const gap = progress(o) - mp;
    if (gap > 0 && gap < gapMin) gapMin = gap;
  }
  p.draft += (draftT - p.draft) * 0.08;
  const avail = !p.finished && inDrsZone(p.ti) && gapMin < 320 && (p.lap > 0 || p.sector > 0);
  if (avail && !p.drsAvail && p.human) toast("DRS disponible", "good", 1800);
  p.drsAvail = avail;
  p.drs = avail && p.brk < 0.1 && (p.thr > 0.8 || (p.drs && p.thr > 0.3));
}

// Rapport engagé et régime moteur (pour le HUD et le son)
function updateGear(p) {
  const fwd = p.vx * Math.cos(p.angle) + p.vy * Math.sin(p.angle);
  if (fwd < -0.05) { p.gear = 0; p.rpm += (0.35 + Math.min(0.4, p.velocity * 0.3) - p.rpm) * 0.3; return; }
  const top = TOP_REF * 1.05, step = top / GEARS;
  const g = Math.min(GEARS, Math.floor(p.velocity / step) + 1);
  const frac = Math.min(1, Math.max(0, (p.velocity - (g - 1) * step) / step));
  const target = Math.min(1, (0.42 + 0.58 * frac) * (0.85 + 0.15 * p.thr));
  p.gear = g;
  p.rpm += (target - p.rpm) * 0.35;
}

// Poussière / gravillons hors piste, gerbes d'eau sous la pluie
function emitEffects(p) {
  if (!OPT.fx || stepCount % 2 !== 0 || particles.length > 380) return;
  const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
  const rx = p.x - cos * 9, ry = p.y - sin * 9;
  if (p.velocity > 0.8 && (p.zone === 2 || p.zone === 3)) {
    for (let k = 0; k < 2; k++) {
      particles.push({
        x: rx + (Math.random() - 0.5) * 8, y: ry + (Math.random() - 0.5) * 8,
        vx: -p.vx * 0.2 + (Math.random() - 0.5) * 1.2, vy: -p.vy * 0.2 + (Math.random() - 0.5) * 1.2,
        life: 1, size: 2 + Math.random() * (p.zone === 2 ? 2 : 4),
        color: p.zone === 2 ? "196,178,138" : "78,120,64", a: 0.55
      });
    }
  }
  if (weather === "rain" && p.velocity > 1.8 && p.zone <= 1) {
    particles.push({
      x: rx + (Math.random() - 0.5) * 10, y: ry + (Math.random() - 0.5) * 10,
      vx: -p.vx * 0.1 + (Math.random() - 0.5) * 0.6, vy: -p.vy * 0.1 + (Math.random() - 0.5) * 0.6,
      life: 0.9, size: 4 + Math.random() * 4, color: "225,235,248", a: 0.22
    });
  }
}

function computeStandings() {
  standings = cars.slice().sort((a, b) => progress(b) - progress(a));
  standings.forEach((c, i) => { c.rank = i + 1; });
}

// Message radio quand un pilote humain gagne ou perd une place (après confirmation pour éviter les allers-retours)
function rankToasts() {
  if (stepCount % 20 !== 0 || gameTime < 5000) return;
  for (const h of humans) {
    const r = h.rank;
    const m = rankMemo[h.hudId] || (rankMemo[h.hudId] = { shown: r, pend: r, n: 0 });
    if (r === m.pend) m.n++; else { m.pend = r; m.n = 1; }
    if (m.n >= 2 && m.pend !== m.shown) {
      const up = m.pend < m.shown;
      toast(`${h.name} · ${up ? "Dépassement ! " : "Place perdue : "}P${m.pend}`, up ? "good" : "warn", 2200);
      m.shown = m.pend;
    }
  }
}

function physicsStep() {
  gameTime += STEP * 1000;
  stepCount++;

  for (const p of cars) { p.px = p.x; p.py = p.y; p.pa = p.angle; }
  for (const p of cars) updateAero(p);

  for (const p of cars) {
    if (p.bot) updatePlayer(p, botControls(p));
    else if (p === player1) updatePlayer(p, { forward: "keyw", backward: "keys", left: "keya", right: "keyd" }, 0);
    else updatePlayer(p, { forward: "arrowup", backward: "arrowdown", left: "arrowleft", right: "arrowright" }, 1);
  }

  carCollisions();

  for (const p of cars) emitSkid(p);
  updateParticles();

  for (const p of cars) {
    updateGear(p);
    emitEffects(p);
    p.shake *= 0.9;
    if (p.velocity > 4.8) p.shake = Math.max(p.shake, 0.3);
    if (p.human) {
      p.leadX += (p.vx * CAM_LEAD - p.leadX) * 0.05;
      p.leadY += (p.vy * CAM_LEAD - p.leadY) * 0.05;
      const zt = CAM_ZOOM_SLOW + (CAM_ZOOM_FAST - CAM_ZOOM_SLOW) * Math.min(1, p.velocity / TOP_REF);
      p.zoom += (zt - p.zoom) * 0.02;
    }
  }

  for (const p of cars) {
    trackLimits(p);
    if (OPT.tyres && p.human && p.wear > 0.7 && !p.warnedWear) { p.warnedWear = true; toast(`${p.name} · Pneus usés : rentre aux stands !`, "warn", 3000); }
  }
  if (timeTrial && started && !player1.finished) ghost.rec.push(player1.x, player1.y, player1.angle);

  for (const p of cars) handleSectors(p, p.hudId);
  if (stepCount % 4 === 0) computeStandings();
  rankToasts();
  checkRaceEnd();
}

/* =========================================================
   Secteurs, tours, fin de course
   ========================================================= */
function fmt(ms) {
  if (ms === null || ms === undefined || !isFinite(ms)) return "---";
  const total = Math.max(0, ms);
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const t = Math.floor(total % 1000);
  return `${m}:${String(s).padStart(2, "0")}.${String(t).padStart(3, "0")}`;
}

// La voiture a-t-elle franchi la ligne (dans le bon sens) pendant cette mise à jour ?
function crossedGate(p, g) {
  const dx = p.x - p.px, dy = p.y - p.py;
  if (dx * g.tx + dy * g.ty <= 0) return false;
  const s1 = (p.px - g.x) * g.tx + (p.py - g.y) * g.ty;
  const s2 = (p.x - g.x) * g.tx + (p.y - g.y) * g.ty;
  if (!(s1 < 0 && s2 >= 0)) return false;
  const t = s1 / (s1 - s2);
  const cx = p.px + dx * t, cy = p.py + dy * t;
  return Math.abs((cx - g.x) * g.nx + (cy - g.y) * g.ny) < g.hw;
}

function setSector(prefix, index, time, player) {
  const isBest = time < player.bestSectors[index];
  if (isBest) player.bestSectors[index] = time;
  if (!prefix) return;                                   // les bots n'ont pas de HUD
  const el = document.querySelector(`#${prefix}_s${index + 1}`);
  el.textContent = `S${index + 1} ${(time / 1000).toFixed(2)}`;
  el.className = isBest ? "pb" : "done";
}

function handleSectors(player, prefix) {
  if (player.finished) return;
  const gates = track.gates;

  if (player.sector === 0 && crossedGate(player, gates[0])) {
    player.sector = 1;
    player.sectorTimes[0] = gameTime - player.lapStart;
    for (const i of prefix ? [2, 3] : []) {
      const el = document.querySelector(`#${prefix}_s${i}`);
      el.textContent = `S${i} --`;
      el.className = "";
    }
    setSector(prefix, 0, player.sectorTimes[0], player);
  }

  if (player.sector === 1 && crossedGate(player, gates[1])) {
    player.sector = 2;
    player.sectorTimes[1] = gameTime - player.lapStart - player.sectorTimes[0];
    setSector(prefix, 1, player.sectorTimes[1], player);
  }

  if (player.sector === 2 && crossedGate(player, gates[2])) {
    player.sector = 0;
    player.sectorTimes[2] = gameTime - player.lapStart - player.sectorTimes[0] - player.sectorTimes[1];
    setSector(prefix, 2, player.sectorTimes[2], player);

    const lapTime = player.sectorTimes[0] + player.sectorTimes[1] + player.sectorTimes[2];
    player.lap++;
    player.lastLap = lapTime;
    const prevBest = player.bestLap;
    const isBest = prevBest === null || lapTime < prevBest;
    if (isBest) player.bestLap = lapTime;
    if (player.human) {
      const d = prevBest === null ? "" : `  (${lapTime >= prevBest ? "+" : "−"}${(Math.abs(lapTime - prevBest) / 1000).toFixed(2)})`;
      toast(`${player.name} · Tour ${player.lap} : ${fmt(lapTime)}${d}${isBest ? "  ⚡" : ""}`, isBest ? "purple" : "info", 3200);
      Sound.beep(isBest ? 1318 : 988, 0.12, "triangle", 0.18);
      if (player.lap === totalLaps - 1) setTimeout(() => toast("Dernier tour !", "good", 2200), 900);
      const rec = records[weather];
      if (!rec || lapTime < rec) {
        records[weather] = lapTime;
        storeSet(RECORDS_KEY, records);
        player.newRecord = true;
        if (rec) setTimeout(() => toast("🏆 Nouveau record du circuit !", "purple", 3400), 1200);
      }
      if (timeTrial && player === player1) {
        if (isBest) { ghost.play = ghost.rec.slice(); ghost.dur = lapTime; }
        ghost.rec = [];
      }
    }
    player.totalTime += lapTime;
    player.lapStart = gameTime;
    player.sectorTimes = [0, 0, 0];

    if (player.lap >= totalLaps) {
      player.finished = true;
      if (player.human) toast("Drapeau à damier !", "good", 3000);
      if (prefix) document.querySelector(`#${prefix}_hud`).classList.add("finished");
    }
  }
}

function checkRaceEnd() {
  if (raceOver) return;
  if (humans.every((h) => h.finished)) {
    raceOver = true;
    raceOverAt = gameTime;
  }
}

function endRace() {
  cancelAnimationFrame(loopID);
  gameBox.hidden = true;

  const eff = (c) => (c.finished ? c.totalTime + c.penalty : Infinity);     // temps + pénalités
  const list = cars.slice().sort((a, b) => {
    if (eff(a) !== eff(b)) return eff(a) - eff(b);
    return progress(b) - progress(a);
  });
  const leader = list[0];
  const fastest = cars.filter((c) => c.bestLap !== null).sort((a, b) => a.bestLap - b.bestLap)[0];
  Sound.fanfare();

  const rows = list.map((c, i) => {
    const pen = c.penalty ? ` <small>(+${c.penalty / 1000}s)</small>` : "";
    const time = c.finished
      ? (i === 0 ? fmt(eff(c)) : "+" + ((eff(c) - eff(leader)) / 1000).toFixed(3)) + pen
      : `Tour ${Math.min(c.lap + 1, totalLaps)} / ${totalLaps}`;
    return `
    <tr class="${c.human ? "me" : ""}">
      <td>${i + 1}</td>
      <td><span class="dot" style="background:${c.color}"></span>${c.name}</td>
      <td>${time}</td>
      <td>${fmt(c.bestLap)}${fastest === c ? " ⚡" : ""}</td>
      ${OPT.tyres ? `<td>${c.pitStops}</td>` : ""}
    </tr>`;
  }).join("");
  const rec = humans.some((h) => h.newRecord) ? `<p class="recordLine">🏆 Nouveau record du circuit : ${fmt(records[weather])}</p>` : "";

  results.innerHTML = `
    <h1>Course terminée</h1>
    <h2>🏆 Gagnant : ${leader.name}</h2>
    ${rec}
    <div class="tableWrap"><table>
      <thead><tr><th>Pos.</th><th>Pilote</th><th>Temps</th><th>Meilleur tour</th>${OPT.tyres ? "<th>Stands</th>" : ""}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <button class="btn" id="replay">Rejouer</button>
    <button class="btn ghostBtn" id="toMenu">Menu</button>
  `;
  results.hidden = false;
  document.querySelector("#replay").addEventListener("click", restartRace);
  document.querySelector("#toMenu").addEventListener("click", () => location.reload());
  document.querySelector("#replay").focus();
}

/* ---------- Classement en direct (distance parcourue sur le circuit) ---------- */
function progress(p) {
  if (p.finished) return 1e9 - p.totalTime;
  let sa = track.s[p.ti];
  if (p.lap === 0 && p.sector === 0 && sa > track.length * 0.5) sa -= track.length; // encore derrière la ligne de départ
  return p.lap * track.length + sa;
}

/* =========================================================
   HUD
   ========================================================= */
function buildHud(prefix, name) {
  const el = document.querySelector(`#${prefix === "p1" ? "hudP1" : "hudP2"}`);
  el.id = `${prefix}_hud`;
  el.innerHTML = `
    <div class="hudHead"><h2>${name}</h2><span class="pos" id="${prefix}_pos">1/2</span></div>
    <div class="shift">${"<i></i>".repeat(10)}</div>
    <div class="gearRow">
      <b class="gear" id="${prefix}_gear">N</b>
      <span class="chip" id="${prefix}_drs">DRS</span>
      <span class="chip" id="${prefix}_draft">ASPI</span>
    </div>
    <div class="tyreRow">
      <b class="tyre" id="${prefix}_tyre">M</b>
      <div class="bar"><i id="${prefix}_wear"></i></div>
      <small id="${prefix}_wearTxt">0%</small>
      <span class="chip" id="${prefix}_pit">PIT</span>
    </div>
    <div class="lap" id="${prefix}_lap">Tour 1 / ${totalLaps}</div>
    <div class="speed">
      <div class="bar"><i id="${prefix}_bar"></i></div>
      <b id="${prefix}_kmh">0</b><small>km/h</small>
    </div>
    <div class="slipRow">Dérapage<div class="bar"><i id="${prefix}_slip"></i></div></div>
    <div class="cur" id="${prefix}_cur">0:00.000</div>
    <div class="sectors">
      <span id="${prefix}_s1">S1 --</span>
      <span id="${prefix}_s2">S2 --</span>
      <span id="${prefix}_s3">S3 --</span>
    </div>
    <div class="row">Dernier <b id="${prefix}_last">---</b></div>
    <div class="row">Meilleur <b id="${prefix}_best">---</b></div>
  `;
  hudLeds[prefix] = Array.from(el.querySelectorAll(".shift i"));
}

function renderHudFor(prefix, p, rank) {
  const $ = (id) => document.querySelector(`#${prefix}_${id}`);
  const shownLap = Math.min(p.lap + 1, totalLaps);
  $("pos").textContent = `${rank}/${cars.length}`;
  $("lap").textContent = p.finished ? "Arrivé !" : `Tour ${shownLap} / ${totalLaps}`;
  $("kmh").textContent = Math.round(p.velocity * KMH_PER_PX);
  $("gear").textContent = p.gear === 0 ? "R" : p.velocity < 0.03 && !p.thr ? "N" : p.gear;
  const lit = Math.max(0, Math.min(10, Math.round(((p.rpm - 0.78) / 0.22) * 10)));
  const leds = hudLeds[prefix];
  if (leds) for (let i = 0; i < leds.length; i++) leds[i].classList.toggle("on", i < lit);
  $("drs").className = "chip" + (p.drs ? " on" : p.drsAvail ? " ready" : "");
  $("draft").className = "chip" + (p.draft > 0.25 ? " on" : "");
  $("bar").style.width = Math.min(100, (p.velocity / TOP_REF) * 100) + "%";
  $("slip").style.width = Math.round(p.skid * 100) + "%";
  $("slip").classList.toggle("hot", p.skid > 0.6);
  const cmp = COMPOUNDS[p.comp];
  $("tyre").textContent = cmp.id;
  $("tyre").style.background = cmp.color;
  $("wear").style.width = Math.round(p.wear * 100) + "%";
  $("wear").classList.toggle("hot", p.wear > 0.7);
  $("wearTxt").textContent = Math.round(p.wear * 100) + "%";
  $("pit").className = "chip" + (p.pitTimer > 0 ? " on" : p.pitMode ? " ready" : "");
  $("pit").textContent = p.pitTimer > 0 ? `${Math.max(0, (PIT_TIME - p.pitTimer) / 1000).toFixed(1)}s` : "PIT";
  $("cur").textContent = p.finished ? fmt(p.totalTime + p.penalty) : fmt(gameTime - p.lapStart);
  $("last").textContent = fmt(p.lastLap);
  $("best").textContent = fmt(p.bestLap);
  for (let i = 0; i < 3; i++) {
    $("s" + (i + 1)).classList.toggle("active", !p.finished && p.sector === i);
  }
}

// Tableau du classement (mode 1 joueur : à la place du panneau P2)
function renderBoard() {
  if (!boardEl || !standings.length) return;
  const rows = standings.map((c, i) => {
    let txt;
    if (c.finished) txt = "FIN";
    else if (i === 0) txt = `T${Math.min(c.lap + 1, totalLaps)}`;
    else {
      const gap = progress(standings[i - 1]) - progress(c);
      txt = gap > track.length ? `+${Math.floor(gap / track.length)}T` : `+${(gap / 210).toFixed(1)}`;
    }
    return `<div class="brow${c.human ? " me" : ""}"><b>${i + 1}</b><i style="background:${c.color}"></i><span>${c.name}</span><em>${txt}</em></div>`;
  }).join("");
  boardEl.innerHTML = `<h2>Classement</h2>${rows}`;
}

function renderHud() {
  for (const h of humans) renderHudFor(h.hudId, h, h.rank || 1);
  raceTimeEl.textContent = fmt(gameTime);
  fpsEl.textContent = `${Math.round(fps)} FPS`;
  if (botEnabled && OPT.board && frameCount % 6 === 0) renderBoard();
}

/* =========================================================
   Rendu (caméra qui suit la voiture, écran partagé à 2 joueurs)
   ========================================================= */
function drawCar(player, alpha) {
  const img = player.sprite || player.img;
  if (!img || !img.width) return;
  const x = player.px + (player.x - player.px) * alpha;
  const y = player.py + (player.y - player.py) * alpha;
  const a = player.pa + (player.angle - player.pa) * alpha;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  const w = CAR_LENGTH;
  const h = img.height * (CAR_LENGTH / img.width);
  ctx.fillStyle = "rgba(0,0,0,0.28)";               // ombre
  ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w, h);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();

  ctx.fillStyle = player.color;
  ctx.font = player.human ? "bold 11px Arial" : "bold 9px Arial";
  ctx.textAlign = "center";
  ctx.fillText(player.name, x, y - 14);
}

// Livrée d'un bot : on teinte la voiture de base avec la couleur du pilote
function makeLivery(img, color) {
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = 0.6;
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

// Emplacement de chaque pilote humain (il clignote quand les pneus sont usés)
function drawPitBays() {
  if (!OPT.tyres) return;
  for (const h of humans) {
    const b = track.bays[h.bay];
    if (!b) continue;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.globalAlpha = h.wear > 0.6 ? 0.25 + 0.2 * Math.sin(frameCount * 0.15) : 0.18;
    ctx.fillStyle = h.color;
    ctx.fillRect(-16, -13, 32, 26);
    ctx.restore();
  }
}

// Fantôme de ton meilleur tour (contre-la-montre)
function drawGhost() {
  if (!timeTrial || !ghost.play || !player1) return;
  const k = Math.floor((gameTime - player1.lapStart) / (STEP * 1000)) * 3;
  if (k + 2 >= ghost.play.length) return;
  const img = player1.sprite || player1.img;
  if (!img || !img.width) return;
  const h = img.height * (CAR_LENGTH / img.width);
  ctx.save();
  ctx.translate(ghost.play[k], ghost.play[k + 1]);
  ctx.rotate(ghost.play[k + 2]);
  ctx.globalAlpha = 0.38;
  ctx.drawImage(img, -CAR_LENGTH / 2, -h / 2, CAR_LENGTH, h);
  ctx.restore();
}

function drawSkids(x0, y0, x1, y1) {
  ctx.strokeStyle = "rgba(8,8,8,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const sg of skids) {
    if (sg[0] < x0 || sg[0] > x1 || sg[1] < y0 || sg[1] > y1) continue;
    ctx.moveTo(sg[0], sg[1]);
    ctx.lineTo(sg[2], sg[3]);
  }
  ctx.stroke();
}

function drawParticles() {
  for (const q of particles) {
    if (q.spark) {
      ctx.fillStyle = `rgba(255,200,80,${q.life})`;
      ctx.fillRect(q.x, q.y, 2, 2);
    } else {
      ctx.fillStyle = `rgba(${q.color || "225,225,225"},${q.life * (q.a || 0.35)})`;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Feux arrière (rouges, vifs au freinage) et phares : dessinés APRÈS l'obscurité de la nuit
function drawEmissive(alpha, x0, y0, x1, y1) {
  ctx.globalCompositeOperation = "lighter";
  for (const p of cars) {
    const x = p.px + (p.x - p.px) * alpha, y = p.py + (p.y - p.py) * alpha;
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    const a = p.pa + (p.angle - p.pa) * alpha;
    const cos = Math.cos(a), sin = Math.sin(a);
    const braking = (p.brk > 0.3 && p.velocity > 0.05) || (p.finished && p.velocity > 0.1);
    const base = braking ? 1 : weather !== "day" ? 0.35 : 0;
    for (const sd of [-1, 1]) {
      const bx = -sin * sd * 3.5, by = cos * sd * 3.5;
      if (base > 0) {
        const lx = x - cos * 10 + bx, ly = y - sin * 10 + by;
        const gr = ctx.createRadialGradient(lx, ly, 0, lx, ly, 9);
        gr.addColorStop(0, `rgba(255,60,50,${0.9 * base})`);
        gr.addColorStop(1, "rgba(255,0,0,0)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fill();
      }
      if (weather === "night") {
        const hx = x + cos * 10 + bx, hy = y + sin * 10 + by;
        const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, 8);
        gr.addColorStop(0, "rgba(255,245,200,0.85)");
        gr.addColorStop(1, "rgba(255,240,180,0)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(hx, hy, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

// Nuit : un calque sombre dans lequel on "perce" la lumière des phares et des lampadaires
function drawNight(v, cx, cy, zoom, alpha, shx, shy) {
  if (!v.night) { v.night = document.createElement("canvas"); v.night.width = v.w; v.night.height = v.h; }
  const n = v.night.getContext("2d");
  n.setTransform(1, 0, 0, 1, 0, 0);
  n.globalCompositeOperation = "source-over";
  n.clearRect(0, 0, v.w, v.h);
  n.fillStyle = "rgba(3,6,20,0.84)";
  n.fillRect(0, 0, v.w, v.h);
  n.globalCompositeOperation = "destination-out";
  const toS = (x, y) => [v.w / 2 + (x - cx) * zoom, v.h / 2 + (y - cy) * zoom];
  for (const L of track.lights) {
    const s = toS(L.x, L.y);
    if (s[0] < -220 || s[0] > v.w + 220 || s[1] < -220 || s[1] > v.h + 220) continue;
    const r = 150 * zoom;
    const g = n.createRadialGradient(s[0], s[1], 0, s[0], s[1], r);
    g.addColorStop(0, "rgba(0,0,0,0.75)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = g;
    n.fillRect(s[0] - r, s[1] - r, 2 * r, 2 * r);
  }
  for (const p of cars) {
    const s = toS(p.px + (p.x - p.px) * alpha, p.py + (p.y - p.py) * alpha);
    if (s[0] < -350 || s[0] > v.w + 350 || s[1] < -350 || s[1] > v.h + 350) continue;
    const a = p.pa + (p.angle - p.pa) * alpha;
    n.save();
    n.translate(s[0], s[1]);
    n.rotate(a);
    const len = 300 * zoom, wid = 110 * zoom;
    const g = n.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = g;
    n.beginPath();
    n.moveTo(6 * zoom, -3 * zoom); n.lineTo(len, -wid); n.lineTo(len, wid); n.lineTo(6 * zoom, 3 * zoom);
    n.closePath(); n.fill();
    const r = 55 * zoom;
    const rg = n.createRadialGradient(0, 0, 0, 0, 0, r);
    rg.addColorStop(0, "rgba(0,0,0,0.9)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = rg;
    n.beginPath(); n.arc(0, 0, r, 0, Math.PI * 2); n.fill();
    n.restore();
  }
  ctx.drawImage(v.night, v.x + shx, v.y + shy);
}

function makeVignette(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  gr.addColorStop(0, "rgba(0,0,0,0)");
  gr.addColorStop(1, "rgba(0,0,0,0.85)");
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  return c;
}

// Pluie, vignette et lignes de vitesse (en coordonnées écran)
function drawScreenFx(v) {
  const sp = Math.min(1, v.p.velocity / TOP_REF);

  if (weather === "rain") {
    ctx.fillStyle = "rgba(16,26,46,0.20)";
    ctx.fillRect(v.x, v.y, v.w, v.h);
    if (!v.drops) {
      v.drops = [];
      for (let i = 0; i < 140; i++) v.drops.push({ x: Math.random() * v.w, y: Math.random() * v.h, l: 10 + Math.random() * 14, s: 0.7 + Math.random() * 0.6 });
    }
    ctx.strokeStyle = "rgba(205,220,245,0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const d of v.drops) {
      d.y += 1100 * d.s * frameDt;
      d.x -= 260 * d.s * frameDt;
      if (d.y > v.h) { d.y = -20; d.x = Math.random() * (v.w + 200); }
      if (d.x < -20) d.x += v.w + 40;
      ctx.moveTo(v.x + d.x, v.y + d.y);
      ctx.lineTo(v.x + d.x + d.l * 0.24, v.y + d.y - d.l);
    }
    ctx.stroke();
  }

  if (!OPT.fx) return;                                   // vignette et lignes de vitesse = effets visuels
  if (!v.vig) v.vig = makeVignette(v.w, v.h);
  ctx.globalAlpha = Math.min(1, 0.35 + 0.45 * sp * sp + (weather === "night" ? 0.2 : 0));
  ctx.drawImage(v.vig, v.x, v.y);
  ctx.globalAlpha = 1;

  if (sp > 0.6) {
    const t = (sp - 0.6) / 0.4;
    const n = Math.round(18 * t);
    const cxv = v.x + v.w / 2, cyv = v.y + v.h / 2, rx = v.w / 2, ry = v.h / 2;
    ctx.strokeStyle = `rgba(255,255,255,${0.10 + 0.12 * t})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const f1 = 0.6 + Math.random() * 0.3, f2 = f1 + 0.1 + Math.random() * 0.12;
      ctx.moveTo(cxv + Math.cos(ang) * rx * f1, cyv + Math.sin(ang) * ry * f1);
      ctx.lineTo(cxv + Math.cos(ang) * rx * f2, cyv + Math.sin(ang) * ry * f2);
    }
    ctx.stroke();
  }
}

function renderView(v, alpha) {
  const p = v.p;
  const cx = p.px + (p.x - p.px) * alpha + p.leadX;
  const cy = p.py + (p.y - p.py) * alpha + p.leadY;
  const zoom = p.zoom;
  const shx = OPT.fx ? (Math.random() - 0.5) * p.shake * 2 : 0;     // tremblement (chocs, vibreurs, vitesse)
  const shy = OPT.fx ? (Math.random() - 0.5) * p.shake * 2 : 0;
  const hw = v.w / 2 / zoom + 8, hh = v.h / 2 / zoom + 8;

  const enter = () => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(v.x, v.y, v.w, v.h);
    ctx.clip();
    ctx.translate(v.x + v.w / 2 + shx, v.y + v.h / 2 + shy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
  };

  enter();
  drawWorld(ctx, cx - hw, cy - hh, cx + hw, cy + hh);
  drawSkids(cx - hw, cy - hh, cx + hw, cy + hh);
  drawPitBays();
  drawGhost();
  for (const c of cars) {
    if (c !== p && Math.abs(c.x - cx) < hw + 40 && Math.abs(c.y - cy) < hh + 40) drawCar(c, alpha);
  }
  drawCar(p, alpha);
  drawParticles();
  ctx.restore();

  if (weather === "night") {
    ctx.save();
    ctx.beginPath(); ctx.rect(v.x, v.y, v.w, v.h); ctx.clip();
    drawNight(v, cx, cy, zoom, alpha, shx, shy);
    ctx.restore();
  }

  enter();
  drawEmissive(alpha, cx - hw, cy - hh, cx + hw, cy + hh);
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.rect(v.x, v.y, v.w, v.h); ctx.clip();
  drawScreenFx(v);
  ctx.restore();
}

function drawMinimap() {
  if (!miniCanvas || !OPT.minimap) return;
  const mx = Math.round((canvas.width - miniInfo.MW) / 2);
  const my = canvas.height - miniInfo.MH - 8;
  ctx.drawImage(miniCanvas, mx, my);
  const dot = (p, color, r) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(mx + miniInfo.ox + p.x * miniInfo.scale, my + miniInfo.oy + p.y * miniInfo.scale, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const c of cars) if (c.bot) dot(c, c.color, 2.5);
  for (const c of cars) if (c.human) dot(c, c.color, 4.5);
}

function drawLights() {
  const cx = canvas.width / 2, cy = 90, gap = 46;
  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(cx - 2.5 * gap, cy - 34, 5 * gap, 68);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < lightsOn ? "#ff2a2a" : "#3a1212";
    ctx.beginPath();
    ctx.arc(cx - 2 * gap + i * gap, cy, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render(alpha) {
  ctx.fillStyle = "#24472a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const v of views) renderView(v, alpha);
  if (views.length === 2) {
    ctx.fillStyle = "#000";
    ctx.fillRect(canvas.width / 2 - 2, 0, 4, canvas.height);
  }
  drawMinimap();
  if (lightsVisible) drawLights();
  if (started && gameTime < 900) {
    ctx.fillStyle = `rgba(255,255,255,${1 - gameTime / 900})`;
    ctx.font = "90px Arial Black";
    ctx.textAlign = "center";
    ctx.fillText("GO!", canvas.width / 2, canvas.height / 2);
  }
  renderHud();
}

/* =========================================================
   Boucle principale à pas fixe
   ========================================================= */
function frame(ts) {
  loopID = requestAnimationFrame(frame);
  if (!lastTs) lastTs = ts;
  const dt = Math.min((ts - lastTs) / 1000, MAX_FRAME_TIME);
  lastTs = ts;

  frameDt = dt;
  frameCount++;
  if (started && !raceOver) { pollPadPause(); pollPadTyres(); }
  if (dt > 0) fps = fps ? fps * 0.9 + (1 / dt) * 0.1 : 1 / dt;

  if (!paused) {
    accumulator += dt;
    while (accumulator >= STEP) {
      physicsStep();
      accumulator -= STEP;
    }
  }

  render(paused ? 1 : accumulator / STEP);
  Sound.update();

  if (raceOver && gameTime - raceOverAt > 2500) endRace();
}

/* =========================================================
   Démarrage
   ========================================================= */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startGame(count) {
  playerCount = count;
  botEnabled = count === 1;
  totalLaps = parseInt(lapSelect.value, 10) || 3;
  weather = weatherSelect ? weatherSelect.value : "day";
  readOptions();
  startTyre = tyreSelect ? parseInt(tyreSelect.value, 10) : 1;
  timeTrial = OPT.ghost && count === 1 && parseInt(botSelect.value, 10) === 0;
  saveSettings();
  Sound.allowed = OPT.sound;
  Sound.muted = !OPT.sound;
  if (OPT.sound) Sound.init();
  // les éléments d'interface des fonctionnalités désactivées sont masqués
  gameBox.classList.toggle("no-drs", !OPT.drs);
  gameBox.classList.toggle("no-tyres", !OPT.tyres);
  gameBox.classList.toggle("no-gearbox", !OPT.gearbox);                         // le navigateur exige un clic pour activer le son

  menuError.hidden = false;
  menuError.style.color = "#9a9da6";
  menuError.textContent = "Construction de Silverstone…";
  await sleep(30);

  try {
    buildTrack();
    prepareTrackPaths();
    buildMinimap();
    await prepareChunks((f) => { menuError.textContent = `Construction de Silverstone… ${Math.round(f * 100)} %`; });
  } catch (err) {
    console.error(err);
    menuError.style.color = "#ff6b6b";
    menuError.textContent = "Erreur pendant la création du circuit (voir la console).";
    return;
  }

  menu.hidden = true;
  gameBox.hidden = false;
  createField(count, parseInt(botSelect.value, 10), diffSelect.value);
  const hud2 = document.querySelector("#hudP2");     // à récupérer AVANT buildHud (qui renomme l'identifiant)
  buildHud("p1", "P1");
  if (!botEnabled) buildHud("p2", "P2");
  if (hud2) hud2.hidden = botEnabled;
  if (boardEl) boardEl.hidden = !botEnabled || !OPT.board;

  const W = canvas.width, H = canvas.height;
  views = botEnabled
    ? [{ x: 0, y: 0, w: W, h: H, p: player1 }]
    : [{ x: 0, y: 0, w: W / 2, h: H, p: player1 }, { x: W / 2, y: 0, w: W / 2, h: H, p: player2 }];

  await Promise.all(cars.map((c) =>
    new Promise((r) => (c.img.complete ? r() : (c.img.onload = c.img.onerror = r)))
  ));
  for (const c of cars) if (c.bot) c.sprite = makeLivery(c.img, c.color);
  computeStandings();

  await countdown();

  gameTime = 0;
  accumulator = 0;
  lastTs = 0;
  started = true;
  loopID = requestAnimationFrame(frame);
}

// Crée la grille de départ : bots (du plus rapide au plus lent) + pilote(s) humain(s) en milieu de grille
function createField(nHumans, nBots, diffKey) {
  const diff = DIFFICULTY[diffKey] || DIFFICULTY.normal;
  const names = BOT_NAMES.slice().sort(() => Math.random() - 0.5);
  const bots = [];
  for (let i = 0; i < nBots; i++) {
    const skill = clamp(1 - 0.75 * (nBots > 1 ? i / (nBots - 1) : 0) + (Math.random() - 0.5) * 0.12, 0.1, 1);
    bots.push({ skill, name: names[i % names.length].slice(0, 3).toUpperCase(), color: BOT_COLORS[i % BOT_COLORS.length] });
  }
  bots.sort((a, b) => b.skill + (Math.random() - 0.5) * 0.1 - a.skill);       // qualifications : un peu de hasard
  const total = nHumans + nBots;
  const humanPos = Math.min(HUMAN_GRID_POS, nBots);
  cars = []; humans = [];
  let bi = 0, hi = 0;
  for (let k = 0; k < total; k++) {
    const row = Math.floor(k / 2), col = k % 2;
    const spot = gridSpot(-32 - row * 40 - col * 20, col === 0 ? -12 : 12);
    const isHuman = k >= humanPos && hi < nHumans;
    let car;
    if (isHuman) {
      car = createPlayer(spot.x, spot.y, spot.angle, hi === 0 ? "img/car_1.png" : "img/car_2.png");
      car.human = true; car.bot = false;
      car.comp = car.nextComp = startTyre;
      car.name = hi === 0 ? "P1" : "P2";
      car.color = hi === 0 ? COLORS.p1 : COLORS.p2;
      car.hudId = hi === 0 ? "p1" : "p2";
      humans.push(car);
      hi++;
    } else {
      const b = bots[bi++];
      car = createPlayer(spot.x, spot.y, spot.angle, "img/car_2.png");
      car.human = false; car.bot = true;
      car.name = b.name; car.color = b.color;
      car.brain = makeBotBrain(b.skill, diff);
      { const r = Math.random(); car.comp = r < 0.35 ? 0 : r < 0.8 ? 1 : 2; car.nextComp = car.comp === 0 ? 2 : car.comp === 2 ? 1 : 0; }
    }
    car.ti = spot.i;
    car.bay = k;                                   // emplacement dans les stands = place sur la grille
    car.tyreGrip = COMPOUNDS[car.comp].grip;
    cars.push(car);
  }
  player1 = humans[0];
  player2 = humans[1] || null;
  computeStandings();
}

// Feux de départ : 5 feux rouges qui s'allument, puis extinction = départ
async function countdown() {
  lightsVisible = true;
  for (let n = 1; n <= 5; n++) {
    lightsOn = n;
    render(1);
    Sound.beep(440, 0.18, "square", 0.14);
    for (let k = 0; k < 16; k++) {                       // on fait hurler les moteurs pendant l'attente
      for (const c of cars) {
        const rev = n >= 4 && k < 10 && (c.human || Math.random() < 0.02 || c.thr > 0.5);
        c.thr = rev ? 1 : 0;
        c.rpm += ((rev ? 0.8 + 0.1 * Math.sin(k + c.rank) : 0.3) - c.rpm) * 0.4;
      }
      Sound.update();
      await sleep(50);
    }
  }
  await sleep(500 + Math.random() * 900);
  lightsOn = 0;
  lightsVisible = false;
  for (const c of cars) { c.thr = 0; c.rpm = 0.3; }
  Sound.beep(880, 0.45, "square", 0.18);
  toast(weather === "rain" ? "Piste mouillée : prudence !" : weather === "night" ? "Course de nuit : phares allumés" : "Bonne course !", "good", 2600);
}


/* =========================================================
   Réglages mémorisés, records, menu pause, relance
   ========================================================= */
function storeGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function storeSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* stockage indisponible : on ignore */ }
}
const WEATHER_LABEL = { day: "jour", rain: "pluie", night: "nuit" };

function updateRecordInfo() {
  if (!recordInfo || !weatherSelect) return;
  const r = records[weatherSelect.value];
  recordInfo.textContent = r ? `🏁 Record du circuit (${WEATHER_LABEL[weatherSelect.value]}) : ${fmt(r)}` : "🏁 Pas encore de record pour cette ambiance";
}

function loadSettings() {
  const st = storeGet(SETTINGS_KEY, null);
  if (st) {
    for (const [el, k] of [[lapSelect, "laps"], [weatherSelect, "weather"], [botSelect, "bots"], [diffSelect, "diff"], [tyreSelect, "tyre"]]) {
      if (el && st[k] !== undefined) el.value = st[k];
    }
  }
  if (st && st.opts) {
    for (const k of Object.keys(OPT)) {
      const el = document.querySelector("#opt_" + k);
      if (el && st.opts[k] !== undefined) el.checked = !!st.opts[k];
    }
  }
  syncOptionUI();
  records = storeGet(RECORDS_KEY, {});
  updateRecordInfo();
}

// Les réglages qui dépendent d'une fonctionnalité sont grisés quand elle est désactivée
function syncOptionUI() {
  const t = document.querySelector("#opt_tyres");
  if (tyreSelect && t) tyreSelect.disabled = !t.checked;
}

function saveSettings() {
  storeSet(SETTINGS_KEY, { laps: lapSelect.value, weather: weatherSelect.value, bots: botSelect.value, diff: diffSelect.value, tyre: tyreSelect ? tyreSelect.value : "1", opts: (readOptions(), { ...OPT }) });
}

// Recommencer la course (mêmes réglages) : on recharge la page et on relance automatiquement
function restartRace() {
  try { sessionStorage.setItem(AUTO_KEY, String(playerCount || 1)); } catch (e) { /* ignore */ }
  location.reload();
}

(function initExtras() {
  const on = (sel, fn) => { const e = document.querySelector(sel); if (e) e.addEventListener("click", fn); };
  on("#resumeBtn", () => togglePause());
  const setAll = (v) => { for (const k of Object.keys(OPT)) { const el = document.querySelector("#opt_" + k); if (el) el.checked = v; } syncOptionUI(); };
  on("#optAll", () => setAll(true));
  on("#optNone", () => setAll(false));
  for (const k of Object.keys(OPT)) { const el = document.querySelector("#opt_" + k); if (el) el.addEventListener("change", syncOptionUI); }
  on("#restartBtn", restartRace);
  on("#menuBtn", () => location.reload());
  if (weatherSelect) weatherSelect.addEventListener("change", updateRecordInfo);
  // le navigateur n'active le son qu'après une action de l'utilisateur
  window.addEventListener("keydown", () => Sound.init());
  window.addEventListener("pointerdown", () => Sound.init());
  loadSettings();
  try {
    const auto = sessionStorage.getItem(AUTO_KEY);
    if (auto) { sessionStorage.removeItem(AUTO_KEY); startGame(parseInt(auto, 10) || 1); }
  } catch (e) { /* ignore */ }
})();