"use strict";

/* =========================================================
   Circuit : Marina Bay Street Circuit (Singapour) — Grand Prix de Singapour
   4,93 km, 19 virages, sens antihoraire, circuit urbain autour de la baie de Marina :
   ligne droite des stands le long du Padang et du F1 Pit Building, virages 1-3, Raffles Boulevard
   (passage couvert sous Marina Square), le pont d'Esplanade, le Padang, l'Anderson Bridge, et la
   boucle de Marina Bay sous les tribunes du Float, passée sous le viaduc Benjamin Sheares.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Marina Bay Street Circuit »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~1,4 m), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne de départ réelle (138 m après la ligne d'arrivée) ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (baie de Marina et rivière Singapour, Marina Bay Sands,
   Esplanade, Fullerton, Singapore Flyer, gratte-ciel, parcs, et les ponts et passerelles dessinés
   au-dessus des voitures), voir js/circuits/singapore-data.js.
   ========================================================= */
CIRCUITS.singapore = {
  id: "singapore",
  name: "Marina Bay (Singapour)",
  length: "4,93 km",
  heading: 261.49,
  segments: [
    ["A", "a1", 19541.5, -0.76], ["A", "a2", 417.6, 2.48], ["A", "a3", 115.6, -3.01], ["A", "a4", 31.6, -11.37],
    ["A", "T1", 18.9, -55.73], ["A", "a5", 30.8, -14.94], ["A", "a6", 180.5, -1.29], ["A", "a7", 148.2, 5.29],
    ["A", "a8", 60.1, 15.74], ["A", "a9", 72.2, 7.66], ["A", "a10", 787.8, 0.92], ["A", "a11", 34, 5.12],
    ["A", "T2", 30.6, 27.02], ["A", "a12", 181.4, 2.83], ["A", "a13", 81.3, -7.48], ["A", "T3", 29.2, -33.76],
    ["A", "a14", 34.3, -30.19], ["A", "a15", 22.9, -19.02], ["A", "a16", 30, -16.02], ["A", "a17", 53.5, -10.49],
    ["A", "a18", 90.6, -7.43], ["A", "a19", 38.8, -23.07], ["A", "a20", 3236.4, -0.77], ["A", "T4", 134.4, -14.66],
    ["A", "a21", 97.9, -8.23], ["A", "a22", 191.1, -5.43], ["A", "a23", 354.8, 4.24], ["A", "a24", 1647.7, 2.5],
    ["A", "a25", 198.7, 8.56], ["S", "s1", 34.41], ["A", "a26", 242.4, 8.91], ["A", "a27", 72.7, 6.97],
    ["A", "T5", 38.6, 22.22], ["A", "a28", 45, 21.07], ["A", "a29", 69, 16.41], ["A", "a30", 107.7, 8.49],
    ["A", "a31", 557.7, 0.64], ["A", "a32", 44.9, 20.42], ["A", "a33", 2458.4, 1.55], ["A", "a34", 126.8, -7.38],
    ["A", "a35", 2073, -1.59], ["A", "a36", 1038.5, 0.73], ["A", "a37", 118.6, 7.72], ["S", "s2", 34.29],
    ["A", "a38", 267.2, -3.35], ["A", "a39", 6924, -0.88], ["A", "a40", 394.8, 7.24], ["A", "T6", 88.7, 9.53],
    ["A", "a41", 1033.5, 0.9], ["A", "a42", 120.2, 9.15], ["A", "a43", 42874.8, 0.44], ["A", "T7", 17.5, -87.61],
    ["A", "a44", 34.5, -1.57], ["A", "a45", 5277.8, 0.7], ["A", "a46", 577.3, -4.16], ["S", "s3", 68.32],
    ["A", "a47", 17.3, -3.46], ["S", "s4", 1.03], ["A", "T8", 15.9, 111.6], ["A", "a48", 5687.8, -0.33],
    ["A", "a49", 579.1, 2.37], ["A", "a50", 1526.6, -2.39], ["A", "a51", 84.7, -12.09], ["A", "a52", 1157.8, -1.17],
    ["A", "T9", 18.1, -48], ["A", "a53", 61.6, -16.38], ["A", "a54", 98.4, -9.14], ["A", "a55", 1177.8, -0.42],
    ["A", "a56", 57, -19.42], ["A", "a57", 33501.3, -0.66], ["A", "a58", 15.5, -3.81], ["A", "a59", 15.5, -5.38],
    ["A", "T10", 15.9, -69.93], ["A", "a60", 77.7, -1.99], ["A", "a61", 1346.4, -3], ["A", "a62", 192.1, 5.8],
    ["S", "s5", 13.99], ["A", "a63", 85, 4.59], ["A", "a64", 40.6, 6.49], ["A", "a65", 36.2, -4.22],
    ["A", "a66", 69, 0.81], ["A", "T11", 16.9, 50.9], ["A", "a67", 144.4, 2.61], ["A", "a68", 74.5, -10.42],
    ["A", "a69", 44.7, -15.73], ["A", "a70", 1056.1, -0.68], ["A", "T12", 42.2, -22.3], ["A", "a71", 114.1, -8.36],
    ["A", "a72", 751.8, 1.57], ["A", "a73", 168.4, -6.06], ["S", "s6", 49.62], ["A", "a74", 22.4, 2.73],
    ["A", "a75", 52.2, 16.27], ["A", "a76", 129.8, -7.05], ["A", "a77", 116, 4.82], ["S", "s7", 14.86],
    ["A", "T13", 15.9, -135.36], ["S", "s8", 270.17], ["A", "a78", 44.3, 9.65], ["A", "a79", 24296, -0.53],
    ["A", "T14", 18.5, 109.53], ["A", "a80", 235.9, 1.31], ["S", "s9", 173.79], ["A", "a81", 562.1, 2.53],
    ["A", "T15", 101, -25.64], ["A", "a82", 379.4, -1.17], ["A", "a83", 132.7, -7.21], ["A", "a84", 312, -6.03],
    ["A", "a85", 15010.3, 1.52], ["A", "a86", 96.1, 3.87], ["A", "a87", 39.4, 15.97], ["A", "a88", 27, 12.67],
    ["A", "T16", 17.1, 43.21], ["A", "a89", 102.1, 10.06], ["A", "a90", 215.5, -3.16], ["A", "T17", 34.5, -18.93],
    ["A", "a91", 42.2, -14.19], ["A", "a92", 28.8, -14.01], ["A", "a93", 54, -8.64], ["A", "a94", 28.2, -9.07],
    ["A", "a95", 63.6, -13.91], ["A", "a96", 281.6, -3], ["A", "a97", 6577.3, 1.05], ["A", "a98", 412.1, -3.08],
    ["A", "a99", 8665.3, -0.63], ["A", "a100", 11.3, -3.54], ["A", "a101", 15.3, -3.63], ["A", "T18", 16.1, -33.58],
    ["A", "a102", 30.4, -9.78], ["A", "a103", 65.5, -4.91], ["A", "a104", 157.4, -4.61], ["A", "a105", 3834.1, 0.84],
    ["A", "a106", 137.6, -3.37], ["A", "T19", 33.6, -13.94], ["A", "a107", 32.1, -7.25], ["A", "a108", 52, -11.39],
    ["A", "a109", 299, -3.3], ["S", "pit", 216.95], ["A", "a110", 216.9, -1.89]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.66],
  // 4 zones DRS réelles : ligne droite des stands, Raffles Boulevard, ligne droite de l'Esplanade,
  // et la ligne droite de la baie vers le virage 16
  drsStraights: ["a1", "a2", "a33", "a34", "a35", "a36", "a37", "s2", "a38", "a39", "a40", "T6", "a41", "a42", "a43", "s8", "a78", "a79", "s9", "a81", "T15", "a82", "a83", "a84", "a85", "pit", "a110"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92", "a93", "a94", "a95", "a96",
    "a97", "a98", "a99", "a100", "a101", "a102", "a103", "a104", "a105", "a106", "a107", "a108", "a109", "a110"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Marina Bay" },
  // tribunes : ligne droite des stands (Pit Grandstand) et virages emblématiques
  stands: { straights: [[-600, 120], [-150, 100]], corners: ["T1", "T3", "T7", "T10", "T14", "T18"] },
  // voie des stands à gauche (px par rapport à la ligne de départ)
  pit: { s0: -340, s1: 1350, bay0: -160, bayGap: 56, building: -320, side: -1, fit: true },
  halfWidth: 40,                 // piste élargie pour le jeu (~22 m de large), murs en béton tout du long
  runoff: 0.15,                  // presque pas de dégagements : murs et grillages
  chunkReach: 500,               // gratte-ciel et baie dessinés plus loin autour de la piste

  // ville tropicale : pelouses très vertes, béton clair, murs blancs
  theme: {
    ground: "#7f9a63", bg: "#7a9460", gravel: "#cdc6b4", wall: "#e9ecef", pitBuilding: "#f0f2f4",
    trees: ["#2f6b33", "#3a7a3c", "#468a44"], treeDensity: 0,
    dustGround: "150,150,130"
  }
};

/* =========================================================
   Au-dessus des voitures : le viaduc Benjamin Sheares, les ponts et passerelles, et le passage couvert
   de Raffles Boulevard sous Marina Square (bande sombre, comme un tunnel).
   ========================================================= */
(function () {
  const C = CIRCUITS.singapore;
  let cache = null;
  const COVER = [1236, 1415];            // passage couvert (m depuis la ligne de départ)
  C.isUnder = () => true;
  function build() {
    const D = typeof SINGAPORE_DATA !== "undefined" ? SINGAPORE_DATA : null;
    const out = { track, decks: [], cover: null };
    if (!track) return out;
    const x0 = track.x[0], y0 = track.y[0];
    if (D) for (const b of D.bridges) {
      const pts = [];
      for (let q = 1; q + 1 < b.length; q += 2) pts.push([x0 + b[q] * PX_PER_M, y0 + b[q + 1] * PX_PER_M]);
      if (pts.length < 2) continue;
      const path = new Path2D(); pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y)));
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      out.decks.push({ path, w: Math.max(14, b[0] * PX_PER_M), foot: b[0] <= 4, box: [Math.min(...xs) - 80, Math.min(...ys) - 80, Math.max(...xs) + 80, Math.max(...ys) + 80] });
    }
    out.decks.sort((a, b) => b.w - a.w);
    // passage couvert : polygone qui suit la piste sur toute sa largeur
    const a = COVER[0] * PX_PER_M, z = COVER[1] * PX_PER_M, L = [], R = [];
    for (let i = 0; i < track.N; i++) {
      if (track.s[i] < a || track.s[i] > z) continue;
      const nx = track.nx[i], ny = track.ny[i];
      const w = TRACK_HALF_W + 14;
      L.push([track.x[i] + nx * w, track.y[i] + ny * w]); R.push([track.x[i] - nx * w, track.y[i] - ny * w]);
    }
    if (L.length > 2) {
      const pts = L.concat(R.reverse()), path = new Path2D();
      pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath();
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      // poutres transversales du bâtiment au-dessus
      const beams = new Path2D();
      for (let q = 0; q < L.length; q += 9) { beams.moveTo(L[q][0], L[q][1]); beams.lineTo(R[R.length - 1 - q][0], R[R.length - 1 - q][1]); }
      out.cover = { path, beams, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
    }
    return out;
  }
  C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
    if (!track) return;
    if (!cache || cache.track !== track) cache = build();
    g.save();
    const cv = cache.cover;
    if (cv && !(cv.box[2] < vx0 || cv.box[0] > vx1 || cv.box[3] < vy0 || cv.box[1] > vy1)) {
      g.fillStyle = "rgba(10,12,18,0.55)"; g.fill(cv.path);
      g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 6; g.stroke(cv.beams);
      g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 4; g.stroke(cv.path);
    }
    const vis = cache.decks.filter((d) => !(d.box[2] < vx0 || d.box[0] > vx1 || d.box[3] < vy0 || d.box[1] > vy1));
    g.lineJoin = "round"; g.lineCap = "butt";
    for (const d of vis) { g.save(); g.translate(10, 13); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = d.w + 6; g.stroke(d.path); g.restore(); }   // ombre sur la piste
    for (const d of vis) { g.strokeStyle = d.foot ? "#cfd3d8" : "#8a8c90"; g.lineWidth = d.w + 6; g.stroke(d.path); }   // parapets
    for (const d of vis) { g.strokeStyle = d.foot ? "#9aa3ad" : "#55585d"; g.lineWidth = d.w; g.stroke(d.path); }       // tablier
    for (const d of vis) if (d.w > 30) { g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1.5; g.setLineDash([14, 18]); g.stroke(d.path); g.setLineDash([]); }
    g.restore();
  };
})();

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (SINGAPORE_DATA), placées par rapport à la ligne de départ.
   ========================================================= */
(function () {
  const ROOFS = ["#d9dcdf", "#c3c8cd", "#aeb5bc", "#e6e3dc", "#b8a58c", "#9fb0bf", "#cdd5dc"];
  let far = null;
  CIRCUITS.singapore.worldBase = (g) => {                       // la baie et la mer au loin
    if (!far) return;
    g.fillStyle = "#2d6e8a"; g.fill(far.sea);
  };
  DecorKit.attach(CIRCUITS.singapore, 2008, (k) => {
    const D = typeof SINGAPORE_DATA !== "undefined" ? SINGAPORE_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D();
    far = { sea: new Path2D() };
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    if (!D) return;

    // ---- 1) Mer, baie de Marina et rivière Singapour ----
    const wave = (pp) => {
      for (let q = 0; q < 220; q++) {
        const x = rnd() * track.W, y = rnd() * track.H;
        if (!k.reachable(x, y, 10) || !hit.isPointInPath(pp, x, y)) continue;
        const a = 0.2 + (rnd() - 0.5) * 0.3, l = 12 + rnd() * 20;
        k.line("wave", [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 30);
      }
    };
    for (const r of D.sea) { const pts = W(r); k.poly("sea", pts); k.poly("seaShore", pts); addPath(far.sea, pts); addPath(blocked, pts); }
    const bay = new Path2D();
    for (const r of D.water) { const pts = W(r); if (!near(pts)) continue; k.poly("seaShore", pts); k.poly("sea", pts); addPath(bay, pts); addPath(far.sea, pts); addPath(blocked, pts); }
    wave(far.sea);

    // ---- 2) Sol : quartiers, places dallées, parcs (Padang, Esplanade Park, Gardens by the Bay) ----
    for (const r of D.urban) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
    for (const r of D.scrub) { const pts = W(r); if (near(pts)) k.poly("scrub", pts); }
    for (const r of D.plaza) { const pts = W(r); if (near(pts)) k.poly("plaza", pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); addPath(green, pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("wood", pts); addPath(green, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.pool) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }
    for (const c of D.canal) for (const run of runs(W(c, 1))) k.line(c[0] >= 6 ? "canal" : "brook", run, 30);

    // ---- 3) Rues, avenues, allées ----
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

    // ---- 4) Gratte-ciel, grands bâtiments et monuments (Marina Bay Sands, Esplanade, Fullerton...) ----
    const bld = (r, kind) => {
      const lv = r[0], pts = W(r, 1); if (!near(pts)) return;
      const off = Math.min(34, 2 + lv * 1.5);
      k.poly(lv > 12 ? "bShTall" : "bSh", k.shift(pts, off * 0.75, off));
      if (kind === "landmark") k.poly("landmark", pts);
      else if (kind === "hall") { k.poly("hallRoof", pts); k.poly("hallRibs", k.scale(pts, 0.92)); }
      else { k.poly(lv > 15 ? "glass" + Math.floor(rnd() * 3) : "roof" + Math.floor(rnd() * ROOFS.length), pts); if (lv > 8) k.poly("roofHi", k.scale(pts, 0.7)); }
      k.poly(kind === "landmark" ? "landmarkEdge" : "bEdge", pts);
      addPath(blocked, pts);
    };
    for (const r of D.halls) bld(r, "hall");
    for (const r of D.building) bld(r, "b");
    for (const r of D.landmark) bld(r, "landmark");
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 5) Arbres : alignements des avenues, parcs très plantés (palmiers et arbres de pluie) ----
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
        if (rnd() > (inGreen ? 0.4 : 0.01) || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!inGreen && !k.free(x, y, 40)) continue;
        const r = 7 + rnd() * 7;
        if (!k.clear(x, y, r * 0.8)) continue;
        tree(x, y, r);
      }
    }
    k.boards(13, 4);
  }, [
    { n: "sea", fill: "#2d6e8a" },
    { n: "seaShore", stroke: "#cfd2d0", w: 8 },
    { n: "wave", stroke: "rgba(255,255,255,0.16)", w: 2 },
    { n: "urban", fill: "rgba(170,170,165,0.28)" },
    { n: "scrub", fill: "rgba(70,120,50,0.3)" },
    { n: "plaza", fill: "#cfcabf" },
    { n: "park", fill: "#5f9a45" },
    { n: "lawn", fill: "#6fae4d" },
    { n: "wood", fill: "#3f7a34" },
    { n: "pitch", fill: "#5aa040" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "poolEdge", stroke: "#eeeae0", w: 5 },
    { n: "pool", fill: "#43b7dc" },
    { n: "canal", stroke: "#2d6e8a", w: 26 },
    { n: "brook", stroke: "#3c7d98", w: 10 },
    { n: "path", stroke: "#d6d0c2", w: 7 },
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
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.3)" },
    { n: "hallRoof", fill: "#e4e6e8" },
    { n: "hallRibs", stroke: "rgba(120,130,140,0.35)", w: 2 },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    ...["#6f93ad", "#87a6bd", "#5b7f9a"].map((c, q) => ({ n: "glass" + q, fill: c })),
    { n: "roofHi", fill: "rgba(255,255,255,0.14)" },
    { n: "landmark", fill: "#d7c9a8" },
    { n: "landmarkEdge", stroke: "#6e5f44", w: 2.5 },
    { n: "bEdge", stroke: "rgba(30,35,40,0.45)", w: 1 },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#2f6b33", "#3a7a3c", "#468a44"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
