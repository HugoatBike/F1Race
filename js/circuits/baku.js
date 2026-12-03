"use strict";

/* =========================================================
   Circuit : Bakou (Baku City Circuit, Azerbaïdjan) — Grand Prix d'Azerbaïdjan
   6,003 km, 20 virages, sens anti-horaire, circuit urbain le long de la mer Caspienne :
   virages à angle droit en ville, montée étroite le long des remparts de la vieille ville
   (virages 8 à 12, la « section du château », à peine 7,6 m de large en vrai), puis plus de 2 km
   pied au plancher du virage 16 au virage 1 sur le boulevard (avenue Neftçilər).
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Baku City Circuit »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~1,6 m, 7 m au pire), à l'échelle réelle.
   Rayon minimum 16 m (comme Monaco) pour la largeur de piste du jeu. Entre les virages 6-7 et 19-20, deux
   tronçons ne sont séparés que par un mur (9,6 m d'axe à axe en vrai) : ils sont écartés à ~20 m pour la largeur du jeu.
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
    ["S", "start", 299.83], ["A", "a1", 67.8, -6.48], ["A", "a2", 53.2, -3.52], ["A", "T1", 19.1, -65.85],
    ["A", "a3", 27.4, -10.48], ["A", "a4", 473.8, -0.78], ["A", "a5", 2119.6, -0.73], ["A", "a6", 181.6, -5.05],
    ["A", "a7", 218.3, 3.29], ["A", "a8", 1179.7, -2.95], ["S", "s1", 81.96], ["A", "a9", 1842.4, 3.08],
    ["A", "a10", 43.1, -7.69], ["A", "T2", 19.4, -66.08], ["A", "a11", 28.4, -9.84], ["A", "a12", 125.9, -5.45],
    ["A", "a13", 6840.4, 1.05], ["A", "a14", 589.2, -2.09], ["A", "a15", 10843, 0.85], ["A", "a16", 669, -2.74],
    ["S", "s2", 478.97], ["A", "a17", 92.9, -4.86], ["A", "a18", 25, -11.98], ["A", "T3", 20.2, -57.97],
    ["A", "a19", 47.6, -10.3], ["S", "s3", 52.46], ["A", "a20", 543, -3.41], ["S", "s4", 89.42],
    ["A", "a21", 83.8, 7.48], ["A", "a22", 48.3, 13.77], ["A", "T4", 22.7, 41.25], ["A", "a23", 37, 14.42],
    ["A", "a24", 55.3, 10.51], ["A", "a25", 2064.1, 2.66], ["S", "s5", 35.18], ["A", "a26", 170.3, -8.03],
    ["A", "a27", 4436.9, -1.43], ["A", "a28", 111.7, -10.51], ["A", "a29", 53.7, -9.67], ["A", "a30", 25.7, -16.28],
    ["A", "T5", 15.9, -20.78], ["A", "a31", 39, -13.55], ["A", "a32", 90.8, -3.43], ["S", "s6", 19.43],
    ["A", "a33", 70.4, 2.88], ["A", "a34", 35.3, 10.42], ["A", "T6", 19.3, 37.21], ["A", "a35", 34.7, 12.78],
    ["A", "a36", 71.9, 6.61], ["A", "a37", 4813.6, -2], ["A", "a38", 739.2, 1.38], ["S", "s7", 96.74],
    ["A", "a39", 5945.3, -0.45], ["A", "a40", 350, -3.16], ["A", "a41", 72.7, 4.14], ["A", "a42", 15.5, 8.07],
    ["A", "a43", 15.5, 20.88], ["A", "a44", 15.1, 13.61], ["A", "T7", 16, 61.08], ["A", "a45", 47.7, 4.91],
    ["S", "s8", 170.63], ["A", "a46", 39.1, -3.4], ["A", "T8", 16, -75.37], ["A", "a47", 65.2, -3.14],
    ["A", "a48", 32.3, 7.55], ["A", "T9", 20.1, 27.64], ["A", "a49", 44, 5.12], ["S", "s9", 9.95],
    ["A", "a50", 70.5, -3.2], ["A", "T10", 29.7, -21.89], ["A", "a51", 46.4, -6.77], ["A", "a52", 487.9, -1.58],
    ["A", "a53", 218.9, 3.53], ["A", "a54", 29.7, 14.01], ["A", "T11", 16.6, 55.12], ["A", "a55", 103.1, 3.41],
    ["S", "s10", 32.19], ["A", "a56", 76.3, -2.51], ["A", "a57", 22.4, -7.21], ["A", "T12", 16, -57.21],
    ["A", "a58", 21.5, -8.84], ["A", "a59", 22.8, -8.15], ["A", "a60", 47.5, -4.54], ["A", "a61", 131, -3.62],
    ["S", "s11", 59.67], ["A", "a62", 316.9, -5.14], ["A", "a63", 6473.2, -1.21], ["A", "a64", 180.2, -5.36],
    ["S", "s12", 95.83], ["A", "a65", 138.3, -2.46], ["A", "a66", 77.4, -8.61], ["A", "T13", 62.2, -21.82],
    ["A", "a67", 94.2, -8.24], ["A", "a68", 12426.3, -0.74], ["A", "a69", 328.5, -1.63], ["A", "T14", 98, -15.07],
    ["A", "a70", 315.5, -3.33], ["A", "a71", 12535.5, -0.62], ["A", "a72", 511.5, 4.15], ["A", "a73", 3803.1, -0.32],
    ["A", "a74", 93.5, -4.36], ["A", "a75", 52.2, -5.52], ["A", "T15", 16, -50.8], ["A", "a76", 20.5, -2.52],
    ["A", "a77", 18014.6, 0.91], ["A", "a78", 989.3, -1.21], ["A", "a79", 202.7, -3.08], ["A", "a80", 56, -11.58],
    ["A", "a81", 30.1, -16.33], ["A", "T16", 19.1, -45.58], ["A", "a82", 46.3, -8.01], ["A", "a83", 151.7, -3.16],
    ["A", "a84", 16390.2, -0.58], ["A", "a85", 229.6, 2.22], ["A", "T17", 66, 13.89], ["A", "a86", 66.1, 3.39],
    ["S", "s13", 135.07], ["A", "a87", 193.9, -4.72], ["A", "a88", 708.6, -3.23], ["A", "T18", 99.8, -16.19],
    ["A", "a89", 504, -1.43], ["A", "a90", 199.4, -9.86], ["S", "s14", 60.93], ["A", "a91", 220.7, 5.2],
    ["A", "T19", 67, 18.78], ["A", "a92", 46.1, 12.38], ["A", "a93", 284, 4.07], ["A", "a94", 19574.9, -0.8],
    ["A", "a95", 1966.6, 1.57], ["A", "T20", 200.9, 7.59], ["A", "a96", 958.9, 5.48], ["S", "pit", 807.16]
  ],

  // fin des secteurs (fraction de la longueur du tour) : entre les virages 4 et 5, entre les virages 15 et 16
  sectors: [0.32, 0.66],
  // zones DRS réelles : ligne droite des stands (virage 20 -> virage 1) et ligne droite entre les virages 2 et 3
  drsStraights: ["start", "a13", "a14", "a15", "a16", "s2", "T20", "a96", "pit"],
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
  straightNames: { pit: "Neftçilər" },
  // les tribunes sont des immeubles : pas de tribunes génériques
  stands: { straights: [], corners: [] },
  // voie des stands (px par rapport à la ligne d'arrivée), à gauche de la piste comme en vrai
  pit: { s0: -1700, s1: 800, bay0: -650, bayGap: 36, building: -1050, side: -1, fit: true },
  halfWidth: 24,                 // piste urbaine étroite (~13 m de large dans le jeu, comme Monaco)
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
