"use strict";

/* =========================================================
   Circuit : Circuit Zandvoort (Pays-Bas) — Grand Prix des Pays-Bas
   4,26 km, 14 virages, sens horaire, creusé dans les dunes au bord de la mer du Nord :
   l'épingle de Tarzan au bout de la ligne droite, Gerlach, le Hugenholtz relevé à 18° (cuvette en arène),
   le Hunserug en montée, le S de Rob Slotemaker, le très rapide Scheivlak en descente, Masters, la chicane
   Hans Ernst, puis le dernier virage relevé (18°), l'Arie Luyendyk, pris à fond vers la ligne droite.
   Tracé réel : ligne centrale du circuit relevée dans OpenStreetMap (relation « Grand Prix Formule 1 van Nederland »),
   ajustée en droites et arcs de cercle puis optimisée (écart moyen ~0,1 m, 0,3 m au pire), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : ligne d'arrivée réelle ; cap réel (nord en haut de l'écran).
   Relèvement : « banking » donne plus d'adhérence latérale dans le Hugenholtz et l'Arie Luyendyk (moteur : track.bank).
   Décor : données réelles d'OpenStreetMap (dunes de sable, oyats et broussailles, pinèdes, bungalows du parc de vacances,
   maisons de Zandvoort, tribune principale, parkings, pistes cyclables), voir js/circuits/zandvoort-data.js.
   ========================================================= */
CIRCUITS.zandvoort = {
  id: "zandvoort",
  name: "Zandvoort (Pays-Bas)",
  length: "4,26 km",
  heading: -67.70,
  segments: [
    ["S", "start", 310.99], ["A", "a1", 85.4, 3.33], ["A", "a2", 48.7, 6.97], ["A", "Tarzan", 40.6, 54.98],
    ["A", "a3", 38.4, 44.76], ["A", "a4", 47.7, 15.62], ["A", "a5", 40.0, 20.03], ["A", "a6", 43.7, 26.19],
    ["A", "a7", 64.9, 6.20], ["A", "a8", 280.1, 1.46], ["S", "s1", 44.10], ["A", "a9", 424.0, 2.24],
    ["A", "a10", 16647.8, -0.10], ["A", "a11", 164.7, -4.55], ["A", "a12", 739.7, -1.08], ["A", "a13", 238.6, -2.41],
    ["A", "a14", 208.6, -15.66], ["A", "a15", 4481.7, -0.50], ["A", "a16", 146.3, 1.64], ["A", "a17", 46.5, 2.97],
    ["A", "a18", 35.3, 22.55], ["A", "Gerlach", 51.9, 29.80], ["A", "a19", 70.1, 9.85], ["A", "a20", 225.5, 2.53],
    ["S", "s2", 47.98], ["A", "a21", 248.5, -0.92], ["A", "a22", 72.8, -2.38], ["A", "a23", 38.7, -7.36],
    ["A", "a24", 32.7, -61.09], ["A", "a25", 39.6, -14.67], ["A", "Hugenholtz", 34.8, -74.06], ["A", "a26", 45.7, -11.18],
    ["A", "a27", 117.5, -5.36], ["A", "a28", 4525.2, -0.68], ["A", "a29", 558.5, 3.08], ["A", "a30", 424.0, 3.38],
    ["A", "Hunserug", 229.8, 12.24], ["A", "a31", 444.1, 2.46], ["A", "a32", 262.3, 8.09], ["A", "a33", 554.3, 2.49],
    ["S", "s3", 35.13], ["A", "a34", 237.3, -10.52], ["A", "Slotemaker", 138.2, -25.21], ["A", "a35", 469.1, -1.66],
    ["A", "a36", 194.4, -8.35], ["A", "a37", 2107.7, -0.61], ["A", "a38", 480.1, 2.94], ["A", "a39", 262.3, 4.29],
    ["A", "T6", 145.4, 17.79], ["A", "a40", 187.1, 6.46], ["A", "a41", 305.1, 3.40], ["A", "a42", 1022.6, 1.19],
    ["A", "a43", 5256.0, 0.82], ["A", "a44", 256.2, 3.59], ["A", "a45", 133.9, 6.85], ["A", "Scheivlak", 99.9, 69.36],
    ["A", "a46", 108.4, 5.85], ["A", "a47", 95.9, 25.58], ["A", "a48", 153.4, 8.58], ["A", "a49", 493.2, 1.33],
    ["A", "a50", 7902.5, -0.46], ["A", "a51", 474.2, -2.31], ["A", "a52", 229.5, -6.74], ["A", "a53", 797.6, -1.23],
    ["A", "a54", 634.5, 1.80], ["S", "s4", 37.99], ["A", "a55", 242.3, 1.45], ["A", "a56", 51.2, 3.31],
    ["A", "a57", 39.2, 4.31], ["A", "Masters", 28.3, 25.96], ["A", "a59", 32.0, 11.94], ["A", "a60", 49.7, 7.02],
    ["A", "a61", 95.4, 3.74], ["A", "a62", 167.1, 7.19], ["A", "a58", 211.8, 39.48], ["A", "a63", 311.4, 2.03],
    ["A", "a64", 100.3, 2.35], ["A", "a65", 63.3, 4.47], ["A", "a66", 41.8, 7.07], ["A", "T9", 28.7, 31.22],
    ["A", "a67", 25.4, 29.20], ["A", "a68", 33.8, 8.45], ["A", "a69", 46.9, 7.35], ["A", "a70", 71.7, 9.58],
    ["A", "a71", 116.7, 14.24], ["A", "a72", 73.9, 11.61], ["A", "a73", 209.9, 4.39], ["A", "a74", 2533.2, -0.25],
    ["A", "a75", 379.4, -3.47], ["A", "a76", 263.5, -13.48], ["A", "a77", 124.9, -4.58], ["A", "a78", 59.3, -5.72],
    ["A", "a79", 41.7, -16.48], ["A", "a80", 51.6, -15.54], ["A", "a81", 48.0, -25.05], ["A", "a82", 44.1, -20.74],
    ["A", "T10", 50.5, -37.45], ["A", "a83", 44.4, -15.42], ["A", "a84", 65.3, -6.12], ["A", "a85", 164.5, -2.41],
    ["A", "a86", 2920.8, -0.92], ["A", "a87", 601.0, -11.82], ["A", "a88", 1258.7, -1.56], ["A", "a89", 736.3, -13.39],
    ["A", "a90", 2597.9, -1.01], ["A", "a91", 424.7, -6.88], ["A", "a92", 1188.7, -0.76], ["A", "a93", 118.1, 3.40],
    ["A", "a94", 30.3, 9.63], ["A", "a95", 15.0, 20.07], ["A", "Hans Ernst", 13.3, 40.02], ["A", "a96", 19.9, 11.60],
    ["A", "a97", 39.8, 7.17], ["A", "a98", 461.1, 0.87], ["A", "a99", 92.7, -4.98], ["A", "a100", 44.9, -8.95],
    ["A", "T12", 34.5, -71.34], ["A", "a101", 40.1, -22.84], ["A", "a102", 32.3, -47.77], ["A", "a103", 52.6, -5.43],
    ["A", "a104", 495.7, -0.81], ["S", "s5", 223.99], ["A", "a105", 1608.2, 0.36], ["A", "a106", 75.6, 5.58],
    ["A", "T13", 54.9, 51.48], ["A", "a107", 51.0, 22.49], ["A", "a108", 62.9, 17.30], ["A", "a109", 339.2, 1.35],
    ["S", "s6", 57.99], ["A", "a110", 294.1, 2.14], ["A", "a111", 127.9, 21.50], ["A", "a112", 139.7, 24.19],
    ["A", "a113", 118.2, 16.48], ["A", "a114", 149.6, 10.72], ["A", "Arie Luyendyk", 130.8, 38.10], ["A", "a115", 4119.2, 0.56],
    ["S", "pit", 319.99]
  ],

  // fin des secteurs (fraction de la longueur du tour) : après le S de Slotemaker, avant la chicane Hans Ernst
  sectors: [0.33, 0.70],
  // 2 zones DRS réelles : la ligne droite des stands (dès la sortie de l'Arie Luyendyk) et la ligne droite
  // entre le virage 10 et la chicane Hans Ernst
  drsStraights: ["a115", "pit", "start", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: [
    "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16",
    "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32",
    "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48",
    "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64",
    "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "a76", "a77", "a78", "a79", "a80",
    "a81", "a82", "a83", "a84", "a85", "a86", "a87", "a88", "a89", "a90", "a91", "a92", "a93", "a94", "a95", "a96",
    "a97", "a98", "a99", "a100", "a101", "a102", "a103", "a104", "a105", "a106", "a107", "a108", "a109", "a110", "a111", "a112",
    "a113", "a114", "a115"
  ],
  // lignes droites dont le nom est écrit au sol
  straightNames: { start: "Zandvoort" },
  // deux virages relevés à 18° (pente de 32 %) : environ 20 % d'adhérence latérale en plus
  banking: [{ from: "a22", to: "a27", grip: 1.2 }, { from: "a110", to: "a115", grip: 1.2 }],
  // tribunes provisoires du Grand Prix (la tribune principale réelle est dans le décor), et dans les dunes
  // autour de Tarzan, du Scheivlak, de la chicane et du dernier virage (l'extérieur du Hugenholtz donne sur la grille)
  stands: { straights: [[-1150, 105], [200, 140]], corners: ["Tarzan", "Scheivlak", "Hans Ernst", "Arie Luyendyk"] },
  // voie des stands à droite (px par rapport à la ligne d'arrivée) : entrée dans l'Arie Luyendyk,
  // sortie à l'intérieur de Tarzan ; bâtiment après la grille (avant, le Hugenholtz est juste derrière le muret)
  pit: { s0: -880, s1: 1700, bay0: -200, bayGap: 56, building: 150, fit: true },
  halfWidth: 36,                 // piste étroite (~20 m de large dans le jeu), dépassements difficiles
  runoff: 0.8,                   // bacs à graviers, mais murs et dunes assez proches
  squeeze: true,                 // dégagements réduits là où deux portions se frôlent (Hugenholtz / grille, Slotemaker / T10)
  chunkReach: 450,

  // fin d'été au bord de la mer du Nord : herbe des dunes, sable clair, oyats
  theme: {
    ground: "#7f9653", bg: "#c9b98a", gravel: "#d8ccab", wall: "#e4e6e8", pitBuilding: "#eef0f2",
    trees: ["#2e4c2a", "#385a31", "#446838"], treeDensity: 0,
    dustGround: "205,188,140", dustGravel: "214,200,160"
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (ZANDVOORT_DATA), placées par rapport à la ligne d'arrivée,
   sur un fond de dunes (sable, oyats, broussailles).
   ========================================================= */
(function () {
  const ROOFS = ["#8e3b2c", "#a14a35", "#5a5e66", "#6b6f77", "#b8b3a8", "#7a4a3a", "#3f4349"];   // tuiles rouges et ardoises
  const SEATS = ["#ff7a00", "#ff8c1a", "#ffffff", "#e65c00"];                                    // la marée orange
  DecorKit.attach(CIRCUITS.zandvoort, 1948, (k) => {
    const D = typeof ZANDVOORT_DATA !== "undefined" ? ZANDVOORT_DATA : null;
    const rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const green = new Path2D(), blocked = new Path2D(), sandy = new Path2D(), pines = new Path2D();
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

    // ---- 1) Terrain : les dunes (sable nu, oyats, herbe rase), là où la carte ne dit rien ----
    for (let q = 0; q < 380; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 110 + rnd() * 280;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      const pts = k.blob(x, y, R, 20, 0.45, 0.55 + rnd() * 0.5);
      if (r < 0.32) { k.poly("duneSand", pts); addPath(sandy, pts); }
      else k.poly(r < 0.62 ? "marramPale" : r < 0.85 ? "grassDark" : "grassLight", pts);
    }
    if (!D) return;

    // ---- 2) Sol : quartiers et parc de vacances, dunes réelles, pelouses, pinèdes, étangs ----
    for (const r of D.urban) { const pts = W(r); if (near(pts)) k.poly("urban", pts); }
    for (const r of D.dune) { const pts = W(r); if (near(pts)) k.poly("marram", pts); }
    for (const r of D.sand.concat(D.beach)) { const pts = W(r); if (!near(pts)) continue; k.poly("sandEdge", pts); k.poly("sand", pts); addPath(sandy, pts); }
    for (const r of D.scrub) { const pts = W(r); if (!near(pts)) continue; k.poly("scrub", pts); addPath(green, pts); }
    for (const r of D.plaza) { const pts = W(r); if (near(pts)) k.poly("plaza", pts); }
    for (const r of D.park) { const pts = W(r); if (!near(pts)) continue; k.poly("park", pts); addPath(green, pts); }
    for (const r of D.grass) { const pts = W(r); if (!near(pts)) continue; k.poly("lawn", pts); }
    for (const r of D.wood) { const pts = W(r); if (!near(pts)) continue; k.poly("wood", pts); addPath(green, pts); addPath(pines, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!near(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.water) { const pts = W(r); if (!near(pts)) continue; k.poly("waterEdge", pts); k.poly("water", pts); addPath(blocked, pts); }
    for (const r of D.pool) { const pts = W(r); if (!near(pts)) continue; k.poly("poolEdge", pts); k.poly("pool", pts); addPath(blocked, pts); }
    for (const c of D.canal) for (const run of runs(W(c, 1))) k.line(c[0] >= 6 ? "canal" : "brook", run, 30);

    // ---- 3) Routes, pistes cyclables, sentiers des dunes, clôtures ----
    for (const p of D.paths) for (const run of runs(W(p))) k.line("path", run, 14);
    for (const rl of D.rail) for (const run of runs(W(rl))) { k.line("railBed", run, 20); k.line("rail", run, 20); }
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
      let ang = 0, best = 0;
      for (let q = 0; q < pts.length; q++) { const a = pts[q], b = pts[(q + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
      const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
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

    // ---- 4) Maisons, bungalows, halls (bâtiment des stands, paddock) ----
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

    // ---- 5) Tribune principale réelle : béton et sièges orange ----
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

    // ---- 6) Végétation : touffes d'oyats sur le sable, buissons des dunes, pins noirs dans les pinèdes ----
    const tree = (x, y, r) => {
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      k.claim(x, y, r * 0.8);
    };
    const bush = (x, y, r) => {
      k.circle("bushSh", x + r * 0.4, y + r * 0.5, r);
      k.circle("bush" + Math.floor(rnd() * 3), x, y, r);
      k.claim(x, y, r * 0.7);
    };
    for (const tr of D.treerow) for (const run of runs(W(tr))) {
      for (let q = 0; q + 1 < run.length; q++) {
        const [ax, ay] = run[q], [bx, by] = run[q + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 26));
        for (let s = 0; s < n; s++) { const x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n; if (roomy(x, y) && !isBlocked(x, y) && k.clear(x, y, 7)) tree(x, y, 9 + rnd() * 4); }
      }
    }
    const STEP = 18;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        if (!k.reachable(x, y, 10) || isBlocked(x, y) || !roomy(x, y)) continue;
        if (hit.isPointInPath(pines, x, y)) {                        // pinède : pins noirs serrés
          if (rnd() > 0.45) continue;
          const r = 8 + rnd() * 7;
          if (k.clear(x, y, r * 0.8)) { k.fir(x, y, r); k.claim(x, y, r * 0.8); }
        } else if (hit.isPointInPath(green, x, y)) {                 // broussailles des dunes (argousier, églantier)
          if (rnd() > 0.45) continue;
          const r = 4 + rnd() * 6;
          if (k.clear(x, y, r * 0.7)) bush(x, y, r);
        } else if (hit.isPointInPath(sandy, x, y)) {                 // touffes d'oyats éparses sur le sable
          if (rnd() > 0.35) continue;
          k.circle("tuft" + Math.floor(rnd() * 2), x, y, 2.5 + rnd() * 3.5);
        } else {                                                     // herbe des dunes : quelques buissons et pins isolés
          const r = rnd();
          if (r < 0.10) k.circle("tuft" + Math.floor(rnd() * 2), x, y, 2.5 + rnd() * 3);
          else if (r < 0.13 && k.free(x, y, 30) && k.clear(x, y, 6)) bush(x, y, 4 + rnd() * 5);
          else if (r < 0.14 && k.free(x, y, 50) && k.clear(x, y, 10)) { const rr = 8 + rnd() * 6; k.fir(x, y, rr); k.claim(x, y, rr * 0.8); }
        }
      }
    }
    k.boards(13, 4);
  }, [
    { n: "grassDark", fill: "rgba(40,70,25,0.14)" },
    { n: "grassLight", fill: "rgba(190,200,120,0.16)" },
    { n: "marramPale", fill: "rgba(196,192,128,0.38)" },
    { n: "duneSand", fill: "rgba(226,208,160,0.62)" },
    { n: "urban", fill: "rgba(170,165,155,0.28)" },
    { n: "marram", fill: "rgba(178,180,112,0.55)" },
    { n: "sandEdge", stroke: "rgba(205,186,135,0.9)", w: 8 },
    { n: "sand", fill: "#e3d3a6" },
    { n: "scrub", fill: "rgba(88,110,58,0.55)" },
    { n: "plaza", fill: "#cbc5b8" },
    { n: "park", fill: "#6f9a4a" },
    { n: "lawn", fill: "#7ea556" },
    { n: "wood", fill: "#3d5a31" },
    { n: "pitch", fill: "#5a9e3f" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.7)", w: 2 },
    { n: "waterEdge", stroke: "#a99c72", w: 6 },
    { n: "water", fill: "#4f7d8c" },
    { n: "poolEdge", stroke: "#eeeae0", w: 4 },
    { n: "pool", fill: "#43b7dc" },
    { n: "canal", stroke: "#4f7d8c", w: 26 },
    { n: "brook", stroke: "#5a8a9a", w: 10 },
    { n: "path", stroke: "#d9cdb0", w: 7 },
    { n: "railBed", stroke: "#8b8478", w: 22 },
    { n: "rail", stroke: "#5b554d", w: 10, dash: [3, 5], cap: "butt" },
    { n: "roadXS", stroke: "#75777b", w: 16 },
    { n: "roadS", stroke: "#6b6e73", w: 24 },
    { n: "roadM", stroke: "#626569", w: 34 },
    { n: "roadL", stroke: "#5a5d62", w: 46 },
    { n: "roadXL", stroke: "#54575c", w: 66 },
    { n: "laneLine", stroke: "rgba(255,255,255,0.45)", w: 1.5, dash: [14, 18], cap: "butt" },
    { n: "fence", stroke: "rgba(90,90,90,0.55)", w: 1.5 },
    { n: "lot", fill: "#7c7e82" },
    { n: "lotLines", stroke: "rgba(255,255,255,0.35)", w: 1.5 },
    { n: "paddock", fill: "#6f7175" },
    ...["#ff7a00", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa0a6"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "tuft0", fill: "rgba(150,160,95,0.85)" },
    { n: "tuft1", fill: "rgba(175,178,110,0.85)" },
    { n: "bushSh", fill: "rgba(0,0,0,0.2)" },
    ...["#4f6a37", "#5c7741", "#687f45"].map((c, q) => ({ n: "bush" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShTall", fill: "rgba(0,0,0,0.3)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    ...["#f4f4f6", "#1d1f24", "#ff7a00", "#c9ccd2"].map((c, q) => ({ n: "motorhome" + q, fill: c })),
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
    ...["#2e4c2a", "#385a31", "#446838"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    { n: "firSh", fill: "rgba(0,0,0,0.25)" },
    ...["#24402a", "#2d4b30", "#365636"].map((c, q) => ({ n: "fir" + q, fill: c })),
    ...["#ff7a00", "#ffffff", "#21468b", "#ae1c28"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
