"use strict";

/* =========================================================
   Circuit : Albert Park (Melbourne, Australie) — Grand Prix d'Australie
   5,278 km, 14 virages, sens horaire, autour du lac d'Albert Park (routes du parc fermées pour la course).
   Tracé réel : relation « Albert Park Circuit » d'OpenStreetMap (routes Aughtie Drive, Albert Road Drive,
   Lakeside Drive...), ajustée en droites et arcs de cercle (écart moyen ~5 m par rapport au tracé réel),
   à l'échelle réelle. Les virages les plus serrés (T1, T3, T6, T13) sont élargis à 25 m de rayon minimum
   pour la largeur de piste du jeu.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Départ : milieu de la voie des stands ; cap réel (nord en haut de l'écran).
   Dans le jeu, la voie des stands est toujours à droite de la piste (en vrai, elle est à gauche).
   Décor : données réelles d'OpenStreetMap (lac et îles, golf, terrains de sport, bâtiments, routes, trams),
   voir js/circuits/australia-data.js.
   ========================================================= */
CIRCUITS.australia = {
  id: "australia",
  name: "Melbourne (Albert Park)",
  length: "5,28 km",
  heading: 225.26,
  segments: [
    ["S", "pit", 410.00], ["A", "a1", 1021.2, -2.24], ["A", "a2", 702.6, 3.42], ["A", "a3", 1272.1, 0.90],
    ["S", "s1", 8.01], ["A", "T1", 25.0, 58.34], ["S", "s2", 0.96], ["A", "a4", 67.9, 10.12],
    ["A", "a5", 183.2, -10.01], ["A", "a6", 114.3, -21.05], ["A", "a7", 200.8, -6.85], ["A", "a8", 91.7, -21.24],
    ["A", "a9", 157.0, -13.14], ["S", "d1", 102.00], ["A", "d2", 817.9, 5.46], ["S", "d3", 36.00],
    ["A", "d4", 945.7, 3.03], ["S", "d5", 44.00], ["A", "d6", 626.8, 10.24], ["S", "d7", 82.00],
    ["A", "a10", 166.1, 6.21], ["S", "s3", 0.97], ["A", "T3", 25.0, 98.73], ["S", "s4", 1.14],
    ["A", "a11", 353.7, 2.92], ["A", "a12", 169.4, -5.41], ["A", "a13", 197.8, 6.95], ["A", "a14", 398.8, -4.88],
    ["A", "a15", 53.9, -17.02], ["A", "a16", 30.2, -34.15], ["A", "a17", 50.7, -24.84], ["A", "a18", 598.1, -4.41],
    ["S", "s5", 94.00], ["A", "a19", 555.5, 3.30], ["A", "a20", 39.1, 26.37], ["A", "a21", 45.2, 15.21],
    ["A", "a22", 117.2, 13.69], ["S", "s6", 114.00], ["A", "a23", 226.5, 17.71], ["A", "a24", 104.4, -8.78],
    ["A", "a25", 411.3, 5.29], ["A", "a26", 688.3, -8.32], ["A", "a27", 703.2, -2.77], ["S", "s7", 2.77],
    ["A", "T6", 25.0, 82.25], ["A", "a28", 264.1, -8.25], ["A", "a29", 109.8, -34.45], ["A", "a30", 405.4, -5.09],
    ["A", "a31", 193.8, 77.47], ["S", "s8", 116.00], ["A", "a32", 243.7, 29.16], ["S", "s9", 36.00],
    ["A", "a33", 672.1, 3.58], ["S", "s10", 46.00], ["A", "a34", 777.6, -7.81], ["A", "a35", 287.8, -19.91],
    ["S", "s11", 20.00], ["A", "a36", 293.8, -11.70], ["A", "a37", 389.5, -23.83], ["A", "a38", 271.9, -7.17],
    ["S", "s12", 40.00], ["A", "a39", 1461.9, -2.12], ["A", "a40", 1448.1, 2.14], ["A", "a41", 65.6, -17.48],
    ["A", "a42", 44.3, -25.88], ["A", "a43", 172.7, -7.96], ["S", "s13", 62.00], ["A", "a44", 87.0, 9.22],
    ["A", "a45", 30.6, 33.69], ["A", "a46", 90.6, 8.86], ["A", "a47", 2340.6, -4.11], ["A", "a48", 461.4, 7.95],
    ["A", "a49", 279.4, 11.48], ["A", "a50", 182.8, 8.78], ["S", "s14", 18.00], ["A", "a51", 301.7, 7.22],
    ["S", "d8", 292.44], ["A", "a52", 25.0, 91.89], ["S", "s15", 142.87], ["A", "a53", 457.2, -5.01],
    ["A", "a54", 300.2, 5.34], ["A", "a55", 65.4, 64.79], ["A", "a56", 130.9, 10.51], ["S", "s16", 102.00],
    ["A", "a57", 512.8, -4.92], ["S", "s17", 20.04], ["A", "a58", 25.0, -106.96], ["S", "s18", 13.75],
    ["A", "a59", 1351.8, 2.63], ["A", "T14", 64.1, 48.27], ["A", "a60", 57.1, 30.10], ["A", "a61", 94.7, 14.52],
    ["S", "end", 252.00]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.67],
  // zones DRS : ligne des stands + les 2 plus longues portions droites
  drsStraights: ["pit", "end", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "d2", "d4", "d6", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48", "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Aughtie Drive" },
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "T3", "T6", "T14"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 56, building: -520 },
  halfWidth: 40,                 // routes du parc : piste un peu plus étroite que sur un circuit permanent
  runoff: 0.55,                  // dégagements réduits (murs et grillages assez proches)
  chunkReach: 450,               // le décor (lac, parc, quartiers) est dessiné plus loin autour de la piste

  // parc d'Albert Park : pelouses vertes, gravier clair, arbres dans le décor ci-dessous
  theme: {
    ground: "#4f8a3a", bg: "#4a8236", gravel: "#cbbf98", pitBuilding: "#e6e9ec",
    trees: ["#2f6b3a", "#3b7d45", "#4a8f52"], treeDensity: 0
  }
};

/* =========================================================
   Décor : les vraies formes d'OpenStreetMap (AUSTRALIA_DATA), placées par rapport au départ de la piste,
   + les grands arbres du parc (ormes, eucalyptus) là où il n'y a ni eau, ni bâtiment, ni terrain.
   ========================================================= */
(function () {
  const D = typeof AUSTRALIA_DATA !== "undefined" ? AUSTRALIA_DATA : null;
  // fond lointain (zones que le jeu ne pré-dessine pas, loin de la piste) : golf, lac et îles, nom du lac
  let far = null;
  CIRCUITS.australia.worldBase = (g) => {
    if (!far) return;
    g.fillStyle = "#5c9a45"; g.fill(far.golf);
    g.fillStyle = "#2e7fa6"; g.fill(far.lake);
    g.fillStyle = "#4f8a3a"; g.fill(far.islands);
    if (far.label) { g.font = "bold 34px Arial"; g.textAlign = "center"; g.fillStyle = "rgba(255,255,255,0.3)"; g.fillText("ALBERT PARK LAKE", far.label[0], far.label[1]); }
  };
  const ROOFS = ["#a5543a", "#b8644a", "#8f8a85", "#6f6a66", "#c9c3b8", "#9a4b36"];
  DecorKit.attach(CIRCUITS.australia, 1953, (k) => {
    if (!D) return;
    const N = track.N, E3 = track.e3, rnd = k.rnd;
    const x0 = track.x[0], y0 = track.y[0];
    const W = (arr) => { const out = []; for (let i = 0; i < arr.length; i += 2) out.push([x0 + arr[i] * PX_PER_M, y0 + arr[i + 1] * PX_PER_M]); return out; };
    const hit = document.createElement("canvas").getContext("2d");
    const blocked = new Path2D(), water = new Path2D();
    far = { golf: new Path2D(), lake: new Path2D(), islands: new Path2D(), label: null };
    // élément entièrement dans la zone dessinée par le jeu (sinon il serait coupé net au bord d'un morceau)
    const inside = (pts) => pts.every(([x, y]) => k.reachable(x, y, 3));
    // polyligne coupée en morceaux qui restent dans la zone dessinée
    const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (k.reachable(p[0], p[1], 20)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
    const addPath = (p, pts) => { pts.forEach(([x, y], q) => (q ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };

    // ---- lac d'Albert Park et ses îles ----
    for (const r of D.lake.outer) { const pts = W(r); k.poly("lakeShore", pts); k.poly("lake", pts); addPath(water, pts); addPath(far.lake, pts); }
    for (const r of D.lake.inner) { const pts = W(r); k.poly("island", pts); addPath(water, pts); addPath(far.islands, pts); }
    if (D.lake.outer[0]) {
      const c = k.center(W(D.lake.outer[0]));
      far.label = [c[0], c[1] + 12];                         // dessiné avec le fond lointain (le centre du lac est loin de la piste)
      k.label(c[0], c[1], 0, "ALBERT PARK LAKE", 34, "rgba(255,255,255,0.3)");   // ... et dans les morceaux qui le recouvrent
    }

    // ---- surfaces : pelouses, golf, terrains, pistes d'athlétisme, bois ----
    for (const r of D.grass) k.poly("lawn", W(r));
    for (const r of D.forest) k.poly("wood", W(r));
    for (const r of D.golf) { const pts = W(r); k.poly("golf", pts); addPath(far.golf, pts); }
    for (const r of D.fairway) { const pts = W(r); if (!inside(pts)) continue; k.poly("fairway", pts); addPath(blocked, pts); }
    for (const r of D.green) { const pts = W(r); if (!inside(pts)) continue; k.poly("green", pts); addPath(blocked, pts); }
    for (const r of D.bunker) { const pts = W(r); if (!inside(pts)) continue; k.poly("bunker", pts); addPath(blocked, pts); }
    for (const r of D.pitch) { const pts = W(r); if (!inside(pts)) continue; k.poly("pitch", pts); k.poly("pitchLine", pts); addPath(blocked, pts); }
    for (const r of D.track) { const pts = W(r); if (!inside(pts)) continue; k.poly("athletics", pts); addPath(blocked, pts); }
    for (const r of D.sports) k.poly("sportsGround", W(r));

    // ---- routes et trams autour du parc ----
    for (const rd of D.roads) for (const run of runs(W(rd.p))) k.line("road" + (rd.w >= 13 ? "M" : "S"), run, 30);
    for (const t of D.trams) for (const run of runs(W(t))) k.line("tram", run, 8);

    // ---- bâtiments (maisons aux toits de tuiles ou de tôle, grands bâtiments clairs) ----
    for (const r of D.building) {
      const pts = W(r);
      if (!inside(pts)) continue;
      k.poly("bSh", k.shift(pts, 4, 5));
      k.poly("roof" + Math.floor(rnd() * ROOFS.length), pts);
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    }
    for (const r of D.big) {
      const pts = W(r);
      if (!inside(pts)) continue;
      k.poly("bShBig", k.shift(pts, 9, 11));
      k.poly("bigRoof", pts);
      k.poly("bEdge", pts);
      addPath(blocked, pts);
    }

    // ---- grands arbres du parc ----
    const ok = (x, y) => !hit.isPointInPath(water, x, y, "evenodd") && !hit.isPointInPath(blocked, x, y) && k.free(x, y, 70) && k.clear(x, y, 8);
    for (let q = 0; q < 14000; q++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1;
      const [bx, by] = k.at(i, sg, E3[i] + 70 + rnd() * 600);
      const x = bx + (rnd() - 0.5) * 40, y = by + (rnd() - 0.5) * 40;
      if (!ok(x, y)) continue;
      const r = 9 + rnd() * 9;
      k.claim(x, y, r * 0.7);
      k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
      k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
      if (rnd() < 0.6) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
    }

    k.boards(13, 4);
  }, [
    { n: "lawn", fill: "rgba(120,175,80,0.35)" },
    { n: "golf", fill: "#5c9a45" },
    { n: "fairway", fill: "#7bb85a" },
    { n: "green", fill: "#8fd06a" },
    { n: "bunker", fill: "#e4d6a4" },
    { n: "wood", fill: "#2f6b2f" },
    { n: "sportsGround", fill: "rgba(150,190,110,0.5)" },
    { n: "pitch", fill: "#6fae4f" },
    { n: "pitchLine", stroke: "rgba(255,255,255,0.65)", w: 1.6 },
    { n: "athletics", fill: "#b8573f" },
    { n: "roadM", stroke: "#5b5f65", w: 40 },
    { n: "roadS", stroke: "#666a70", w: 28 },
    { n: "tram", stroke: "#3a3d42", w: 5 },
    { n: "lakeShore", stroke: "#cfc6a2", w: 10 },
    { n: "lake", fill: "#2e7fa6" },
    { n: "island", fill: "#4f8a3a", stroke: "#cfc6a2", w: 4 },
    { n: "bSh", fill: "rgba(0,0,0,0.22)" },
    { n: "bShBig", fill: "rgba(0,0,0,0.25)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "bigRoof", fill: "#e8e9ea" },
    { n: "bEdge", stroke: "rgba(40,30,25,0.5)", w: 1 },
    { n: "treeSh", fill: "rgba(0,0,0,0.24)" },
    ...["#2b5e2a", "#376c31", "#447a37"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#1f3f8f", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
