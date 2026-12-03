"use strict";

/* =========================================================
   Circuit : Autódromo José Carlos Pace (Interlagos, São Paulo) — Grand Prix du Brésil / de São Paulo
   4,31 km, 15 virages, sens antihoraire, au milieu des quartiers d'Interlagos et de Cidade Dutra :
   le « S do Senna » en descente juste après le départ, la Curva do Sol, la Reta Oposta, la Descida do Lago,
   la Ferradura, Laranjinha, Pinheirinho, le Bico de Pato, le Mergulho, la Junção, puis la longue montée
   à fond (Subida dos Boxes) jusqu'à la ligne d'arrivée.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Autódromo José Carlos Pace »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~0,6 m, 1,6 m au pire), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne de départ réelle ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (tribunes, lacs et rivière, les maisons serrées des quartiers
   autour du circuit avec leurs toits de tuiles et leurs piscines, praças, avenues), voir js/circuits/brazil-data.js.
   ========================================================= */
CIRCUITS.brazil = {
  id: "brazil",
  name: "Interlagos (Brésil)",
  length: "4,31 km",
  heading: 75.49,
  segments: [
    ["S", "start", 240.08], ["A", "a1", 135.9, -19.6], ["A", "a2", 67.8, -18.48], ["A", "a3", 37.4, -12.91],
    ["A", "S do Senna", 30.1, -57.35], ["A", "a4", 50, -9.17], ["A", "a5", 161.9, -4.98], ["S", "s1", 24.01],
    ["A", "a6", 159.1, 4.24], ["A", "a7", 37.8, 8.4], ["A", "T2", 30.4, 48.85], ["A", "a8", 40, 9.05],
    ["A", "a9", 59.3, 7.13], ["A", "a10", 226.6, 2.61], ["A", "a11", 161.6, -6.2], ["A", "a12", 438.7, -1.7],
    ["A", "a13", 102.1, -16.74], ["A", "a14", 169, -16.79], ["A", "Curva do Sol", 107.9, -15.8], ["A", "a15", 171.4, -15.31],
    ["A", "a16", 122.5, -15.01], ["A", "a17", 178.3, -10.3], ["A", "a18", 1148.2, -0.4], ["A", "a19", 134.7, -6.87],
    ["A", "a20", 2711.1, -4.1], ["A", "a21", 350.4, 2.95], ["A", "a22", 200.6, -4.57], ["A", "a23", 887.6, -2.46],
    ["S", "s2", 12.21], ["A", "a24", 191.9, 4.77], ["A", "a25", 18919, 0.91], ["A", "a26", 435.6, -1.59],
    ["A", "a27", 116.7, -4.8], ["A", "a28", 60.1, -11.07], ["A", "a29", 49.3, -22.83], ["A", "Descida do Lago", 36.2, -24.94],
    ["A", "a30", 43.8, -12.71], ["A", "a31", 49.1, -9.21], ["A", "a32", 93.5, -3.8], ["A", "a33", 291.8, -4.71],
    ["A", "a34", 2551.1, -1.34], ["A", "T5", 138.1, -11.66], ["A", "a35", 92.5, -9.92], ["A", "a36", 121.3, -28.28],
    ["A", "a37", 180.9, -8.75], ["A", "a38", 697, -4.25], ["S", "s3", 252.14], ["A", "a39", 599.3, 1.91],
    ["A", "a40", 97.1, 14.31], ["A", "a41", 58.6, 15.89], ["A", "Ferradura", 78, 19.13], ["A", "Laranjinha", 138.9, 26.38],
    ["A", "a42", 99.4, 17.12], ["A", "a43", 51.4, 21.85], ["A", "a44", 68.8, 9.7], ["A", "a45", 192.8, 5.24],
    ["A", "a46", 452.1, 3.28], ["S", "s4", 47.97], ["A", "a47", 215.6, 5.39], ["A", "a48", 128.8, 8.01],
    ["A", "a49", 45.8, 9.98], ["A", "T8", 28.1, 93.51], ["A", "a50", 43.9, 7.97], ["A", "a51", 75.3, 4.6],
    ["A", "a52", 141.4, 7.39], ["A", "a53", 126.9, -5.5], ["A", "a54", 56, -12.18], ["A", "Pinheirinho", 44.2, -82.38],
    ["A", "a55", 41.8, -54.57], ["A", "a56", 52.1, -10.88], ["A", "a57", 92.4, -4.94], ["A", "a58", 205.8, -2.75],
    ["A", "a59", 3615.9, 0.6], ["A", "a60", 492.5, 3.28], ["A", "a61", 134.6, 12.92], ["A", "a62", 95.6, 12.16],
    ["A", "a63", 532.1, 4.96], ["A", "a64", 87.2, 10.44], ["A", "a65", 39.6, 11.69], ["A", "Bico de Pato", 24.3, 111.51],
    ["A", "a66", 46.1, 9.54], ["A", "a67", 229.8, 7.07], ["A", "a68", 2355, -1.42], ["A", "a69", 108.9, -26.02],
    ["A", "a70", 84.5, -10.85], ["A", "a71", 119.8, -17.09], ["A", "Mergulho", 92.1, -31.02], ["A", "a72", 111.7, -18.75],
    ["A", "a73", 3734.9, -2.03], ["A", "a74", 726, -2.68], ["A", "a75", 63.2, -5.18], ["A", "a76", 26.7, -6.94],
    ["A", "Junção", 26.2, -63.28], ["A", "a77", 50.7, -15.21], ["A", "a78", 101, -2.93], ["A", "a79", 354.9, -3.47],
    ["A", "a80", 959, -3.82], ["A", "a81", 94.8, -3.58], ["A", "T13", 56, -16.34], ["A", "a82", 113.4, -4.77],
    ["A", "a83", 947.9, -3.59], ["A", "a84", 228.9, -12.41], ["A", "a85", 836.2, -4.67], ["A", "T14", 207.3, -18.19],
    ["A", "a86", 122.5, -14.46], ["A", "a87", 337.3, -1.7], ["A", "a88", 143.1, -11.18], ["A", "a89", 299.9, -2.79],
    ["A", "a90", 16222.8, -0.8], ["A", "T15", 314.8, -18.93], ["A", "a91", 438.7, -8.36], ["A", "a92", 16762, -0.7],
    ["S", "pit", 0.98]
  ],

  // fin des secteurs (fraction de la longueur du tour) : après la Reta Oposta, après la Junção
  sectors: [0.31, 0.76],
  // 2 zones DRS réelles : la ligne droite des stands (depuis la Junção) et la Reta Oposta
  drsStraights: ["start", "a20", "a21", "a22", "a23", "s2", "a24", "a25", "a84", "a85", "T14", "a86", "a87", "a88", "a89", "a90", "T15", "a91", "a92", "pit"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { start: "Interlagos" },
  // grandes tribunes en face des stands, et autour des virages emblématiques
  stands: { straights: [[-650, 110], [250, 60]], corners: ["S do Senna", "Descida do Lago", "Junção"] },
  // voie des stands à gauche (px par rapport à la ligne de départ) : entrée avant la ligne d'arrivée,
  // sortie après le S do Senna
  pit: { s0: -1580, s1: 1440, bay0: -520, bayGap: 36, building: -600, side: -1, fit: true },
  halfWidth: 42,                 // ~23 m de large dans le jeu
  runoff: 0.6,                   // dégagements en herbe et en asphalte, murs assez proches par endroits
  chunkReach: 450,

  // été austral à São Paulo : herbe verte, terre rouge, béton
  theme: {
    ground: "#6e8f4c", bg: "#69884a", gravel: "#cdbb98", wall: "#e2e4e6", pitBuilding: "#eef0f2",
    trees: ["#2f6a2e", "#3b7936", "#4a8a3f"], treeDensity: 0,
    dustGround: "160,110,80"
  }
};

/* =========================================================
   Passerelles au-dessus de la piste : dessinées par-dessus les voitures.
   ========================================================= */
(function () {
  const C = CIRCUITS.brazil;
  let cache = null;
  C.isUnder = () => true;
  function build() {
    const D = typeof BRAZIL_DATA !== "undefined" ? BRAZIL_DATA : null;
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
   Décor : les vraies formes d'OpenStreetMap (BRAZIL_DATA), placées par rapport à la ligne de départ.
   ========================================================= */
(function () {
  const ROOFS = ["#b5553a", "#c0623f", "#a84c33", "#c97a55", "#d8d4cc", "#9c9a96", "#bfb8aa"];   // tuiles et dalles
  const SEATS = ["#2c8a3c", "#f2c230", "#2c6fb7", "#e5e5e5", "#c0392b"];
  DecorKit.attach(CIRCUITS.brazil, 1972, (k) => {
    const D = typeof BRAZIL_DATA !== "undefined" ? BRAZIL_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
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

    // ---- 1) Terrain : herbe plus ou moins verte, terre rouge ----
    for (let q = 0; q < 300; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 120 + rnd() * 260;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      k.poly(r < 0.45 ? "grassDark" : r < 0.85 ? "grassLight" : "redSoil", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }
    if (!D) return;

    // ---- 2) Sol : quartiers, parcs et praças, pelouses, bois, lacs et rivière ----
    for (const r of D.urban) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
    for (const r of D.scrub) { const pts = W(r); if (near(pts)) k.poly("scrub", pts); }
    for (const r of D.plaza) { const pts = W(r); if (near(pts)) k.poly("plaza", pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); addPath(green, pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("wood", pts); addPath(green, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.water) { const pts = W(r); if (!near(pts)) continue; k.poly("waterEdge", pts); k.poly("water", pts); addPath(blocked, pts); }
    for (const r of D.pool) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }
    for (const c of D.canal) for (const run of runs(W(c, 1))) k.line(c[0] >= 6 ? "canal" : "brook", run, 30);

    // ---- 3) Avenues, rues, allées ----
    for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 14);
    for (const rl of D.rail) for (const run of runs(W(rl))) { k.line("railBed", run, 20); k.line("rail", run, 20); }
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
      const w = rd[0];
      k.line(w >= 18 ? "roadXL" : w >= 12 ? "roadL" : w >= 9 ? "roadM" : w >= 6.5 ? "roadS" : "roadXS", run, 60);
      if (w >= 12) k.line("laneLine", run, 60);
    }
    for (const r of D.parking) {
      const pts = W(r); if (!near(pts)) continue;
      k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
      const pp = new Path2D(); addPath(pp, pts);
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      for (let q = 0; q < Rr * 0.6; q++) {
        const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
        if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.35, 9, 4.5));
      }
    }

    // ---- 4) Maisons (toits de tuiles), immeubles, halls ----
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

    // ---- 6) Arbres : alignements réels, parcs, bosquets de l'intérieur du circuit ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 10 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 130)); };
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
        const inGreen = hit.isPointInPath(green, x, y);
        if (rnd() > (inGreen ? 0.4 : 0.03) || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!inGreen && !k.free(x, y, 40)) continue;
        const r = 7 + rnd() * 8;
        if (!k.clear(x, y, r * 0.8)) continue;
        tree(x, y, r);
      }
    }
    k.boards(13, 4);
  }, [
    { n: "grassDark", fill: "rgba(30,70,20,0.12)" },
    { n: "grassLight", fill: "rgba(170,200,110,0.12)" },
    { n: "redSoil", fill: "rgba(160,85,50,0.16)" },
    { n: "urban", fill: "rgba(170,165,155,0.25)" },
    { n: "scrub", fill: "rgba(70,110,45,0.3)" },
    { n: "plaza", fill: "#cbc5b8" },
    { n: "park", fill: "#5f9442" },
    { n: "lawn", fill: "#73a44f" },
    { n: "wood", fill: "#3e7433" },
    { n: "pitch", fill: "#5a9e3f" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "waterEdge", stroke: "#9c8f6a", w: 6 },
    { n: "water", fill: "#4e7f8a" },
    { n: "poolEdge", stroke: "#eeeae0", w: 4 },
    { n: "pool", fill: "#43b7dc" },
    { n: "canal", stroke: "#4e7f8a", w: 26 },
    { n: "brook", stroke: "#58899a", w: 10 },
    { n: "path", stroke: "#d6ccb6", w: 7 },
    { n: "railBed", stroke: "#8b8478", w: 22 },
    { n: "rail", stroke: "#5b554d", w: 10, dash: [3, 5], cap: "butt" },
    { n: "roadXS", stroke: "#75777b", w: 16 },
    { n: "roadS", stroke: "#6b6e73", w: 24 },
    { n: "roadM", stroke: "#626569", w: 34 },
    { n: "roadL", stroke: "#5a5d62", w: 46 },
    { n: "roadXL", stroke: "#54575c", w: 66 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "lot", fill: "#7c7e82" },
    { n: "lotLines", stroke: "rgba(255,255,255,0.35)", w: 1.5 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#f2c230"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.3)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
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
    ...["#2f6a2e", "#3b7936", "#4a8a3f"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#2c8a3c", "#f2c230", "#2c6fb7", "#f2f2f2"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
