"use strict";

/* =========================================================
   Circuit : Autódromo Internacional do Algarve (Portimão, Portugal) — Grand Prix du Portugal
   4,653 km, 15 virages, sens horaire (les virages à droite sont positifs), dans les collines de l'Algarve.
   Tracé réel : tronçons « raceway » d'OpenStreetMap (avec les vrais noms des virages), enchaînés dans le sens
   de la course, puis ajustés en droites et arcs de cercle (écart moyen ~0,7 m, max ~5 m par rapport au tracé réel),
   à l'échelle réelle. Les virages les plus serrés (T1, T2, Lagos, Torre VIP) sont élargis à 24 m de rayon minimum
   pour la largeur de piste du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), 570 m avant le virage 1,
   cap initial (heading) réel : nord en haut de l'écran.
   Virages : T1, T2, T3, T4 Curva Lagos, T5, T6 Curva da Torre VIP (épingle), T7, T8, T9 Curva Samsung,
   T10 Curva Craig Jones, T11 Curva Portimão, T12, T13, T14 Curva Sagres, T15 Curva Galp (la longue courbe
   relevée qui débouche sur la ligne droite des stands).
   Le moteur n'a pas de dénivelé : les montagnes russes de Portimão (bosses, descentes aveugles) ne sont pas rendues.
   Décor : données réelles d'OpenStreetMap (tribunes, Torre VIP, bâtiments, routes, karting, centrale solaire,
   forêts, vignes, vergers, réservoirs), voir js/circuits/portugal-data.js.
   ========================================================= */
CIRCUITS.portugal = {
  id: "portugal",
  name: "Portimão (Algarve)",
  length: "4,65 km",
  heading: -105.95,               // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  segments: [
    ["S", "pit", 567.02], ["A", "a1", 118.9, 5.01], ["A", "T1", 24.0, 122.93], ["A", "a2", 596.9, -1.60],
    ["A", "T2", 24.0, -84.77], ["A", "a3", 131.3, -5.34], ["A", "a4", 7919.3, 0.36], ["A", "a5", 24.8, 35.85],
    ["A", "a6", 116.3, 4.84], ["A", "T3", 39.9, 34.28], ["A", "a7", 88.0, 7.52], ["A", "a8", 6496.0, 0.95],
    ["A", "a9", 57.6, 4.72], ["A", "Lagos", 24.0, 123.55], ["A", "a10", 91.7, 6.94], ["A", "a11", 6099.1, 0.47],
    ["A", "a12", 246.7, -4.18], ["A", "T5", 67.1, -33.89], ["A", "a13", 52.6, -25.34], ["A", "a14", 102.4, -11.80],
    ["S", "s1", 500.73], ["A", "Torre VIP", 24.0, -157.28], ["A", "a15", 158.3, -1.44], ["S", "s2", 159.88],
    ["A", "T7", 150.5, -29.76], ["A", "a16", 563.0, -4.09], ["S", "s3", 108.01], ["A", "a17", 204.7, 4.42],
    ["A", "T8", 59.3, 63.45], ["A", "a18", 4593.4, 0.97], ["A", "a19", 87.6, 3.75], ["A", "Samsung", 30.4, 119.27],
    ["A", "a20", 71.9, 8.00], ["S", "s4", 278.06], ["A", "Craig Jones", 105.8, -47.47], ["A", "a21", 200.6, -7.36],
    ["S", "s5", 120.02], ["A", "a22", 173.3, 7.34], ["A", "a23", 92.6, 37.17], ["A", "a24", 371.7, 3.37],
    ["A", "a25", 41.6, 24.37], ["A", "Portimão", 25.3, 39.37], ["A", "a26", 46.2, 24.34], ["S", "s6", 135.88],
    ["A", "T12", 97.2, -54.14], ["A", "a27", 162.8, -9.85], ["A", "a28", 3889.2, -1.56], ["A", "a29", 64.4, -14.26],
    ["A", "T13", 29.2, -108.05], ["A", "a30", 35.3, -22.19], ["A", "a31", 104.6, -3.27], ["S", "s7", 124.04],
    ["A", "a32", 65.1, 17.53], ["A", "Sagres", 39.6, 57.30], ["A", "a33", 49.1, 18.55], ["A", "a34", 77.8, 76.71],
    ["A", "a35", 178.1, 9.65], ["S", "s8", 116.00], ["A", "a36", 468.1, 4.89], ["A", "Galp", 158.7, 115.47],
    ["A", "a37", 397.8, 4.32], ["S", "end", 372.00]
  ],

  // fin des secteurs (fraction de la longueur du tour) : sur la ligne droite avant Torre VIP, après Portimão
  sectors: [0.33, 0.68],
  // 2 zones DRS comme en vrai : ligne droite des stands et ligne droite vers la Torre VIP
  drsStraights: ["pit", "end", "s1"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "ALGARVE" },
  // tribunes : celles de la ligne droite (dessinées par le jeu) ; les tribunes des virages viennent d'OpenStreetMap
  stands: { straights: [[-450, 110], [-100, 90]], corners: [] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 56, building: -520 },
  halfWidth: 44,                 // piste un peu plus étroite que le défaut (épingles de 24 m de rayon)
  runoff: 0.85,                  // grands dégagements (circuit moderne)
  chunkReach: 450,               // le décor (collines, forêts, vignes) est dessiné plus loin autour de la piste

  // Algarve : herbe sèche couleur olive, sable clair dans les dégagements
  theme: {
    ground: "#7f9147", bg: "#7a8b44", gravel: "#d2bd8f", pitBuilding: "#eef0f2",
    treeDensity: 0, dustGround: "150,140,90", dustGravel: "210,190,145"
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (PORTUGAL_DATA), placées par rapport à la ligne d'arrivée
   - relief des collines de l'Algarve (ombres)
   - prairies sèches, champs, maquis, forêts de pins parasols et d'eucalyptus, vergers, vignes
   - réservoirs d'eau, centrale photovoltaïque, circuit de karting
   - tribunes des virages (Bancadas Sagres, Galp, Portimão, Samsung, Lagos…), Torre VIP, bâtiments aux toits de tuiles
   - routes, chemins de terre, parkings, arbres isolés (oliviers, caroubiers), panneaux publicitaires
   ========================================================= */
(function () {
  const D = typeof PORTUGAL_DATA !== "undefined" ? PORTUGAL_DATA : null;
  const ROOFS = ["#b5583a", "#a64e33", "#c26a48", "#ece8df", "#d9d4ca"];
  const SEATS = ["#d62828", "#1f5fae", "#f0b429", "#2e8b57", "#e8e8ec", "#7b3fa0", "#ef7d22", "#1d9aa5", "#c0392b"];
  DecorKit.attach(CIRCUITS.portugal, 2020, (k) => {
    if (!D) return;
    const N = track.N, E3 = track.e3, rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr) => { const out = []; for (let i = 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const all = (key) => D[key] || [];
    const hit = document.createElement("canvas").getContext("2d");
    const blocked = new Path2D(), woods = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    // élément entièrement dans la zone dessinée par le jeu (sinon il serait coupé net au bord d'un morceau)
    const inside = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3));
    // polyligne coupée en morceaux qui restent dans la zone dessinée
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    // rangées parallèles à l'intérieur d'un polygone (vignes, panneaux solaires, gradins) : balayage ligne par ligne
    const hatch = (pts, gap, ang) => {
      const c = Math.cos(-ang), s = Math.sin(-ang), R = pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
      let y0r = 1e9, y1r = -1e9;
      for (const p of R) { y0r = Math.min(y0r, p[1]); y1r = Math.max(y1r, p[1]); }
      const segs = [], ci = Math.cos(ang), si = Math.sin(ang), back = (x, y) => [x * ci - y * si, x * si + y * ci];
      for (let y = y0r + gap / 2; y < y1r; y += gap) {
        const xs = [];
        for (let q = 0; q < R.length; q++) {
          const a = R[q], b = R[(q + 1) % R.length];
          if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
        xs.sort((p, q) => p - q);
        for (let q = 0; q + 1 < xs.length; q += 2) if (xs[q + 1] - xs[q] > 4) segs.push([back(xs[q] + 2, y), back(xs[q + 1] - 2, y)]);
      }
      return segs;
    };
    const longAxis = (pts) => {                                         // orientation principale d'un polygone
      const [cx, cy] = k.center(pts); let a = 0, b = 0, d = 0;
      for (const [x, y] of pts) { a += (x - cx) ** 2; b += (y - cy) ** 2; d += (x - cx) * (y - cy); }
      return 0.5 * Math.atan2(2 * d, a - b);
    };

    // ---- 1) Relief des collines (ombres douces) ----
    for (let q = 0; q < 380; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 160 + rnd() * 380;
      if (!k.reachable(x, y, R * 1.2)) continue;
      k.poly(rnd() < 0.55 ? "hillDark" : "hillLight", k.blob(x, y, R, 18, 0.35, 0.5 + rnd() * 0.5));
    }

    // ---- 2) Occupation du sol : prairies, champs, maquis, forêts ----
    for (const r of all("grass")) k.poly("meadow", W(r));
    for (const r of all("farm")) k.poly("farm", W(r));
    for (const r of all("scrub")) k.poly("scrub", W(r));
    for (const r of all("forest")) { const pts = W(r); k.poly("forest", pts); addPath(woods, pts); }
    for (const r of all("orchard")) {                                    // vergers : arbres en rangées
      const pts = W(r); k.poly("orchardGround", pts);
      for (const [a, b] of hatch(pts, 22, longAxis(pts))) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let t = 8; t < L - 4; t += 20) k.circle("orchardTree", a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L, 6);
      }
      addPath(blocked, pts);
    }
    for (const r of all("vineyard")) {                                   // vignes : rangs serrés
      const pts = W(r); k.poly("vineGround", pts);
      for (const s of hatch(pts, 9, longAxis(pts))) k.line("vine", s, 4);
      addPath(blocked, pts);
    }

    // ---- 3) Réservoirs d'eau ----
    for (const r of all("water")) { const pts = W(r); k.poly("waterEdge", pts); k.poly("water", k.scale(pts, 0.97)); addPath(blocked, pts); }

    // ---- 4) Centrale photovoltaïque (rangées de panneaux) ----
    for (const r of all("solar")) {
      const pts = W(r); k.poly("solarGround", pts);
      for (const s of hatch(pts, 16, 0)) k.line("solar", s, 8);
      addPath(blocked, pts);
    }
    for (const r of all("industrial")) { const pts = W(r); k.poly("lot", pts); addPath(blocked, pts); }

    // ---- 5) Parkings, chemins, routes, circuit de karting ----
    for (const r of all("parking")) { const pts = W(r); k.poly("lot", pts); k.poly("lotEdge", pts); addPath(blocked, pts); }
    for (const r of all("track")) for (const run of runs(W(r))) k.line("dirt", run, 10);
    for (const r of all("service")) for (const run of runs(W(r))) k.line("service", run, 14);
    for (const r of all("road")) for (const run of runs(W(r))) { k.line("roadEdge", run, 20); k.line("road", run, 20); }
    for (const r of all("kart")) for (const run of runs(W(r))) { k.line("kartKerb", run, 22); k.line("kart", run, 22); }

    // ---- 6) Tribunes des virages : gradins colorés aux couleurs des sponsors ----
    all("stand").forEach((r, q) => {
      const pts = W(r);
      k.poly("standBase", pts);
      for (const s of hatch(pts, 7, longAxis(pts))) k.line("seat" + (q % SEATS.length), s, 4);
      const name = (D.standNames || [])[q];
      if (name) { const [cx, cy] = k.center(pts); k.label(cx, cy, 0, name.toUpperCase(), 14, "rgba(255,255,255,0.85)", true); }
      addPath(blocked, pts);
    });

    // ---- 7) Bâtiments : toits de tuiles (maisons) ou toits plats clairs (grands bâtiments du circuit) ----
    for (const r of all("building")) {
      const pts = W(r);
      if (!inside(pts)) continue;
      let area = 0; for (let q = 0; q < pts.length; q++) { const a = pts[q], b = pts[(q + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
      const big = Math.abs(area) / 2 > 6000;                             // > ~460 m²
      k.poly("bSh", k.shift(pts, big ? 9 : 5, big ? 11 : 6));
      k.poly(big ? "roofFlat" : "roof" + Math.floor(rnd() * ROOFS.length), pts);
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    }
    for (const r of all("tower")) {                                      // Torre VIP : la tour du circuit (longue ombre)
      const pts = W(r);
      k.poly("towerSh", k.shift(pts, 40, 52));
      k.poly("tower", pts); k.poly("towerTop", k.scale(pts, 0.7)); k.poly("bEdge", pts);
      const [cx, cy] = k.center(pts);
      k.label(cx, cy - 60, 0, "TORRE VIP", 14, "rgba(255,255,255,0.9)", true);
      addPath(blocked, pts);
    }

    // ---- 8) Arbres : pins parasols dans les forêts, oliviers et caroubiers isolés ailleurs ----
    const ok = (x, y) => !hit.isPointInPath(blocked, x, y) && k.free(x, y, 60) && k.clear(x, y, 8);
    for (let q = 0; q < 16000; q++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1;
      const [bx, by] = k.at(i, sg, E3[i] + 60 + rnd() * 620);
      const x = bx + (rnd() - 0.5) * 40, y = by + (rnd() - 0.5) * 40;
      const wood = hit.isPointInPath(woods, x, y);
      if (!wood && rnd() > 0.12) continue;                              // dense en forêt, clairsemé ailleurs
      if (!ok(x, y)) continue;
      const r = wood ? 9 + rnd() * 8 : 6 + rnd() * 5;
      k.claim(x, y, r * 0.7);
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle((wood ? "pine" : "olive") + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
    }

    k.boards(13, 4);
  }, [
    { n: "hillDark", fill: "rgba(40,30,0,0.10)" },
    { n: "hillLight", fill: "rgba(255,240,190,0.07)" },
    { n: "meadow", fill: "rgba(178,168,92,0.55)" },
    { n: "farm", fill: "#b59d62" },
    { n: "scrub", fill: "#6f7b3e" },
    { n: "forest", fill: "#5d7236" },
    { n: "orchardGround", fill: "#a48f5e" },
    { n: "orchardTree", fill: "#4f6e2e" },
    { n: "vineGround", fill: "#b79a68" },
    { n: "vine", stroke: "#4d7a2c", w: 3.2, cap: "butt" },
    { n: "waterEdge", fill: "#cdbf97" },
    { n: "water", fill: "#3c86a3" },
    { n: "solarGround", fill: "#b8aa86" },
    { n: "solar", stroke: "#1f2f4f", w: 9, cap: "butt" },
    { n: "lot", fill: "#7c7e82" },
    { n: "lotEdge", stroke: "rgba(240,235,220,0.5)", w: 2 },
    { n: "dirt", stroke: "#c9ad7b", w: 9 },
    { n: "service", stroke: "#8a8c90", w: 16 },
    { n: "roadEdge", stroke: "#d8d4c8", w: 30 },
    { n: "road", stroke: "#5b5e63", w: 25 },
    { n: "kartKerb", stroke: "#e9e9e9", w: 34 },
    { n: "kart", stroke: "#3c3e43", w: 29 },
    { n: "standBase", fill: "#bfb8aa" },
    ...SEATS.map((c, q) => ({ n: "seat" + q, stroke: c, w: 3.4, cap: "butt" })),
    { n: "bSh", fill: "rgba(50,35,10,0.25)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "roofFlat", fill: "#e9ecef" },
    { n: "towerSh", fill: "rgba(40,30,10,0.32)" },
    { n: "tower", fill: "#d9dee4" },
    { n: "towerTop", fill: "#8fb3c9" },
    { n: "bEdge", stroke: "rgba(60,45,30,0.55)", w: 1.2 },
    { n: "treeSh", fill: "rgba(40,30,0,0.26)" },
    ...["#3f5f2a", "#4a6b30", "#365526"].map((c, q) => ({ n: "pine" + q, fill: c })),
    ...["#6f8a4a", "#7c9655", "#62803f"].map((c, q) => ({ n: "olive" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.08)" },
    ...["#d62828", "#f2f2f2", "#1f5fae", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
