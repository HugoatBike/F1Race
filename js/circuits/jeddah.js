"use strict";

/* =========================================================
   Circuit : Jeddah Corniche Circuit (Djeddah, Arabie saoudite)
   6,174 km, 27 virages, sens anti-horaire. Circuit urbain le plus rapide du calendrier, le long de la mer Rouge.
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap (images aériennes), puis ajustée en droites
   et arcs de cercle (écart moyen ~3,7 m par rapport au tracé réel), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), au milieu de la voie des stands,
   cap initial (heading) réel : nord en haut de l'écran, la mer à gauche.
   Circuit urbain : piste plus étroite (halfWidth) et murs proches (runoff réduit).
   Dans le jeu, la voie des stands est toujours à droite de la piste (en vrai, elle est à gauche).
   ========================================================= */
CIRCUITS.jeddah = {
  id: "jeddah",
  name: "Djeddah (Corniche)",
  length: "6,17 km",
  heading: 250.75,
  segments: [
    ["S", "pit", 354.00], ["A", "a1", 53.3, -12.91], ["S", "s1", 1.85], ["A", "T1", 19.0, -78.58],
    ["S", "s2", 4.79], ["A", "a2", 959.7, 0.60], ["A", "a3", 35.7, 19.27], ["A", "a4", 24.3, 65.93],
    ["A", "a5", 33.3, 27.55], ["A", "a6", 125.3, 13.72], ["A", "a7", 383.9, 5.37], ["A", "a8", 175.9, -30.61],
    ["S", "s3", 218.00], ["A", "a9", 223.6, 6.66], ["A", "a10", 119.6, -6.71], ["A", "a11", 25.7, -26.75],
    ["A", "a12", 21.0, -21.87], ["A", "a13", 69.5, -9.90], ["A", "a14", 317.4, 4.33], ["A", "a15", 82.3, 19.49],
    ["A", "a16", 126.2, 11.81], ["A", "a17", 85.2, 16.13], ["A", "a18", 116.7, 53.01], ["A", "a19", 108.2, -25.42],
    ["A", "a20", 97.7, -26.99], ["S", "s4", 34.00], ["A", "a21", 115.4, -9.93], ["A", "a22", 57.6, -21.90],
    ["A", "a23", 143.2, -9.60], ["A", "a24", 109.7, 12.54], ["A", "a25", 52.4, 34.98], ["A", "a26", 124.7, 11.02],
    ["S", "s5", 46.00], ["A", "a27", 829.8, -1.38], ["A", "a28", 76.3, 36.03], ["A", "a29", 66.6, 32.67],
    ["S", "s6", 22.00], ["A", "a30", 82.9, -19.36], ["A", "a31", 57.1, -38.12], ["A", "a32", 181.5, -6.31],
    ["A", "a33", 296.9, 18.14], ["A", "a34", 220.6, -21.30], ["S", "d1", 50.00], ["A", "d2", 759.8, -7.24],
    ["A", "d3", 2351.3, 3.07], ["A", "d4", 1492.6, -2.30], ["A", "d5", 1299.0, 1.94], ["A", "d6", 523.5, -3.72],
    ["A", "T13", 60.1, -108.70], ["A", "a35", 58.4, -45.14], ["A", "a36", 126.8, -51.51], ["S", "s7", 36.00],
    ["A", "a37", 806.9, -1.85], ["A", "a38", 162.7, 23.94], ["A", "a39", 318.9, 19.76], ["A", "a40", 209.1, 8.77],
    ["A", "a41", 269.5, 9.78], ["A", "a42", 261.2, -11.84], ["A", "a43", 177.5, -18.08], ["A", "a44", 180.1, 5.73],
    ["A", "a45", 50.2, 59.40], ["A", "a46", 90.8, 10.10], ["A", "a47", 159.5, -7.90], ["A", "a48", 71.5, -51.26],
    ["A", "a49", 240.6, -11.91], ["A", "a50", 356.7, -27.63], ["A", "a51", 1274.3, 4.59], ["A", "a52", 286.3, 22.41],
    ["S", "s8", 32.00], ["A", "a53", 302.3, -36.38], ["A", "a54", 576.2, 9.35], ["A", "a55", 168.0, 9.55],
    ["S", "s9", 22.00], ["A", "a56", 421.6, 17.94], ["S", "s10", 20.00], ["A", "a57", 375.1, 13.14],
    ["A", "a58", 101.9, -10.12], ["A", "a59", 50.8, -36.09], ["A", "a60", 78.3, -21.95], ["S", "s11", 22.00],
    ["A", "a61", 95.9, 38.22], ["S", "s12", 42.00], ["A", "a62", 265.8, 6.90], ["A", "a63", 87.1, 31.56],
    ["A", "a64", 2064.0, 3.66], ["A", "a65", 308.8, -44.89], ["A", "a66", 380.1, 6.03], ["A", "a67", 480.2, -10.98],
    ["S", "s13", 34.00], ["A", "a68", 401.0, -12.57], ["S", "s14", 30.00], ["A", "a69", 483.1, -4.51],
    ["A", "a70", 477.1, -14.65], ["A", "a71", 1647.2, -3.69], ["A", "a72", 930.9, 2.34], ["A", "a73", 104.4, -9.88],
    ["A", "T27", 40.6, -87.59], ["A", "a74", 41.0, -27.98], ["A", "a75", 49.3, -13.96], ["A", "d7", 1438.3, -1.91],
    ["A", "d8", 962.3, 7.26], ["A", "d9", 834.4, -5.36], ["A", "d10", 1412.1, 2.27], ["A", "d11", 1499.6, -2.06],
    ["S", "d12", 36.00], ["A", "a76", 424.0, -5.68], ["S", "end", 232.00]
  ],

  // fin des secteurs (fraction de la longueur du tour)
  sectors: [0.33, 0.67],
  // zones DRS : ligne des stands + les 2 plus longues portions droites
  drsStraights: ["pit", "end", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "d10", "d11", "d12"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "d2", "d3", "d4", "d5", "d6", "a35", "a36", "a37", "a38", "a39", "a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48", "a49", "a50", "a51", "a52", "a53", "a54", "a55", "a56", "a57", "a58", "a59", "a60", "a61", "a62", "a63", "a64", "a65", "a66", "a67", "a68", "a69", "a70", "a71", "a72", "a73", "a74", "a75", "d7", "d8", "d9", "d10", "d11", "a76"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Corniche" },
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "T13", "T27"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 56, building: -520 },
  halfWidth: 36,                 // piste urbaine : ~20 m de large dans le jeu (29 m sur les circuits classiques)
  runoff: 0.3,                   // murs de béton proches, petits dégagements dans les virages
  chunkReach: 520,               // le décor (mer, parc, ville) est dessiné plus loin autour de la piste

  // ambiance de la Corniche : sable et dalles claires, murs de béton blancs, gravier remplacé par du bitume
  theme: {
    ground: "#cdb98e", bg: "#c6b185", gravel: "#9a9a96", wall: "#dfe2e6",
    kerbBase: "#f2f2f2", kerbRed: "#1f8a4c", pitBuilding: "#e9ecef",
    trees: ["#2f6b3a", "#3b7d45", "#4a8f52"], treeDensity: 0,
    dustGravel: "150,150,145", dustGround: "205,185,140"
  }
};

/* =========================================================
   Décor de la Corniche de Djeddah
   - la mer Rouge à l'ouest (rivage tout contre la piste), écume et vaguelettes
   - un parc (pelouses, allées, palmeraies) dans la boucle nord, le lac dans la boucle du dernier virage (T27), la marina du Yacht Club près de l'épingle (T13)
   - promenade : pelouses, dalles, palmiers alignés le long de la piste
   - la ville à l'est : immeubles aux toits plats (climatiseurs, réservoirs), quelques tours
   - paddock, parkings, mâts d'éclairage (course de nuit), panneaux publicitaires
   ========================================================= */
(function () {
  let seaPath = null;
  // la mer s'étend au-delà de la zone de décor : on la peint sous les morceaux pré-dessinés
  CIRCUITS.jeddah.worldBase = (g) => { if (seaPath) { g.fillStyle = "#1f6f9a"; g.fill(seaPath); } };
  const ROOFS = ["#efe9dc", "#e2d8c3", "#d7ccb6", "#f4f1ea", "#cfc6b4"];
  DecorKit.attach(CIRCUITS.jeddah, 2021, (k) => {
    const N = track.N, X = track.x, Y = track.y, E3 = track.e3, rnd = k.rnd;
    let minY = 1e9, maxY = -1e9;
    for (let i = 0; i < N; i++) { minY = Math.min(minY, Y[i]); maxY = Math.max(maxY, Y[i]); }

    // ---- 1) Mer Rouge : tout ce qui est à l'ouest du bord ouest de la piste (rivage lissé) ----
    const BAND = 60, rows = Math.ceil(track.H / BAND) + 1, west = new Array(rows).fill(Infinity);
    for (let i = 0; i < N; i++) {
      const r = Math.floor(Y[i] / BAND);
      for (let d = -2; d <= 2; d++) if (west[r + d] !== undefined) west[r + d] = Math.min(west[r + d], X[i] - E3[i]);
    }
    // au-delà des extrémités nord et sud : le rivage continue dans la même direction
    const firstR = west.findIndex((v) => v < Infinity), lastR = rows - 1 - [...west].reverse().findIndex((v) => v < Infinity);
    for (let r = 0; r < firstR; r++) west[r] = west[firstR];
    for (let r = lastR + 1; r < rows; r++) west[r] = west[lastR];
    let coast = west.map((v) => v - 46);
    for (let pass = 0; pass < 6; pass++) coast = coast.map((v, r) => Math.min(v, (coast[r - 1] ?? v) * 0.25 + v * 0.5 + (coast[r + 1] ?? v) * 0.25));
    const coastAt = (y) => { const f = clamp(y / BAND, 0, rows - 1.001), r = Math.floor(f); return coast[r] + (coast[r + 1] - coast[r]) * (f - r); };
    const sea = [[-200, -200]];
    for (let r = 0; r < rows; r++) sea.push([coast[r], r * BAND]);
    sea.push([-200, track.H + 200]);
    k.poly("sea", sea);
    seaPath = new Path2D();                                          // mer lointaine (hors des morceaux dessinés)
    seaPath.moveTo(coast[0], -20000);
    for (let r = 0; r < rows; r++) seaPath.lineTo(coast[r], r * BAND);
    seaPath.lineTo(coast[rows - 1], track.H + 20000); seaPath.lineTo(-20000, track.H + 20000); seaPath.lineTo(-20000, -20000); seaPath.closePath();
    const shore = [], foam = [];
    for (let r = 0; r < rows; r++) { shore.push([coast[r] - 22, r * BAND]); foam.push([coast[r] - 6 - (r % 2) * 4, r * BAND]); }
    k.poly("shallow", [[-200, -200], ...shore.map(([x, y]) => [x + 22, y]), ...shore.slice().reverse()]);
    k.line("foam", foam, 6);
    for (let q = 0; q < 900; q++) {                                  // vaguelettes
      const y = rnd() * track.H, x = coastAt(y) - 40 - rnd() * 900;
      if (x < -50 || !k.reachable(x, y, 8)) continue;
      k.line("wave", [[x - 7, y], [x, y - 2.5], [x + 7, y]], 4);
    }
    k.label(Math.max(120, coastAt((minY + maxY) / 2) - 300), (minY + maxY) / 2, -1.5708, "MER ROUGE", 40, "rgba(255,255,255,0.3)");
    const isSea = (x, y) => x < coastAt(y) + 4;

    // ---- 2) Parc de la Corniche : l'intérieur de la boucle, dans sa partie nord (pelouses et allées) ----
    const parkMaxY = minY + (maxY - minY) * 0.62;
    const PG = 22, parkPts = [];
    for (let x = 0; x < track.W; x += PG) {
      for (let y = minY; y < parkMaxY; y += PG) {
        if (!k.inside(x, y) || !k.free(x, y, 60)) continue;
        k.circle("park", x, y, PG * 0.95);
        parkPts.push([x, y]);
      }
    }
    // ---- 2 bis) Lac du dernier virage : l'intérieur de la boucle autour de T27 (au sud) ----
    const t27 = k.corner("T27");
    if (t27) {
      const yTop = Y[t27.i] - 1500, LG = 20;                            // ~400 m de lac vers le nord depuis T27
      let lc = 0, ls = [0, 0];
      for (let x = 0; x < track.W; x += LG) {
        for (let y = yTop; y < maxY; y += LG) {
          if (!k.inside(x, y) || !k.free(x, y, 55)) continue;
          // rive nord ondulée (continue, sans îlots détachés)
          if (y < yTop + 90 + 55 * Math.sin(x / 110) + 30 * Math.sin(x / 47 + 1.3)) continue;
          k.circle("lakeEdge", x, y, LG * 1.15);
          k.circle("lake", x, y, LG * 0.95);
          k.claim(x, y, LG);
          lc++; ls[0] += x; ls[1] += y;
        }
      }
      if (lc > 20) {
        const cx = ls[0] / lc, cy = ls[1] / lc;
        k.circle("fountain", cx, cy, 9); k.circle("spray", cx, cy, 22);    // jet d'eau au milieu
        k.label(cx, cy + 60, -1.5708, "LAKE", 26, "rgba(255,255,255,0.35)");
      }
    }
    for (let q = 0; q < parkPts.length / 40; q++) {                    // allées pavées qui serpentent dans le parc
      const [x, y] = parkPts[Math.floor(rnd() * parkPts.length)];
      const pts = k.meander(x, y, -1.5708 + (rnd() - 0.5), 260, 14, 0.5).filter(([px, py]) => k.inside(px, py) && k.free(px, py, 50));
      if (pts.length > 3) k.line("path", pts, 6);
    }

    // ---- 3) Marina du Yacht Club : pontons et bateaux dans la mer, au nord (épingle T13) ----
    const t13 = k.corner("T13");
    if (t13) {
      const my = Y[t13.i], mx = coastAt(my) - 30;
      for (let p = 0; p < 6; p++) {
        const py = my - 260 + p * 90, px0 = coastAt(py) - 10, L = 180 + rnd() * 80;
        k.poly("pier", [[px0, py - 3], [px0 - L, py - 3], [px0 - L, py + 3], [px0, py + 3]]);
        for (let b = 0; b < L - 20; b += 18) {
          for (const side of [-1, 1]) {
            if (rnd() < 0.3) continue;
            const bx = px0 - 14 - b, by = py + side * 18, bl = 26 + rnd() * 16;
            const hull = [[bx - 6, by - side * 12], [bx + 6, by - side * 12], [bx + 6, by + side * (bl - 18)], [bx, by + side * (bl - 12)], [bx - 6, by + side * (bl - 18)]];
            k.poly("boatSh", k.shift(hull, 2, 3)); k.poly(rnd() < 0.85 ? "boat" : "boatD", hull);
            k.poly("deck", k.scale(hull, 0.55));
          }
        }
      }
      k.label(mx - 160, my - 330, 0, "Jeddah Yacht Club", 16, "rgba(255,255,255,0.6)");
    }

    // ---- 4) Paddock et hospitalités derrière les stands ----
    const iP = k.idxS(circuit.pit.building);
    for (let m = iP; m < iP + 190; m += 22) {
      const i = m % N, pts = k.tRect(i, 1, 0, E3[i] + 165, 60 + rnd() * 20, 32 + rnd() * 10);
      if (isSea(...k.center(pts)) || !k.areaOK(pts, 110)) continue;
      k.take(pts); k.building(pts, "roof" + Math.floor(rnd() * ROOFS.length));
    }

    // ---- 5) La ville à l'est : immeubles aux toits plats (climatiseurs, réservoirs d'eau) et tours ----
    for (let t = 0; t < 9000; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, o = E3[i] + 90 + rnd() * 640;
      const [x, y] = k.at(i, sg, o);
      if (isSea(x, y) || k.inside(x, y)) continue;
      const tower = rnd() < 0.08;
      const L = tower ? 40 + rnd() * 20 : 34 + rnd() * 50, W = tower ? 40 + rnd() * 20 : 26 + rnd() * 30;
      const pts = k.oRect(x, y, 0.06 + (rnd() < 0.5 ? 0 : 1.5708) + (rnd() - 0.5) * 0.06, L, W);
      if (!k.areaOK(pts, 100)) continue;
      k.take(pts);
      const sh = tower ? 34 : 9;                                      // ombre plus longue pour les tours
      k.poly("bSh", k.shift(pts, sh, sh * 1.2));
      k.poly(tower ? "tower" : "roof" + Math.floor(rnd() * ROOFS.length), pts);
      k.poly("bEdge", pts);
      if (tower) { k.poly("towerTop", k.scale(pts, 0.55)); continue; }
      for (let q = 0; q < 2 + rnd() * 4; q++) {                       // climatiseurs et réservoirs sur le toit
        const [cx, cy] = k.center(pts), ax = cx + (rnd() - 0.5) * L * 0.6, ay = cy + (rnd() - 0.5) * W * 0.6;
        if (rnd() < 0.5) k.poly("ac", k.oRect(ax, ay, 0, 6, 5)); else k.circle("tank", ax, ay, 3.2);
      }
    }

    // ---- 6) Parkings ----
    for (let t = 0, n = 0; t < 600 && n < 8; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [cx, cy] = k.at(i, sg, E3[i] + 200 + rnd() * 300);
      if (isSea(cx, cy)) continue;
      const ang = Math.atan2(track.ty[i], track.tx[i]), len = 160 + rnd() * 100, dep = 90 + rnd() * 40;
      const pts = k.oRect(cx, cy, ang, len, dep);
      if (!k.areaOK(pts, 130)) continue;
      k.take(pts); k.parking(cx, cy, ang, len, dep, 5, 0.85); n++;
    }

    // ---- 7) Promenade : pelouses, palmiers alignés le long de la piste, mâts d'éclairage ----
    for (let q = 0; q < 300; q++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 40 + rnd() * 160);
      if (isSea(x, y) || !k.free(x, y, 25) || !k.clear(x, y, 45)) continue;
      k.poly("lawn", k.blob(x, y, 40 + rnd() * 50, 12, 0.3, 0.6));
    }
    const palm = (x, y, r) => {
      k.circle("palmSh", x + r * 0.7, y + r * 0.9, r * 0.8);
      for (let f = 0; f < 9; f++) { const a = f * 0.698 + rnd() * 0.2; k.line("frond", [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], r); }
      k.circle("palmC", x, y, 2.2);
    };
    for (let i = 0; i < N; i += 6) {
      for (const sg of [1, -1]) {
        if (rnd() < 0.25) continue;
        const [x, y] = k.at(i, sg, E3[i] + 18);
        if (isSea(x, y) || !k.free(x, y, 12) || !k.clear(x, y, 6)) continue;
        palm(x, y, 8 + rnd() * 3);
      }
    }
    for (let q = 0; q < parkPts.length * 0.35; q++) {                   // palmeraies du parc
      const [x0, y0] = parkPts[Math.floor(rnd() * parkPts.length)], x = x0 + (rnd() - 0.5) * 20, y = y0 + (rnd() - 0.5) * 20;
      if (!k.free(x, y, 55) || !k.clear(x, y, 14)) continue;
      k.claim(x, y, 14);
      palm(x, y, 8 + rnd() * 4);
    }
    for (let i = 5; i < N; i += 40) {                                  // éclairage de nuit
      const sg = (i / 40 | 0) % 2 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 10);
      if (isSea(x, y)) continue;
      k.circle("mast", x, y, 2.5);
      k.circle("glow", x, y, 14);
    }

    // ---- 8) Panneaux publicitaires ----
    k.boards(11, 4);
  }, [
    { n: "sea", fill: "#1f6f9a" },
    { n: "shallow", fill: "#3d93b5" },
    { n: "wave", stroke: "rgba(255,255,255,0.22)", w: 1.2 },
    { n: "foam", stroke: "rgba(255,255,255,0.55)", w: 3 },
    { n: "lawn", fill: "rgba(96,150,70,0.55)" },
    { n: "park", fill: "#7da35a" },
    { n: "lakeEdge", fill: "#d9cfae" },
    { n: "lake", fill: "#2a86a8" },
    { n: "spray", fill: "rgba(255,255,255,0.25)" },
    { n: "fountain", fill: "rgba(255,255,255,0.75)" },
    { n: "path", stroke: "#e3d6b4", w: 5 },
    { n: "pier", fill: "#d8d2c2" },
    { n: "boatSh", fill: "rgba(0,30,60,0.35)" },
    { n: "boat", fill: "#f6f8fa", stroke: "rgba(60,70,85,0.55)", w: 0.8 },
    { n: "boatD", fill: "#23364f" },
    { n: "deck", fill: "#d3b384" },
    { n: "lot", fill: "#5e6166" },
    { n: "lotLine", stroke: "rgba(255,255,255,0.45)", w: 1 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(60,40,10,0.28)" },
    ...ROOFS.map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "tower", fill: "#8fb3c9" },
    { n: "towerTop", fill: "#b9d3e2" },
    { n: "bEdge", stroke: "rgba(110,95,70,0.6)", w: 1.2 },
    { n: "bRidge", stroke: "rgba(255,255,255,0.3)", w: 1 },
    { n: "ac", fill: "#9aa0a6" },
    { n: "tank", fill: "#5b7f9e" },
    { n: "palmSh", fill: "rgba(60,40,10,0.25)" },
    { n: "frond", stroke: "#3f7a32", w: 3.2 },
    { n: "palmC", fill: "#6b4f2a" },
    { n: "mast", fill: "#a9b0b9" },
    { n: "glow", fill: "rgba(255,244,200,0.12)" },
    ...["#1f8a4c", "#f2f2f2", "#d62828", "#1f3f8f"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
