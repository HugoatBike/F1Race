"use strict";

/* =========================================================
   Circuit : Monaco (Monte-Carlo)
   3,337 km, 19 virages, sens horaire. Tracé relevé sur le plan du circuit puis ajusté en droites et arcs
   de cercle (écart moyen ~1,3 m par rapport au plan), mis à l'échelle réelle (rayon mini ~16 m : l'épingle du Grand Hôtel).
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), cap initial "heading" du plan.
   Circuit urbain : piste étroite (halfWidth), murs tout près (runoff réduit) et décor de ville
   (voir la fin du fichier : port, yachts, immeubles, Casino, tunnel). Pas de dénivelé dans le moteur.
   Seuls les virages dont le nom est sûr sont nommés ; les autres portent le nom T<numéro> ou sont masqués.
   ========================================================= */
CIRCUITS.monaco = {
  id: "monaco",
  name: "Monaco",
  length: "3,34 km",
  heading: -48.12,                 // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  halfWidth: 25,                 // piste étroite (~14 m au total dans le jeu, contre ~29 m par défaut)
  runoff: 0.08,                  // murs presque contre la piste (et impossible de couper l'épingle : le mur ferme l'îlot)
  chunkReach: 700,               // le décor (mer, immeubles) est dessiné plus loin autour de la piste
  segments: [
    ["S", "pit", 51.33],
    ["A", "a1", 214.6, 15.02],
    ["S", "s1", 69.23],
    ["A", "a2", 133.8, 15.64],
    ["A", "a3", 256.1, -6.55],
    ["A", "a4", 166.5, -5.74],
    ["A", "a5", 49.9, 19.72],
    ["A", "Sainte Dévote", 26.1, 59.77],
    ["A", "a6", 81.5, 10.60],
    ["A", "a7", 100.4, -17.34],
    ["S", "s2", 57.29],
    ["A", "a8", 312.4, -8.63],
    ["A", "a9", 356.6, 14.54],
    ["A", "a10", 175.0, -25.52],
    ["A", "T2", 154.7, 24.93],
    ["A", "a11", 241.8, 6.77],
    ["A", "a12", 112.6, -56.07],
    ["A", "T3", 65.0, -82.89],
    ["A", "a13", 284.9, 5.09],
    ["A", "T4", 48.6, 75.29],
    ["A", "a14", 298.6, 8.33],
    ["A", "a15", 1184.3, -5.96],
    ["A", "a16", 54.0, 16.14],
    ["A", "T5", 17.9, 118.35],
    ["A", "a17", 186.9, 4.19],
    ["A", "a18", 51.0, -17.41],
    ["A", "a19", 97.3, -8.26],
    ["A", "a20", 146.8, 14.12],
    ["A", "Grand Hotel", 16.1, -212.31],
    ["S", "s3", 22.07],
    ["A", "a21", 40.5, 24.89],
    ["A", "T7", 21.2, 91.11],
    ["A", "a22", 81.8, 10.53],
    ["S", "s4", 36.58],
    ["A", "Portier", 17.2, 102.73],
    ["A", "a23", 1154.0, 1.78],
    ["A", "a24", 509.5, 20.71],
    ["A", "Tunnel", 184.9, 41.81],
    ["A", "a25", 3640.9, 1.13],
    ["A", "a26", 664.0, 17.60],
    ["S", "s5", 12.08],
    ["A", "Nouvelle Chicane", 17.7, -57.90],
    ["A", "a27", 115.2, -2.28],
    ["A", "T11", 17.5, 93.01],
    ["A", "a28", 345.7, 1.61],
    ["A", "a29", 24.9, -32.54],
    ["A", "a30", 1750.0, -1.79],
    ["S", "s6", 135.99],
    ["A", "Tabac", 65.1, -69.76],
    ["A", "a31", 785.3, -6.38],
    ["A", "T13", 41.9, -16.83],
    ["A", "a32", 20.1, -41.86],
    ["A", "a33", 106.6, -5.43],
    ["A", "a34", 34.4, 16.62],
    ["A", "T14", 22.2, 23.86],
    ["A", "a35", 386.1, 4.08],
    ["S", "s7", 89.52],
    ["A", "a36", 33.0, 12.74],
    ["A", "Swimming Pool", 17.9, 53.68],
    ["A", "T16", 44.1, 12.54],
    ["A", "a37", 17.9, -67.44],
    ["A", "a38", 30.6, -17.86],
    ["A", "a39", 628.0, -6.24],
    ["A", "T17", 94.0, -35.13],
    ["A", "a40", 166.6, -8.69],
    ["A", "Rascasse", 16.8, 145.88],
    ["A", "a41", 131.4, 14.19],
    ["A", "a42", 191.5, 5.29],
    ["A", "Anthony Noghes", 17.8, 68.52],
    ["A", "a43", 38.7, 10.54],
    ["A", "a44", 29.7, -33.01],
    ["S", "s8", 17.43],
    ["A", "a45", 179.8, 20.38],
    ["A", "a46", 1502.7, 3.83],
    ["A", "a47", 720.7, 2.24]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.3685, 0.7959],

  // zones DRS : ligne droite des stands (avant et après la ligne) et fin de tour
  drsStraights: ["s8", "a45", "a46", "a47", "pit", "a1", "s1", "a2"],
  straightNames: {},
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47"],
  stands: { straights: [[-450, 110]], corners: ["Sainte Dévote"] },
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520, fit: true },   // fit : bâtiment des stands ajusté pour ne pas toucher le tronçon voisin

  // ambiance urbaine : bitume et trottoirs gris, aucun arbre de forêt (les palmiers sont dans le décor)
  theme: {
    ground: "#aaa59a", bg: "#aaa59a", gravel: "#9d988d", asphalt: "#3b3d42", wall: "#c9cdd3",
    kerbBase: "#ececec", kerbRed: "#d62828", pitBuilding: "#d8d3c8",
    trees: ["#2f6b3a", "#3b7d45", "#4a8f52"], treeDensity: 0,
    dustGravel: "170,165,155", dustGround: "150,145,135"
  }
};

/* =========================================================
   Décor urbain de Monaco (rendu une seule fois, par morceaux, comme le reste du circuit) :
   port Hercule et mer avec yachts, quais, immeubles aux toits colorés, Casino, jardins,
   palmiers, tunnel sous l'hôtel. Les fonctions prepareDecor / decorBefore / decorAfter sont
   appelées par le moteur (track-render.js).
   ========================================================= */
(function () {
  const C = CIRCUITS.monaco;
  const ROOFS = ["#dcc09a", "#e9d9ba", "#dd9b78", "#cf7452", "#e3c872", "#cfc8bb", "#c4b39e", "#e6c9b0"];
  const QUAY = 22;            // largeur du quai entre le trottoir et l'eau (px)
  let S = null;               // état calculé par prepareDecor

  const key = (cx, cy) => cx * 1000 + cy;
  function chunkOf(g) {
    const t = g.getTransform();
    return [Math.round((1 - t.e) / CH), Math.round((1 - t.f) / CH)];
  }
  function newBucket() {
    return {
      sea: new Path2D(), shallow: new Path2D(), wave: new Path2D(), quay: new Path2D(),
      ysh: new Path2D(), hullW: new Path2D(), hullD: new Path2D(), deck: new Path2D(), cabin: new Path2D(),
      bsh: new Path2D(), roof: ROOFS.map(() => new Path2D()), edge: new Path2D(), ridge: new Path2D(),
      lm: [], garden: new Path2D(), garden2: new Path2D(), fountain: new Path2D(),
      tr: [new Path2D(), new Path2D(), new Path2D()], trl: new Path2D()
    };
  }
  function addTo(map, pts, fn) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let cx = Math.floor((x0 - 8) / CH); cx <= Math.floor((x1 + 8) / CH); cx++) {
      for (let cy = Math.floor((y0 - 8) / CH); cy <= Math.floor((y1 + 8) / CH); cy++) {
        const k = key(cx, cy);
        let b = map.get(k);
        if (!b) { b = newBucket(); map.set(k, b); }
        fn(b);
      }
    }
  }
  function poly(p, pts) {
    p.moveTo(pts[0][0], pts[0][1]);
    for (let q = 1; q < pts.length; q++) p.lineTo(pts[q][0], pts[q][1]);
    p.closePath();
  }
  function area(pts) {
    let a = 0;
    for (let q = 0; q < pts.length; q++) { const r = pts[(q + 1) % pts.length]; a += pts[q][0] * r[1] - r[0] * pts[q][1]; }
    return a;
  }
  const ccw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);   // même orientation partout : l'union ne crée pas de trous
  const smooth = (t) => t * t * (3 - 2 * t);

  C.prepareDecor = function () {
    const N = track.N, X = track.x, Y = track.y, NX = track.nx, NY = track.ny, TX = track.tx, TY = track.ty, E3 = track.e3;
    const cor = (n) => track.corners.find((c) => c.name === n);
    const rnd = mulberry(20260);
    const B = new Map();
    const waterPaths = [];
    S = { B, waterPaths, labels: [], tunnel: null, e3max: Math.max(...E3) };

    // ---- 1) Mer et port : bandes d'eau (à gauche du Portier à la Rascasse, à droite le long de la ligne des stands) ----
    const cPortier = cor("Portier"), cAnt = cor("Anthony Noghes"), cSD = cor("Sainte Dévote");
    const cyc = (a, b) => { const d = Math.abs(a - b); return Math.min(d, N - d); };
    function sidePit(i) {                       // retrait de l'eau côté stands (le bâtiment des stands occupe la bande)
      const r = track.sRel[i], lo = PIT_S0 - 60, hi = PIT_S1 + 60;
      if (r < lo - 140 || r > hi + 140) return 0;
      const t = r < lo ? (r - (lo - 140)) / 140 : r > hi ? ((hi + 140) - r) / 140 : 1;
      return smooth(Math.max(0, Math.min(1, t)));
    }
    function rayWidth(i, sg, off0, wmax) {
      let t = off0;
      for (; t <= wmax; t += 16) {
        const l = locate(X[i] + NX[i] * sg * t, Y[i] + NY[i] * sg * t);
        if (l.i >= 0 && cyc(l.i, i) > 70) {
          const marg = (track.pitIdx[l.i] && l.d > 0) ? 125 : QUAY + 2;
          if (l.dist < E3[l.i] + marg) return Math.max(0, t - off0 - 10);
        }
      }
      return Math.max(0, t - off0 - 16);
    }
    function strip(list, sg, wmax, tag) {
      const W = list.map((i) => rayWidth(i, sg, E3[i] + QUAY + (tag === "pit" ? 100 * sidePit(i) : 0), wmax));
      let w = W.slice();
      for (let pass = 0; pass < 3; pass++) {                 // minimum local puis lissage
        const m = w.map((_, k) => Math.min(...w.slice(Math.max(0, k - 2), k + 3)));
        w = m.map((_, k) => { let s = 0, c = 0; for (let d = -4; d <= 4; d++) { const q = m[k + d]; if (q !== undefined) { s += q; c++; } } return s / c; });
      }
      const len = list.length;
      const TAPER = 34;
      w = w.map((v, k) => v * smooth(Math.min(1, Math.min(k, len - 1 - k) / TAPER)));
      const quads = [];
      for (let k = 0; k < len - 1; k++) {
        const i = list[k], j = list[k + 1];
        const oi = E3[i] + QUAY + (tag === "pit" ? 100 * sidePit(i) : 0), oj = E3[j] + QUAY + (tag === "pit" ? 100 * sidePit(j) : 0);
        const pt = (m, o) => [X[m] + NX[m] * sg * o, Y[m] + NY[m] * sg * o];
        const q = [pt(i, oi), pt(j, oj), pt(j, oj + w[k + 1]), pt(i, oi + w[k])];
        quads.push({ q: ccw(q), inner: [q[0], q[1]], i, j, oi, oj, wi: w[k], wj: w[k + 1], sg });
      }
      return { list, w, quads, sg, tag };
    }
    const seaList = [];
    for (let i = cPortier.i + 5; i <= cAnt.i + 25; i++) seaList.push(i);
    const pitList = [];
    for (let i = cAnt.i + 40; i < N + cSD.i - 60; i++) pitList.push(i % N);
    const strips = [strip(seaList, -1, 1500, "sea"), strip(pitList, 1, 1500, "pit")];
    S.strips = strips;
    for (const st of strips) {
      const full = new Path2D();
      for (const o of st.quads) {
        poly(full, o.q);
        addTo(B, o.q, (b) => poly(b.sea, o.q));
        // eau peu profonde près du quai
        const sh = [o.inner[0], o.inner[1], [X[o.j] + NX[o.j] * o.sg * (o.oj + Math.min(o.wj, 40)), Y[o.j] + NY[o.j] * o.sg * (o.oj + Math.min(o.wj, 40))], [X[o.i] + NX[o.i] * o.sg * (o.oi + Math.min(o.wi, 40)), Y[o.i] + NY[o.i] * o.sg * (o.oi + Math.min(o.wi, 40))]];
        addTo(B, sh, (b) => poly(b.shallow, ccw(sh)));
        // bord du quai
        addTo(B, o.inner, (b) => { b.quay.moveTo(o.inner[0][0], o.inner[0][1]); b.quay.lineTo(o.inner[1][0], o.inner[1][1]); });
        // petites vagues
        const nw = Math.min(14, Math.floor((o.wi + o.wj) / 70));
        for (let r = 0; r < nw; r++) {
          const f = rnd(), tt = rnd();
          const px = X[o.i] + (X[o.j] - X[o.i]) * tt + NX[o.i] * o.sg * (o.oi + (o.wi * f)), py = Y[o.i] + (Y[o.j] - Y[o.i]) * tt + NY[o.i] * o.sg * (o.oi + (o.wi * f));
          addTo(B, [[px, py]], (b) => { b.wave.moveTo(px - 5, py); b.wave.quadraticCurveTo(px, py - 2.5, px + 5, py); });
        }
      }
      waterPaths.push(full);
    }
    const wctx = document.createElement("canvas").getContext("2d");
    const inWater = (x, y) => waterPaths.some((p) => wctx.isPointInPath(p, x, y));
    S.inWater = inWater;

    // ---- 2) Yachts amarrés au quai (bateaux perpendiculaires au quai) ----
    for (const st of strips) {
      const { list, w, sg } = st;
      for (let k = 6; k < list.length - 6; k += 6) {
        const i = list[k];
        if (w[k] < 55 || track.cf[i] > 0.3) continue;       // pas de bateaux en éventail dans les virages serrés
        let o = E3[i] + QUAY + (st.tag === "pit" ? 100 * sidePit(i) : 0) + 5;
        for (let row = 0; row < 2; row++) {
          if (rnd() < 0.4) { o += 20 + rnd() * 14; continue; }
          const room = (E3[i] + QUAY + (st.tag === "pit" ? 100 * sidePit(i) : 0) + w[k]) - o - 12;
          if (room < 44) break;
          const L = Math.min(room, 46 + rnd() * 110), wd = 15 + rnd() * 11;
          const jx = (rnd() - 0.5) * 6;
          const ox = X[i] + NX[i] * sg * o + TX[i] * jx, oy = Y[i] + NY[i] * sg * o + TY[i] * jx;
          const ux = NX[i] * sg, uy = NY[i] * sg, vx = -uy, vy = ux;
          const P2 = (u, v) => [ox + ux * u + vx * v, oy + uy * u + vy * v];
          const hull = [P2(0, -wd / 2), P2(L * 0.68, -wd / 2), P2(L * 0.97, -wd * 0.12), P2(L, 0), P2(L * 0.97, wd * 0.12), P2(L * 0.68, wd / 2), P2(0, wd / 2)];
          const deck = [P2(L * 0.04, -wd * 0.36), P2(L * 0.66, -wd * 0.36), P2(L * 0.88, 0), P2(L * 0.66, wd * 0.36), P2(L * 0.04, wd * 0.36)];
          const cab = [P2(L * 0.16, -wd * 0.22), P2(L * 0.5, -wd * 0.22), P2(L * 0.58, 0), P2(L * 0.5, wd * 0.22), P2(L * 0.16, wd * 0.22)];
          const shd = hull.map(([a, b]) => [a + 3, b + 4]);
          addTo(B, hull, (b) => {
            poly(b.ysh, shd);
            poly(rnd() < 0.15 ? b.hullD : b.hullW, hull);
            poly(b.deck, deck); poly(b.cabin, cab);
          });
          o += L + 8 + rnd() * 14;
        }
      }
    }
    // quelques bateaux au large
    for (const st of strips) {
      for (let k = 12; k < st.list.length - 12; k += 17) {
        const i = st.list[k];
        const base = E3[i] + QUAY + (st.tag === "pit" ? 100 * sidePit(i) : 0);
        if (st.w[k] < 260) continue;
        const o = base + 150 + rnd() * (st.w[k] - 200);
        const ox = X[i] + NX[i] * st.sg * o, oy = Y[i] + NY[i] * st.sg * o, a = rnd() * 6.283, L = 60 + rnd() * 80, wd = 18 + rnd() * 8;
        const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
        const P2 = (u, v) => [ox + ux * u + vx * v, oy + uy * u + vy * v];
        const hull = [P2(0, -wd / 2), P2(L * 0.68, -wd / 2), P2(L, 0), P2(L * 0.68, wd / 2), P2(0, wd / 2)];
        const deck = [P2(L * 0.04, -wd * 0.36), P2(L * 0.66, -wd * 0.36), P2(L * 0.88, 0), P2(L * 0.66, wd * 0.36), P2(L * 0.04, wd * 0.36)];
        const cab = [P2(L * 0.16, -wd * 0.22), P2(L * 0.5, -wd * 0.22), P2(L * 0.58, 0), P2(L * 0.5, wd * 0.22), P2(L * 0.16, wd * 0.22)];
        addTo(B, hull, (b) => { poly(b.ysh, hull.map(([p, q]) => [p + 3, q + 4])); poly(b.hullW, hull); poly(b.deck, deck); poly(b.cabin, cab); });
      }
    }

    // ---- 3) Immeubles (toits vus de dessus) ----
    const placed = new Map();
    const hashKey = (x, y) => Math.floor(x / 80) * 100000 + Math.floor(y / 80);
    const overlaps = (cx, cy, r) => {
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const arr = placed.get(hashKey(cx + a * 80, cy + b * 80));
        if (arr) for (const q of arr) if (Math.hypot(q[0] - cx, q[1] - cy) < (q[2] + r) * 0.95) return true;
      }
      return false;
    };
    const keep = (cx, cy, r) => { const k = hashKey(cx, cy); let a = placed.get(k); if (!a) { a = []; placed.set(k, a); } a.push([cx, cy, r]); };
    function landOK(x, y) {
      const l = locate(x, y);
      if (l.i >= 0) {
        if (l.dist < E3[l.i] + 26) return false;
        if (track.pitIdx[l.i] && l.d > 0 && l.dist < E3[l.i] + 135) return false;
      }
      return !inWater(x, y);
    }
    function rect(i, sg, along, o0, len, depth) {
      const nx = NX[i] * sg, ny = NY[i] * sg, tx = TX[i], ty = TY[i];
      const bx = X[i] + tx * along, by = Y[i] + ty * along;
      const Q = (u, v) => [bx + tx * u + nx * v, by + ty * u + ny * v];
      return [Q(-len / 2, o0), Q(len / 2, o0), Q(len / 2, o0 + depth), Q(-len / 2, o0 + depth)];
    }
    function tryBuilding(pts, ci, special) {
      const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2;
      const rr = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) * 0.5, dd = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]) * 0.5;
      const r = Math.hypot(rr, dd) * 0.8;
      const tests = [...pts, [cx, cy], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], [(pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2], [(pts[2][0] + pts[3][0]) / 2, (pts[2][1] + pts[3][1]) / 2], [(pts[3][0] + pts[0][0]) / 2, (pts[3][1] + pts[0][1]) / 2]];
      for (const t of tests) if (!landOK(t[0], t[1])) return false;
      if (overlaps(cx, cy, r)) return false;
      keep(cx, cy, r);
      const shd = pts.map(([a, b]) => [a + 6, b + 8]);
      const m1 = [(pts[0][0] + pts[3][0]) / 2, (pts[0][1] + pts[3][1]) / 2], m2 = [(pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2];
      const lng = rr >= dd;
      const ra = lng ? m1 : [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], rb = lng ? m2 : [(pts[3][0] + pts[2][0]) / 2, (pts[3][1] + pts[2][1]) / 2];
      addTo(B, pts.concat(shd), (b) => {
        poly(b.bsh, shd);
        poly(b.roof[ci], pts);
        poly(b.edge, pts);
        b.ridge.moveTo(ra[0], ra[1]); b.ridge.lineTo(rb[0], rb[1]);
      });
      return true;
    }
    for (const sg of [1, -1]) {
      for (let i = 0; i < N; i += 4 + Math.floor(rnd() * 3)) {
        const len = 44 + rnd() * 70;
        let o = E3[i] + 30;
        for (let r = 0; r < 7; r++) {
          const depth = 38 + rnd() * 62;
          const ci = Math.floor(rnd() * ROOFS.length);
          tryBuilding(rect(i, sg, 0, o, len, depth), ci);
          o += depth + (rnd() < 0.35 ? 22 : 5);
        }
      }
    }

    // ---- 4) Monuments (Casino, hôtel de Paris, Fairmont) et jardins ----
    function landmark(cn, side, along, off, len, depth, label, fill, roofCol) {
      const c = cor(cn); if (!c) return;
      const sg = side === "out" ? -c.turn : c.turn;
      for (let tryN = 0; tryN < 5; tryN++) {
        const pts = rect(c.i, sg, along, E3[c.i] + 30 + off + tryN * 14, len, depth);
        const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2;
        const tests = [...pts, [cx, cy]];
        if (!tests.every((t) => landOK(t[0], t[1]))) continue;
        keep(cx, cy, Math.hypot(len, depth) * 0.45);
        const shd = pts.map(([a, b]) => [a + 7, b + 9]);
        const inset = (f) => pts.map((p, q) => { const ctr = [cx, cy]; return [ctr[0] + (p[0] - ctr[0]) * f, ctr[1] + (p[1] - ctr[1]) * f]; });
        addTo(B, pts.concat(shd), (b) => b.lm.push({ pts, shd, roof: inset(0.72), fill, roofCol }));
        if (label) S.labels.push({ x: cx, y: cy, a: Math.atan2(TY[c.i], TX[c.i]), t: label, size: 15, col: "rgba(40,30,20,0.85)" });
        return;
      }
    }
    landmark("T4", "out", 20, 6, 250, 118, "Casino de Monte-Carlo", "#efe3c8", "#7fae96");
    landmark("T4", "out", -280, 6, 150, 90, "Hotel de Paris", "#e9d3ad", "#b7855f");
    landmark("Grand Hotel", "out", 0, 20, 210, 120, "Fairmont", "#e6dccb", "#a89d8d");
    // jardins du Casino (côté intérieur de la place)
    {
      const c = cor("T4");
      if (c) for (let tryN = 0; tryN < 4; tryN++) {
        const pts = rect(c.i, c.turn, 10, E3[c.i] + 30 + tryN * 12, 150, 70);
        if (!pts.every((t) => landOK(t[0], t[1]))) continue;
        const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2;
        keep(cx, cy, 60);
        addTo(B, pts, (b) => { poly(b.garden, pts); b.fountain.moveTo(cx + 10, cy); b.fountain.arc(cx, cy, 10, 0, 6.283); });
        break;
      }
    }

    // ---- 5) Palmiers et arbres le long des trottoirs ----
    for (const sg of [1, -1]) {
      for (let i = 0; i < N; i += 7) {
        if (rnd() > 0.55) continue;
        const o = E3[i] + 15;
        const x = X[i] + NX[i] * sg * o + (rnd() - 0.5) * 6, y = Y[i] + NY[i] * sg * o + (rnd() - 0.5) * 6;
        const l = locate(x, y);
        if (l.i >= 0 && l.dist < E3[l.i] + 9) continue;
        if (inWater(x, y)) continue;
        if (track.pitIdx[i] && sg > 0) continue;
        const r = 5 + rnd() * 4;
        addTo(B, [[x, y]], (b) => { const p = b.tr[Math.floor(rnd() * 3)]; p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.283); });
      }
    }

    // ---- 6) Tunnel sous l'hôtel (entre le Portier et la Nouvelle Chicane) ----
    {
      const seg = circuit.segments.find((s) => s[1] === "Tunnel");
      const c = cor("Tunnel");
      if (c && seg) {
        const arcLen = seg[2] * Math.abs(seg[3]) * Math.PI / 180;
        const half = 75;                                         // ~250 m de tunnel (la partie la plus longue est quasi droite)
        const i0 = c.i - half, i1 = c.i + half;
        const mid = new Path2D(), L = new Path2D(), R = new Path2D(), beams = new Path2D(), lamps = new Path2D(), roofEdge = new Path2D();
        for (let m = i0; m <= i1; m++) {
          const i = (m + N) % N;
          if (m === i0) mid.moveTo(X[i], Y[i]); else mid.lineTo(X[i], Y[i]);
          const lx = X[i] + NX[i] * (E3[i] + 3), ly = Y[i] + NY[i] * (E3[i] + 3), rx = X[i] - NX[i] * (E3[i] + 3), ry = Y[i] - NY[i] * (E3[i] + 3);
          if (m === i0) { L.moveTo(lx, ly); R.moveTo(rx, ry); } else { L.lineTo(lx, ly); R.lineTo(rx, ry); }
          if ((m - i0) % 9 === 0) { beams.moveTo(lx, ly); beams.lineTo(rx, ry); lamps.moveTo(X[i] + 3, Y[i]); lamps.arc(X[i], Y[i], 3, 0, 6.283); }
        }
        const ends = [i0, i1].map((m) => { const i = (m + N) % N; return [X[i] + NX[i] * (E3[i] + 8), Y[i] + NY[i] * (E3[i] + 8), X[i] - NX[i] * (E3[i] + 8), Y[i] - NY[i] * (E3[i] + 8)]; });
        S.tunnel = { mid, L, R, beams, lamps, ends, width: 2 * (Math.max(...Array.from({ length: i1 - i0 + 1 }, (_, q) => E3[(i0 + q + N) % N])) + 8), i0: (i0 + N) % N, i1: (i1 + N) % N };
      }
    }

    // ---- 7) Étiquettes sur l'eau ----
    const pw = strips[1];
    if (pw) {
      const k = Math.floor(pw.list.length * 0.35), i = pw.list[k];
      if (pw.w[k] > 120) {
        const o = E3[i] + QUAY + 100 * sidePit(i) + pw.w[k] * 0.4;
        S.labels.push({ x: X[i] + NX[i] * o, y: Y[i] + NY[i] * o, a: Math.atan2(TY[i], TX[i]), t: "PORT HERCULE", size: 26, col: "rgba(255,255,255,0.35)" });
      }
    }
    const sw = strips[0];
    if (sw) {
      const k = Math.floor(sw.list.length * 0.3), i = sw.list[k];
      const o = E3[i] + QUAY + Math.min(sw.w[k] * 0.5, 260);
      S.labels.push({ x: X[i] - NX[i] * o, y: Y[i] - NY[i] * o, a: Math.atan2(TY[i], TX[i]), t: "MEDITERRANEAN SEA", size: 30, col: "rgba(255,255,255,0.28)" });
    }
  };

  C.decorBefore = function (g, P) {
    if (!S) return;
    const [cx, cy] = chunkOf(g);
    const b = S.B.get(key(cx, cy));
    // trottoir continu le long du mur (sous la piste, qui est dessinée par-dessus)
    g.save();
    g.lineJoin = "round"; g.lineCap = "butt";
    const e3max = S.e3max;
    g.strokeStyle = "#bdb8ad"; g.lineWidth = 2 * (e3max + 26); g.stroke(P.centre);
    g.restore();
    if (!b) return;
    g.fillStyle = "#2f7fae"; g.fill(b.sea);
    g.fillStyle = "#59aacb"; g.fill(b.shallow);
    g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 1.2; g.lineCap = "round"; g.stroke(b.wave);
    g.strokeStyle = "#e8e3d8"; g.lineWidth = 3; g.stroke(b.quay);
    g.fillStyle = "rgba(0,35,70,0.35)"; g.fill(b.ysh);
    g.fillStyle = "#f6f8fa"; g.fill(b.hullW);
    g.fillStyle = "#23364f"; g.fill(b.hullD);
    g.fillStyle = "#c9a878"; g.fill(b.deck);
    g.fillStyle = "#e9eef2"; g.fill(b.cabin);
    g.strokeStyle = "rgba(60,70,85,0.55)"; g.lineWidth = 0.8; g.stroke(b.hullW); g.stroke(b.hullD);
    g.fillStyle = "#5f8f4a"; g.fill(b.garden);
    g.fillStyle = "#7fb7d6"; g.fill(b.fountain);
    g.fillStyle = "rgba(0,0,0,0.24)"; g.fill(b.bsh);
    for (let q = 0; q < ROOFS.length; q++) { g.fillStyle = ROOFS[q]; g.fill(b.roof[q]); }
    g.strokeStyle = "rgba(70,50,38,0.65)"; g.lineWidth = 1.2; g.stroke(b.edge);
    g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 1.4; g.stroke(b.ridge);
    for (const m of b.lm) {
      g.fillStyle = "rgba(0,0,0,0.26)"; g.beginPath(); m.shd.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
      g.fillStyle = m.fill; g.beginPath(); m.pts.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
      g.strokeStyle = "rgba(90,70,50,0.8)"; g.lineWidth = 1.6; g.stroke();
      g.fillStyle = m.roofCol; g.beginPath(); m.roof.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    }
    const gc = ["#2f6b3a", "#3b7d45", "#4a8f52"];
    b.tr.forEach((p, q) => { g.fillStyle = gc[q]; g.fill(p); });
    for (const lb of S.labels) {
      if (Math.abs(lb.x - (cx * CH + CH / 2)) > CH / 2 + 160 || Math.abs(lb.y - (cy * CH + CH / 2)) > CH / 2 + 160) continue;
      g.save(); g.translate(lb.x, lb.y); g.rotate(lb.a); g.font = `bold ${lb.size}px Arial`; g.textAlign = "center"; g.fillStyle = lb.col; g.fillText(lb.t, 0, lb.size * 0.35); g.restore();
    }
  };

  C.decorAfter = function (g) {
    if (!S || !S.tunnel) return;
    const t = S.tunnel;
    g.save();
    g.lineJoin = "round"; g.lineCap = "butt";
    g.strokeStyle = "rgba(6,8,12,0.58)"; g.lineWidth = t.width; g.stroke(t.mid);        // toit du tunnel : la piste est dans l'ombre
    g.strokeStyle = "#2b2e34"; g.lineWidth = 9; g.stroke(t.L); g.stroke(t.R);            // parois
    g.strokeStyle = "rgba(0,0,0,0.30)"; g.lineWidth = 3; g.stroke(t.beams);              // poutres
    g.fillStyle = "rgba(255,196,110,0.95)"; g.fill(t.lamps);                              // lampes
    g.strokeStyle = "rgba(255,196,110,0.18)"; g.lineWidth = 12; g.stroke(t.lamps);
    g.strokeStyle = "#5b5e65"; g.lineWidth = 7; g.lineCap = "round";
    for (const e of t.ends) { g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[2], e[3]); g.stroke(); }
    g.restore();
  };
})();