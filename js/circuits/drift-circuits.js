"use strict";

/* =========================================================
   Circuits de DRIFT (discipline: "drift") : courts, sinueux, murs proches, pas de voie des stands.
   Ebisu et Tsukuba : tracés relevés sur OpenStreetMap (© les contributeurs d'OpenStreetMap, licence ODbL), lissés puis
   convertis en droites et arcs. Les vraies pistes font 8 à 12 m de large : elles sont agrandies (scale) pour garder
   leurs proportions avec la largeur de piste du jeu. Harbor Docks est un tracé inventé.
   segments : comme les autres circuits (["S", nom, longueur en m] / ["A", nom, rayon en m, angle en °])
   Pour en ajouter un : driftCircuit("id", { ... }) ; il apparaît tout seul dans l'onglet Drift.
   ========================================================= */
function driftCircuit(id, c) {
  CIRCUITS[id] = {
    id, discipline: "drift",
    sectors: [0.34, 0.68], drsStraights: [], straightNames: {},
    hiddenCorners: c.segments.filter((s) => s[0] === "A" && !/^T\d/.test(s[1])).map((s) => s[1]),
    runoff: 0.55,
    squeeze: true, squeezeGap: 45,                         // portions très proches : chacune garde sa moitié de l'espace
    pit: { none: true, s0: 0, s1: 1, bay0: 0, bayGap: 1, building: 0 },
    chunkReach: 220,
    ...c
  };
  driftDecor(CIRCUITS[id]);
}

// Ambiances : couleurs + décor (DecorKit)
const DRIFT_THEMES = {
  mountain: { ground: "#4c6b35", bg: "#40592d", gravel: "#a08a62", asphalt: "#3a3b3f", treeDensity: 0, dustGround: "120,105,70" },
  forest: { ground: "#34542f", bg: "#2b4627", gravel: "#7d6c4c", asphalt: "#36373b", treeDensity: 0, dustGround: "95,85,55" },
  plain: { ground: "#5d8440", bg: "#507238", gravel: "#b5a47a", treeDensity: 0 },
  docks: { ground: "#6a6c70", bg: "#1f4a5f", gravel: "#77797d", asphalt: "#414349", wall: "#b9a23a", kerbBase: "#e8c53a", kerbRed: "#1c1c1e", treeDensity: 0, dustGround: "130,130,130", dustGravel: "130,130,130" }
};
function driftDecor(C) {
  const kind = C.decor;
  C.theme = { ...DRIFT_THEMES[kind], ...(C.theme || {}) };
  const CARS = ["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#f0b429", "#7b3fa0"];
  const BOXES = ["#b5442e", "#2d6a8f", "#3f7d4e", "#c98a2b", "#8a8f96"];
  DecorKit.attach(C, 8600 + C.id.length * 7, (k) => {
    const N = track.N, E3 = track.e3, rnd = k.rnd;
    // un point au hasard autour de la piste, de d0 à d1 px derrière le mur
    const spot = (d0, d1) => { const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1; return [i, ...k.at(i, sg, E3[i] + d0 + rnd() * (d1 - d0))]; };
    if (kind === "docks") {
      // rangées de conteneurs empilés, alignées sur la piste la plus proche
      for (let t = 0, n = 0; t < 1500 && n < 90; t++) {
        const [i, x, y] = spot(70, 420), a = Math.round(Math.atan2(track.ty[i], track.tx[i]) / 0.7854) * 0.7854;
        const rows = 2 + Math.floor(rnd() * 4), len = 48, dep = 13;
        const area = k.oRect(x, y, a, len + 6, rows * dep + 6);
        if (!k.areaOK(area, 30)) continue;
        k.take(area); n++;
        for (let r = 0; r < rows; r++) {
          const v = (r - (rows - 1) / 2) * dep, pts = k.oRect(x - Math.sin(a) * v, y + Math.cos(a) * v, a, len, dep - 1);
          k.poly("bSh", k.shift(pts, 4, 6)); k.poly("box" + Math.floor(rnd() * BOXES.length), pts); k.poly("boxEdge", pts);
        }
      }
    } else {
      for (let q = 0; q < 260; q++) {                      // plaques de terre et d'herbe sèche
        const [, x, y] = spot(0, 600), R = 40 + rnd() * 110;
        if (k.reachable(x, y, R * 1.3)) k.poly(rnd() < 0.5 ? "dry0" : "dry1", k.blob(x, y, R, 12, 0.4, 0.6 + rnd() * 0.4));
      }
    }
    // paddock : parkings de voitures préparées
    for (let t = 0, n = 0; t < 500 && n < (kind === "forest" ? 2 : 6); t++) {
      const [i, x, y] = spot(90, 330), a = Math.atan2(track.ty[i], track.tx[i]), len = 110 + rnd() * 80, dep = 60 + rnd() * 35;
      const pts = k.oRect(x, y, a, len, dep);
      if (!k.areaOK(pts, 60)) continue;
      k.take(pts); k.parking(x, y, a, len, dep, CARS.length, 0.6); n++;
    }
    if (kind !== "docks") {                                // cèdres et feuillus : forêt dense en montagne, haies en plaine
      const n = kind === "forest" ? 2600 : kind === "mountain" ? 1500 : 450;
      for (let q = 0; q < n; q++) {
        const [, x, y] = spot(46, 620), r = 8 + rnd() * 9;
        if (!k.free(x, y, 40) || !k.clear(x, y, r * 0.5)) continue;
        k.fir(x, y, r);
      }
      for (let q = 0; q < (kind === "plain" ? 40 : 16); q++) { const [, x, y] = spot(90, 500); k.clump(x, y, 45, 9, 60); }
    }
    k.boards(11, 4);
  }, [
    { n: "dry0", fill: "rgba(170,150,90,0.20)" }, { n: "dry1", fill: "rgba(70,60,30,0.14)" },
    { n: "lot", fill: "#5a5d62" }, { n: "lotLine", stroke: "rgba(255,255,255,0.4)", w: 1 },
    ...CARS.map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.3)" },
    ...BOXES.map((c, q) => ({ n: "box" + q, fill: c })),
    { n: "boxEdge", stroke: "rgba(0,0,0,0.35)", w: 1 },
    { n: "firSh", fill: "rgba(10,20,10,0.28)" },
    ...["#23452a", "#2b5231", "#356039"].map((c, q) => ({ n: "fir" + q, fill: c })),
    { n: "treeSh", fill: "rgba(20,25,10,0.25)" },
    ...["#4a7a33", "#5a8a3c", "#6d9a48"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.08)" },
    ...["#7b2ff7", "#f2f2f2", "#16181d", "#ff3d81"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
}

// le temple du drift (Fukushima, Japon) : enchaînements rapides, murs tout proches
driftCircuit("ebisu_minami", {
  name: "Ebisu Minami — Drift Stadium", length: "1,32 km", halfWidth: 40, scale: 1.7, level: 2, decor: "mountain",
  heading: -132.38,
  segments: [
      ["S", "start", 36.02], ["A", "a1", 223.2, -7.7], ["A", "a2", 119.6, -39.3], ["A", "a3", 90.9, -12.61],
      ["A", "a4", 68.7, -13.35], ["A", "a5", 50.7, -24.87], ["A", "T1", 41.2, -55.64], ["A", "T2", 59.8, -32.59],
      ["A", "a6", 44.2, -12.96], ["A", "a7", 29.3, -15.67], ["A", "a8", 21.1, -16.3], ["A", "T3", 15.8, -57.92],
      ["A", "a9", 18.7, -18.38], ["A", "a10", 29.3, -11.75], ["A", "a11", 71.5, -4.81], ["A", "a12", 196.1, 1.75],
      ["A", "a13", 38.8, 11.82], ["A", "a14", 23.2, 14.85], ["A", "T4", 19.8, 52.12], ["A", "a15", 28.3, 24.34],
      ["A", "a16", 44.4, 20.66], ["A", "a17", 69, 18.26], ["A", "a18", 133.1, 8.61], ["A", "a19", 777.2, 1.47],
      ["A", "a20", 260, -4.41], ["A", "a21", 139.7, -14.77], ["A", "a22", 765.3, -1.2], ["A", "a23", 155.4, 5.9],
      ["A", "a24", 85.5, 21.46], ["A", "a25", 243, 4.25], ["A", "a26", 198.2, -4.63], ["A", "a27", 90.1, -24.17],
      ["A", "a28", 135.9, -8.44], ["A", "a29", 314.3, -4.01], ["S", "s1", 50.02], ["A", "a30", 239.1, -5.75],
      ["A", "a31", 119.9, -42.06], ["A", "a32", 94.2, -12.17], ["A", "a33", 58, -17.78], ["A", "a34", 34.9, -22.97],
      ["A", "T5", 24.4, -28.16], ["A", "T6", 20.8, -60.65], ["A", "a35", 26.1, -26.35], ["A", "a36", 39.8, -17.27],
      ["A", "a37", 85.5, -8.05], ["S", "s2", 10], ["A", "a38", 137.5, 5], ["A", "T7", 71.7, 41.59],
      ["A", "a39", 104.1, 25.33], ["A", "a40", 80.2, 27.16], ["A", "a41", 133.9, 5.99], ["A", "a42", 844.7, -1.36],
      ["A", "a43", 109, -19.99], ["A", "a44", 199.3, -5.18], ["S", "s3", 92.04]
  ],
  stands: { straights: [], corners: ["T2", "T5"] }
});

// la route de montagne d'Ebisu : étroite, sans ligne droite
driftCircuit("ebisu_touge", {
  name: "Ebisu Touge", length: "1,24 km", halfWidth: 38, scale: 1.9, level: 3, decor: "forest",
  heading: 162.56,
  segments: [
      ["A", "a1", 272.8, 21.85], ["A", "a2", 576, -2.79], ["A", "a3", 129.4, -11.51], ["A", "a4", 77.4, -17.77],
      ["A", "T1", 63.4, -43.36], ["A", "a5", 86, -24], ["A", "a6", 62.4, -9.18], ["A", "a7", 39.9, -11.5],
      ["A", "a8", 27.9, -12.3], ["A", "T2", 20, -63.13], ["A", "a9", 25.7, -17.82], ["A", "a10", 45.6, -15.08],
      ["A", "a11", 143.4, -4.8], ["A", "a12", 321, 3.57], ["A", "a13", 134, 53.05], ["A", "a14", 204.2, 6.17],
      ["A", "a15", 366.4, -3.75], ["A", "a16", 85.6, -29.46], ["A", "a17", 176.6, -7.14], ["A", "a18", 738, 1.24],
      ["A", "a19", 194.4, 12.97], ["A", "a20", 330.6, 9.36], ["A", "a21", 93.7, 8.56], ["A", "a22", 45, 12.74],
      ["A", "a23", 26.6, 21.58], ["A", "T3", 19.4, 41.27], ["A", "a24", 23.2, 14.83], ["A", "a25", 36.7, 9.36],
      ["A", "a26", 137.8, 2.5], ["A", "a27", 63.9, -5.38], ["A", "a28", 27.9, -8.22], ["A", "a29", 19.6, -11.67],
      ["A", "T4", 16.1, -56.86], ["A", "a30", 22.4, -10.24], ["A", "a31", 31.6, -10.89], ["A", "a32", 58.9, -9.73],
      ["A", "a33", 120, -12.41], ["A", "a34", 68.5, -11.72], ["A", "a35", 40.1, -20.02], ["A", "T5", 30, -42.05],
      ["A", "a36", 34.7, -16.52], ["A", "a37", 47, -14.64], ["A", "a38", 71, -11.3], ["A", "a39", 113.8, -27.19],
      ["A", "a40", 168.1, -11.59], ["A", "a41", 846.8, -5.41], ["A", "a42", 206.4, -23.33], ["S", "s1", 22.01],
      ["A", "a43", 385.7, 4.16]
  ],
  stands: { straights: [], corners: ["T1"] }
});

// la grande piste d'Ebisu : longues glisses rapides
driftCircuit("ebisu_higashi", {
  name: "Ebisu Higashi", length: "2,54 km", halfWidth: 44, scale: 1.25, level: 2, decor: "mountain",
  heading: -153.19,
  segments: [
      ["S", "start", 176.04], ["A", "a1", 190, 10.86], ["A", "a2", 80.4, 8.55], ["A", "a3", 52.6, 21.78],
      ["A", "T1", 46.1, 49.73], ["A", "T2", 38.9, 44.18], ["A", "a4", 48.1, 11.91], ["A", "a5", 63.7, 16.19],
      ["A", "a6", 132.5, 12.11], ["S", "s1", 60.02], ["A", "a7", 145.8, -12.58], ["A", "a8", 222.3, -14.44],
      ["A", "a9", 77.2, -8.91], ["A", "T3", 46.7, -29.47], ["A", "a10", 133, -6.89], ["A", "a11", 140.6, 4.08],
      ["A", "a12", 62.6, 16.48], ["A", "a13", 84.4, 9.51], ["A", "a14", 135.1, 43.26], ["A", "a15", 368.7, 6.53],
      ["S", "s2", 162.04], ["A", "a16", 98.8, 5.8], ["A", "a17", 46.4, 12.35], ["A", "T4", 36.4, 59.84],
      ["A", "T5", 30, 49.65], ["A", "a18", 41, 16.77], ["A", "a19", 68.4, 11.73], ["A", "a20", 104.5, 8.78],
      ["A", "a21", 277.2, 8.27], ["S", "s3", 50.01], ["A", "a22", 252.2, -10.91], ["S", "s4", 32.01],
      ["A", "a23", 241.5, -6.64], ["S", "s5", 40.01], ["A", "a24", 307.2, -6.34], ["A", "a25", 67.1, -13.66],
      ["A", "a26", 39.1, -20.5], ["A", "T6", 25.6, -98.51], ["A", "a27", 32.2, -24.93], ["A", "a28", 54.2, -6.35],
      ["A", "a29", 116.1, -3.95], ["S", "s6", 34.01], ["S", "s7", 82.02], ["A", "a30", 198.9, 9.8],
      ["S", "s8", 178.05], ["A", "a31", 236.3, 4.36], ["A", "a32", 133, 16.38], ["A", "a33", 84.5, 16.27],
      ["A", "a34", 146.2, 7.84], ["S", "s9", 66.02], ["A", "a35", 338.3, 3.05], ["A", "a36", 133.1, 4.31],
      ["A", "a37", 67, 8.55], ["A", "a38", 44.6, 15.43], ["A", "T7", 36.5, 28.22], ["A", "a39", 48.9, 9.38],
      ["A", "a40", 67.7, 23.69], ["A", "a41", 100, 12.6], ["A", "a42", 50.3, 27.32], ["A", "a43", 218.5, 7.34],
      ["A", "a44", 134.4, 16.2], ["A", "a45", 250.6, 11.44], ["S", "s10", 14], ["A", "a46", 80.7, -17.04],
      ["A", "a47", 185.9, -3.7], ["S", "s11", 60.02], ["A", "a48", 340.5, -4.71], ["S", "s12", 44.01],
      ["A", "a49", 432.2, -5.83], ["S", "s13", 132.03]
  ],
  stands: { straights: [[-200, 60]], corners: ["T1", "T4"] }
});

// Ibaraki, Japon : épingles larges reliées par des lignes droites
driftCircuit("tsukuba", {
  name: "Tsukuba 2000", length: "2,46 km", halfWidth: 42, scale: 1.15, level: 1, decor: "plain",
  heading: -77.1,
  segments: [
      ["S", "start", 166.05], ["A", "a1", 228, 5.53], ["A", "a2", 74.4, 9.24], ["A", "a3", 49.1, 14],
      ["A", "T1", 39.6, 95.47], ["A", "T2", 42.2, 43.5], ["A", "a4", 53.4, 10.74], ["A", "a5", 106.6, 5.38],
      ["S", "s1", 124.04], ["A", "a6", 230.9, -3.97], ["A", "a7", 121.5, -16.99], ["S", "s2", 38.01],
      ["A", "a8", 296.5, 4.64], ["A", "a9", 105.5, 21.74], ["A", "a10", 473.8, 2.66], ["A", "a11", 484.2, -2.37],
      ["A", "a12", 69, -11.64], ["A", "T3", 34.1, -33.62], ["A", "T4", 28.8, -63.64], ["A", "T5", 32.5, -56.35],
      ["A", "a13", 42.7, -18.81], ["A", "a14", 99.3, -8.08], ["S", "s3", 112.03], ["A", "a15", 299.4, 3.83],
      ["A", "a16", 65.3, 15.79], ["A", "T6", 40.6, 33.86], ["A", "a17", 48.7, 14.13], ["A", "a18", 71.9, 7.98],
      ["A", "a19", 124.4, 11.06], ["A", "T7", 45.1, 33.05], ["A", "a20", 68.5, 5.02], ["A", "a21", 234.4, 1.47],
      ["A", "a22", 110.4, -3.11], ["A", "a23", 41.8, -8.23], ["A", "T8", 25.5, -40.47], ["A", "a24", 31, -18.46],
      ["A", "a25", 48.3, -11.86], ["A", "a26", 95.4, -6.01], ["A", "a27", 387.6, -2.66], ["S", "s4", 40.01],
      ["A", "a28", 265.9, -8.19], ["S", "s5", 64.02], ["A", "a29", 193.9, -15.96], ["A", "a30", 879.8, -3.78],
      ["A", "a31", 130.1, 7.05], ["A", "a32", 43.8, 18.33], ["A", "a33", 31.4, 21.9], ["A", "T9", 28.4, 105.01],
      ["A", "a34", 34.4, 16.68], ["A", "a35", 58.8, 15.6], ["A", "a36", 117.7, 13.64], ["A", "a37", 460.4, 2.49],
      ["S", "s6", 482.14], ["A", "a38", 192.5, 7.74], ["A", "a39", 104, 20.94], ["A", "a40", 123, 32.6],
      ["A", "a41", 107.5, 29.85], ["A", "a42", 88.2, 32.48], ["A", "a43", 129, 25.77], ["A", "a44", 277.3, 5.37],
      ["S", "s7", 124.04]
  ],
  stands: { straights: [[-200, 70]], corners: ["T1", "T4", "T7"] }
});

// tracé inventé : un quai immense entre les conteneurs, idéal pour apprendre et s'amuser
driftCircuit("docks", {
  name: "Harbor Docks", length: "1,24 km", halfWidth: 72, level: 1, decor: "docks",
  heading: -2.54,
  segments: [
      ["A", "a1", 258.2, 8.88], ["A", "a2", 129.4, 38.96], ["A", "a3", 60.2, 15.24], ["A", "T1", 32.7, 45.63],
      ["A", "a4", 47, 17.08], ["A", "a5", 113.2, 9.11], ["A", "a6", 348.3, 5.92], ["S", "s1", 24.01],
      ["A", "a7", 115.4, -9.93], ["A", "a8", 56.6, -16.2], ["A", "T2", 44.2, -49.25], ["A", "a9", 66, -22.57],
      ["A", "a10", 150, -9.17], ["A", "a11", 692, 1.99], ["A", "a12", 128.3, 10.72], ["A", "a13", 88.1, 22.11],
      ["A", "T3", 64.5, 63.97], ["A", "a14", 103.4, 41.01], ["A", "a15", 137.2, 12.53], ["A", "a16", 275.9, 10.39],
      ["A", "a17", 170.8, 8.05], ["A", "a18", 129.7, 38.88], ["A", "a19", 95.2, 37.32], ["A", "a20", 222.4, 4.12],
      ["S", "s2", 18], ["A", "a21", 175.5, -26.13], ["A", "a22", 476.6, -4.33], ["S", "s3", 28.01],
      ["A", "a23", 175.7, 4.57], ["A", "a24", 90.7, 8.84], ["A", "T4", 53.2, 51.67], ["A", "a25", 78.1, 20.55],
      ["A", "a26", 152.9, 13.49], ["A", "a27", 469.8, 6.34]
  ],
  stands: { straights: [[-120, 45]], corners: [] }
});
