"use strict";

/* =========================================================
   Circuit : Hungaroring (Mogyoród, près de Budapest, Hongrie) — Grand Prix de Hongrie
   4,381 km, 14 virages, sens horaire, dans une cuvette entourée de collines : tracé sinueux, peu de lignes droites.
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~3 m par rapport au tracé réel), à l'échelle réelle. Les virages les plus serrés sont élargis
   à 29 m de rayon minimum pour la largeur de piste du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la voie des stands ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (bois, pelouses, parkings, bâtiments, routes, autoroute M3),
   voir js/circuits/hungary-data.js, complétées par la campagne hongroise en été (tournesols, blé, collines).
   ========================================================= */
CIRCUITS.hungary = {
  id: "hungary",
  name: "Hungaroring",
  length: "4,38 km",
  heading: 218.28,
  segments: [
    ["S", "pit", 328.59], ["A", "T1", 29.0, 135.81], ["S", "s1", 1.64], ["A", "a1", 189.2, 9.08],
    ["S", "s2", 28.00], ["A", "a2", 243.1, 35.82], ["S", "s3", 188.00], ["A", "a3", 103.4, -11.08],
    ["A", "T2", 47.0, -51.25], ["A", "a4", 54.1, -25.40], ["A", "a5", 43.5, -28.98], ["A", "a6", 59.5, -40.45],
    ["A", "a7", 1482.8, -2.16], ["A", "a8", 658.6, 2.96], ["A", "a9", 78.9, 17.43], ["A", "a10", 48.6, 28.27],
    ["A", "a11", 145.0, 8.69], ["S", "d1", 314.00], ["A", "a12", 336.1, 16.36], ["A", "a13", 84.2, -9.53],
    ["A", "T4", 38.6, -38.60], ["A", "a14", 91.9, -11.22], ["S", "s4", 132.00], ["A", "a15", 127.8, 11.66],
    ["A", "a16", 59.3, 121.67], ["A", "a17", 322.8, 20.23], ["S", "s5", 117.86], ["A", "a18", 29.0, 78.10],
    ["S", "s6", 8.15], ["A", "a19", 29.0, -38.93], ["S", "s7", 0.62], ["A", "a20", 67.8, -11.83],
    ["S", "s8", 116.00], ["A", "a21", 97.9, -11.70], ["A", "a22", 41.9, -51.95], ["A", "a23", 184.0, -6.85],
    ["A", "a24", 822.2, 3.21], ["A", "a25", 64.3, 26.73], ["A", "a26", 46.3, 54.43], ["A", "a27", 135.0, 9.34],
    ["S", "s9", 104.00], ["A", "a28", 176.8, -10.37], ["A", "a29", 94.0, -29.24], ["A", "a30", 963.0, -4.05],
    ["A", "a31", 623.3, 3.49], ["A", "a32", 67.9, 60.76], ["A", "a33", 144.8, 11.87], ["S", "d2", 332.87],
    ["A", "a34", 29.0, 94.73], ["S", "s10", 100.07], ["A", "a35", 182.1, -8.81], ["S", "s11", 42.00],
    ["A", "a36", 65.6, -13.98], ["A", "a37", 41.1, -75.24], ["A", "a38", 36.3, -34.72], ["A", "a39", 45.2, -35.50],
    ["A", "a40", 42.2, -16.31], ["A", "a41", 327.2, -5.60], ["S", "s12", 66.00], ["A", "a42", 429.4, 4.54],
    ["A", "T14", 61.5, 128.52], ["A", "a43", 68.9, 41.55], ["A", "a44", 188.9, 8.49], ["S", "end", 434.00]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.67],
  // zones DRS : ligne des stands + les 2 plus longues portions droites
  drsStraights: ["pit", "end", "d1", "d2"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Célegyenes" },
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "T2", "T4", "T14"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },
  halfWidth: 44,                 // piste un peu plus étroite que la valeur par défaut
  runoff: 0.7,                   // dégagements en gravier et en herbe
  chunkReach: 420,               // le décor (collines, champs) est dessiné plus loin autour de la piste

  // été hongrois : herbe un peu jaunie, gravier clair
  theme: {
    ground: "#6c9240", bg: "#66893b", gravel: "#d2c393", pitBuilding: "#e6e8eb",
    trees: ["#3c6b2c", "#477a33", "#55873b"], treeDensity: 0,
    dustGround: "160,150,90"
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (HUNGARY_DATA), placées par rapport au départ de la piste,
   + la campagne autour : champs de tournesols et de blé, collines herbeuses jaunies, bosquets.
   ========================================================= */
(function () {
  const D = typeof HUNGARY_DATA !== "undefined" ? HUNGARY_DATA : null;
  const ROOFS = ["#b4523d", "#c2654a", "#9a4434", "#8d939a", "#d8d3c8"];
  const FIELDS = ["sunflower", "wheat", "wheat2", "plough", "meadow"];
  DecorKit.attach(CIRCUITS.hungary, 1986, (k) => {
    const N = track.N, rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const wood = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const inside = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };

    // ---- 1) Collines : la cuvette du Hungaroring (ombres et crêtes, herbe jaunie sur les pentes) ----
    for (let q = 0; q < 450; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 160 + rnd() * 380;
      if (!k.reachable(x, y, R * 1.3)) continue;
      const r = rnd();
      k.poly(r < 0.45 ? "hillDark" : r < 0.8 ? "hillLight" : "dryGrass", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }

    // ---- 2) Données réelles ----
    if (D) {
      for (const r of D.grass) k.poly("lawn", W(r));
      for (const r of D.farm) { const pts = W(r); if (!inside(pts)) continue; k.poly("wheat", pts); addPath(blocked, pts); }
      for (const r of D.wood) { const pts = W(r); k.poly("woodFloor", pts); addPath(wood, pts); }
      for (const r of D.water) { const pts = W(r); k.poly("pondEdge", pts); k.poly("pond", pts); addPath(blocked, pts); }
      for (const rd of D.roads) for (const run of runs(W(rd, 1))) {
        k.line(rd[0] >= 14 ? "motorway" : rd[0] >= 9 ? "roadM" : "roadS", run, 40);
        for (const p of run) k.claim(p[0], p[1], rd[0] >= 14 ? 40 : 18);
      }
      for (const r of D.parking) {                                     // parkings (avec voitures garées)
        const pts = W(r); if (!inside(pts)) continue;
        k.poly("lot", pts); addPath(blocked, pts);
        const pp = new Path2D(); addPath(pp, pts);
        const c = k.center(pts), Rr = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        for (let q = 0; q < Rr * 0.8; q++) {
          const x = c[0] + (rnd() - 0.5) * 2 * Rr, y = c[1] + (rnd() - 0.5) * 2 * Rr;
          if (hit.isPointInPath(pp, x, y)) k.poly("car" + Math.floor(rnd() * 5), k.oRect(x, y, 0.62, 9, 4.5));
        }
      }
      for (const r of D.building) { const pts = W(r); if (!inside(pts)) continue; k.poly("bSh", k.shift(pts, 4, 5)); k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts); k.poly("bEdge", pts); addPath(blocked, pts); }
      for (const r of D.big) { const pts = W(r); if (!inside(pts)) continue; k.poly("bShBig", k.shift(pts, 9, 11)); k.poly("bigRoof", pts); k.poly("bEdge", pts); addPath(blocked, pts); }
    }
    const isBlocked = (x, y) => hit.isPointInPath(blocked, x, y) || hit.isPointInPath(wood, x, y);

    // ---- 3) Campagne autour : champs de tournesols, de blé, labours, prés (hors de la boucle du circuit) ----
    const fa = 0.4, cw = 240, ch = 170, ux = Math.cos(fa), uy = Math.sin(fa);
    for (let u = -track.W; u < track.W * 2; u += cw) {
      for (let v = -track.H; v < track.H * 2; v += ch) {
        const cx = u * ux - v * uy + (rnd() - 0.5) * 30, cy = u * uy + v * ux + (rnd() - 0.5) * 30;
        if (!k.inWorld(cx, cy, -100) || k.inside(cx, cy) || isBlocked(cx, cy) || !k.free(cx, cy, 150) || !k.clear(cx, cy, 50)) continue;
        const pts = k.oRect(cx, cy, fa, cw - 12 - rnd() * 30, ch - 12 - rnd() * 30);
        if (!pts.every((p) => k.reachable(p[0], p[1], 4) && !isBlocked(p[0], p[1]))) continue;
        const kind = FIELDS[Math.floor(rnd() * FIELDS.length)];
        k.poly(kind, pts); k.poly("hedge", pts);
        if (kind === "sunflower") {                                     // rangées de fleurs jaunes
          for (let s = -ch / 2 + 8; s < ch / 2 - 8; s += 8) for (let t = -cw / 2 + 10; t < cw / 2 - 10; t += 8) {
            if (rnd() < 0.15) continue;
            k.circle("sunHead", cx + ux * t - uy * s, cy + uy * t + ux * s, 2.2);
          }
        } else if (kind !== "meadow") {                                 // sillons
          for (let s = -ch / 2 + 6; s < ch / 2; s += 8) k.line("rows", [[cx - ux * cw * 0.45 - uy * s, cy - uy * cw * 0.45 + ux * s], [cx + ux * cw * 0.45 - uy * s, cy + uy * cw * 0.45 + ux * s]], 4);
        }
        k.claim(cx, cy, Math.min(cw, ch) * 0.45);
      }
    }

    // ---- 4) Arbres : bois réels bien remplis, bosquets et arbres isolés ailleurs ----
    const STEP = 18;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const inWood = hit.isPointInPath(wood, x, y);
        if (!inWood && rnd() > 0.03) continue;
        if (hit.isPointInPath(blocked, x, y) || !k.free(x, y, 70)) continue;
        const r = 8 + rnd() * 8;
        if (!k.clear(x, y, r * 0.8)) continue;
        k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
        k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
        if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      }
    }
    void N;
    k.boards(13, 4);
  }, [
    { n: "hillDark", fill: "rgba(20,35,5,0.10)" },
    { n: "hillLight", fill: "rgba(240,255,190,0.06)" },
    { n: "dryGrass", fill: "rgba(200,180,90,0.16)" },
    { n: "lawn", fill: "rgba(120,170,70,0.35)" },
    { n: "sunflower", fill: "#5f7f2e" },
    { n: "sunHead", fill: "#f2c11d" },
    { n: "wheat", fill: "#d6bd62" },
    { n: "wheat2", fill: "#c9ae52" },
    { n: "plough", fill: "#9a7a4e" },
    { n: "meadow", fill: "#7fa24a" },
    { n: "rows", stroke: "rgba(60,45,20,0.16)", w: 2.2, cap: "butt" },
    { n: "hedge", stroke: "#4c6e2b", w: 3 },
    { n: "woodFloor", fill: "#3e6e2e" },
    { n: "pondEdge", stroke: "#b9ad84", w: 6 },
    { n: "pond", fill: "#3f86a8" },
    { n: "roadS", stroke: "#6b6e73", w: 20 },
    { n: "roadM", stroke: "#5e6267", w: 32 },
    { n: "motorway", stroke: "#54585d", w: 58 },
    { n: "lot", fill: "#7a7c80" },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "bigRoof", fill: "#e6e8ea" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.5)", w: 1 },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#355f28", "#41702f", "#4d7d36"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#2c8a3c", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
