"use strict";

/* =========================================================
   Circuit : Madring (IFEMA, Valdebebas, Madrid) — Grand Prix d'Espagne depuis 2026
   5,47 km, 22 virages, sens horaire, circuit semi-urbain autour du parc des expositions IFEMA :
   chicane d'entrée, ligne droite vers le virage 4, passages sous l'autoroute M-11, et
   « La Monumental » (virage 12), un long virage à droite de ~550 m relevé à 24 %.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « MadRing »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~0,7 m, 7 m au pire), à l'échelle réelle.
   Rayon minimum 22 m pour la largeur de piste du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la voie des stands ; cap réel (nord en haut de l'écran).
   Relèvement : « banking » donne plus d'adhérence latérale dans la Monumental (moteur : track.bank).
   Décor : données réelles d'OpenStreetMap (halls de l'IFEMA, parkings, autoroutes et bretelles, parcs et
   canaux de Valdebebas, alignements d'arbres, et les ponts routiers dessinés au-dessus des voitures),
   voir js/circuits/madrid-data.js.
   ========================================================= */
CIRCUITS.madrid = {
  id: "madrid",
  name: "Madring (Madrid)",
  length: "5,47 km",
  heading: 169.95,
  segments: [
    ["A", "a1", 8383.8, 1.39], ["A", "a2", 179.3, -5.01], ["A", "a3", 2410.9, -0.58], ["A", "T1", 22, -64.11],
    ["A", "a4", 42.1, -8.95], ["S", "s1", 16.34], ["A", "a5", 32.3, 6.55], ["A", "T2", 22, 63.7],
    ["A", "a6", 26.3, 13.73], ["A", "a7", 4669.9, 0.46], ["A", "a8", 55.4, 14.76], ["A", "a9", 219.9, 18.78],
    ["S", "s2", 11.9], ["A", "T3", 34.4, 26.65], ["S", "s3", 406.09], ["A", "a10", 151.2, 6.07],
    ["S", "s4", 43.81], ["A", "a11", 154.9, 5.94], ["A", "a12", 2150.8, -0.58], ["A", "a13", 152.9, 6.71],
    ["A", "a14", 432.6, -3.43], ["A", "a15", 164.5, 6.27], ["S", "s5", 34], ["A", "a16", 257.9, 8.89],
    ["A", "a17", 629.5, 2.72], ["A", "a18", 264.1, 11.77], ["A", "T4", 399.8, 12.61], ["A", "a19", 219.5, 5.84],
    ["A", "a20", 32.8, -11.19], ["A", "T5", 22.5, -45.36], ["A", "a21", 21.9, -5.41], ["S", "s6", 1.72],
    ["A", "a22", 47.1, 9.26], ["A", "T6", 27.7, 69.57], ["A", "a23", 23.2, 6.51], ["A", "a24", 21.4, 4.23],
    ["A", "T7", 22, -73.85], ["A", "a25", 77.8, -2.48], ["S", "s7", 52.12], ["A", "a26", 70.3, -14.99],
    ["S", "s8", 10.36], ["A", "a27", 161.9, -6.52], ["A", "a28", 2044, 1.12], ["A", "a29", 60.3, 5.91],
    ["A", "a30", 40.3, 14.33], ["A", "a31", 125.5, 2.64], ["S", "s9", 35.7], ["A", "a32", 268, 3.8],
    ["A", "a33", 5283, -0.52], ["A", "a34", 84, -5.1], ["A", "a35", 36.4, -11.88], ["A", "a36", 68.8, -4.84],
    ["S", "s10", 3.51], ["A", "a37", 22, 8.18], ["A", "T8", 22, 74.68], ["A", "a38", 35.9, 4.3],
    ["A", "a39", 1679, -0.67], ["A", "a40", 76.6, -4.13], ["A", "T9", 28.7, -36.11], ["A", "a41", 62.4, -25.92],
    ["A", "a42", 45.2, -7.74], ["A", "a43", 86.3, -6.91], ["A", "a44", 4573.5, 0.61], ["A", "a45", 93.9, 6.04],
    ["A", "a46", 49.7, 18.16], ["A", "a47", 164.3, 4.18], ["S", "s11", 117.78], ["A", "a48", 66.7, 19.79],
    ["A", "T10", 31, 27.07], ["A", "a49", 148.4, 9.17], ["S", "s12", 28.28], ["A", "a50", 110.6, -8.28],
    ["A", "a51", 68.7, -18.37], ["A", "a52", 49, -8.14], ["A", "T11", 59.4, -25.85], ["A", "a53", 76.5, -10.65],
    ["A", "a54", 197.8, -6.48], ["A", "a55", 15008.1, -0.35], ["A", "a56", 106.3, 9.36], ["A", "a57", 61.5, 16.59],
    ["A", "a58", 98.7, 17.56], ["A", "a59", 120.8, 9.74], ["A", "a60", 65.2, 13.85], ["A", "a61", 138.8, 6.58],
    ["A", "a62", 70.8, 11.67], ["A", "a63", 145.8, 8.56], ["A", "a64", 94.8, 8.11], ["A", "a65", 396.3, 0.83],
    ["A", "a66", 91.5, 10.02], ["A", "a67", 300.1, 1.21], ["A", "a68", 82.1, 9.63], ["A", "La Monumental", 220.9, 5.68],
    ["A", "a69", 83.6, 11.01], ["S", "s13", 4.27], ["A", "a70", 79.4, 11.68], ["A", "a71", 131.2, 7.95],
    ["S", "s14", 6.36], ["A", "a72", 163.2, 5.81], ["A", "a73", 91.7, 20.43], ["A", "a74", 123.6, 8.4],
    ["A", "a75", 159.1, 13.69], ["S", "s15", 5.89], ["A", "a76", 135.8, 6.78], ["A", "a77", 837.3, 0.42],
    ["A", "a78", 143.4, 19.77], ["S", "s16", 45.57], ["A", "a79", 244.8, 4.14], ["A", "a80", 9139.8, -1.05],
    ["A", "a81", 1098.8, -2.92], ["A", "a82", 68.9, -9.98], ["A", "a83", 36.6, -11.74], ["A", "T13", 24.8, -52.19],
    ["A", "a84", 51.5, -12.25], ["A", "a85", 11000.7, -0.54], ["A", "a86", 620.8, 1.96], ["A", "a87", 138.5, 6.27],
    ["A", "T14", 70.9, 35.69], ["A", "a88", 155.1, 7.06], ["S", "s17", 81.34], ["A", "a89", 650.7, -2.33],
    ["A", "a90", 142, -8.28], ["A", "a91", 70.1, -13.36], ["S", "s18", 4.28], ["A", "a92", 89.1, -10.33],
    ["A", "a93", 137.1, -7.59], ["A", "a94", 785.9, -0.58], ["A", "a95", 165.1, -13.86], ["A", "T15", 91.5, -21.38],
    ["A", "a96", 262.4, -9.41], ["S", "s19", 59.02], ["A", "a97", 162.4, -4.81], ["A", "T16", 93.2, -19.65],
    ["S", "s20", 5.48], ["A", "a98", 114.6, -8.12], ["S", "s21", 12.39], ["A", "a99", 55.5, 4.67],
    ["A", "T17", 22, 79.97], ["A", "a100", 43.5, 11.35], ["A", "a101", 3268.1, 0.72], ["A", "a102", 43.7, -20.17],
    ["S", "s22", 9.18], ["A", "a103", 71.8, 13.98], ["S", "s23", 20], ["A", "a104", 325, 8.92],
    ["A", "a105", 169.2, -5.17], ["A", "T18", 47.6, -18.06], ["A", "a106", 95.5, -13.52], ["A", "a107", 66.4, -13.27],
    ["A", "a108", 89.4, -11.87], ["A", "a109", 576.9, -1.33], ["A", "a110", 145.6, -6.41], ["A", "a111", 557.9, -3.11],
    ["A", "a112", 223.1, 4.13], ["A", "a113", 2596.6, -0.54], ["A", "a114", 154.1, 16.47], ["A", "a115", 82, 8.36],
    ["A", "T19", 45.2, 20.28], ["A", "a116", 79.9, 5.22], ["A", "a117", 109, 17.14], ["A", "a118", 436.3, 2.14],
    ["A", "a119", 62.8, 12.42], ["A", "a120", 25310, -0.57], ["A", "a121", 57.7, -1.93], ["A", "T20", 22, -110.28],
    ["A", "a122", 805.9, -0.93], ["A", "a123", 85.6, 5.86], ["A", "a124", 40.2, 12.84], ["A", "a125", 66.7, 7.03],
    ["S", "s24", 51.2], ["A", "a126", 166.1, 5.59], ["A", "a127", 607.7, 1.58], ["A", "a128", 26.2, 7.78],
    ["A", "T21", 22.9, 59.86], ["A", "a129", 38.2, 12.32], ["A", "a130", 43743.1, -0.34], ["A", "a131", 58.5, 9.08],
    ["A", "T22", 22.6, 68.91], ["A", "a132", 21.9, 11.58], ["A", "a133", 13477.3, 1.44], ["S", "pit", 12.48]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.30, 0.62],
  // zones de ligne droite réelles : ligne droite des stands et ligne droite entre les virages 3 et 4
  drsStraights: ["a1", "a2", "a3", "s3", "a10", "s4", "a11", "a12", "a13", "a14", "a15", "s5", "a133", "pit"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92", "a93", "a94", "a95", "a96",
    "a97", "a98", "a99", "a100", "a101", "a102", "a103", "a104", "a105", "a106", "a107", "a108", "a109", "a110", "a111", "a112",
    "a113", "a114", "a115", "a116", "a117", "a118", "a119", "a120", "a121", "a122", "a123", "a124", "a125", "a126", "a127", "a128",
    "a129", "a130", "a131", "a132", "a133"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Madring" },
  // virage relevé à 24 % (~13,5°) : environ 15 % d'adhérence latérale en plus
  banking: [{ from: "a56", to: "a78", grip: 1.15 }],
  // tribunes provisoires autour de la Monumental et sur la ligne droite
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "La Monumental", "T17", "T22"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -1150, s1: 760, bay0: -700, bayGap: 56, building: -950 },
  halfWidth: 36,                 // piste semi-urbaine (~20 m de large dans le jeu)
  runoff: 0.4,                   // murs proches, quelques dégagements
  chunkReach: 500,               // le décor (halls, autoroutes) est dessiné plus loin autour de la piste

  // fin d'été madrilène : herbe sèche, terre claire, béton
  theme: {
    ground: "#a7a37a", bg: "#a19c73", gravel: "#cfc4a5", wall: "#dfe2e6", pitBuilding: "#eceef0",
    trees: ["#4d6b31", "#58773a", "#638242"], treeDensity: 0,
    dustGround: "185,170,130"
  }
};

/* =========================================================
   Les ponts routiers (autoroute M-11, bretelles, Vía de Dublín) passent au-dessus de la piste :
   dessinés à chaque image par-dessus les voitures, qui passent toutes dessous.
   ========================================================= */
(function () {
  const C = CIRCUITS.madrid;
  let cache = null;
  C.isUnder = () => true;
  function build() {
    const D = typeof MADRID_DATA !== "undefined" ? MADRID_DATA : null;
    const out = { track, decks: [] };
    if (!D || !track) return out;
    const x0 = track.x[0], y0 = track.y[0];
    for (const b of D.bridges) {
      const pts = [];
      for (let q = 1; q + 1 < b.length; q += 2) pts.push([x0 + b[q] * PX_PER_M, y0 + b[q + 1] * PX_PER_M]);
      if (pts.length < 2) continue;
      const path = new Path2D(); pts.forEach(([x, y], q) => (q ? path.lineTo(x, y) : path.moveTo(x, y)));
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      out.decks.push({ path, w: Math.max(18, b[0] * PX_PER_M), box: [Math.min(...xs) - 80, Math.min(...ys) - 80, Math.max(...xs) + 80, Math.max(...ys) + 80] });
    }
    out.decks.sort((a, b) => b.w - a.w);
    return out;
  }
  C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
    if (!track) return;
    if (!cache || cache.track !== track) cache = build();
    const vis = cache.decks.filter((d) => !(d.box[2] < vx0 || d.box[0] > vx1 || d.box[3] < vy0 || d.box[1] > vy1));
    if (!vis.length) return;
    g.save();
    g.lineJoin = "round"; g.lineCap = "butt";
    for (const d of vis) { g.save(); g.translate(10, 13); g.strokeStyle = "rgba(0,0,0,0.38)"; g.lineWidth = d.w + 6; g.stroke(d.path); g.restore(); }   // ombre sur la piste
    for (const d of vis) { g.strokeStyle = "#8a8c90"; g.lineWidth = d.w + 6; g.stroke(d.path); }                  // parapets en béton
    for (const d of vis) { g.strokeStyle = "#55585d"; g.lineWidth = d.w; g.stroke(d.path); }                      // chaussée
    for (const d of vis) if (d.w > 30) { g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1.5; g.setLineDash([14, 18]); g.stroke(d.path); g.setLineDash([]); }
    g.restore();
  };
})();

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (MADRID_DATA), placées par rapport à la ligne d'arrivée.
   ========================================================= */
(function () {
  const ROOFS = ["#d9d6cf", "#c9c4ba", "#b9573f", "#c96d50", "#e6e4df", "#a8adb3"];
  DecorKit.attach(CIRCUITS.madrid, 2026, (k) => {
    const D = typeof MADRID_DATA !== "undefined" ? MADRID_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const near = (pts) => pts.some(([x, y]) => k.reachable(x, y, 0));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };

    // ---- 1) Terrain : herbe sèche et terre des terrains vagues de Valdebebas ----
    for (let q = 0; q < 380; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 140 + rnd() * 320;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      k.poly(r < 0.4 ? "dryDark" : r < 0.75 ? "dryGrass" : "bareSoil", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }
    if (D) {
      // ---- 2) Sol : quartiers, places, parcs, pelouses, eau ----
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

      // ---- 3) Routes, autoroutes, voie ferrée, allées ----
      for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 14);
      for (const rl of D.rail) for (const run of runs(W(rl))) { k.line("railBed", run, 20); k.line("rail", run, 20); }
      for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
        const w = rd[0];
        k.line(w >= 18 ? "roadXL" : w >= 12 ? "roadL" : w >= 9 ? "roadM" : w >= 6.5 ? "roadS" : "roadXS", run, 60);
        if (w >= 12) k.line("laneLine", run, 60);
      }
      for (const r of D.parking) {                                     // parkings de l'IFEMA (avec voitures garées)
        const pts = W(r); if (!near(pts)) continue;
        k.poly("lot", pts); k.poly("lotLines", pts); addPath(blocked, pts);
        const pp = new Path2D(); addPath(pp, pts);
        const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        for (let q = 0; q < Rr * 0.6; q++) {
          const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
          if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.35, 9, 4.5));
        }
      }

      // ---- 4) Bâtiments : halls de l'IFEMA (grands toits clairs), immeubles de Valdebebas ----
      for (const r of D.halls) {
        const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
        const off = Math.min(28, 6 + lv * 2);
        k.poly("bShBig", k.shift(pts, off * 0.75, off));
        k.poly("hallRoof", pts); k.poly("hallRibs", k.scale(pts, 0.92)); k.poly("bEdge", pts);
        addPath(blocked, pts);
      }
      for (const r of D.building) {
        const lv = r[0], pts = W(r, 1); if (!near(pts)) continue;
        const off = Math.min(26, 2 + lv * 1.6);
        k.poly(lv > 6 ? "bShTall" : "bSh", k.shift(pts, off * 0.75, off));
        k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts);
        if (lv > 8) k.poly("roofHi", k.scale(pts, 0.7));
        k.poly("bEdge", pts);
        addPath(blocked, pts);
      }
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y);

    // ---- 5) La Monumental : bandes du relèvement à 24 % (plus clair vers le haut de la pente, à l'extérieur) ----
    {
      const bk = track.bank, N = track.N;
      for (let i = 0; i < N; i++) {
        if (bk[i] < 1.01 || bk[(i - 1 + N) % N] >= 1.01) continue;     // début d'une zone relevée
        let j = i; const idx = [];
        while (bk[j % N] >= 1.01 && idx.length < N) { idx.push(j % N); j++; }
        const sg = -Math.sign(track.k[idx[Math.floor(idx.length / 2)]] || 1);   // extérieur du virage
        for (let f = 0.1; f < 1.0; f += 0.15) {
          const pts = idx.map((m) => k.at(m, sg, TRACK_HALF_W * f));
          k.line("bank" + Math.min(5, Math.floor(f / 0.17)), pts, 20);
        }
        k.line("bankLip", idx.map((m) => k.at(m, sg, TRACK_HALF_W + 2)), 20);
      }
    }

    // ---- 6) Arbres : alignements réels, parcs plantés, quelques arbres isolés ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
    const roomy = (x, y) => { const l = k.near(x, y); return l.i < 0 || (l.dist > track.e3[l.i] + 10 && !(track.pitIdx[l.i] && l.d * PIT_SIDE > 0 && l.dist < track.e3[l.i] + 130)); };
    if (D) for (const tr of D.treerow) for (const run of runs(W(tr))) {
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 28));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 7)) tree(x, y, 8 + rnd() * 4); }
      }
    }
    const STEP = 20;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const inGreen = hit.isPointInPath(green, x, y);
        if (rnd() > (inGreen ? 0.35 : 0.015) || !k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (!inGreen && !k.free(x, y, 40)) continue;
        const r = 6 + rnd() * 7;
        if (!k.clear(x, y, r * 0.8)) continue;
        tree(x, y, r);
      }
    }
    k.boards(13, 4);
  }, [
    { n: "dryDark", fill: "rgba(60,60,20,0.10)" },
    { n: "dryGrass", fill: "rgba(215,195,120,0.18)" },
    { n: "bareSoil", fill: "rgba(170,135,90,0.14)" },
    { n: "urban", fill: "rgba(160,155,145,0.25)" },
    { n: "scrub", fill: "rgba(110,120,60,0.3)" },
    { n: "plaza", fill: "#cbc6bb" },
    { n: "park", fill: "#7d9d4e" },
    { n: "lawn", fill: "#88a957" },
    { n: "wood", fill: "#567c38" },
    { n: "pitch", fill: "#5f9e40" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "waterEdge", stroke: "#c9bf9e", w: 5 },
    { n: "water", fill: "#4a8fae" },
    { n: "poolEdge", stroke: "#eeeae0", w: 5 },
    { n: "pool", fill: "#43b7dc" },
    { n: "canal", stroke: "#4a8fae", w: 26 },
    { n: "brook", stroke: "#5a93ac", w: 10 },
    { n: "path", stroke: "#d8ccb2", w: 7 },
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
    { n: "bShTall", fill: "rgba(0,0,0,0.28)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    { n: "hallRoof", fill: "#e4e6e8" },
    { n: "hallRibs", stroke: "rgba(120,130,140,0.35)", w: 2 },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "roofHi", fill: "rgba(255,255,255,0.12)" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.45)", w: 1 },
    // relèvement de la Monumental (dessiné par-dessus la piste)
    ...[0.05, 0.08, 0.11, 0.14, 0.17, 0.2].map((a, q) => ({ n: "bank" + q, stroke: `rgba(235,240,245,${a})`, w: 12, cap: "butt", after: true })),
    { n: "bankLip", stroke: "rgba(0,0,0,0.3)", w: 4, after: true },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#4d6b31", "#58773a", "#638242"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
