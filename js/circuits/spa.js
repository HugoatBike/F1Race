"use strict";

/* =========================================================
   Circuit : Spa-Francorchamps (Belgique)
   7,004 km, 19 virages, sens horaire. Tracé relevé sur le plan officiel du circuit puis ajusté en
   droites et arcs de cercle (écart moyen < 3 m par rapport au plan), mis à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), en direction de La Source,
   avec un cap initial (heading) qui reproduit l'orientation du plan : le circuit s'affiche comme sur la carte.
   Le moteur n'a pas de dénivelé : la compression d'Eau Rouge et la montée du Raidillon ne sont pas rendues.
   ========================================================= */
CIRCUITS.spa = {
  id: "spa",
  name: "Spa-Francorchamps",
  length: "7,00 km",
  heading: 135.30,                // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  segments: [
    ["S", "pit", 218.68],
    ["A", "a1", 84.8, 30.72],
    ["A", "a2", 39.2, 36.84],
    ["A", "La Source", 39.1, 32.29],
    ["A", "a3", 39.5, 40.78],
    ["A", "a4", 654.7, 30.79],
    ["A", "a5", 1253.8, -9.38],
    ["A", "a6", 362.2, -10.25],
    ["A", "Eau Rouge", 168.9, 47.16],
    ["A", "a7", 249.2, -12.53],
    ["A", "a8", 331.5, -16.11],
    ["A", "a9", 1012.1, 14.13],
    ["A", "a10", 1510.6, 6.45],
    ["S", "kemmel", 598.43],
    ["A", "a11", 122.6, 30.02],
    ["A", "Les Combes", 95.8, 29.27],
    ["A", "a12", 97.5, -22.15],
    ["A", "a13", 80.7, -37.49],
    ["A", "a14", 573.9, 5.09],
    ["A", "Malmedy", 84.3, 61.51],
    ["A", "a15", 2373.8, 3.78],
    ["A", "a16", 2997.1, 2.05],
    ["A", "a17", 88.1, 29.85],
    ["A", "Bruxelles", 48.6, 58.74],
    ["A", "a18", 41.9, 53.98],
    ["A", "a19", 83.9, 37.21],
    ["S", "s1", 87.94],
    ["A", "a20", 77.3, -39.64],
    ["A", "a21", 80.1, -35.24],
    ["A", "a22", 1884.9, 11.84],
    ["A", "a23", 241.3, -18.85],
    ["A", "a24", 95.9, -47.50],
    ["A", "Pouhon", 203.4, -46.37],
    ["A", "a25", 151.8, -43.58],
    ["A", "a26", 2131.3, 8.18],
    ["A", "a27", 91.2, 30.35],
    ["A", "Les Fagnes", 66.8, 49.28],
    ["A", "a28", 454.1, 6.66],
    ["A", "a29", 100.8, -28.06],
    ["A", "a30", 69.2, -42.57],
    ["A", "a31", 420.7, -14.29],
    ["A", "a32", 357.8, 15.39],
    ["A", "Campus", 60.8, 44.38],
    ["A", "a33", 83.3, 32.92],
    ["A", "a34", 322.2, 21.18],
    ["A", "Paul Frere", 100.5, 50.73],
    ["A", "a35", 430.9, 33.53],
    ["A", "a36", 839.5, 20.18],
    ["A", "a37", 418.4, -16.99],
    ["A", "a38", 344.6, -18.66],
    ["A", "a39", 636.0, -18.29],
    ["A", "Blanchimont", 151.4, -36.01],
    ["A", "a40", 1179.4, 8.31],
    ["A", "a41", 951.9, 10.47],
    ["A", "a42", 1499.3, 3.40],
    ["A", "a43", 93.6, 26.28],
    ["A", "a44", 60.2, 22.58],
    ["A", "Chicane", 39.9, -20.10],
    ["A", "a45", 39.8, -36.48],
    ["A", "a46", 105.4, -16.00],
    ["S", "end", 200.47]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.32, 0.66],

  // zones DRS : ligne droite des stands et ligne droite du Kemmel (de la sortie du Raidillon aux Combes)
  drsStraights: ["pit", "end", "kemmel"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Ligne des stands", kemmel: "Ligne droite du Kemmel" },
  // petits arcs intermédiaires dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["La Source", "Les Combes", "Bruxelles", "Les Fagnes", "Campus", "Chicane"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },

  chunkReach: 300,               // la forêt est dessinée plus loin autour de la piste

  // ambiance ardennaise : forêt dense et sombre
  theme: {
    ground: "#245c2b", bg: "#1d4423",
    trees: ["#143a1f", "#1a4a28", "#235a33"], treeDensity: 0   // la forêt est dans le décor ci-dessous
  }
};

/* =========================================================
   Décor de Spa-Francorchamps : le circuit au cœur de la forêt des Ardennes
   - relief vallonné (ombres et crêtes), forêt d'épicéas très dense, feuillus en lisière
   - le ruisseau de l'Eau Rouge qui passe sous la piste au bas du Raidillon
   - le village de Francorchamps (chalets aux toits d'ardoise) près de La Source
   - clairières de camping, parkings, routes forestières, panneaux publicitaires
   ========================================================= */
(function () {
  DecorKit.attach(CIRCUITS.spa, 1921, (k) => {
    const N = track.N, E3 = track.e3, rnd = k.rnd;
    const path = (name, pts, w) => { k.line(name, pts, w); for (const p of pts) k.claim(p[0], p[1], w); };   // tracé que les arbres évitent
    const near = (name, side, o) => {
      const c = k.corner(name); if (!c) return null;
      const sg = side === "out" ? -c.turn : c.turn;
      return { i: c.i, sg, p: k.at(c.i, sg, E3[c.i] + o) };
    };

    // ---- 1) Relief : collines et vallons (grandes taches d'ombre et de lumière) ----
    for (let q = 0; q < 500; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 200 + rnd() * 450;
      if (!k.reachable(x, y, R * 1.3)) continue;
      k.poly(rnd() < 0.5 ? "hillDark" : "hillLight", k.blob(x, y, R, 18, 0.35, 0.6 + rnd() * 0.4));
    }

    // ---- 2) Ruisseau de l'Eau Rouge : il traverse sous la piste au bas du Raidillon ----
    const er = k.corner("Eau Rouge");
    if (er) {
      const i = er.i, ang = Math.atan2(track.ny[i], track.nx[i]);
      for (const s of [0, Math.PI]) {
        const pts = k.meander(track.x[i], track.y[i], ang + s, 2600, 18, 0.35);
        path("river", pts, 12);
        k.line("riverHi", pts, 10);
        const end = pts[Math.min(pts.length - 1, 40 + Math.floor(rnd() * 20))];
        if (end && k.free(end[0], end[1], 100)) k.poly("river", k.blob(end[0], end[1], 45 + rnd() * 30, 14, 0.3));   // petit étang
      }
      const lp = near("Eau Rouge", "out", 120);
      if (lp) k.label(lp.p[0], lp.p[1] + 40, 0.3, "ruisseau de l'Eau Rouge", 13, "rgba(170,215,255,0.55)");
    }

    // ---- 3) Village de Francorchamps : chalets près de La Source ----
    const vil = near("La Source", "out", 260);
    if (vil) {
      const [vx, vy] = vil.p;
      for (let t = 0; t < 160; t++) {
        const x = vx + (rnd() - 0.5) * 700, y = vy + (rnd() - 0.5) * 520;
        const ang = (rnd() < 0.5 ? 0.6 : 2.17) + (rnd() - 0.5) * 0.2;
        const pts = k.oRect(x, y, ang, 26 + rnd() * 22, 18 + rnd() * 12);
        if (!k.areaOK(pts, 110)) continue;
        k.take(pts);
        k.circle("garden", x + 4, y + 4, 22);
        k.building(pts, "slate" + Math.floor(rnd() * 3));
      }
      k.label(vx, vy - 290, 0, "Francorchamps", 22, "rgba(255,255,255,0.4)");
      // route du village
      path("road", k.meander(vx, vy, rnd() * 6.28, 1800, 24, 0.3), 13);
    }
    // quelques fermes isolées
    for (let t = 0, n = 0; t < 400 && n < 14; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 260 + rnd() * 400);
      const pts = k.oRect(x, y, rnd() * 3.14, 40 + rnd() * 20, 22 + rnd() * 8);
      if (!k.areaOK(pts, 140)) continue;
      k.take(pts); k.claim(x, y, 70);
      k.poly("meadow", k.blob(x, y, 90, 14, 0.25));
      k.building(pts, "slate" + Math.floor(rnd() * 3));
      n++;
    }

    // ---- 4) Clairières de camping et parkings (Les Combes, Blanchimont, Pouhon…) ----
    for (const [cn, kind] of [["Les Combes", "camp"], ["Blanchimont", "camp"], ["Pouhon", "camp"], ["Bruxelles", "park"], ["La Source", "park"], ["Malmedy", "park"], ["Campus", "camp"]]) {
      for (const side of ["out", "in"]) {
        const o = near(cn, side, 260 + rnd() * 120);
        if (!o) continue;
        const ang = Math.atan2(track.ty[o.i], track.tx[o.i]) + (rnd() - 0.5) * 0.4;
        const len = 170 + rnd() * 90, dep = 110 + rnd() * 40;
        const pts = k.oRect(o.p[0], o.p[1], ang, len, dep);
        if (!k.areaOK(pts, 130)) continue;
        k.take(pts);
        k.poly("meadow", k.scale(pts, 1.25));
        if (kind === "camp") k.camp(o.p[0], o.p[1], ang, len, dep, 5); else k.parking(o.p[0], o.p[1], ang, len, dep, 5, 0.8);
        break;
      }
    }

    // ---- 5) Routes forestières ----
    for (let r = 0; r < 4; r++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 160);
      path("road", k.meander(x, y, Math.atan2(track.ny[i] * sg, track.nx[i] * sg), 2200, 26, 0.25), 13);
    }

    // ---- 6) Forêt : épicéas serrés, feuillus en lisière ----
    // grille serrée et décalée sur toute la zone dessinée ; clairières naturelles (bruit à basse fréquence)
    const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    const glade = (x, y) => Math.sin(x / 310 + ph[0]) + Math.sin(y / 260 + ph[1]) + Math.sin((x + y) / 470 + ph[2]);
    const STEP = 17;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const gl = glade(x, y);
        if (gl > 1.75 || (gl > 1.3 && rnd() < 0.6)) continue;              // clairière
        const n = k.near(x, y);
        if (n.i < 0 || n.dist > k.reach - 10 || n.dist < E3[n.i] + 80) continue;
        if (track.pitIdx[n.i] && n.d > 0 && n.dist < E3[n.i] + 150) continue;
        const r = 8 + rnd() * 7;
        if (!k.clear(x, y, r * 0.8)) continue;
        if (n.dist < E3[n.i] + 140 && rnd() < 0.55) {                         // feuillus en lisière
          k.circle("treeSh", x + r * 0.5, y + r * 0.6, r); k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
          if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
        } else k.fir(x, y, r);
      }
    }

    // ---- 7) Panneaux publicitaires ----
    k.boards(13, 4);
  }, [
    { n: "hillDark", fill: "rgba(0,20,5,0.13)" },
    { n: "hillLight", fill: "rgba(200,255,170,0.05)" },
    { n: "meadow", fill: "#3f7a37" },
    { n: "river", stroke: "#2f6f8f", w: 9 },
    { n: "riverHi", stroke: "rgba(150,210,240,0.55)", w: 3 },
    { n: "road", stroke: "#4d5156", w: 11 },
    { n: "garden", fill: "rgba(80,140,70,0.6)" },
    { n: "campGround", fill: "#4f8a44" },
    { n: "lot", fill: "#55595f" },
    { n: "lotLine", stroke: "rgba(255,255,255,0.4)", w: 1 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    ...["#e67e22", "#2c6fb7", "#27ae60", "#c0392b", "#f1c40f"].map((c, q) => ({ n: "tent" + q, fill: c })),
    { n: "van", fill: "#f2f1ea", stroke: "rgba(60,60,60,0.5)", w: 0.8 },
    { n: "bSh", fill: "rgba(0,0,0,0.3)" },
    ...["#4b4f57", "#5a5e66", "#6e5b4d"].map((c, q) => ({ n: "slate" + q, fill: c })),
    { n: "bEdge", stroke: "rgba(25,25,30,0.7)", w: 1.2 },
    { n: "bRidge", stroke: "rgba(200,200,210,0.35)", w: 1.4 },
    { n: "treeSh", fill: "rgba(0,0,0,0.28)" },
    ...["#2f5e2a", "#3a6d30", "#466f2c"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.06)" },
    { n: "firSh", fill: "rgba(0,0,0,0.32)" },
    ...["#0f2f1a", "#153a21", "#1c4527"].map((c, q) => ({ n: "fir" + q, fill: c })),
    ...["#d62828", "#f2f2f2", "#f0b429", "#1f3f8f"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
