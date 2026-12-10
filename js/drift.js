"use strict";

/* =========================================================
   DRIFT : voiture, points, bots et free ride
   (actif quand le circuit choisi a discipline: "drift" ; voir js/circuits/drift-circuits.js)
   À charger APRÈS car.js / ai.js et AVANT game.js.

   - voiture de drift : moins d'adhérence, pas d'appui aéro. On part en glisse au frein à main (Espace / R1 / rond)
     ou en braquant à fond plein gaz ; ensuite le volant règle l'ANGLE : vers l'intérieur = plus d'angle,
     contre-braquage = moins d'angle puis transition de l'autre côté
   - points : angle x vitesse. Le combo grossit tant qu'on enchaîne ; il est encaissé dès qu'on arrête de glisser,
     et perdu si on tape un mur ou si on sort de la piste
   - course : classement aux POINTS, pas au temps · free ride : seul, sans chrono ni tours
   ========================================================= */
let DRIFT = false;                // le circuit actif est un circuit de drift (applyCircuit)
let freeRide = false;             // balade libre en cours
let freeNext = false;             // le prochain startGame() est un free ride

const DR = {
  GRIP: 0.0205, ENGINE: 0.0165, TOP: 4.3, BRAKE: 0.017, DRAG: 0.00045,
  WHEELBASE: 9.5, LOCK: 0.55,
  ENTER_V: 0.5,                   // ~30 km/h : en dessous, pas de drift
  HOLD: 0.42,                     // angle tenu volant droit, plein gaz (rad, ~24°)
  STEER: 0.58,                    // angle ajouté (ou retiré) par le volant
  SPIN: 1.35,                     // au-delà (~77°), sans aide : tête-à-queue
  MIN_A: 0.2, MIN_V: 0.45,        // angle et vitesse mini pour marquer
  PTS: 0.0007,                    // points par mise à jour = angle (°) x vitesse (km/h) x PTS
  CHAIN: 1100,                    // temps (ms) sans glisser avant d'encaisser le combo
  MULT_STEP: 2500, MULT_MAX: 5    // +1 au multiplicateur toutes les 2,5 s de glisse
};
const DRIFT_BEST_KEY = "divebomb.driftBest";              // { circuit: { combo, race } }

// État de drift d'une voiture (créé à la demande : les voitures sont recréées à chaque course)
function driftOf(p) {
  return p.dr || (p.dr = { on: false, side: 1, push: 0, pend: 0, time: 0, idle: 0, mult: 1, ang: 0, last: 0, best: 0, msg: "", msgAt: -1e9, lost: false, donut: 0 });
}
const driftScore = (p) => Math.round(p.score || 0);
const numFmt = (n) => Math.round(n).toLocaleString(LANG === "fr" ? "fr-FR" : "en-US");

/* ---------- Voiture ---------- */
function updateDriftCar(p, controls, padIndex) {
  const inp = p.finished ? { throttle: 0, brake: 0, steer: 0, hand: false, analog: false } : readInput(controls, padIndex);
  const thr = inp.throttle > 0.03 ? inp.throttle : 0, brk = inp.brake > 0.03 ? inp.brake : 0, hand = !!inp.hand;
  p.thr = thr; p.brk = Math.max(brk, hand ? 0.5 : 0);
  p.steer += (inp.steer - p.steer) * (inp.analog ? 0.35 : inp.steer ? 0.16 : 0.25);

  const D = driftOf(p), cos = Math.cos(p.angle), sin = Math.sin(p.angle);
  let vF = p.vx * cos + p.vy * sin, vL = -p.vx * sin + p.vy * cos;
  const v = Math.hypot(vF, vL);
  const here = locate(p.x, p.y, p.ti);
  if (here.i >= 0) p.ti = here.i;
  p.zone = here.zone; p.inPit = false; p.pitMode = false;
  const surf = SURFACES[here.zone];
  const g = DR.GRIP * surf.grip * (weather === "rain" ? WET_GRIP : 1);
  const A = p.human && !p.finished ? assistLevel : 0;
  const d = v > 0.12 ? -Math.atan2(vL, vF) : 0;           // angle de drift : + = le nez pointe à droite de la trajectoire
  const fwd = Math.abs(d) < 1.75;

  // ---------- Départ et fin de glisse ----------
  D.push = thr > 0.7 && Math.abs(p.steer) > 0.75 ? D.push + 1 : 0;      // plein gaz + braqué à fond : l'arrière décroche
  if (!D.on) {
    if (vF > DR.ENTER_V && fwd && (Math.abs(d) > 0.22 || (hand && Math.abs(p.steer) > 0.15) || D.push > 12)) {
      D.on = true;
      D.side = Math.abs(p.steer) > 0.15 ? Math.sign(p.steer) : Math.sign(d) || 1;
    }
  } else if (!fwd || v < 0.3 || (Math.abs(d) < 0.07 && Math.abs(p.steer) < 0.3 && !hand)) D.on = false;
  else if (Math.abs(d) > 0.08) D.side = Math.sign(d);

  // ---------- Force longitudinale ----------
  let F;
  if (p.finished) F = -Math.sign(vF) * Math.min(Math.abs(vF), DR.BRAKE * 0.5);
  else if (hand) F = -Math.sign(vF) * Math.min(Math.abs(vF), g * 0.4);
  else if (thr) F = vF < -0.05 ? DR.BRAKE * thr : DR.ENGINE * thr * Math.max(0, 1 - v / DR.TOP);
  else if (brk) F = vF > 0.05 ? -DR.BRAKE * brk : -REVERSE_ENGINE * brk * Math.max(0, 1 + vF / REVERSE_TOP);
  else F = -Math.sign(vF) * Math.min(Math.abs(vF), 0.0016);
  const spin = thr && !hand ? Math.max(0, F / (g * 0.85) - 1) : 0;       // patinage (piste mouillée, herbe)
  F = clamp(F, -g * 1.1, g * 0.85);

  const dir0 = Math.atan2(p.vy, p.vx);
  if (D.on) {
    // ---------- En glisse : l'angle règle le virage (plus d'angle = plus serré) et coûte de la vitesse ----------
    const inward = Math.max(0, p.steer * Math.sign(d)) * 0.2;             // les roues avant aident un peu
    const aN = Math.sign(d) * g * Math.min(1.1, Math.abs(d) / 0.85 + inward) * (hand ? 0.6 : 1);
    const aT = F * Math.cos(d) - g * 0.28 * Math.min(1, Math.abs(d)) - DR.DRAG * v * v - ROLL;
    const v2 = Math.max(0.05, v + aT), dir = dir0 + aN / Math.max(0.3, v);
    const wx = Math.cos(dir) * v2, wy = Math.sin(dir) * v2;
    vF = wx * cos + wy * sin; vL = -wx * sin + wy * cos;
  } else {
    // ---------- En adhérence ----------
    const lat = Math.min(Math.abs(vL), g * Math.min(1, Math.abs(d) / 0.14));
    vF += F - DR.DRAG * vF * Math.abs(vF) - Math.sign(vF) * Math.min(Math.abs(vF), ROLL);
    vL -= Math.sign(vL) * lat;
  }
  const drag = Math.max(0.994, surf.drag);                // gravier moins collant qu'en F1 : on repart plus vite
  vF *= drag; vL *= drag;
  p.vx = vF * cos - vL * sin; p.vy = vF * sin + vL * cos;

  // ---------- Rotation ----------
  let yaw;
  if (D.on) {
    const turn = v > 0.2 ? wrapA(Math.atan2(p.vy, p.vx) - dir0) : 0;      // la trajectoire tourne : la voiture la suit
    let want = D.side * DR.HOLD * (hand ? 1 : thr) + p.steer * (DR.STEER + (hand ? 0.45 : 0));
    if (A) want = clamp(want, A === 2 ? -0.8 : -1, A === 2 ? 0.8 : 1);    // aide : l'angle est limité, pas de tête-à-queue
    if (Math.abs(d) > DR.SPIN && !A) yaw = p.yawRate * 0.985;             // trop d'angle : on part à la faute
    else yaw = turn + clamp((want - d) * (hand ? 0.085 : 0.06), -0.07, 0.07);
  } else {
    const lock = Math.min(DR.LOCK, Math.atan(1.05 * DR.WHEELBASE * g / (v * v + 0.02)));
    yaw = (vF / DR.WHEELBASE) * Math.tan(p.steer * lock);
    if (hand && thr > 0.7 && Math.abs(p.steer) > 0.5 && v < DR.ENTER_V) { // presque à l'arrêt, gaz + volant + frein à main : donuts
      yaw = p.steer * 0.055;
      D.donut = 8;
    }
  }
  if (D.donut > 0) D.donut--;
  p.yawRate += (yaw - p.yawRate) * 0.3;
  p.angle += p.yawRate;

  const [nx, ny] = wallBounce(p, p.x + p.vx, p.y + p.vy, padIndex);
  p.x = nx; p.y = ny;
  p.velocity = Math.hypot(p.vx, p.vy);
  p.skid = Math.max(D.donut ? 0.8 : 0, v > 0.3 ? clamp((Math.abs(d) - 0.12) / 0.4, 0, 1) : 0, hand && v > 0.3 ? 0.7 : 0, Math.min(1, spin));
  p.tyreGrip = 1;
  if (p.human) padHaptics(p, padIndex);
  if (p.zone >= 1 && p.zone <= 3 && v > 0.8) p.shake = Math.max(p.shake, 0.9);
  driftPoints(p, d);
}

/* ---------- Points ---------- */
function driftPoints(p, d) {
  const D = driftOf(p), v = p.velocity, ms = STEP * 1000;
  D.ang = d;
  if (p.finished || !started) { if (D.pend) bankDrift(p); return; }
  if (p.zone >= 2 && D.pend) loseDrift(p, L("Off track", "Sortie de piste"));
  // en course il faut avancer dans le bon sens (pas de points en tournant en rond) ; en free ride, tout compte
  const way = freeRide || p.vx * track.tx[p.ti] + p.vy * track.ty[p.ti] > 0;
  if (Math.abs(d) > DR.MIN_A && Math.abs(d) < 1.75 && v > DR.MIN_V && p.zone <= 1 && way) {
    D.pend += Math.min(70, Math.abs(d) * 57.3) * v * KMH_PER_PX * DR.PTS;
    D.time += ms; D.idle = 0;
    D.mult = Math.min(DR.MULT_MAX, 1 + Math.floor(D.time / DR.MULT_STEP));
  } else if (D.pend && (D.idle += ms) > DR.CHAIN) bankDrift(p);
}
function driftNote(p, msg, lost) { const D = driftOf(p); D.msg = msg; D.lost = lost; D.msgAt = gameTime; }
function resetChain(D) { D.pend = 0; D.time = 0; D.idle = 0; D.mult = 1; }
function bankDrift(p) {
  const D = driftOf(p), pts = Math.round(D.pend * D.mult);
  resetChain(D);
  if (pts < 10) return;
  p.score = (p.score || 0) + pts;
  D.last = pts; D.best = Math.max(D.best, pts);
  if (!p.human) return;
  driftNote(p, "+" + numFmt(pts), false);
  if (saveDriftBest("combo", pts) && pts >= 500) toast(`${L("Best combo on this circuit:", "Meilleur combo sur ce circuit :")} ${numFmt(pts)}`, "purple", 2600);
}
function loseDrift(p, why) {
  const D = driftOf(p);
  if (p.human && D.pend * D.mult >= 30) driftNote(p, `${why} · ${L("combo lost", "combo perdu")}`, true);
  resetChain(D);
}
// Records (par circuit) ; renvoie true si c'est un nouveau record
function driftBest(id) { return (storeGet(DRIFT_BEST_KEY, {}) || {})[id] || {}; }
function saveDriftBest(kind, pts) {
  const all = storeGet(DRIFT_BEST_KEY, {}) || {}, r = all[circuit.id] || (all[circuit.id] = {});
  if (pts <= (r[kind] || 0)) return false;
  r[kind] = pts;
  storeSet(DRIFT_BEST_KEY, all);
  return true;
}
// Classement d'une course de drift : points, puis distance parcourue
function driftOrder() {
  return cars.slice().sort((a, b) => driftScore(b) - driftScore(a) || progress(b) - progress(a));
}

/* ---------- Bots ----------
   Ils suivent la piste et glissent dans les virages (angle selon leur niveau) : leur trajectoire est guidée,
   ils marquent avec les MÊMES règles de points que toi, et perdent parfois leur combo. */
function driftProfile() {
  if (track.driftProf) return track.driftProf;
  const N = track.N, K = smoothLoop(track.k, 6), V = new Float64Array(N), wet = weather === "rain" ? 0.85 : 1;
  for (let i = 0; i < N; i++) V[i] = Math.min(2.7, Math.sqrt(0.0135 / Math.max(1e-5, Math.abs(K[i])))) * wet;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = N - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[(i + 1) % N] ** 2 + 2 * 0.008 * DS));
    for (let i = 0; i < N; i++) V[i] = Math.min(V[i], Math.sqrt(V[(i - 1 + N) % N] ** 2 + 2 * 0.0065 * DS));
  }
  return (track.driftProf = { V, K });
}
function updateDriftBot(p) {
  const { V, K } = driftProfile(), N = track.N, D = driftOf(p);
  const b = D.bot || (D.bot = { off: (Math.random() - 0.5) * TRACK_HALF_W * 0.6, lane: null, wait: 8 + Math.random() * 22, corner: 0, slip: 1 });
  const here = locate(p.x, p.y, p.ti);
  if (here.i >= 0) p.ti = here.i;
  p.zone = here.zone;
  if (b.lane === null) b.lane = here.d;                       // on part de sa case sur la grille
  const skill = p.brain ? clamp(p.brain.skill, 0, 1) : 0.6, level = clamp((readDiff() - 50) / 100, 0, 1);
  const q = 0.5 * skill + 0.5 * level;                        // 0 = débutant, 1 = excellent
  let v = Math.hypot(p.vx, p.vy), dir = v > 0.05 ? Math.atan2(p.vy, p.vx) : p.angle;
  if (b.wait > 0) { b.wait--; p.velocity = v; return; }       // temps de réaction au départ

  // ligne suivie : la sienne, ou l'autre côté si une voiture est juste devant
  let off = b.off, slow = 1;
  for (const c of cars) {
    if (c === p || c.gone) continue;
    const ahead = ((c.ti - p.ti + N) % N) * DS;
    if (ahead > 4 && ahead < 55 && Math.hypot(c.x - p.x, c.y - p.y) < 60) {
      const l = (c.x - track.x[c.ti]) * track.nx[c.ti] + (c.y - track.y[c.ti]) * track.ny[c.ti];
      if (Math.abs(l - b.lane) < 20) { off = l > 0 ? l - 26 : l + 26; if (ahead < 26) slow = 0.85; }
    }
  }
  const lim = TRACK_HALF_W - 12;
  b.lane += (clamp(off, -lim, lim) - b.lane) * 0.03;
  const j = (p.ti + Math.round((24 + v * 16) / DS)) % N;
  const aim = Math.atan2(track.y[j] + track.ny[j] * b.lane - p.y, track.x[j] + track.nx[j] * b.lane - p.x);
  dir += clamp(wrapA(aim - dir), -0.06, 0.06);
  const vt = p.finished ? 0 : V[p.ti] * (0.68 + 0.27 * q) * slow;
  v = Math.max(0, v + clamp(vt - v, -0.014, 0.009));
  p.thr = vt > v ? 1 : 0.5; p.brk = vt < v - 0.1 ? 0.6 : 0;

  // angle : déclenché un peu avant le virage, gardé tant que ça tourne
  const ka = K[(p.ti + Math.round(v * 14 / DS) + 2) % N];
  const side = Math.abs(ka) > 1 / 420 ? Math.sign(ka) : 0;
  if (side && side !== b.corner) {                            // nouveau virage : angle du moment, erreur possible
    b.slip = 0.85 + Math.random() * 0.3;
    if (Math.random() < 0.4 - 0.3 * q) { b.slip = 0.25; loseDrift(p, ""); }
  }
  b.corner = side;
  const want = v > 0.4 && !p.finished ? side * (0.36 + 0.5 * q) * b.slip : 0;
  const d = D.ang + clamp((want - D.ang) * 0.07, -0.05, 0.05);
  p.yawRate = wrapA(dir + d - p.angle); p.angle += p.yawRate;
  p.vx = Math.cos(dir) * v; p.vy = Math.sin(dir) * v;
  const [nx, ny] = wallBounce(p, p.x + p.vx, p.y + p.vy);
  p.x = nx; p.y = ny;
  p.velocity = Math.hypot(p.vx, p.vy);
  p.skid = v > 0.3 ? clamp((Math.abs(d) - 0.12) / 0.4, 0, 1) : 0;
  driftPoints(p, d);
}

/* ---------- Fumée des pneus arrière (en plus de emitSkid) ---------- */
function driftSmoke(p) {
  if (!OPT.fx || p.skid < 0.35 || particles.length > 340 || p.zone > 1) return;
  if (!p.human && stepCount % 3) return;
  const cos = Math.cos(p.angle), sin = Math.sin(p.angle), s = stepCount % 2 ? 4 : -4;
  particles.push({
    x: p.x - cos * 7 - sin * s, y: p.y - sin * 7 + cos * s,
    vx: p.vx * 0.25 + (Math.random() - 0.5) * 0.35, vy: p.vy * 0.25 + (Math.random() - 0.5) * 0.35,
    life: 1, decay: 0.014, size: 3 + Math.random() * 3, color: "236,238,242", a: (weather === "rain" ? 0.12 : 0.24) * p.skid
  });
}

/* ---------- Dessin ---------- */
// Coupé japonais vu de dessus (nez à droite, comme les images des F1)
const driftSprites = new Map();
function driftSprite(color) {
  if (driftSprites.has(color)) return driftSprites.get(color);
  const c = document.createElement("canvas");
  c.width = 200; c.height = 92;
  const g = c.getContext("2d");
  const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  for (const y of [4, 74]) box(30, y, 34, 14, 4, "#101114");              // roues arrière (les avant sont dessinées braquées)
  box(8, 9, 184, 74, [20, 34, 34, 20], color);                            // carrosserie
  g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(14, 40, 174, 12);    // bande centrale
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(138, 18); g.lineTo(184, 26); g.moveTo(138, 74); g.lineTo(184, 66); g.stroke();   // capot
  g.fillStyle = "#15191f";                                                // pare-brise, lunette, vitres
  g.beginPath(); g.moveTo(116, 20); g.lineTo(138, 15); g.lineTo(138, 77); g.lineTo(116, 72); g.fill();
  g.beginPath(); g.moveTo(58, 24); g.lineTo(40, 17); g.lineTo(40, 75); g.lineTo(58, 68); g.fill();
  g.fillRect(60, 14, 58, 5); g.fillRect(60, 73, 58, 5);
  box(58, 22, 58, 48, 6, "rgba(0,0,0,0.12)");                             // toit
  box(6, 6, 12, 80, 3, "#16181c");                                        // aileron
  box(180, 18, 10, 12, 4, "#fff7d6"); box(180, 62, 10, 12, 4, "#fff7d6"); // phares
  driftSprites.set(color, c);
  return c;
}
// Roues avant : elles pointent vers la trajectoire (contre-braquage)
function drawDriftWheels(p, w, h) {
  const a = clamp(-driftOf(p).ang + (p.human ? p.steer * 0.25 : 0), -0.75, 0.75);
  ctx.fillStyle = "#101114";
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(w * 0.27, s * h * 0.42); ctx.rotate(a);
    ctx.fillRect(-2, -0.9, 4, 1.8);
    ctx.restore();
  }
}
// Compteur de combo, en haut de chaque vue (coordonnées écran)
function drawDriftCombo(v) {
  const p = v.p, D = driftOf(p), cx = v.x + v.w / 2, y = v.y + 172;
  const FONT = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';
  const text = (t, yy, font, fill) => {
    ctx.font = font; ctx.lineWidth = 5; ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.65)"; ctx.strokeText(t, cx, yy);
    ctx.fillStyle = fill; ctx.fillText(t, cx, yy);
  };
  ctx.save();
  ctx.textAlign = "center";
  if (D.pend * D.mult >= 10) {
    const col = ["#ffffff", "#ffe08a", "#ffb84d", "#ff7a3d", "#ff3d81"][D.mult - 1];
    text(`${numFmt(D.pend)}${D.mult > 1 ? "  ×" + D.mult : ""}`, y, `900 42px ${FONT}`, col);
    text(`${Math.round(Math.min(99, Math.abs(D.ang) * 57.3))}°`, y + 26, `800 19px ${FONT}`, "#ffffff");
    const k = D.idle ? Math.max(0, 1 - D.idle / DR.CHAIN) : 1;             // temps restant pour relancer la glisse
    ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(cx - 70, y + 36, 140, 5);
    ctx.fillStyle = col; ctx.fillRect(cx - 70, y + 36, 140 * k, 5);
  } else if (gameTime - D.msgAt < 1600) {
    ctx.globalAlpha = Math.min(1, (1600 - (gameTime - D.msgAt)) / 500);
    text(D.msg, y, `900 ${D.lost ? 24 : 40}px ${FONT}`, D.lost ? "#ff6b6b" : "#3ddc84");
  }
  ctx.restore();
}

/* ---------- Free ride ---------- */
function startFreeRide() { freeNext = true; return startGame(1); }
// R / triangle : on se remet au milieu de la piste, à l'arrêt, dans le bon sens
function freeReset() {
  if (!freeRide || !started || paused || raceOver || !player1) return;
  const p = player1, i = p.ti;
  loseDrift(p, L("Back on track", "Remise en piste"));
  p.x = p.px = track.x[i]; p.y = p.py = track.y[i];
  p.angle = p.pa = Math.atan2(track.ty[i], track.tx[i]);
  Object.assign(p, { vx: 0, vy: 0, velocity: 0, yawRate: 0, steer: 0, skid: 0, lastSkid: null, shake: 0 });
  driftOf(p).on = false;
}
window.addEventListener("keydown", (e) => { if (!e.repeat && e.code === "KeyR") freeReset(); });
let padFreePrev = false;
function pollPadFree() {
  const pad = getPads()[0], down = !!(pad && pad.buttons[3] && pad.buttons[3].pressed);
  if (down && !padFreePrev) freeReset();
  padFreePrev = down;
}
