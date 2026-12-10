"use strict";

/* =========================================================
   Circuit : Autodromo Internazionale Enzo e Dino Ferrari (Imola, Italie) — Grand Prix d'Émilie-Romagne
   4,909 km, 19 virages, sens antihoraire, dans un parc au bord du Santerno, au pied des collines :
   la ligne droite des stands (courbe à fond), la chicane du Tamburello, la Variante Villeneuve, l'épingle de Tosa,
   la Piratella en aveugle au sommet de la colline, la descente vers les Acque Minerali, la Variante Alta sur les vibreurs,
   puis la descente vers la double gauche de la Rivazza et le retour vers la ligne.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Autodromo Internazionale Enzo e Dino Ferrari »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~0,1 m, 0,6 m au pire), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne d'arrivée réelle ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (tribunes de Tosa, de la Rivazza, des Acque Minerali et de la ligne droite,
   parc et bois des collines, le Santerno, vergers et vignes, maisons d'Imola, paddock, pont au-dessus de la piste),
   voir js/circuits/imola-data.js.
   ========================================================= */
CIRCUITS.imola = {
  id: "imola",
  name: "Imola (Émilie-Romagne)",
  length: "4,91 km",
  heading: -179.85,
  segments: [
    ["S", "start", 20.99], ["A", "a1", 94.6, 7.42], ["A", "a2", 287.2, 2.54], ["S", "s1", 182.08],
    ["A", "a3", 427.6, -5.79], ["A", "a4", 747.2, -4.35], ["A", "a5", 381.6, -6.32], ["A", "a6", 9752.3, -1.08],
    ["A", "a7", 363.7, -1.12], ["A", "a8", 132.3, -5.21], ["A", "a9", 343.3, -1.66], ["A", "a10", 7697.7, -0.64],
    ["A", "a11", 138.3, -2.47], ["A", "a12", 29.7, -6.77], ["A", "a13", 31.1, -7.76], ["A", "Tamburello", 25.4, -33.25],
    ["A", "a14", 35.2, -9.82], ["A", "a15", 81.2, -4.38], ["A", "a16", 437.4, -1.05], ["A", "a17", 427.0, 1.48],
    ["A", "a18", 99.0, 6.35], ["A", "a19", 49.9, 8.93], ["A", "a20", 32.1, 21.49], ["A", "a21", 69.8, 15.78],
    ["A", "a22", 3216.3, 1.29], ["A", "a23", 237.5, -3.14], ["A", "a24", 110.7, -2.86], ["A", "a25", 70.2, -14.68],
    ["A", "a26", 44.6, -16.62], ["A", "a27", 83.4, -4.79], ["A", "a28", 193.9, -1.48], ["S", "s2", 393.00],
    ["A", "a29", 158.6, -1.44], ["A", "a30", 63.7, -3.52], ["A", "Villeneuve", 41.9, -23.22], ["A", "a31", 56.9, -5.23],
    ["A", "a32", 112.4, -2.97], ["A", "a33", 609.7, -0.75], ["S", "s3", 37.96], ["A", "a34", 199.2, 1.72],
    ["A", "a35", 39.7, 4.29], ["A", "a36", 35.0, 19.64], ["A", "a37", 27.9, 22.41], ["A", "a38", 28.8, 6.67],
    ["A", "a39", 59.3, 5.24], ["A", "a40", 96.8, 3.59], ["A", "a41", 766.1, 1.56], ["A", "a42", 11001.5, -0.96],
    ["A", "a43", 223.1, -7.18], ["A", "a44", 66.7, -4.36], ["A", "a45", 35.1, -19.29], ["A", "a46", 31.0, -27.58],
    ["A", "Tosa", 41.6, -30.25], ["A", "a47", 29.6, -19.52], ["A", "a48", 36.1, -20.38], ["A", "a49", 49.5, -9.14],
    ["A", "a50", 93.8, -9.09], ["A", "a51", 11861.5, -0.96], ["A", "a52", 908.0, 1.27], ["S", "s4", 71.59],
    ["A", "a53", 368.9, 17.27], ["S", "s5", 112.97], ["A", "a54", 338.7, -2.30], ["A", "a55", 84.0, -3.75],
    ["A", "a56", 54.5, -9.58], ["A", "a57", 42.5, -21.20], ["A", "Piratella", 64.8, -24.72], ["A", "a58", 88.5, -5.82],
    ["A", "a59", 158.2, -6.87], ["S", "s6", 41.98], ["A", "a60", 213.6, -6.44], ["A", "a61", 134.2, -4.34],
    ["A", "a62", 333.6, -2.77], ["A", "a63", 139.7, -9.03], ["A", "a64", 294.3, -3.43], ["A", "a65", 131.1, -7.43],
    ["A", "a66", 283.5, -6.06], ["A", "a67", 669.7, 1.46], ["S", "s7", 133.00], ["A", "a68", 129.6, 2.25],
    ["A", "a69", 54.8, 3.99], ["A", "Acque Minerali", 37.5, 31.73], ["A", "a70", 41.8, 4.28], ["A", "a71", 110.6, 2.07],
    ["A", "a72", 7516.1, 0.62], ["A", "a73", 69.7, 3.37], ["A", "a74", 39.7, 5.76], ["A", "a75", 13.9, 8.38],
    ["A", "a76", 17.3, 31.95], ["A", "a77", 17.3, 17.48], ["A", "a78", 40.2, 9.26], ["A", "a79", 109.1, 4.26],
    ["A", "a80", 2334.1, -0.69], ["A", "a81", 69.2, -3.41], ["A", "a82", 61.6, -16.61], ["A", "a83", 193.2, -2.96],
    ["S", "s8", 402.99], ["A", "a84", 155.7, 3.09], ["A", "a85", 43.8, 5.94], ["A", "a86", 24.8, 4.94],
    ["A", "a87", 16.4, 6.98], ["A", "Variante Alta", 8.8, 31.67], ["A", "a88", 11.1, 11.03], ["A", "a89", 28.5, 8.23],
    ["A", "a90", 91.0, 2.44], ["A", "a91", 203.4, -0.94], ["A", "a92", 58.9, -2.20], ["A", "a93", 30.6, -9.50],
    ["A", "a94", 15.6, -14.60], ["A", "a95", 11.8, -38.65], ["A", "a96", 15.3, -17.62], ["A", "a97", 13.7, -8.89],
    ["A", "a98", 89.5, -3.83], ["S", "s9", 158.95], ["A", "a99", 284.7, -6.84], ["A", "a100", 323.4, -6.73],
    ["A", "a101", 4478.3, -0.55], ["A", "a102", 500.9, -7.66], ["A", "a103", 1345.2, -0.90], ["S", "s10", 147.00],
    ["A", "a104", 210.1, 8.72], ["A", "a105", 360.1, 1.75], ["A", "a106", 143.5, 6.78], ["A", "a107", 233.7, 1.96],
    ["A", "a108", 755.6, 1.82], ["A", "a109", 4324.8, 1.18], ["A", "a110", 1487.2, -0.61], ["A", "a111", 113.2, -2.65],
    ["A", "a112", 53.1, -7.62], ["A", "Rivazza", 25.2, -52.50], ["A", "a113", 29.4, -16.07], ["A", "a114", 42.2, -7.05],
    ["A", "a115", 75.8, -3.01], ["A", "a116", 197.6, -1.44], ["A", "a117", 11300.9, 0.31], ["A", "a118", 543.0, -0.74],
    ["A", "a119", 52.3, -13.10], ["A", "a120", 36.1, -61.82], ["A", "a121", 42.8, -8.01], ["A", "a122", 141.2, -3.24],
    ["S", "s11", 58.59], ["A", "a123", 698.9, -1.52], ["S", "s12", 159.26], ["A", "a124", 387.7, 7.54],
    ["A", "a125", 155.0, 4.68], ["A", "a126", 1116.7, 1.40], ["A", "a127", 129.9, 10.14], ["S", "pit", 260.29]
  ],

  // fin des secteurs (fraction de la longueur du tour) : après Tosa, après la Variante Alta
  sectors: [0.36, 0.70],
  // zone DRS réelle : la ligne droite des stands, de la sortie de la Rivazza jusqu'au freinage du Tamburello
  drsStraights: ["s12", "a124", "a125", "a126", "a127", "pit", "start", "a1", "a2", "s1", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92", "a93", "a94", "a95", "a96",
    "a97", "a98", "a99", "a100", "a101", "a102", "a103", "a104", "a105", "a106", "a107", "a108", "a109", "a110", "a111", "a112",
    "a113", "a114", "a115", "a116", "a117", "a118", "a119", "a120", "a121", "a122", "a123", "a124", "a125", "a126", "a127"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { s1: "Imola" },
  // les vraies tribunes sont dans le décor (OSM) ; tribunes provisoires en plus le long de la ligne droite
  stands: { straights: [[-1700, 90], [500, 90]], corners: [] },
  // voie des stands à droite (px par rapport à la ligne d'arrivée) : entrée après la Rivazza, sortie avant le Tamburello
  pit: { s0: -1950, s1: 1770, bay0: -1000, bayGap: 56, building: -1250, fit: true },
  halfWidth: 36,                 // piste étroite (~20 m de large dans le jeu), à l'ancienne
  runoff: 0.7,                   // peu de dégagements : graviers courts, murs proches à la Piratella et à la Rivazza
  squeeze: true,                 // dégagements réduits là où deux portions se frôlent
  chunkReach: 450,

  // printemps en Émilie-Romagne : herbe grasse, terre brune, tuiles en terre cuite
  theme: {
    ground: "#5a8a3a", bg: "#577f3b", gravel: "#cdb994", wall: "#e2e4e6", pitBuilding: "#eef0f2",
    trees: ["#2e5a28", "#3a6b2f", "#477b37"], treeDensity: 0,
    dustGround: "120,100,70"
  }
};

/* =========================================================
   Pont au-dessus de la piste : dessiné par-dessus les voitures.
   ========================================================= */
(function () {
  const C = CIRCUITS.imola;
  let cache = null;
  C.isUnder = () => true;
  function build() {
    const D = typeof IMOLA_DATA !== "undefined" ? IMOLA_DATA : null;
    const out = { track, decks: [] };
    if (!D || !track) return out;
    const x0 = track.x[0], y0 = track.y[0];
    for (const b of D.bridges) {
      const pts = [];
      for (let q = 1; q + 1 < b.length; q += 2) pts.push([x0 + b[q] * PX_PER_M, y0 + b[q + 1] * PX_PER_M]);
      if (pts.length < 2) continue;
      const path = new Path2D(); pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y)));
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      out.decks.push({ path, w: Math.max(14, b[0] * PX_PER_M), foot: b[0] <= 4, box: [Math.min(...xs) - 80, Math.min(...ys) - 80, Math.max(...xs) + 80, Math.max(...ys) + 80] });
    }
    return out;
  }
  C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
    if (!track) return;
    if (!cache || cache.track !== track) cache = build();
    const vis = cache.decks.filter((d) => !(d.box[2] < vx0 || d.box[0] > vx1 || d.box[3] < vy0 || d.box[1] > vy1));
    if (!vis.length) return;
    g.save();
    g.lineJoin = "round"; g.lineCap = "butt";
    for (const d of vis) { g.save(); g.translate(10, 13); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = d.w + 6; g.stroke(d.path); g.restore(); }
    for (const d of vis) { g.strokeStyle = d.foot ? "#cfd3d8" : "#8a8c90"; g.lineWidth = d.w + 6; g.stroke(d.path); }
    for (const d of vis) { g.strokeStyle = d.foot ? "#9aa3ad" : "#55585d"; g.lineWidth = d.w; g.stroke(d.path); }
    g.restore();
  };
})();

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (IMOLA_DATA), placées par rapport à la ligne d'arrivée.
   ========================================================= */
(function () {
  const ROOFS = ["#b4573a", "#c0653f", "#a94e34", "#c97b56", "#9e4a33", "#d1a07c", "#bfb8aa"];   // tuiles en terre cuite
  const SEATS = ["#d4202a", "#f2c230", "#e8e8ec", "#2c6fb7", "#1f8a3c"];
  DecorKit.attach(CIRCUITS.imola, 1953, (k) => {
    const D = typeof IMOLA_DATA !== "undefined" ? IMOLA_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D(), woods = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 10 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 130)); };
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    // pousse une forme hors de la piste, des dégagements et de la voie des stands (la piste du jeu est plus large)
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
      return pts.map(([x, y]) => [x + nx * (need + 4), y + ny * (need + 4)]);
    };
    const longest = (pts) => { let ang = 0, best = 0; for (let q = 0; q < pts.length; q++) { const a = pts[q], b = pts[(q + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); } } return ang; };

    // ---- 1) Terrain : prairies plus ou moins vertes, terre brune ----
    for (let q = 0; q < 300; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 120 + rnd() * 260;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      k.poly(r < 0.45 ? "grassDark" : r < 0.85 ? "grassLight" : "soil", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }
    if (!D) return;

    // ---- 2) Sol : champs, vergers et vignes, quartiers, parcs, bois, le Santerno ----
    for (const r of D.field) { const pts = W(r); if (near(pts)) k.poly("field" + Math.floor(rnd() * 3), pts); }
    for (const r of D.orchard) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("orchard", pts);
      const pp = new Path2D(); addPath(pp, pts);
      const ang = longest(pts), ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let v = -Rr; v <= Rr; v += 16) for (let u = -Rr; u <= Rr; u += 14) {
        const x = c[0] + ux * u + vx * v, y = c[1] + uy * u + vy * v;
        if (hit.isPointInPath(pp, x, y) && roomy(x, y)) k.circle("orchardTree", x, y, 4.5);
      }
      addPath(blocked, pts);
    }
    for (const r of D.urban) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
    for (const r of D.sand) { const pts = W(r); if (near(pts)) k.poly("riverbed", pts); }
    for (const r of D.scrub) { const pts = W(r); if (!near(pts)) continue; k.poly("scrub", pts); addPath(green, pts); }
    for (const r of D.plaza) { const pts = W(r); if (near(pts)) k.poly("plaza", pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); addPath(green, pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("wood", pts); addPath(green, pts); addPath(woods, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.water) { const pts = W(r); if (!near(pts)) continue; k.poly("waterEdge", pts); k.poly("water", pts); addPath(blocked, pts); }
    for (const r of D.pool) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }
    for (const c of D.canal) for (const run of runs(W(c, 1))) k.line(c[0] >= 6 ? "canal" : "brook", run, 30);

    // ---- 3) Routes, pistes cyclables, allées, clôtures ----
    for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 14);
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
      const w = rd[0];
      k.line(w >= 18 ? "roadXL" : w >= 12 ? "roadL" : w >= 9 ? "roadM" : w >= 6.5 ? "roadS" : "roadXS", run, 60);
      if (w >= 9) k.line("laneLine", run, 60);
    }
    for (const f of D.fence) for (const run of runs(W(f))) { const r2 = run.filter(([x, y]) => { const l = k.near(x, y); return l.i < 0 || l.dist > track.e3[l.i] + 6; }); if (r2.length > 1) k.line("fence", r2, 6); }
    for (const r of D.parking) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.3; q++) {
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.35, 9, 4.5));
      }
    }
    // paddock : rangées de motorhomes des équipes, alignées sur le plus long côté
    for (const r of D.paddock) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("paddock", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const ang = longest(pts), ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      const LEN = 52, DEP = 13, GAPU = 64, GAPV = 34;
      for (let v = -Rr; v <= Rr; v += GAPV) for (let u = -Rr; u <= Rr; u += GAPU) {
        const x = c[0] + ux * u + vx * v, y = c[1] + uy * u + vy * v;
        const ends = [[x + ux * LEN / 2, y + uy * LEN / 2], [x - ux * LEN / 2, y - uy * LEN / 2]];
        if (!ends.every(([ex, ey]) => hit.isPointInPath(pp, ex, ey)) || !roomy(x, y)) continue;
        const box = k.oRect(x, y, ang, LEN, DEP);
        k.poly("bSh", k.shift(box, 3, 4));
        k.poly("motorhome" + Math.floor(rnd() * 4), box);
        k.poly("bEdge", box);
      }
    }

    // ---- 4) Maisons (tuiles), immeubles, halls, monuments ----
    const bld = (r, kind) => {
      const lv = r[0], pts = fit(W(r, 1)); if (!pts) return;
      const off = Math.min(30, 2 + lv * 1.6);
      k.poly(lv > 6 ? "bShTall" : "bSh", k.shift(pts, off * 0.75, off));
      if (kind === "hall") { k.poly("hallRoof", pts); k.poly("hallRibs", k.scale(pts, 0.92)); }
      else if (kind === "landmark") k.poly("landmark", pts);
      else { k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts); if (lv > 6) k.poly("roofHi", k.scale(pts, 0.7)); }
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    };
    for (const r of D.halls) bld(r, "hall");
    for (const r of D.building) bld(r, "b");
    for (const r of D.landmark) bld(r, "landmark");

    // ---- 5) Tribunes réelles : structure en béton et sièges colorés ----
    for (const r of D.stand) {
      const pts = fit(W(r)); if (!pts) continue;
      k.poly("bShBig", k.shift(pts, 8, 10));
      k.poly("standBase", pts);
      const seats = k.scale(pts, 0.88);
      k.poly("seat" + Math.floor(rnd() * SEATS.length), seats);
      if (seats.length === 4) {
        const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [a, b, c, d] = len(seats[0], seats[1]) >= len(seats[1], seats[2]) ? seats : [seats[1], seats[2], seats[3], seats[0]];
        const n = Math.floor(len(b, c) / 6);
        for (let t = 1; t < n; t++) { const f = t / n; k.line("seatRows", [[a[0] + (d[0] - a[0]) * f, a[1] + (d[1] - a[1]) * f], [b[0] + (c[0] - b[0]) * f, b[1] + (c[1] - b[1]) * f]], 4); }
      }
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 6) Arbres : alignements réels, bois des collines (très denses), parcs, arbres isolés ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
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
        const inWood = hit.isPointInPath(woods, x, y), inGreen = inWood || hit.isPointInPath(green, x, y);
        if (rnd() > (inWood ? 0.75 : inGreen ? 0.35 : 0.05) || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!inGreen && !k.free(x, y, 40)) continue;
        const r = 7 + rnd() * (inWood ? 10 : 8);
        if (!k.clear(x, y, r * 0.8)) continue;
        tree(x, y, r);
      }
    }
    k.boards(13, 4);
  }, [
    { n: "grassDark", fill: "rgba(30,70,20,0.12)" },
    { n: "grassLight", fill: "rgba(170,200,110,0.12)" },
    { n: "soil", fill: "rgba(140,105,70,0.14)" },
    { n: "field0", fill: "#9fae5a" },
    { n: "field1", fill: "#c8b56a" },
    { n: "field2", fill: "#7d9a48" },
    { n: "orchard", fill: "#8a9a55" },
    { n: "orchardTree", fill: "#3f6f2d" },
    { n: "urban", fill: "rgba(170,165,155,0.25)" },
    { n: "riverbed", fill: "#bdb39c" },
    { n: "scrub", fill: "rgba(70,110,45,0.3)" },
    { n: "plaza", fill: "#cbc5b8" },
    { n: "park", fill: "#5f9442" },
    { n: "lawn", fill: "#6fa04c" },
    { n: "wood", fill: "#3b6e30" },
    { n: "pitch", fill: "#5a9e3f" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "waterEdge", stroke: "#9c8f6a", w: 6 },
    { n: "water", fill: "#5b8590" },
    { n: "poolEdge", stroke: "#eeeae0", w: 4 },
    { n: "pool", fill: "#43b7dc" },
    { n: "canal", stroke: "#5b8590", w: 26 },
    { n: "brook", stroke: "#618f9c", w: 10 },
    { n: "path", stroke: "#d6ccb6", w: 7 },
    { n: "roadXS", stroke: "#75777b", w: 16 },
    { n: "roadS", stroke: "#6b6e73", w: 24 },
    { n: "roadM", stroke: "#626569", w: 34 },
    { n: "roadL", stroke: "#5a5d62", w: 46 },
    { n: "roadXL", stroke: "#54575c", w: 66 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "fence", stroke: "rgba(80,80,80,0.5)", w: 1.5 },
    { n: "lot", fill: "#7c7e82" },
    { n: "lotLines", stroke: "rgba(255,255,255,0.35)", w: 1.5 },
    { n: "paddock", fill: "#6f7175" },
    ...["#d4202a", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa0a6"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.3)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    ...["#f4f4f6", "#1d1f24", "#d4202a", "#c9ccd2"].map((c, q) => ({ n: "motorhome" + q, fill: c })),
    { n: "hallRoof", fill: "#e4e6e8" },
    { n: "hallRibs", stroke: "rgba(120,130,140,0.35)", w: 2 },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "roofHi", fill: "rgba(255,255,255,0.14)" },
    { n: "landmark", fill: "#d7c9a8" },
    { n: "standBase", fill: "#9a9790" },
    ...SEATS.map((c, q) => ({ n: "seat" + q, fill: c })),
    { n: "seatRows", stroke: "rgba(0,0,0,0.22)", w: 1.2, cap: "butt" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.45)", w: 1 },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#2e5a28", "#3a6b2f", "#477b37"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d4202a", "#ffffff", "#1f8a3c", "#f2c230"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
