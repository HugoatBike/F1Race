"use strict";

/* =========================================================
   Circuit : Istanbul Park (Tuzla, rive asiatique d'Istanbul, Turquie) — Grand Prix de Turquie
   5,338 km, 14 virages, sens anti-horaire, dessiné par Hermann Tilke dans une vallée vallonnée :
   descente du virage 1, le célèbre virage 8 (long gauche à quatre cordes, pris à fond ou presque),
   longue ligne opposée et triple 12-13-14 avant la ligne droite des stands.
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~3,8 m par rapport au tracé réel), à l'échelle réelle. Les virages les plus serrés sont élargis
   à 27 m de rayon minimum pour la largeur de piste du jeu (en gardant les mêmes lignes d'entrée et de sortie).
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne d'arrivée au milieu de la voie des stands ; cap réel (nord en haut de l'écran).
   Comme en vrai, la voie des stands est à gauche de la piste (à l'intérieur du circuit).
   Décor : données réelles d'OpenStreetMap (les 14 tribunes, bâtiments, parkings, routes, bois, piscines,
   piste courte et aire de drift), voir js/circuits/turkey-data.js, complétées par les collines sèches autour.
   ========================================================= */
CIRCUITS.turkey = {
  id: "turkey",
  name: "Istanbul Park",
  length: "5,34 km",
  heading: 348.79,
  segments: [
    ["A", "a1", 28219, 0.45], ["A", "a2", 415.1, -2.21], ["S", "s1", 38.01], ["A", "a3", 151.8, -3.02],
    ["A", "a4", 55.6, -12.38], ["A", "T1", 28.2, -69.09], ["A", "a5", 86.5, -7.95], ["A", "a6", 1535.3, -1.27],
    ["A", "a7", 568.5, 3.02], ["A", "a8", 188.7, 5.47], ["A", "a9", 114.5, 8.01], ["A", "a10", 211.8, 8.12],
    ["A", "a11", 122.9, 10.26], ["A", "a12", 86.5, 10.61], ["A", "a13", 267.8, 2.14], ["A", "T2", 84.7, 10.82],
    ["A", "a14", 140.4, 9.79], ["A", "a15", 227.7, 4.53], ["A", "a16", 388.7, 3.83], ["A", "a17", 1156.6, 2.38],
    ["A", "a18", 475.9, 22.88], ["A", "a19", 679.9, 6.91], ["A", "a20", 250.1, 3.67], ["A", "a21", 2436.3, 0.47],
    ["A", "a22", 360.7, -1.91], ["A", "a23", 107.8, -6.38], ["A", "a24", 68.2, -21.83], ["A", "T3", 78.8, -42.15],
    ["A", "a25", 60.6, -15.13], ["A", "a26", 85, -13.48], ["A", "a27", 137.6, -5], ["S", "s2", 34],
    ["A", "a28", 347.4, 3.73], ["A", "a29", 27, 8.93], ["A", "T4", 27, 87.96], ["A", "a30", 2525.3, 1.29],
    ["A", "a31", 694.7, -3.63], ["A", "a32", 87, -6.58], ["A", "T5", 28.4, -80.67], ["A", "a33", 46.3, -7.42],
    ["A", "a34", 97.5, -3.53], ["A", "a35", 1648.6, -1.67], ["A", "a36", 84.2, -4.08], ["A", "T6", 42.7, -18.78],
    ["A", "a37", 52.1, -13.19], ["A", "a38", 63.1, -10.9], ["A", "a39", 101.9, -4.5], ["A", "a40", 23290.6, -0.94],
    ["A", "a41", 789.4, 2.03], ["A", "a42", 131.4, 7.85], ["A", "a43", 63.8, 8.99], ["A", "a44", 43.4, 13.21],
    ["A", "T7", 36, 63.71], ["A", "a45", 49.6, 9.25], ["A", "a46", 79, 14.51], ["A", "a47", 115.1, 39.83],
    ["A", "a48", 223, 5.65], ["S", "s3", 96.01], ["A", "a49", 884.3, 3.76], ["S", "s4", 68.01],
    ["A", "a50", 269.8, -2.55], ["A", "a51", 104.5, -5.48], ["A", "a52", 45.7, -27.61], ["A", "a53", 77.3, -7.41],
    ["A", "a54", 525.8, -2.18], ["A", "a55", 289.5, 3.56], ["A", "a56", 3995, -0.37], ["A", "a57", 109.7, -5.22],
    ["A", "a58", 57.1, -8.03], ["A", "a59", 43.2, -21.23], ["A", "a60", 64.3, -8.92], ["A", "a61", 205, -2.24],
    ["S", "s5", 42.01], ["A", "a62", 165, -3.47], ["A", "a63", 57.9, -7.92], ["A", "T8", 43.2, -23.88],
    ["A", "a64", 73.8, -10.87], ["A", "a65", 737.6, -1.55], ["A", "a66", 266.2, -11.2], ["A", "a67", 666.3, -2.75],
    ["A", "a68", 273.8, -6.7], ["A", "a69", 114.6, -6], ["A", "a70", 57.7, -15.88], ["A", "a71", 82, -15.37],
    ["A", "a72", 126.6, -18.11], ["A", "a73", 22660.7, -1.27], ["A", "a74", 118.5, -2.9], ["A", "a75", 34.2, -11.72],
    ["A", "T9", 27, -94.63], ["A", "a76", 39.8, -1.42], ["A", "a77", 142.5, 20.1], ["A", "a78", 79.8, 4.31],
    ["A", "T10", 51.6, 24.42], ["A", "a79", 81.2, 4.23], ["A", "a80", 198.6, 2.89], ["A", "a81", 56054.9, -0.43],
    ["A", "a82", 590, 2.14], ["A", "a83", 211.8, 5.95], ["A", "a84", 144.1, 10.34], ["A", "T11", 88.3, 19.46],
    ["A", "a85", 464.7, 4.93], ["A", "a86", 3115.2, 1.69], ["A", "a87", 63098, -0.51], ["A", "a88", 501.7, -0.91],
    ["A", "a89", 64.4, -5.34], ["A", "T12", 32.9, -143.02], ["A", "a90", 110.8, -4.14], ["S", "s6", 22],
    ["A", "a91", 29.7, 5.22], ["A", "T13", 27, 89.82], ["A", "a92", 27, 3.74], ["A", "a93", 62.7, 2.69],
    ["S", "s7", 60.01], ["A", "a94", 82.6, -1.47], ["A", "a95", 27, -5.48], ["A", "T14", 27, -99.24],
    ["A", "a96", 27, -5], ["S", "pit", 368.39]
  ],

  // fin des secteurs (fraction de la longueur du tour) : entre les virages 6 et 7, entre les virages 10 et 11
  sectors: [0.32, 0.70],
  // zones DRS réelles : ligne droite des stands (virage 14 -> virage 1) et ligne opposée (virage 10 -> virage 12)
  drsStraights: ["a1", "a2", "s1", "a81", "a82", "a83", "a84", "T11", "a85", "a86", "a87", "a88", "pit"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92", "a93", "a94", "a95", "a96"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Ana Düzlük" },
  // les vraies tribunes d'OpenStreetMap sont dessinées par le décor
  stands: { straights: [], corners: [] },
  // voie des stands (px par rapport à la ligne d'arrivée), à gauche de la piste comme en vrai
  pit: { s0: -1100, s1: 820, bay0: -480, bayGap: 56, building: -880, side: -1, fit: true },
  halfWidth: 46,                 // piste large (14 à 21 m en vrai)
  runoff: 1,                     // grands dégagements en asphalte et en gravier
  chunkReach: 420,               // le décor (tribunes, collines, routes) est dessiné plus loin autour de la piste

  // fin d'été en Anatolie : herbe sèche jaunie, maquis vert olive, gravier clair
  theme: {
    ground: "#8b9450", bg: "#848d4a", gravel: "#d9cba2", pitBuilding: "#e8eaed",
    trees: ["#4b5e2b", "#566a33", "#62763c"], treeDensity: 0,
    dustGround: "175,160,105"
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (TURKEY_DATA), placées par rapport au départ de la piste :
   tribunes, bâtiments du paddock, parkings, routes, bois, piscines, piste courte, aire de drift,
   + les collines sèches et le maquis autour.
   ========================================================= */
(function () {
  const ROOFS = ["#b8563e", "#c86a4e", "#a2493a", "#8d939a", "#d9d4c8", "#e4e1da"];
  const SEATS = ["#c0392b", "#2c6fb7", "#e5e5e5", "#f0b429", "#2f9e5b"];
  DecorKit.attach(CIRCUITS.turkey, 2005, (k) => {
    const D = typeof TURKEY_DATA !== "undefined" ? TURKEY_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const wood = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    // la piste du jeu est plus large qu'en vrai : on écarte ce qui mordrait sur la piste, ses dégagements
    // ou le bâtiment des stands
    const offTrack = (x, y) => {
      const l = k.near(x, y);
      if (l.i < 0) return true;
      if (l.dist < track.e3[l.i] + 6) return false;
      if (track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 110) return false;
      return true;
    };
    const ok = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3) && offTrack(x, y));
    // un bâtiment qui mord un peu sur la piste (plus large qu'en vrai) est repoussé vers l'extérieur
    const fit = (pts) => {
      if (!pts.every(([x, y]) => k.reachable(x, y, 3))) return null;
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
      return ok(out) ? out : null;
    };
    const lineBlock = (run, r) => { for (let q = 0; q + 1 < run.length; q++) { const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / r); for (let s = 0; s <= n; s++) k.claim(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, r); } };

    // ---- 1) Collines sèches de la vallée : herbe jaunie, zones plus vertes, terre nue ----
    for (let q = 0; q < 420; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 150 + rnd() * 360;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      k.poly(r < 0.4 ? "hillDark" : r < 0.75 ? "dryGrass" : r < 0.9 ? "hillLight" : "bareSoil", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }

    if (D) {
      // ---- 2) Sol : prairies, maquis, quartiers, bois, eau ----
      for (const r of D.grass) k.poly("lawn", W(r));
      for (const r of D.farm) { const pts = W(r); if (!ok(pts)) continue; k.poly("field", pts); addPath(blocked, pts); }
      for (const r of D.urban) k.poly("urban", W(r));
      for (const r of D.scrub) k.poly("scrub", W(r));
      for (const r of D.wood) { const pts = W(r); k.poly("woodFloor", pts); addPath(wood, pts); }
      for (const r of D.water) { const pts = W(r); if (!ok(pts)) continue; k.poly("pondEdge", pts); k.poly("pond", pts); addPath(blocked, pts); }
      for (const rv of D.river) for (const run of runs(W(rv, 1))) { k.line(rv[0] >= 10 ? "river" : "brook", run, 40); lineBlock(run, 12); }

      // ---- 3) Esplanade du paddock, piste courte et aire de drift ----
      for (const r of D.plaza) { const pts = W(r); if (!ok(pts)) continue; k.poly("plaza", pts); addPath(blocked, pts); }
      for (const rw of D.raceways) {
        const pts = W(rw, 1);
        if (rw[0] === 0) { if (!ok(pts)) continue; k.poly("drift", pts); k.poly("driftEdge", pts); addPath(blocked, pts); continue; }
        // piste courte : seulement la partie à l'écart de la piste du Grand Prix
        let cur = [];
        const flush = () => { if (cur.length > 1) { k.line("shortBase", cur, 40); k.line("shortTrack", cur, 40); lineBlock(cur, 22); } cur = []; };
        for (const p of pts) { if (k.reachable(p[0], p[1], 20) && offTrack(p[0], p[1])) cur.push(p); else flush(); }
        flush();
      }

      // ---- 4) Routes (autoroute O-4 / D-100 au loin, accès au circuit) et chemins ----
      for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 20);
      for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
        const kind = rd[0] >= 18 ? "motorway" : rd[0] >= 11 ? "roadM" : rd[0] >= 7 ? "roadS" : "roadXS";
        const keep = run.filter((p) => offTrack(p[0], p[1]));
        if (keep.length < 2) continue;
        k.line(kind, run, 40);
        if (kind === "motorway") k.line("laneLine", run, 40);
        lineBlock(run, Math.max(10, rd[0] * PX_PER_M * 0.6));
      }

      // ---- 5) Parkings (avec voitures garées), terrains, piscines ----
      for (const r of D.parking) {
        const pts = W(r); if (!ok(pts)) continue;
        k.poly("lot", pts); addPath(blocked, pts);
        const pp = new Path2D(); addPath(pp, pts);
        const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        for (let q = 0; q < Rr * 0.7; q++) {
          const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
          if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.2, 9, 4.5));
        }
      }
      for (const r of D.pitch) { const pts = W(r); if (!ok(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
      for (const r of D.pool) { const pts = W(r); if (!ok(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }

      // ---- 6) Bâtiments et tribunes ----
      for (const r of D.building) { const pts = fit(W(r)); if (!pts) continue; k.poly("bSh", k.shift(pts, 4, 5)); k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts); k.poly("bEdge", pts); addPath(blocked, pts); }
      for (const r of D.big) { const pts = fit(W(r)); if (!pts) continue; k.poly("bShBig", k.shift(pts, 9, 11)); k.poly("bigRoof", pts); k.poly("bEdge", pts); addPath(blocked, pts); }
      for (const r of D.stands) {                                      // tribunes : structure en béton et sièges colorés
        const pts = fit(W(r)); if (!pts) continue;
        k.poly("bShBig", k.shift(pts, 8, 10));
        k.poly("standBase", pts);
        const seats = k.scale(pts, 0.88);
        k.poly("seat" + Math.floor(rnd() * SEATS.length), seats);
        // rangées de gradins parallèles au côté le plus long (tribunes rectangulaires)
        const q = seats[0][0] === seats[seats.length - 1][0] && seats[0][1] === seats[seats.length - 1][1] ? seats.slice(0, -1) : seats;
        if (q.length === 4) {
          const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
          const [a, b, c, d] = len(q[0], q[1]) >= len(q[1], q[2]) ? q : [q[1], q[2], q[3], q[0]];
          const n = Math.floor(len(b, c) / 6);
          for (let t = 1; t < n; t++) { const f = t / n; k.line("seatRows", [[a[0] + (d[0] - a[0]) * f, a[1] + (d[1] - a[1]) * f], [b[0] + (c[0] - b[0]) * f, b[1] + (c[1] - b[1]) * f]], 4); }
        }
        k.poly("bEdge", pts);
        addPath(blocked, pts);
      }
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 7) Arbres : bois réels bien remplis, maquis clairsemé ailleurs, quelques pins ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
    const STEP = 18;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const inWood = hit.isPointInPath(wood, x, y);
        if (!inWood && rnd() > 0.025) continue;
        if (isBlocked(x, y)) continue;
        if (inWood) { const l = k.near(x, y); if (!k.inWorld(x, y, 10) || l.i < 0 || l.dist < track.e3[l.i] + 18 || (track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 150)) continue; }
        else if (!k.free(x, y, 50)) continue;
        const r = inWood ? 8 + rnd() * 8 : 5 + rnd() * 6;              // maquis : petits arbustes
        if (!k.clear(x, y, r * 0.8)) continue;
        if (!inWood && rnd() < 0.25) k.fir(x, y, r + 3); else tree(x, y, r);
      }
    }
    k.boards(12, 4);
  }, [
    { n: "hillDark", fill: "rgba(40,45,10,0.10)" },
    { n: "hillLight", fill: "rgba(255,250,200,0.07)" },
    { n: "dryGrass", fill: "rgba(210,185,100,0.18)" },
    { n: "bareSoil", fill: "rgba(160,120,80,0.14)" },
    { n: "lawn", fill: "rgba(110,150,60,0.35)" },
    { n: "field", fill: "#c9b467" },
    { n: "urban", fill: "rgba(180,175,165,0.35)" },
    { n: "scrub", fill: "rgba(70,90,40,0.35)" },
    { n: "woodFloor", fill: "#4a5f2c" },
    { n: "pondEdge", stroke: "#b9ad84", w: 6 },
    { n: "pond", fill: "#3f86a8" },
    { n: "river", stroke: "#3c7891", w: 50 },
    { n: "brook", stroke: "#4a8098", w: 12 },
    { n: "plaza", fill: "#b9b6ae" },
    { n: "drift", fill: "#56595e" },
    { n: "driftEdge", stroke: "rgba(255,255,255,0.55)", w: 2 },
    { n: "shortBase", stroke: "#4f5257", w: 48 },
    { n: "shortTrack", stroke: "#666a70", w: 42 },
    { n: "path", stroke: "#c9b78e", w: 8 },
    { n: "roadXS", stroke: "#74777c", w: 16 },
    { n: "roadS", stroke: "#6b6e73", w: 24 },
    { n: "roadM", stroke: "#5e6267", w: 38 },
    { n: "motorway", stroke: "#54585d", w: 70 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "lot", fill: "#7a7c80" },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "pitch", fill: "#5f9e40" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "poolEdge", stroke: "#e9e6df", w: 6 },
    { n: "pool", fill: "#3fb4d8" },
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "bigRoof", fill: "#e6e8ea" },
    { n: "standBase", fill: "#9a9790" },
    ...SEATS.map((c, q) => ({ n: "seat" + q, fill: c })),
    { n: "seatRows", stroke: "rgba(0,0,0,0.22)", w: 1.2, cap: "butt" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.5)", w: 1 },
    { n: "firSh", fill: "rgba(0,0,0,0.22)" },
    ...["#3d5228", "#465c2e", "#506636"].map((c, q) => ({ n: "fir" + q, fill: c })),
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#4b5e2b", "#566a33", "#62763c"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
