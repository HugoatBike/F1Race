"use strict";

/* =========================================================
   Circuit : Lusail International Circuit (Lusail, Qatar) — Grand Prix du Qatar
   5,42 km, 16 virages (10 à droite, 6 à gauche), sens horaire, en plein désert au nord de Doha, couru de nuit
   sous des milliers de projecteurs : la ligne droite des stands de plus d'1 km, le virage 1 pris à haute vitesse,
   l'épingle à gauche du virage 6, puis les grandes courbes rapides qui ont fait sa réputation, surtout l'enchaînement
   à droite 12-13-14 (fortes charges latérales), le gauche du 15 et le long virage 16 qui ramène sur la ligne droite.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (« Lusail International Circuit »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~0,3 m, 0,7 m au pire), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne de départ réelle (nœud « start-finish » d'OSM) ; cap réel (nord en haut de l'écran).
   Voie des stands à droite comme en vrai : l'entrée F1 coupe à l'intérieur du virage 16, la sortie rejoint la piste
   juste avant le virage 1.
   Décor : données réelles d'OpenStreetMap (sable du désert, tribune principale et bâtiment du paddock, tours,
   bâtiments du circuit, parkings et leurs ombrières, pistes de karting, pelouses irriguées et palmiers, routes),
   voir js/circuits/qatar-data.js ; mâts d'éclairage tout autour de la piste (la nuit, la piste est éclairée).
   ========================================================= */
CIRCUITS.qatar = {
  id: "qatar",
  name: "Lusail (Qatar)",
  length: "5,42 km",
  heading: -118.601,
  segments: [
    ["S", "start", 211.46], ["A", "a1", 119.03, -3.150], ["A", "a2", 621.07, -3.195], ["A", "a3", 171.30, 8.219],
    ["A", "a4", 4725.08, -2.003], ["A", "a5", 174.71, 1.533], ["A", "T1", 62.92, 88.762], ["A", "a6", 55.93, 10.473],
    ["A", "a7", 63.30, 49.922], ["S", "s1", 159.55], ["A", "T2", 60.90, -87.677], ["A", "a8", 36.83, -12.702],
    ["A", "a9", 93.00, -22.243], ["S", "s2", 108.81], ["A", "a10", 301.46, -1.899], ["A", "T3", 99.80, 45.017],
    ["A", "a11", 52882.29, -0.355], ["A", "a12", 15.97, 4.367], ["A", "T4", 59.38, 83.989], ["A", "a13", 41.13, 1.447],
    ["A", "a14", 9081.47, 0.481], ["A", "T5", 61.35, 79.389], ["A", "a15", 57.24, 6.550], ["A", "a16", 90.56, 3.939],
    ["S", "s3", 206.69], ["A", "a17", 81.42, -2.631], ["A", "T6", 31.80, -148.788], ["A", "a18", 12.81, -2.684],
    ["S", "s4", 281.08], ["A", "T7", 61.15, 107.487], ["A", "a19", 59.69, 52.039], ["A", "a20", 1573.47, 1.385],
    ["A", "a21", 43.35, -5.642], ["A", "a22", 361.96, -3.837], ["A", "a23", 152.80, -3.744], ["A", "a24", 1822.55, -0.309],
    ["A", "a25", 109.86, -3.516], ["S", "s5", 8.81], ["A", "a26", 176.76, -3.431], ["A", "T8", 265.40, -12.612],
    ["A", "a27", 172.51, -3.307], ["A", "a28", 2530.26, -0.245], ["A", "a29", 135.62, -3.148], ["S", "s6", 15.33],
    ["A", "T9", 64.88, 52.651], ["A", "a30", 47.11, 9.027], ["A", "a31", 523.99, 0.525], ["A", "a32", 94.74, 5.217],
    ["S", "s7", 132.27], ["A", "T10", 49.37, -57.234], ["A", "a33", 40.42, -14.233], ["A", "a34", 51.16, -48.771],
    ["A", "a35", 1340.39, 0.757], ["A", "a36", 241.81, -2.792], ["A", "a37", 352.39, -7.647], ["A", "a38", 235.10, -3.249],
    ["A", "T11", 339.17, -18.765], ["A", "a39", 173.14, -3.332], ["S", "s8", 9.81], ["A", "a40", 149.61, -2.808],
    ["S", "s9", 9.96], ["A", "a41", 142.38, -2.929], ["S", "s10", 6.16], ["A", "a42", 344.08, -12.707],
    ["S", "s11", 193.82], ["A", "a43", 88.95, 3.884], ["A", "T12", 91.88, 61.533], ["A", "a44", 154.50, 2.660],
    ["S", "s12", 93.62], ["A", "a45", 136.52, 2.624], ["A", "T13", 66.00, 58.691], ["S", "s13", 137.23],
    ["A", "a46", 116.74, 2.655], ["A", "T14", 60.72, 66.283], ["S", "s14", 244.69], ["A", "T15", 62.36, -74.193],
    ["S", "s15", 342.80], ["A", "a47", 1134.15, 1.070], ["A", "a48", 57.42, 4.602], ["A", "T16", 60.99, 118.350],
    ["S", "finish", 625.31]
  ],

  // fin des secteurs (fraction de la longueur du tour) : avant l'épingle du 6, puis entre les virages 12 et 13
  sectors: [0.33, 0.68],
  // 1 seule zone DRS, comme en vrai : la ligne droite des stands (virage 16 -> virage 1)
  drsStraights: ["finish", "start", "a1", "a2", "a3", "a4", "a5"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: {},
  // les vraies tribunes (tribune principale en face des stands, gradins) sont dessinées par le décor
  stands: { straights: [], corners: [] },
  // voie des stands à droite (px par rapport à la ligne de départ) : entrée avant le virage 16 (l'entrée F1 coupe
  // à l'intérieur du virage), sortie juste avant le virage 1
  pit: { s0: -3200, s1: 1340, bay0: -900, bayGap: 56, building: -1100, side: 1, fit: true },
  halfWidth: 42,                 // ~23 m de large dans le jeu
  runoff: 1,                     // grands dégagements (gravier et asphalte), comme sur un circuit moderne
  chunkReach: 450,

  // désert du Qatar : sable clair, gravier beige, murs et bâtiments blancs
  theme: {
    ground: "#d2b98c", bg: "#c9ae80", gravel: "#bca57c", wall: "#d9dcdf", pitBuilding: "#f1f2f3",
    trees: ["#5f7d3c", "#6b8a44", "#78984d"], treeDensity: 0,
    dustGravel: "190,168,125", dustGround: "214,190,140"
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (QATAR_DATA), placées par rapport à la ligne de départ,
   dunes et ondulations de sable, palmiers, mâts d'éclairage.
   ========================================================= */
(function () {
  const C = CIRCUITS.qatar;
  const ROOFS = ["#eeeae2", "#e2dccf", "#d6cdbb", "#f4f2ee", "#cfc7b6", "#b9b4ab"];       // toits plats, crépis clairs
  const SEATS = ["#8a1538", "#f2f2f2", "#8a1538", "#5d0f27"];                                 // bordeaux et blanc (couleurs du Qatar)
  const SHADES = ["#f4f4f2", "#d9dde2", "#3c78b4"];                                           // ombrières des parkings
  DecorKit.attach(C, 2021, (k) => {
    const D = typeof QATAR_DATA !== "undefined" ? QATAR_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    // hors de la piste, de ses dégagements et de la voie des stands (la piste du jeu est plus large qu'en vrai)
    const offTrack = (x, y) => {
      const l = k.near(x, y);
      if (l.i < 0) return true;
      if (l.dist < track.e3[l.i] + 6) return false;
      if (track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 110) return false;
      return true;
    };
    const ok = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3) && offTrack(x, y));
    // pousse une forme hors de la piste, des dégagements et de la voie des stands
    const fit = (pts) => {
      if (!near(pts)) return null;
      let need = 0, nx = 0, ny = 0;
      for (const [x, y] of pts) {
        const l = k.near(x, y);
        if (l.i < 0) continue;
        const sg = l.d >= 0 ? 1 : -1;
        const m = track.e3[l.i] + (track.pitIdx[l.i] && sg === PIT_SIDE ? 110 : 8);
        if (m - l.dist > need) { need = m - l.dist; nx = track.nx[l.i] * sg; ny = track.ny[l.i] * sg; }
      }
      if (need <= 0) return pts;
      if (need > 90) return null;
      const out = pts.map(([x, y]) => [x + nx * (need + 4), y + ny * (need + 4)]);
      return out.every(([x, y]) => offTrack(x, y)) ? out : null;
    };
    const lineBlock = (run, r) => { for (let q = 0; q + 1 < run.length; q++) { const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / r); for (let s = 0; s <= n; s++) k.claim(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, r); } };

    // ---- 1) Désert : nuances du sable, dunes basses et rides creusées par le vent ----
    for (let q = 0; q < 320; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 100 + rnd() * 260;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      k.poly(r < 0.4 ? "sandDark" : r < 0.85 ? "sandLight" : "rock", k.blob(x, y, R, 18, 0.35, 0.5 + rnd() * 0.5));
    }
    for (let q = 0; q < 900; q++) {                                    // rides de sable (orientées par le vent du nord-ouest)
      const x = rnd() * track.W, y = rnd() * track.H;
      if (!k.reachable(x, y, 30) || !k.free(x, y, 20)) continue;
      const a = 0.55 + (rnd() - 0.5) * 0.3, L = 30 + rnd() * 50, b = (rnd() - 0.5) * 10;
      const ux = Math.cos(a), uy = Math.sin(a);
      k.line("ripple", [[x - ux * L / 2, y - uy * L / 2], [x - uy * b, y + ux * b], [x + ux * L / 2, y + uy * L / 2]], 6);
    }
    if (!D) return;

    // ---- 2) Sol : zones de sable, pelouses irriguées et jardins, terrains de karting ----
    for (const r of D.sand) { const pts = W(r); if (near(pts)) k.poly("sand", pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts) || !ok(pts.filter((_, q) => q % 3 === 0))) continue; k.poly("lawn", pts); addPath(green, pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts) || !ok(pts.filter((_, q) => q % 3 === 0))) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.scrub) { const pts = W(r); if (near(pts)) k.poly("scrub", pts); }
    for (const r of D.raceArea) { const pts = W(r); if (!near(pts)) continue; k.poly("kartArea", pts); addPath(blocked, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!ok(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }

    // ---- 3) Pistes de karting et voie MotoGP (à l'écart de la piste F1) ----
    for (const rw of D.raceways) {
      let cur = [];
      const flush = () => { if (cur.length > 1) { k.line(rw[0] <= 8 ? "kartEdge" : "oldBase", cur, 40); k.line(rw[0] <= 8 ? "kart" : "oldTrack", cur, 40); lineBlock(cur, 16); } cur = []; };
      for (const p of W(rw, 1)) { if (k.reachable(p[0], p[1], 20) && offTrack(p[0], p[1])) cur.push(p); else flush(); }
      flush();
    }

    // ---- 4) Routes, allées, murs d'enceinte ----
    for (const p of D.paths) for (const run of runs(W(p))) if (run.some((q) => offTrack(q[0], q[1]))) k.line("path", run, 14);
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
      const w = rd[0];
      const kept = []; let cur = [];
      for (const p of run) { if (offTrack(p[0], p[1])) cur.push(p); else { if (cur.length > 1) kept.push(cur); cur = []; } }
      if (cur.length > 1) kept.push(cur);
      for (const r of kept) {
        k.line(w >= 18 ? "roadXL" : w >= 12 ? "roadL" : w >= 8 ? "roadM" : w >= 6 ? "roadS" : "roadXS", r, 60);
        if (w >= 12) k.line("laneLine", r, 60);
        lineBlock(r, Math.max(8, w * PX_PER_M * 0.55));
      }
    }
    for (const wl of D.walls) for (const run of runs(W(wl, 1))) {
      let cur = [];
      const flush = () => { if (cur.length > 1) k.line(wl[0] ? "wallLine" : "fence", cur, 8); cur = []; };
      for (const p of run) { if (offTrack(p[0], p[1])) cur.push(p); else flush(); }
      flush();
    }
    for (const r of D.parking) {
      const pts = W(r); if (!ok(pts)) continue;
      k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.45; q++) {
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.5, 9, 4.5));
      }
    }

    // ---- 5) Ombrières des parkings (toiles tendues), bâtiments à toit plat, grands halls, tours ----
    for (const r of D.carport) {
      const pts = fit(W(r)); if (!pts) continue;
      k.poly("bShLow", k.shift(pts, 5, 7));
      k.poly("shade" + Math.floor(rnd() * SHADES.length), pts);
      k.poly("shadeRibs", k.scale(pts, 0.94));
      addPath(blocked, pts);
    }
    const bld = (r, kind) => {
      const lv = r[0], pts = fit(W(r, 1)); if (!pts) return;
      const off = Math.min(34, 3 + lv * 2.2);
      k.poly(lv > 5 ? "bShTall" : "bSh", k.shift(pts, off * 0.75, off));
      if (kind === "hall") { k.poly("hallRoof", pts); k.poly("hallRibs", k.scale(pts, 0.92)); k.poly("hallHi", k.scale(pts, 0.6)); }
      else if (kind === "landmark") { k.poly("tower", pts); k.poly("towerHi", k.scale(pts, 0.55)); }
      else { k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts); if (rnd() < 0.5) { const c = k.center(pts); k.poly("hvac", k.oRect(c[0], c[1], 0.4, 7, 5)); } }
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    };
    for (const r of D.halls) bld(r, "hall");
    for (const r of D.building) bld(r, "b");
    for (const r of D.landmark) bld(r, "landmark");

    // ---- 6) Tribunes réelles : gradins bordeaux et blancs, auvent blanc au-dessus des plus grandes ----
    const dot = (p, v) => p[0] * v[0] + p[1] * v[1];
    // direction du plus long côté (u) et sa normale (v)
    const axes = (pts) => {
      let bl = 0, u = [1, 0];
      for (let q = 0; q < pts.length; q++) {
        const a = pts[q], b = pts[(q + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l > bl) { bl = l; u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
      }
      return { u, v: [-u[1], u[0]] };
    };
    // lignes parallèles à u, espacées de "gap", coupées au contour du polygone
    const hatch = (name, pts, u, v, gap) => {
      const ts = pts.map((p) => dot(p, v)), t0 = Math.min(...ts), t1 = Math.max(...ts);
      for (let t = t0 + gap; t < t1 - gap * 0.5; t += gap) {
        const xs = [];
        for (let q = 0; q < pts.length; q++) {
          const a = pts[q], b = pts[(q + 1) % pts.length], da = dot(a, v) - t, db = dot(b, v) - t;
          if ((da < 0) === (db < 0)) continue;
          const f = da / (da - db);
          xs.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        }
        xs.sort((a, b) => dot(a, u) - dot(b, u));
        for (let q = 0; q + 1 < xs.length; q += 2) k.line(name, [xs[q], xs[q + 1]], 4);
      }
    };
    // partie du polygone du côté v·p >= t (Sutherland-Hodgman)
    const clipHalf = (pts, v, t) => {
      const out = [];
      for (let q = 0; q < pts.length; q++) {
        const a = pts[q], b = pts[(q + 1) % pts.length], da = dot(a, v) - t, db = dot(b, v) - t;
        if (da >= 0) out.push(a);
        if ((da < 0) !== (db < 0)) { const f = da / (da - db); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
      }
      return out;
    };
    for (const r of D.stand) {
      const pts = fit(W(r)); if (!pts) continue;
      k.poly("bShBig", k.shift(pts, 10, 13));
      k.poly("standBase", pts);
      const seats = k.scale(pts, 0.9);
      k.poly("seat" + Math.floor(rnd() * SEATS.length), seats);
      const c = k.center(pts), l = k.near(c[0], c[1]);
      let { u, v } = axes(pts);
      if (l.i >= 0 && dot([track.nx[l.i], track.ny[l.i]], v) * l.d < 0) v = [-v[0], -v[1]];   // v : vers l'arrière (loin de la piste)
      hatch("seatRows", seats, u, v, 6);
      // grande tribune : auvent blanc au-dessus des rangs du haut
      const ts = pts.map((p) => dot(p, v)), depth = Math.max(...ts) - Math.min(...ts);
      if (depth > 60) {
        const roof = clipHalf(pts, v, Math.min(...ts) + depth * 0.45);
        if (roof.length >= 3) { k.poly("canopySh", k.shift(roof, 8, 10)); k.poly("canopy", roof); hatch("canopyRib", roof, v, u, 22); }
      }
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 7) Mâts d'éclairage tout autour de la piste (course de nuit) : ils éclairent aussi la piste la nuit ----
    const N = track.N, X = track.x, Y = track.y, NX = track.nx, NY = track.ny, E3 = track.e3;
    const lights = [];
    for (let i = 5; i < N; i += 28) {
      const sg = (i / 28 | 0) % 2 ? 1 : -1;
      // la lumière éclaire toute la piste, même là où le mât est caché par une tribune ou les stands
      lights.push({ x: X[i] + NX[i] * sg * (TRACK_HALF_W + 10), y: Y[i] + NY[i] * sg * (TRACK_HALF_W + 10) });
      if (sg === PIT_SIDE && track.pitIdx[i]) continue;                // côté stands : le bâtiment porte l'éclairage
      const o = E3[i] + 18, x = X[i] + NX[i] * sg * o, y = Y[i] + NY[i] * sg * o;
      if (isBlocked(x, y) || !k.clear(x, y, 6)) continue;
      const l = k.near(x, y);
      if (l.i >= 0 && trackGap(l.i, i) > 40 && l.dist < E3[l.i] + 10) continue;   // trop près d'un autre tronçon
      const hx = x - NX[i] * sg * 16, hy = y - NY[i] * sg * 16;           // tête du mât, penchée vers la piste
      k.line("mastSh", [[x + 9, y + 12], [hx + 9, hy + 12]], 6);
      k.line("mast", [[x, y], [hx, hy]], 6);
      k.poly("lamp", k.oRect(hx, hy, Math.atan2(track.ty[i], track.tx[i]), 12, 5));
      k.circle("lampGlow", hx, hy, 9);
      k.claim(x, y, 8);
    }
    track.lights = lights;

    // ---- 8) Palmiers : arbres réels relevés un par un, alignements, jardins ----
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 10 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 130)); };
    const palm = (x, y, r) => {
      const fr = 7 + Math.floor(rnd() * 3), a0 = rnd() * 6.28, star = [], sh = [];
      for (let q = 0; q < fr * 2; q++) {
        const a = a0 + q / (fr * 2) * 6.2832, rr = q % 2 ? r * 0.32 : r * (0.85 + rnd() * 0.2);
        star.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
        sh.push([x + r * 0.7 + Math.cos(a) * rr, y + r * 0.9 + Math.sin(a) * rr]);
      }
      k.poly("palmSh", sh);
      k.poly("palm" + Math.floor(rnd() * 3), star);
      k.circle("palmCore", x, y, r * 0.18);
      k.claim(x, y, r * 0.7);
    };
    for (let q = 0; q + 1 < D.trees.length; q += 2) {
      const [[x, y]] = W([D.trees[q], D.trees[q + 1]]);
      if (!k.reachable(x, y, 10) || !roomy(x, y) || isBlocked(x, y) || !k.clear(x, y, 5)) continue;
      palm(x, y, 11 + rnd() * 5);
    }
    for (const tr of D.treerow) for (const run of runs(W(tr))) {
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 30));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 7)) palm(x, y, 11 + rnd() * 4); }
      }
    }
    const STEP = 26;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        if (!hit.isPointInPath(green, x, y) || rnd() > 0.18 || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!k.clear(x, y, 10)) continue;
        if (rnd() < 0.6) palm(x, y, 10 + rnd() * 5);
        else { const r = 5 + rnd() * 4; k.circle("bushSh", x + r * 0.5, y + r * 0.6, r); k.circle("bush", x, y, r); k.claim(x, y, r); }
      }
    }
    // touffes d'herbe sèche éparses dans le désert
    for (let q = 0; q < 1400; q++) {
      const x = rnd() * track.W, y = rnd() * track.H;
      if (!k.reachable(x, y, 6) || !k.free(x, y, 30) || isBlocked(x, y) || !k.clear(x, y, 4)) continue;
      const r = 2.5 + rnd() * 3;
      k.circle("tuftSh", x + 1.5, y + 2, r); k.circle("tuft", x, y, r);
    }
    k.boards(13, 4);
  }, [
    { n: "sandDark", fill: "rgba(150,112,60,0.12)" },
    { n: "sandLight", fill: "rgba(255,240,205,0.16)" },
    { n: "rock", fill: "rgba(120,100,75,0.14)" },
    { n: "ripple", stroke: "rgba(150,115,65,0.22)", w: 1.4 },
    { n: "sand", fill: "rgba(232,210,165,0.45)" },
    { n: "scrub", fill: "rgba(120,130,70,0.35)" },
    { n: "lawn", fill: "#7fa04c" },
    { n: "park", fill: "#6f9645" },
    { n: "kartArea", fill: "#5a5c60" },
    { n: "pitch", fill: "#5a9e3f" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "kartEdge", stroke: "#e8e8e8", w: 34 },
    { n: "kart", stroke: "#4a4c50", w: 28 },
    { n: "oldBase", stroke: "#d8d8d8", w: 48 },
    { n: "oldTrack", stroke: "#45474b", w: 42 },
    { n: "path", stroke: "#e6dcc6", w: 8 },
    { n: "roadXS", stroke: "#6e7074", w: 16 },
    { n: "roadS", stroke: "#66686c", w: 22 },
    { n: "roadM", stroke: "#5e6064", w: 30 },
    { n: "roadL", stroke: "#56585c", w: 44 },
    { n: "roadXL", stroke: "#4f5155", w: 66 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.5)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "wallLine", stroke: "#e9e4d8", w: 3 },
    { n: "fence", stroke: "rgba(90,90,90,0.45)", w: 1.2 },
    { n: "lot", fill: "#7a7c80" },
    { n: "lotLines", stroke: "rgba(255,255,255,0.35)", w: 1.5 },
    ...["#f2f2f2", "#ffffff", "#2b2d31", "#9aa0a6", "#8a1538"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bShLow", fill: "rgba(0,0,0,0.16)" },
    ...SHADES.map((c, q) => ({ n: "shade" + q, fill: c })),
    { n: "shadeRibs", stroke: "rgba(80,90,100,0.25)", w: 1 },
    { n: "bSh", fill: "rgba(0,0,0,0.2)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.28)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.24)" },
    { n: "hallRoof", fill: "#eef0f2" },
    { n: "hallRibs", stroke: "rgba(120,130,140,0.35)", w: 2 },
    { n: "hallHi", fill: "rgba(255,255,255,0.35)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "hvac", fill: "#a9adb2" },
    { n: "tower", fill: "#dfe3e8" },
    { n: "towerHi", fill: "#8a1538" },
    { n: "standBase", fill: "#c9c5bc" },
    ...SEATS.map((c, q) => ({ n: "seat" + q, fill: c })),
    { n: "seatRows", stroke: "rgba(0,0,0,0.22)", w: 1.2, cap: "butt" },
    { n: "canopySh", fill: "rgba(0,0,0,0.18)" },
    { n: "canopy", fill: "#f6f6f4" },
    { n: "canopyRib", stroke: "rgba(120,125,135,0.4)", w: 1.5, cap: "butt" },
    { n: "bEdge", stroke: "rgba(60,50,40,0.4)", w: 1 },
    { n: "tuftSh", fill: "rgba(0,0,0,0.12)" },
    { n: "tuft", fill: "#a39a62" },
    { n: "bushSh", fill: "rgba(0,0,0,0.2)" },
    { n: "bush", fill: "#5d7d37" },
    { n: "palmSh", fill: "rgba(0,0,0,0.22)" },
    ...["#4f7a32", "#5e8a3a", "#6b9442"].map((c, q) => ({ n: "palm" + q, fill: c })),
    { n: "palmCore", fill: "#7a5c36" },
    { n: "mastSh", stroke: "rgba(0,0,0,0.25)", w: 3, after: true },
    { n: "mast", stroke: "#8e9399", w: 3, after: true },
    { n: "lamp", fill: "#e8ecef", after: true },
    { n: "lampGlow", fill: "rgba(255,248,215,0.35)", after: true },
    ...["#8a1538", "#f2f2f2", "#2c6fb7", "#3a3a3a"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
