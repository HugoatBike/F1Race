"use strict";

/* =========================================================
   Circuit : Gilles-Villeneuve (île Notre-Dame, Montréal, Canada) — Grand Prix du Canada
   4,361 km, 14 virages, sens horaire, sur une île du Saint-Laurent : murs tout proches, longues lignes droites,
   chicanes, l'Épingle et la chicane finale au pied du « Mur des Champions ».
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap, ajustée en droites et arcs de cercle
   (écart moyen ~3 m par rapport au tracé réel), à l'échelle réelle. L'Épingle et deux virages sont élargis
   à 21 m de rayon minimum pour la largeur de piste du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Départ : milieu de la voie des stands ; cap réel (nord en haut de l'écran).
   Décor : données réelles d'OpenStreetMap (îles, fleuve, Bassin olympique, lacs, bois, jardins, plages,
   bâtiments, ponts, routes), voir js/circuits/canada-data.js.
   ========================================================= */
CIRCUITS.canada = {
  id: "canada",
  name: "Montréal (Gilles-Villeneuve)",
  length: "4,36 km",
  heading: 78.09,
  segments: [
    ["S", "pit", 80.00], ["A", "a1", 317.9, 14.06], ["A", "a2", 675.5, 6.45], ["A", "a3", 1113.0, -2.78],
    ["A", "a4", 60.7, -13.21], ["A", "a5", 27.8, -45.39], ["A", "a6", 61.4, -13.06], ["A", "a7", 426.1, 2.69],
    ["A", "a8", 49.1, 16.32], ["A", "Senna", 27.6, 70.58], ["A", "a9", 36.8, 59.20], ["A", "a10", 74.1, 18.57],
    ["A", "a11", 389.8, 7.35], ["S", "s1", 34.00], ["A", "a12", 207.0, 19.93], ["S", "s2", 54.00],
    ["A", "a13", 845.0, 5.97], ["A", "a14", 54.3, 12.67], ["A", "a15", 27.2, 37.86], ["A", "a16", 58.1, 11.84],
    ["A", "a17", 298.1, -3.08], ["A", "a18", 48.1, -21.45], ["A", "a19", 34.3, -23.38], ["A", "a20", 111.8, -9.23],
    ["A", "a21", 1491.5, 2.84], ["A", "a22", 643.3, -2.67], ["A", "a23", 94.3, -17.02], ["A", "a24", 564.4, 2.23],
    ["A", "a25", 104.3, 32.97], ["A", "a26", 166.7, 21.31], ["A", "a27", 1468.2, 2.26], ["S", "s3", 66.00],
    ["A", "a28", 104.7, -9.85], ["A", "a29", 33.9, -37.18], ["A", "a30", 27.1, -33.78], ["A", "a31", 44.2, -23.31],
    ["S", "s4", 12.00], ["A", "a32", 47.0, 46.32], ["A", "a33", 85.7, 37.42], ["A", "a34", 294.3, 14.41],
    ["S", "d1", 132.00], ["A", "d2", 669.3, 9.59], ["S", "d3", 48.00], ["A", "d4", 669.7, 11.98],
    ["A", "d5", 1462.7, -2.19], ["S", "d6", 34.00], ["A", "a35", 85.4, 8.05], ["S", "s5", 1.96],
    ["A", "a36", 21.0, 62.76], ["S", "s6", 5.42], ["A", "a37", 107.0, -7.50], ["A", "a38", 46.8, -34.29],
    ["A", "a39", 85.1, -24.25], ["A", "a40", 1140.3, -11.56], ["A", "a41", 701.5, 2.29], ["A", "a42", 335.8, -5.80],
    ["S", "s7", 26.00], ["A", "a43", 584.5, -8.43], ["A", "a44", 229.4, -9.49], ["S", "s8", 100.52],
    ["A", "L'Épingle", 21.0, 182.42], ["S", "s9", 4.52], ["A", "a45", 289.8, 9.49], ["A", "a46", 150.3, -24.40],
    ["S", "s10", 68.00], ["A", "a47", 398.2, 6.33], ["S", "s11", 228.00], ["A", "a48", 185.3, 9.28],
    ["S", "d7", 134.00], ["A", "d8", 1487.2, -2.39], ["S", "d9", 452.00], ["A", "a49", 140.5, 7.34],
    ["S", "s12", 2.85], ["A", "a50", 21.0, 51.10], ["S", "s13", 0.65], ["A", "a51", 66.7, 6.88],
    ["A", "a52", 47.5, -12.05], ["A", "Mur des Champions", 22.3, -35.97], ["A", "a53", 46.3, -14.84], ["A", "a54", 1464.1, -2.19],
    ["S", "end", 288.00]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.67],
  // zones DRS : ligne des stands, ligne droite du Casino (après l'Épingle), ligne droite entre les virages 7 et 8
  drsStraights: ["pit", "end", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "d2", "d4", "d5", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48", "d8", "a49", "a50", "a51", "a52", "a53", "a54"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Ligne des puits" },
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["Senna", "L'Épingle", "Mur des Champions"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },
  halfWidth: 38,                 // piste étroite d'un circuit semi-urbain
  runoff: 0.4,                   // murs tout proches de la piste
  chunkReach: 450,               // le décor (fleuve, bassin, parc) est dessiné plus loin autour de la piste

  // parc des îles : pelouses vertes, murs de béton clairs, arbres dans le décor ci-dessous
  theme: {
    ground: "#4d8a3b", bg: "#2a6f95", gravel: "#c6bb98", wall: "#d9dde2", pitBuilding: "#e5e8eb",
    trees: ["#2f6b3a", "#3b7d45", "#4a8f52"], treeDensity: 0
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (CANADA_DATA), placées par rapport au départ de la piste.
   Le fleuve Saint-Laurent = tout ce qui n'est pas sur l'île Notre-Dame ou l'île Sainte-Hélène.
   ========================================================= */
(function () {
  const D = typeof CANADA_DATA !== "undefined" ? CANADA_DATA : null;
  const ROOFS = ["#d6d9dd", "#c2c7cc", "#b5524a", "#e8e2d4", "#8d939a"];
  const FLOWERS = ["#e74c3c", "#f1c40f", "#9b59b6", "#ff7eb6", "#ffffff"];
  let far = null;
  // fond lointain (loin de la piste, zones non pré-dessinées) : le fleuve et les îles
  CIRCUITS.canada.worldBase = (g) => {
    if (!far) return;
    g.fillStyle = "#2a6f95"; g.fill(far.river, "evenodd");
  };
  DecorKit.attach(CIRCUITS.canada, 1978, (k) => {
    if (!D) return;
    const N = track.N, E3 = track.e3, rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr, from) => { const out = []; for (let i = from || 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const water = new Path2D(), land = new Path2D(), wood = new Path2D(), blocked = new Path2D();
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
    const inside = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3));
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };

    // ---- 1) Le fleuve : un grand rectangle "troué" par les îles (règle pair-impair) ----
    const big = [[-20000, -20000], [track.W + 20000, -20000], [track.W + 20000, track.H + 20000], [-20000, track.H + 20000]];
    far = { river: new Path2D() };
    addPath(far.river, big);
    k.poly("river", big);
    for (const r of D.land) {
      const pts = W(r);
      k.poly("river", pts); k.poly("shore", pts);
      addPath(far.river, pts); addPath(land, pts);
    }
    for (let q = 0; q < 1200; q++) {                                  // vaguelettes sur le fleuve
      const x = rnd() * track.W, y = rnd() * track.H;
      if (hit.isPointInPath(land, x, y) || !k.reachable(x, y, 8)) continue;
      k.line("wave", [[x - 7, y], [x, y - 2.5], [x + 7, y]], 4);
    }

    // ---- 2) Surfaces de l'île : pelouses, jardins fleuris, plages, bois, terrains ----
    for (const r of D.grass) k.poly("lawn", W(r));
    for (const r of D.beach) { const pts = W(r); k.poly("beach", pts); addPath(blocked, pts); }
    for (const r of D.wood) { const pts = W(r); k.poly("woodFloor", pts); addPath(wood, pts); }
    for (const r of D.garden) {
      const pts = W(r);
      k.poly("garden", pts);
      const c = k.center(pts), R = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      const gp = new Path2D(); addPath(gp, pts);
      for (let f = 0; f < R * 0.6; f++) {                                // massifs de fleurs (Jardins des Floralies)
        const x = c[0] + (rnd() - 0.5) * 2 * R, y = c[1] + (rnd() - 0.5) * 2 * R;
        if (hit.isPointInPath(gp, x, y)) k.circle("flower" + Math.floor(rnd() * FLOWERS.length), x, y, 2 + rnd() * 2.5);
      }
    }
    for (const r of D.pitch) { const pts = W(r); if (!inside(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }

    // ---- 3) Plans d'eau : Bassin olympique, Lac des régates, étangs ----
    for (const r of D.water) { const pts = W(r); k.poly("basinEdge", pts); k.poly("basin", pts); addPath(water, pts); }
    for (const [lx, ly, name] of D.labels) {
      const [[x, y]] = W([lx, ly]);
      if (k.reachable(x, y, 20)) k.label(x, y, 0, name, 20, "rgba(255,255,255,0.45)");
    }

    // ---- 4) Routes, ponts et bâtiments ----
    for (const rd of D.roads) for (const run of runs(W(rd, 1))) k.line(rd[0] >= 12 ? "roadM" : rd[0] >= 8 ? "roadS" : "path", run, 30);
    for (const r of D.bridge) { const pts = W(r); if (!inside(pts)) continue; k.poly("bridgeSh", k.shift(pts, 5, 6)); k.poly("bridge", pts); k.poly("bridgeEdge", pts); }
    for (const r of D.building) { const pts = W(r); if (!inside(pts)) continue; k.poly("bSh", k.shift(pts, 4, 5)); k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts); k.poly("bEdge", pts); addPath(blocked, pts); }
    for (const r of D.big) { const pts = W(r); if (!inside(pts)) continue; k.poly("bShBig", k.shift(pts, 9, 11)); k.poly("bigRoof", pts); k.poly("bEdge", pts); addPath(blocked, pts); }

    // ---- 5) Arbres : bois réels bien remplis, bosquets ailleurs sur l'île ----
    const STEP = 18;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        if (!hit.isPointInPath(land, x, y) || hit.isPointInPath(water, x, y) || hit.isPointInPath(blocked, x, y)) continue;
        const inWood = hit.isPointInPath(wood, x, y);
        if (!inWood && rnd() > 0.06) continue;
        if (!k.free(x, y, 60)) continue;
        const r = 8 + rnd() * 8;
        if (!k.clear(x, y, r * 0.8)) continue;
        k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
        k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
        if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      }
    }

    // ---- 6) « Bienvenue au Québec » sur le Mur des Champions (sortie de la chicane finale) ----
    const wc = k.corner("Mur des Champions");
    if (wc) {
      const i = (wc.i + 8) % N, sg = -wc.turn, o = E3[i] + 10;
      const [wx, wy] = k.at(i, sg, o);
      k.label(wx, wy, Math.atan2(track.ty[i], track.tx[i]), "BIENVENUE AU QUÉBEC", 13, "rgba(255,255,255,0.95)", true);
    }

    k.boards(13, 4);
  }, [
    { n: "river", fill: "#2a6f95", rule: "evenodd" },
    { n: "wave", stroke: "rgba(255,255,255,0.18)", w: 1.2 },
    { n: "shore", stroke: "#bfb49a", w: 6 },
    { n: "lawn", fill: "rgba(120,175,80,0.35)" },
    { n: "woodFloor", fill: "#356e33" },
    { n: "beach", fill: "#e6d6a6" },
    { n: "garden", fill: "#5f9a48" },
    ...FLOWERS.map((c, q) => ({ n: "flower" + q, fill: c })),
    { n: "pitch", fill: "#6fae4f" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.65)", w: 1.6 },
    { n: "basinEdge", stroke: "#cfc6a8", w: 6 },
    { n: "basin", fill: "#2f7aa3" },
    { n: "path", stroke: "#b9b3a2", w: 10 },
    { n: "roadS", stroke: "#666a70", w: 26 },
    { n: "roadM", stroke: "#5b5f65", w: 40 },
    { n: "bridgeSh", fill: "rgba(0,0,0,0.3)" },
    { n: "bridge", fill: "#9da2a8" },
    { n: "bridgeEdge", stroke: "#6d7278", w: 2 },
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "bigRoof", fill: "#e6e8ea" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.5)", w: 1 },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#2b5e2a", "#376c31", "#447a37"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#1f3f8f", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
