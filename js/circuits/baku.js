"use strict";

/* =========================================================
   Circuit : Bakou (Baku City Circuit, Azerbaïdjan) — Grand Prix d'Azerbaïdjan
   6,003 km, 20 virages, sens anti-horaire, circuit urbain le long de la mer Caspienne :
   virages à angle droit en ville, montée étroite le long des remparts de la vieille ville
   (virages 8 à 12, la « section du château », à peine 7,6 m de large en vrai), puis plus de 2 km
   pied au plancher du virage 16 au virage 1 sur le boulevard (avenue Neftçilər).
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Baku City Circuit »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~2,9 m, 13 m au pire), à l'échelle réelle.
   Rayon minimum 16 m (comme Monaco) pour la largeur de piste du jeu. Entre les virages 6-7 et 19-20, deux
   tronçons ne sont séparés que par un mur (9,6 m d'axe à axe en vrai) : ils sont écartés à ~31 m pour la largeur du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne d'arrivée réelle (balise « finish » d'OSM) ; cap réel (nord en haut de l'écran).
   Comme en vrai, la voie des stands est à gauche de la piste.
   Décor : données réelles d'OpenStreetMap (mer Caspienne, boulevard, parcs, vieille ville et remparts,
   Tour de la Jeune Fille, palais des Chirvanchahs, Maison du Gouvernement, ~1000 bâtiments, rues,
   alignements d'arbres), voir js/circuits/baku-data.js.
   ========================================================= */
CIRCUITS.baku = {
  id: "baku",
  name: "Bakou",
  length: "6,00 km",
  heading: 336.82,
  segments: [
    ["S", "start", 298.92], ["A", "a1", 69.7, -6.34], ["A", "a2", 72, -3.58], ["A", "T1", 19.9, -65.93],
    ["A", "a3", 24.2, -10.62], ["A", "a4", 1006, -0.78], ["A", "a5", 2561.1, -0.74], ["A", "a6", 182.4, -5.08],
    ["A", "a7", 181.2, 3.35], ["A", "a8", 1183, -2.87], ["S", "s1", 76.81], ["A", "a9", 1944.2, 2.93],
    ["A", "a10", 15.8, -7.75], ["A", "T2", 18.1, -66.13], ["A", "a11", 27.3, -9.84], ["A", "a12", 154.3, -5.44],
    ["A", "a13", 5740.7, 1.27], ["A", "a14", 545.1, -2.2], ["A", "a15", 7662.1, 1.2], ["A", "a16", 595.3, -2.7],
    ["S", "s2", 479.88], ["A", "a17", 94.1, -4.93], ["A", "a18", 25.9, -12.03], ["A", "T3", 21.3, -57.97],
    ["A", "a19", 51.5, -10.17], ["S", "s3", 51.41], ["A", "a20", 543.6, -3.38], ["S", "s4", 93.83],
    ["A", "a21", 80.2, 7.55], ["A", "a22", 42.2, 13.87], ["A", "T4", 22.1, 41.13], ["A", "a23", 30, 14.37],
    ["A", "a24", 57.1, 10.56], ["A", "a25", 2046.3, 2.66], ["S", "s5", 35.02], ["A", "a26", 164.6, -8.17],
    ["A", "a27", 6462.3, -1.01], ["A", "a28", 93.2, -10.46], ["A", "a29", 48, -9.54], ["A", "a30", 56.4, -16.2],
    ["A", "T5", 18.3, -20.67], ["A", "a31", 41, -13.48], ["A", "a32", 100.8, -3.39], ["S", "s6", 18.76],
    ["A", "a33", 75.5, 3.03], ["A", "a34", 21.9, 10.57], ["A", "T6", 17.1, 37.25], ["A", "a35", 19.6, 12.84],
    ["A", "a36", 28.4, 6.68], ["A", "a37", 3564.3, -2.73], ["A", "a38", 996.8, 0.93], ["A", "a39", 8108.8, -0.68],
    ["A", "a40", 4152.4, -0.64], ["A", "a41", 441.8, -3.19], ["A", "a42", 79.9, 4.11], ["A", "a43", 15.2, 8.03],
    ["A", "a44", 15.3, 20.83], ["A", "a45", 14.7, 13.54], ["A", "T7", 15.8, 61.01], ["A", "a46", 34.1, 4.84],
    ["S", "s7", 169.43], ["A", "a47", 16.7, -3.19], ["A", "T8", 16, -75.18], ["A", "a48", 73.9, -3],
    ["A", "a49", 38.9, 7.72], ["A", "T9", 19.8, 27.73], ["A", "a50", 29.3, 5.16], ["S", "s8", 8.2],
    ["A", "a51", 38.5, -3.17], ["A", "T10", 28.8, -21.85], ["A", "a52", 44.1, -6.74], ["A", "a53", 500.7, -1.55],
    ["A", "a54", 218.8, 3.51], ["A", "a55", 31.3, 13.97], ["A", "T11", 16.8, 55.09], ["A", "a56", 100.2, 3.4],
    ["S", "s9", 32.39], ["A", "a57", 67.7, -2.5], ["A", "a58", 21.8, -7.2], ["A", "T12", 15.9, -57.23],
    ["A", "a59", 15.8, -8.85], ["A", "a60", 19.9, -8.16], ["A", "a61", 37.9, -4.55], ["A", "a62", 128.5, -3.63],
    ["S", "s10", 60.38], ["A", "a63", 315.5, -5.23], ["A", "a64", 5960.5, -1.31], ["A", "a65", 174.4, -5.48],
    ["S", "s11", 96.01], ["A", "a66", 135.7, -2.46], ["A", "a67", 78, -8.58], ["A", "T13", 65.9, -21.8],
    ["A", "a68", 98.9, -8.21], ["A", "a69", 12546.8, -0.73], ["A", "a70", 338.5, -1.63], ["A", "T14", 95.8, -15.09],
    ["A", "a71", 309.8, -3.34], ["A", "a72", 11699.1, -0.67], ["A", "a73", 514.5, 4.14], ["A", "a74", 3763.2, -0.32],
    ["A", "a75", 92.1, -4.35], ["A", "a76", 56.3, -5.49], ["A", "T15", 15.9, -50.78], ["A", "a77", 21.5, -2.53],
    ["A", "a78", 17972.2, 0.92], ["A", "a79", 966, -1.22], ["A", "a80", 195.7, -3.1], ["A", "a81", 54.3, -11.59],
    ["A", "a82", 32.3, -16.34], ["A", "T16", 19.6, -45.58], ["A", "a83", 50.8, -8.01], ["A", "a84", 168.3, -3.16],
    ["A", "a85", 17045.9, -0.56], ["A", "a86", 233.9, 2.24], ["A", "T17", 64.5, 13.91], ["A", "a87", 52.3, 3.39],
    ["S", "s12", 133.35], ["A", "a88", 194, -4.72], ["A", "a89", 710.4, -3.2], ["A", "T18", 100.3, -16.16],
    ["A", "a90", 526.6, -1.39], ["A", "a91", 195.2, -9.81], ["S", "s13", 58.7], ["A", "a92", 198.2, 5.34],
    ["A", "T19", 78.2, 18.9], ["A", "a93", 65.7, 12.52], ["A", "a94", 151.2, 4.16], ["A", "a95", 11376, -1.35],
    ["A", "a96", 1089.8, 2.76], ["A", "T20", 275.1, 6.79], ["A", "a97", 2110.3, 2.53], ["S", "pit", 807.7]
  ],

  // fin des secteurs (fraction de la longueur du tour) : entre les virages 4 et 5, entre les virages 15 et 16
  sectors: [0.32, 0.66],
  // zones DRS réelles : ligne droite des stands (virage 20 -> virage 1) et ligne droite entre les virages 2 et 3
  drsStraights: ["start", "a13", "a14", "a15", "a16", "s2", "T20", "a97", "pit"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92", "a93", "a94", "a95", "a96",
    "a97"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Neftçilər" },
  // les tribunes sont des immeubles : pas de tribunes génériques
  stands: { straights: [], corners: [] },
  // voie des stands (px par rapport à la ligne d'arrivée), à gauche de la piste comme en vrai
  pit: { s0: -1700, s1: 800, bay0: -650, bayGap: 36, building: -1050, side: -1, fit: true },
  halfWidth: 36,                 // piste urbaine élargie pour le jeu (~20 m de large)
  runoff: 0.15,                  // murs de béton presque contre la piste
  chunkReach: 600,               // le décor (ville, mer) est dessiné plus loin autour de la piste

  // ville de pierre claire au bord de la Caspienne
  theme: {
    ground: "#b8b1a3", bg: "#b3ab9c", gravel: "#a19f99", asphalt: "#3d3f44", wall: "#e3e5e8", pitBuilding: "#eceef0",
    trees: ["#3d6a30", "#477537", "#52803d"], treeDensity: 0,
    dustGround: "170,160,140"
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (BAKU_DATA), placées par rapport à la ligne d'arrivée.
   Tout est dessiné sous la piste : là où la piste du jeu est plus large que la vraie rue, elle recouvre
   simplement le trottoir ou le pied des façades.
   ========================================================= */
(function () {
  const ROOFS = ["#d8cbb0", "#cbbd9e", "#e2d8c4", "#bfb6a6", "#a9a49b", "#c79a74", "#d5d0c6"];
  CIRCUITS.baku.worldBase = (g) => {                             // la mer au loin (zones que le jeu ne pré-dessine pas)
    if (!far) return;
    g.fillStyle = "#2f6f8f"; g.fill(far.sea);
  };
  let far = null;
  DecorKit.attach(CIRCUITS.baku, 2016, (k) => {
    const D = typeof BAKU_DATA !== "undefined" ? BAKU_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    far = { sea: new Path2D() };
    if (!D) return;

    // ---- 1) Mer Caspienne et trait de côte ----
    for (const r of D.sea) { const pts = W(r); k.poly("sea", pts); k.poly("seaShore", pts); addPath(far.sea, pts); addPath(blocked, pts); }
    for (let q = 0; q < 260; q++) {                                  // vaguelettes
      const x = rnd() * track.W, y = rnd() * track.H;
      if (!k.reachable(x, y, 10) || !hit.isPointInPath(far.sea, x, y)) continue;
      const a = 0.3 + (rnd() - 0.5) * 0.3, l = 14 + rnd() * 22;
      k.line("wave", [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 30);
    }

    // ---- 2) Sol : quartiers, places dallées, parcs, pelouses, bois ----
    for (const r of D.urban) if (near(W(r))) k.poly("urban", W(r));
    for (const r of D.plaza) { const pts = W(r); if (near(pts)) k.poly("plaza", pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); k.poly("lawnEdge", pts); addPath(green, pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("wood", pts); addPath(green, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.water) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }
    for (const r of D.fountain) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("fountain", pts); addPath(blocked, pts); }

    // ---- 3) Rues, allées, escaliers, jetées ----
    for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 14);
    for (const p of D.steps) for (const run of runs(W(p))) k.line("steps", run, 14);
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
      const kind = rd[0] >= 18 ? "roadXL" : rd[0] >= 14 ? "roadL" : rd[0] >= 10 ? "roadM" : rd[0] >= 7 ? "roadS" : "roadXS";
      k.line(kind, run, 50);
      if (rd[0] >= 14) k.line("laneLine", run, 50);
    }
    for (const r of D.pier) {
      if (r.length % 2) { for (const run of runs(W(r, 1))) k.line("pierLine", run, 20); continue; }
      const pts = W(r); if (!near(pts)) continue; k.poly("pier", pts); k.poly("pierEdge", pts);
    }
    for (const r of D.parking) {                                     // parkings (avec voitures garées)
      const pts = W(r); if (!near(pts)) continue;
      k.poly("lot", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.6; q++) {
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.4, 9, 4.5));
      }
    }

    // ---- 4) Remparts de la vieille ville (İçərişəhər) et murs ----
    for (const w of D.walls) for (const run of runs(W(w))) k.line("wallLow", run, 12);
    for (const w of D.citywall) for (const run of runs(W(w))) { k.line("cityWallSh", run.map(([x, y]) => [x + 5, y + 6]), 30); k.line("cityWall", run, 30); k.line("cityWallTop", run, 30); k.line("crenel", run, 30); }

    // ---- 5) Immeubles (ombre selon le nombre d'étages) et monuments ----
    const bld = (r, landmark) => {
      const lv = r[0], pts = W(r, 1); if (!near(pts)) return;
      const off = Math.min(26, 2 + lv * 1.6);
      k.poly(lv > 6 ? "bShTall" : "bSh", k.shift(pts, off * 0.75, off));
      k.poly(landmark ? "landmark" : "roof" + Math.floor(rnd() * ROOFS.length), pts);
      if (lv > 8 && !landmark) k.poly("roofHi", k.scale(pts, 0.7));
      k.poly(landmark ? "landmarkEdge" : "bEdge", pts);
      addPath(blocked, pts);
    };
    for (const r of D.building) bld(r, false);
    for (const r of D.landmark) bld(r, true);
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 6) Arbres : alignements réels (boulevard, avenues), parcs bien plantés ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || l.dist > track.e3[l.i] + 10; };
    for (const tr of D.treerow) for (const run of runs(W(tr))) {
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 26));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 7)) tree(x, y, 9 + rnd() * 4); }
      }
    }
    const STEP = 20;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        if (rnd() > 0.5 || !k.reachable(x, y, 10) || !hit.isPointInPath(green, x, y) || isBlocked(x, y) || !roomy(x, y)) continue;
        const r = 7 + rnd() * 7;
        if (!k.clear(x, y, r * 0.8)) continue;
        tree(x, y, r);
      }
    }
    k.boards(14, 4);
  }, [
    { n: "sea", fill: "#2f6f8f" },
    { n: "seaShore", stroke: "#d9d2bf", w: 8 },
    { n: "wave", stroke: "rgba(255,255,255,0.16)", w: 2 },
    { n: "urban", fill: "rgba(150,140,125,0.18)" },
    { n: "plaza", fill: "#cfc6b3" },
    { n: "park", fill: "#7aa053" },
    { n: "lawn", fill: "#86ad5c" },
    { n: "lawnEdge", stroke: "rgba(60,80,30,0.25)", w: 2 },
    { n: "wood", fill: "#4f7d3a" },
    { n: "pitch", fill: "#5f9e40" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "poolEdge", stroke: "#e6e0d2", w: 5 },
    { n: "pool", fill: "#3f86a8" },
    { n: "fountain", fill: "#58b6d6" },
    { n: "path", stroke: "#ddd3be", w: 7 },
    { n: "steps", stroke: "#e4dccb", w: 9, dash: [2, 3], cap: "butt" },
    { n: "roadXS", stroke: "#75777b", w: 16 },
    { n: "roadS", stroke: "#6b6e73", w: 24 },
    { n: "roadM", stroke: "#626569", w: 34 },
    { n: "roadL", stroke: "#5a5d62", w: 46 },
    { n: "roadXL", stroke: "#54575c", w: 62 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "pier", fill: "#b59d78" },
    { n: "pierEdge", stroke: "rgba(60,45,30,0.5)", w: 1.5 },
    { n: "pierLine", stroke: "#b59d78", w: 12 },
    { n: "lot", fill: "#7a7c80" },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "wallLow", stroke: "#cbbf9f", w: 4 },
    { n: "cityWallSh", stroke: "rgba(0,0,0,0.25)", w: 16 },
    { n: "cityWall", stroke: "#a88e62", w: 16 },
    { n: "cityWallTop", stroke: "#c4aa7a", w: 9 },
    { n: "crenel", stroke: "#8a7350", w: 9, dash: [5, 6], cap: "butt" },
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.28)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "roofHi", fill: "rgba(255,255,255,0.12)" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.45)", w: 1 },
    { n: "landmark", fill: "#c9a978" },
    { n: "landmarkEdge", stroke: "#6e5634", w: 2.5 },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#3d6a30", "#477537", "#52803d"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
