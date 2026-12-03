"use strict";

/* =========================================================
   Circuit : géométrie, profil de vitesse, recherche de surface, grille
   (la variable globale "track" est déclarée dans state.js)
   ========================================================= */
// Active un circuit : repères des stands + données lues par buildTrack / prepareTrackPaths
function applyCircuit(c) {
  circuit = c;
  theme = { ...DEFAULT_THEME, ...(c.theme || {}) };
  patterns = null;                                   // textures recréées avec les couleurs du circuit
  TRACK_HALF_W = c.halfWidth || 52;
  AIR_DENSITY = c.air || 1;
  PIT_S0 = c.pit.s0; PIT_S1 = c.pit.s1; PIT_BAY0 = c.pit.bay0; PIT_BAY_GAP = c.pit.bayGap;
  PIT_SIDE = c.pit.side === -1 ? -1 : 1;
}

function buildTrack() {
  // 1) On "roule" le tracé : lignes droites et arcs de cercle
  let x = 0, y = 0, h = (circuit.heading || 0) * Math.PI / 180;   // cap initial (0 par défaut)
  const px = [0], py = [0];
  const corners = [];
  const marks = [];
  const drsRaw = [];
  const segRange = {};                               // nom du segment -> [premier point, dernier point]
  for (const seg of circuit.segments) {
    const a = px.length - 1;
    if (seg[0] === "S") {
      const len = seg[2] * PX_PER_M;
      const n = Math.max(1, Math.round(len / DS));
      for (let k = 0; k < n; k++) {
        x += Math.cos(h) * len / n;
        y += Math.sin(h) * len / n;
        px.push(x); py.push(y);
      }
      if (seg[1] in circuit.straightNames) marks.push({ name: seg[1], i: Math.round((a + px.length - 1) / 2) });
      if (circuit.drsStraights.includes(seg[1])) drsRaw.push([a + 6, px.length - 1 - 6]);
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
      if (circuit.drsStraights.includes(seg[1])) drsRaw.push([a + 6, px.length - 1 - 6]);   // zone DRS sur un grand arc
      corners.push({ name: seg[1], i: Math.round((a + px.length - 1) / 2), turn: Math.sign(th), r: R });
    }
    segRange[seg[1]] = [a, px.length - 1];
  }

  // zones DRS consécutives (droite + arc proches) fusionnées en une seule
  for (let z = drsRaw.length - 1; z > 0; z--) if (drsRaw[z][0] - drsRaw[z - 1][1] <= 14) { drsRaw[z - 1][1] = drsRaw[z][1]; drsRaw.splice(z, 1); }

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
  const ro = circuit.runoff === undefined ? 1 : circuit.runoff;   // échelle des zones de dégagement (circuit urbain < 1)
  const e1 = new Float64Array(N), e2 = new Float64Array(N), e3 = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    e1[i] = TRACK_HALF_W + 7 * cf[i] * ro;
    e2[i] = e1[i] + 32 * cf[i] * ro;
    e3[i] = e2[i] + (52 - 14 * cf[i]) * ro;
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

  // Virages relevés (circuit.banking : [{ from, to, grip }] = noms de segments) : supplément d'adhérence
  // latérale, monté et descendu progressivement aux extrémités ; 1 partout ailleurs
  const bank = new Float32Array(N).fill(1);
  for (const b of circuit.banking || []) {
    const r0 = segRange[b.from], r1 = segRange[b.to];
    if (!r0 || !r1) continue;
    const i0 = r0[0], i1 = r1[1], ramp = 15;
    for (let i = i0 - ramp; i <= i1 + ramp; i++) {
      const f = i < i0 ? (i - (i0 - ramp)) / ramp : i > i1 ? ((i1 + ramp) - i) / ramp : 1;
      const m = ((i % N) + N) % N;
      bank[m] = Math.max(bank[m], 1 + (b.grip - 1) * Math.max(0, Math.min(1, f)));
    }
  }
  track.bank = bank;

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
      x: X[ib] + nx[ib] * (TRACK_HALF_W + 20) * PIT_SIDE, y: Y[ib] + ny[ib] * (TRACK_HALF_W + 20) * PIT_SIDE,
      angle: Math.atan2(ty[ib], tx[ib])
    });
  }

  // 8) Portes des secteurs (ligne d'arrivée = porte 2)
  const idxAt = (frac) => { let i = 0; while (i < N - 1 && s[i] < length * frac) i++; return i; };
  const sf = circuit.sectors || [0.34, 0.68];
  track.gates = [idxAt(sf[0]), idxAt(sf[1]), 0].map((i) => ({
    x: X[i], y: Y[i], tx: tx[i], ty: ty[i], nx: nx[i], ny: ny[i], hw: e3[i], i
  }));

  buildSpeedProfile();
  return track;
}

// Vitesse conseillée pour le bot en chaque point (freinage et accélération réalistes)
// Profil "attaque" (bots de haut niveau) : vitesse de pointe, freinage plus tardif et accélération libre
let speedProfile = null;
const profileCache = new Map();
// Plan de course d'un bot : sa trajectoire (décalage latéral en chaque point) et sa vitesse conseillée.
// mix : part de la trajectoire idéale suivie (1 = corde parfaite, 0 = milieu de la piste).
// La trajectoire est choisie entre « la plus courte » et « la moins courbée » : celle qui donne le meilleur
// temps au tour avec la physique de la voiture (voir physProfile).
// Niveau (attack 0 -> 1) : part de l'adhérence exploitée en virage (muL) et au freinage (muB).
function botRacePlan(diff, mix) {
  const a = diff.attack || 0;
  const m = mix === undefined ? 0 : Math.round(mix * 20) / 20;
  const key = a.toFixed(3) + "|" + m;
  if (!profileCache.has(key)) {
    const P = { muL: 0.90 + 0.08 * a, muB: 0.86 + 0.12 * a };
    let best = null;
    for (const w of track.lineShort && m > 0 ? [0, 0.25, 0.5, 0.75, 1] : [0]) {
      const line = m > 0 ? racingLineBlend(w) : null;
      const g = racingLineGeom(line, m), pp = physProfile(g, P);
      if (!best || pp.time < best.time) best = { time: pp.time, w, line, g, prof: pp.env, fwd: pp.fwd };
    }
    profileCache.set(key, { prof: best.prof, fwd: best.fwd, line: best.line, geom: best.g, w: best.w, time: best.time, muL: P.muL, muB: P.muB });
  }
  return profileCache.get(key);
}
function botSpeedProfile(diff, mix) { return botRacePlan(diff, mix).prof; }
function buildSpeedProfile() {
  profileCache.clear();
  speedProfile = makeSpeedProfile(5.0, 1, 0.007, 1);
  buildRacingLine();
}
// vTop : vitesse max visée · brakeK : multiplicateur de décélération · accel : accélération prévue en sortie de virage
// muK : multiplicateur d'adhérence · kArr / dsArr : courbure et pas de la trajectoire suivie (ligne centrale par défaut)
function makeSpeedProfile(vTop, brakeK, accel, muK, kArr, dsArr) {
  const N = track.N;
  const K = kArr || track.k;
  const step = (i) => (dsArr ? dsArr[i] : DS);     // distance du point i au point i+1
  const prof = new Float64Array(N);
  vTop *= Math.pow(AIR_DENSITY, -0.25);              // air moins dense : vitesse de pointe plus haute (bots compris)
  const mu = 0.92 * muK * (weather === "rain" ? WET_GRIP : 1);
  for (let i = 0; i < N; i++) {
    const mb = mu * (track.bank ? track.bank[i] : 1);     // virage relevé : plus d'adhérence
    const denom = Math.abs(K[i]) - mb * DOWNFORCE * AIR_DENSITY;
    const v = denom <= 1e-6 ? vTop : Math.sqrt(mb * GRIP_BASE / denom);
    prof[i] = Math.min(vTop, Math.max(0.7, v));
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = N - 1; i >= 0; i--) {
      const j = (i + 1) % N;
      prof[i] = Math.min(prof[i], Math.sqrt(prof[j] * prof[j] + 2 * (weather === "rain" ? 0.022 : 0.032) * brakeK * step(i)));
    }
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < N; i++) {
      const j = (i - 1 + N) % N;
      prof[i] = Math.min(prof[i], Math.sqrt(prof[j] * prof[j] + 2 * accel * step(j)));
    }
  }
  return prof;
}

/* ---------- Vitesse conseillée d'après la physique de la voiture (car.js) ----------
   adhérence(v) = (GRIP_BASE + DOWNFORCE·air·v²) x relèvement x vibreur x pluie, partagée entre virage et
   freinage/accélération (cercle d'adhérence) ; freinage max BRAKE ; moteur ENGINE·(1 - v/TOP_SPEED) limité par
   la motricité (0,85 x adhérence) ; traînée et roulement. muL / muB : part de l'adhérence exploitée.
   env : vitesse max en chaque point (virages + freinages) = ce que le bot vise ; fwd : vitesse réellement atteinte
   en accélérant au mieux (sert à estimer le temps au tour). */
function topSpeedOf(dragK) {
  let v = 3;
  for (let it = 0; it < 80; it++) v += (ENGINE * (1 - v / TOP_SPEED) - DRAG * (dragK || 1) * AIR_DENSITY * v * v - ROLL) * 20;
  return v;
}
function physProfile(g, P) {
  const N = track.N, K = g.k, sf = g.surf, ds = (i) => (g.ds ? g.ds[i] : DS);
  const wet = weather === "rain" ? WET_GRIP : 1, air = AIR_DENSITY;
  const vTop = topSpeedOf(), vMax = topSpeedOf(DRS_DRAG * 0.6);   // en ligne droite : aucune limite (DRS, aspiration)
  const gripAt = (v, i) => (GRIP_BASE + DOWNFORCE * air * v * v) * track.bank[i] * (sf ? sf[i] : 1) * wet;
  const env = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const m = P.muL * track.bank[i] * (sf ? sf[i] : 1) * wet;
    const d = Math.abs(K[i]) - m * DOWNFORCE * air;
    env[i] = d <= 1e-9 ? vMax : Math.min(vMax, Math.sqrt(m * GRIP_BASE / d));
  }
  for (let pass = 0; pass < 3; pass++) {                    // freinages (en remontant la piste)
    for (let i = N - 1; i >= 0; i--) {
      const j = (i + 1) % N, v = env[j], gr = gripAt(v, i) * P.muB;
      const aL = Math.min(gr, v * v * Math.abs(K[i]));
      // comme la physique (car.js) : jusqu'à 1,1 x l'adhérence en ligne droite / léger appui (il reste 25 % en latéral),
      // sinon on partage le cercle d'adhérence (freinage dégressif en entrée de virage)
      const brk = Math.min(BRAKE * P.muB, aL <= 0.25 * gr ? 1.1 * gr : Math.sqrt(Math.max(0, gr * gr - aL * aL)));
      const dec = brk + DRAG * air * v * v + ROLL;
      env[i] = Math.min(env[i], Math.sqrt(v * v + 2 * dec * ds(i)));
    }
  }
  const fwd = new Float64Array(N);
  let v = env[0] * 0.5;
  for (let lap = 0; lap < 2; lap++) {                       // accélérations (2 tours : on part lancé)
    for (let i = 0; i < N; i++) {
      const im = (i - 1 + N) % N, gr = gripAt(v, im);
      if (v > vTop) v = vTop;                                // estimation du temps : sans DRS ni aspiration
      const aL = Math.min(gr, v * v * Math.abs(K[im]));
      const acc = Math.min(ENGINE * Math.max(0, 1 - v / TOP_SPEED), 0.85 * gr, Math.sqrt(Math.max(0, gr * gr - aL * aL))) - DRAG * air * v * v - ROLL;
      v = Math.min(env[i], Math.sqrt(Math.max(0.01, v * v + 2 * acc * ds(im))));
      fwd[i] = v;
    }
  }
  let time = 0; for (let i = 0; i < N; i++) time += ds(i) / Math.max(0.2, fwd[i]);
  return { env, fwd, time: time * STEP };
}

/* ---------- Trajectoire idéale (ligne de course) ----------
   On part de la ligne centrale et on la déforme comme un élastique, sans sortir de la piste (marge pour la
   demi-largeur de la voiture). Deux variantes :
   - la plus courte : chaque point est tiré vers le milieu de ses voisins (fil tendu, on frôle les cordes) ;
   - la moins courbée : on annule la variation de cap (grands rayons : extérieur - corde - extérieur).
   Les bots prennent le mélange des deux qui leur donne le meilleur temps (voir botRacePlan).
   Décalages latéraux en px, + = à droite. */
// Limite de la ligne : centre de la voiture à LINE_MARGIN du bord de l'asphalte ; dans les virages, on peut
// mordre sur le vibreur (zone 1, pas de pénalité, comme un pilote humain)
const LINE_MARGIN = 6;
function lineLimit(i) { return Math.max(4, TRACK_HALF_W - LINE_MARGIN + 0.8 * (track.e1[i] - TRACK_HALF_W)); }
function buildRacingLine() {
  const N = track.N, X = track.x, Y = track.y, NX = track.nx, NY = track.ny;
  const LIM = new Float64Array(N);
  for (let i = 0; i < N; i++) LIM[i] = lineLimit(i);
  track.lineLim = LIM;
  const px = (i, o) => X[i] + NX[i] * o[i], py = (i, o) => Y[i] + NY[i] * o[i];
  const relax = (o, i, tx, ty, r) => { const t = (tx - X[i]) * NX[i] + (ty - Y[i]) * NY[i]; o[i] = Math.max(-LIM[i], Math.min(LIM[i], o[i] + r * (t - o[i]))); };
  // 1) la plus courte (multi-échelle : on tend d'abord à grande échelle, puis finement)
  const o = new Float64Array(N);
  for (const [m, iters] of [[40, 60], [24, 80], [12, 100], [6, 120], [3, 80]]) {
    for (let it = 0; it < iters; it++) {
      for (let i = 0; i < N; i++) {
        const a = (i - m + N) % N, b = (i + m) % N;
        relax(o, i, (px(a, o) + px(b, o)) / 2, (py(a, o) + py(b, o)) / 2, 0.6);
      }
    }
  }
  track.lineShort = smoothLoop(o, 2);
  // 2) la moins courbée : point d'équilibre de la somme des (différences secondes)² -> (-P[i-2m] + 4P[i-m] + 4P[i+m] - P[i+2m]) / 6
  const c = Float64Array.from(track.lineShort);
  for (const [m, iters] of [[16, 120], [8, 160], [4, 160], [2, 100]]) {
    for (let it = 0; it < iters; it++) {
      for (let i = 0; i < N; i++) {
        const a2 = (i - 2 * m + N) % N, a = (i - m + N) % N, b = (i + m) % N, b2 = (i + 2 * m) % N;
        relax(c, i, (-px(a2, c) + 4 * px(a, c) + 4 * px(b, c) - px(b2, c)) / 6, (-py(a2, c) + 4 * py(a, c) + 4 * py(b, c) - py(b2, c)) / 6, 0.5);
      }
    }
  }
  track.lineCurv = smoothLoop(c, 2);
  track.lineBlends = new Map();
  track.lineGeom = new Map();
  track.line = racingLineBlend(1);
}
// Mélange : 0 = la plus courte, 1 = la moins courbée
function racingLineBlend(w) {
  if (track.lineBlends.has(w)) return track.lineBlends.get(w);
  const N = track.N, out = new Float64Array(N);
  for (let i = 0; i < N; i++) out[i] = track.lineShort[i] * (1 - w) + track.lineCurv[i] * w;
  track.lineBlends.set(w, out);
  return out;
}
// Courbure (signée comme track.k) et pas de la trajectoire « centre + mix x ligne »
function racingLineGeom(line, mix) {
  if (!line || mix <= 0) {
    const th = new Float64Array(track.N); for (let i = 0; i < track.N; i++) th[i] = Math.atan2(track.ty[i], track.tx[i]);
    return { k: track.k, ds: null, th, surf: null, off: new Float64Array(track.N) };
  }
  let per = track.lineGeom.get(line);
  if (!per) { per = new Map(); track.lineGeom.set(line, per); }
  if (per.has(mix)) return per.get(mix);
  const N = track.N, px = new Float64Array(N), py = new Float64Array(N);
  for (let i = 0; i < N; i++) { px[i] = track.x[i] + track.nx[i] * line[i] * mix; py[i] = track.y[i] + track.ny[i] * line[i] * mix; }
  const ds = new Float64Array(N), kRaw = new Float64Array(N), h = 3;
  for (let i = 0; i < N; i++) {
    const q = (i + 1) % N;
    ds[i] = Math.hypot(px[q] - px[i], py[q] - py[i]);
    const a = (i - h + N) % N, b = (i + h) % N;
    const ax = px[i] - px[a], ay = py[i] - py[a], bx = px[b] - px[i], by = py[b] - py[i];
    const cx = px[b] - px[a], cy = py[b] - py[a];
    const den = Math.hypot(ax, ay) * Math.hypot(bx, by) * Math.hypot(cx, cy) || 1;
    kRaw[i] = 2 * (ax * by - ay * bx) / den;                // courbure du cercle passant par 3 points
  }
  const th = new Float64Array(N), surf = new Float64Array(N), off = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const a = (i - 1 + N) % N, b = (i + 1) % N;
    th[i] = Math.atan2(py[b] - py[a], px[b] - px[a]);
    off[i] = line[i] * mix;
    surf[i] = Math.abs(off[i]) > TRACK_HALF_W ? SURFACES[1].grip : 1;     // sur le vibreur : un peu moins d'adhérence
  }
  const g = { k: smoothLoop(kRaw, 1), ds, th, surf, off };
  per.set(mix, g);
  return g;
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

// Écart entre deux indices de la piste, le long du tracé (la boucle se referme)
function trackGap(i, j) { const d = Math.abs(i - j) % track.N; return Math.min(d, track.N - d); }

// hint (facultatif) : indice de piste précédent de la voiture. Sur un circuit qui se croise (Suzuka : pont),
// les points de l'autre branche sont écartés, sinon la voiture "sauterait" d'une branche à l'autre.
function locate(x, y, hint) {
  const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
  const useHint = hint !== undefined && hint >= 0;
  let best = -1, bd = 1e18;
  for (let a = -1; a <= 1; a++) {
    for (let b = -1; b <= 1; b++) {
      const arr = track.grid.get((gx + a + 64) * 8192 + (gy + b + 64));
      if (!arr) continue;
      for (let m = 0; m < arr.length; m++) {
        const i = arr[m];
        const dx = x - track.x[i], dy = y - track.y[i];
        let d2 = dx * dx + dy * dy;
        if (useHint && trackGap(i, hint) > 120) d2 += 1e8;            // autre branche (≈ 200 m plus loin sur le tracé)
        if (d2 < bd) { bd = d2; best = i; }
      }
    }
  }
  LOC.i = best;
  LOC.pit = false;
  if (best < 0) { LOC.zone = 4; LOC.d = 1e9; LOC.dist = 1e9; return LOC; }
  const dist = Math.hypot(x - track.x[best], y - track.y[best]);   // vraie distance (sans la pénalité d'une autre branche)
  LOC.dist = dist;
  LOC.d = (x - track.x[best]) * track.nx[best] + (y - track.y[best]) * track.ny[best];
  LOC.zone = dist <= TRACK_HALF_W ? 0 : dist <= track.e1[best] ? 1 : dist <= track.e2[best] ? 2 : dist <= track.e3[best] - 5 ? 3 : 4;
  if (OPT.tyres && track.pitIdx[best] && LOC.d * PIT_SIDE > 0 && dist > TRACK_HALF_W && dist <= TRACK_HALF_W + PIT_W) { LOC.zone = 0; LOC.pit = true; }   // voie des stands = asphalte
  return LOC;
}

/* ---------- Placement sur la grille ---------- */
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