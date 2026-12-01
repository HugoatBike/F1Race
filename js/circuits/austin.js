"use strict";

/* =========================================================
   Circuit : Circuit des Amériques (Austin, Texas)
   5,513 km, 20 virages, sens anti-horaire (la plupart des virages sont à gauche). Tracé relevé sur le plan
   du circuit puis ajusté en droites et arcs de cercle (écart moyen ~2,5 m par rapport au plan), mis à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (- = gauche)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), en direction du virage 1,
   avec un cap initial (heading) qui reproduit l'orientation du plan.
   Le moteur n'a pas de dénivelé : la montée de 41 m vers le virage 1 n'est pas rendue.
   ========================================================= */
CIRCUITS.austin = {
  id: "austin",
  name: "Austin (COTA)",
  length: "5,51 km",
  heading: 12.30,                // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  segments: [
    ["S", "pit", 357.76],
    ["A", "a1", 1475.2, 6.66],
    ["A", "T1", 35.8, -149.02],
    ["A", "a2", 219.6, -14.65],
    ["A", "a3", 310.6, 15.74],
    ["A", "T2", 114.9, 69.69],
    ["A", "a4", 2250.4, 3.70],
    ["A", "T3", 135.9, -40.13],
    ["A", "T4", 110.2, 46.74],
    ["A", "a5", 134.9, -16.13],
    ["A", "T5", 66.4, -40.92],
    ["A", "a6", 461.6, 5.38],
    ["A", "T6", 111.0, 98.42],
    ["S", "s1", 75.41],
    ["A", "a7", 46.1, -39.91],
    ["A", "T7", 83.2, -23.92],
    ["A", "a8", 258.4, -13.47],
    ["A", "a9", 78.9, 27.01],
    ["A", "T8", 55.0, 78.73],
    ["A", "a10", 169.5, -7.55],
    ["A", "T9", 40.2, -50.70],
    ["A", "a11", 549.2, -5.65],
    ["A", "a12", 1816.8, -3.38],
    ["A", "T10", 77.5, -35.73],
    ["A", "a13", 3825.5, 5.02],
    ["A", "T11", 35.7, -152.74],
    ["S", "s2", 144.55],
    ["A", "back", 3227.7, 17.25],
    ["A", "T12", 37.4, -124.80],
    ["A", "a15", 5327.9, 1.49],
    ["A", "T13", 37.5, 135.68],
    ["A", "a16", 142.9, 13.33],
    ["A", "a17", 49.8, 40.22],
    ["S", "s3", 30.85],
    ["A", "T16", 203.3, -20.91],
    ["A", "T15", 37.0, -169.11],
    ["A", "a18", 1415.3, 5.40],
    ["A", "T14", 87.8, 38.96],
    ["A", "T17", 126.4, 27.80],
    ["A", "a19", 92.6, 26.36],
    ["A", "a20", 311.7, 11.03],
    ["A", "a21", 114.5, 33.21],
    ["A", "T18", 149.5, 39.66],
    ["A", "a22", 1177.1, -7.59],
    ["A", "T19", 49.2, -69.76],
    ["A", "a23", 999.4, -3.52],
    ["A", "a24", 3636.0, 2.50],
    ["A", "T20", 37.4, -120.39],
    ["S", "end", 196.06]
  ],

  // fin des secteurs (fraction de la longueur du tour) : fin du virage 10, fin du virage 17
  sectors: [0.448, 0.822],

  // zones DRS : ligne droite des stands et grande ligne droite entre les virages 11 et 12
  drsStraights: ["pit", "end", "back"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Ligne des stands" },
  // petits arcs intermédiaires dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "T11", "T12", "T15", "T20"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },

  chunkReach: 320,               // le décor (parkings, tour, bassins) est dessiné plus loin autour de la piste

  // ambiance texane : prairie sèche, très peu d'arbres (ceux du décor ci-dessous)
  theme: {
    ground: "#6b8f3e", bg: "#62853a", gravel: "#c9b98f", pitBuilding: "#e9e6df",
    trees: ["#4f7a2f", "#5d8a37", "#6c9a42"], treeDensity: 0,
    dustGround: "150,165,95"
  }
};

/* =========================================================
   Décor du Circuit des Amériques : la prairie texane au sud-est d'Austin
   - herbe sèche par plaques, buissons de mesquite, bosquets de chênes
   - la tour d'observation (et son "voile" rouge) et l'amphithéâtre au cœur du complexe
   - immenses parkings et routes d'accès, bassins de rétention
   - une étoile du Texas tondue dans l'herbe de l'intérieur du circuit, panneaux publicitaires
   ========================================================= */
(function () {
  DecorKit.attach(CIRCUITS.austin, 2012, (k) => {
    const N = track.N, X = track.x, Y = track.y, E3 = track.e3, rnd = k.rnd;
    const near = (name, side, o) => {
      const c = k.corner(name); if (!c) return null;
      const sg = side === "out" ? -c.turn : c.turn;
      return { i: c.i, sg, p: k.at(c.i, sg, E3[c.i] + o) };
    };

    // ---- 1) Plaques d'herbe sèche et de terre ----
    for (let q = 0; q < 1400; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 60 + rnd() * 220;
      if (!k.reachable(x, y, R * 1.3)) continue;
      k.poly(rnd() < 0.6 ? "dry0" : "dry1", k.blob(x, y, R, 14, 0.4, 0.5 + rnd() * 0.5));
    }

    // ---- 2) Tour d'observation + amphithéâtre (intérieur, près des virages 13-15) ----
    let tower = null;
    for (const [cn, side] of [["T15", "in"], ["T14", "in"], ["T13", "in"], ["T12", "in"], ["T16", "in"]]) {
      for (let o = 260; o <= 560 && !tower; o += 60) {
        const t = near(cn, side, o);
        if (!t) continue;
        const [x, y] = t.p;
        if (!k.free(x, y, 200) || !k.clear(x, y, 170)) continue;
        tower = { x, y, a: Math.atan2(track.ty[t.i], track.tx[t.i]) };
      }
      if (tower) break;
    }
    if (tower) {
      const { a } = tower;
      k.claim(tower.x, tower.y, 175);
      k.circle("plaza", tower.x, tower.y, 165);
      // l'esplanade : la tour d'un côté, l'amphithéâtre de l'autre
      const x = tower.x - Math.cos(a) * 75, y = tower.y - Math.sin(a) * 75;
      const sx = tower.x + Math.cos(a) * 70, sy = tower.y + Math.sin(a) * 70;
      // amphithéâtre : gradins en arcs autour de la scène (ouverts vers la tour)
      for (let r = 26; r <= 70; r += 8) {
        const pts = [];
        for (let q = 0; q <= 16; q++) { const t = a - 1.2 + q * 2.4 / 16; pts.push([sx + Math.cos(t) * r, sy + Math.sin(t) * r]); }
        k.line("seats", pts, 4);
      }
      k.poly("stage", k.oRect(sx, sy, a + 1.5708, 30, 12));
      // la tour : ombre portée, base, plateforme et les câbles rouges du "voile"
      k.poly("towerSh", [[x - 8, y - 8], [x + 8, y + 8], [x + 70, y + 82], [x + 58, y + 94]]);
      k.circle("towerBase", x, y, 22);
      for (let q = 0; q < 18; q++) {
        const t = q / 18 * 6.2832;
        k.line("veil", [[x + Math.cos(t) * 22, y + Math.sin(t) * 22], [x + Math.cos(t + 0.35) * 64, y + Math.sin(t + 0.35) * 64]], 70);
      }
      k.circle("towerTop", x, y, 13);
      k.label(x, y - 98, 0, "Tour d'observation", 14, "rgba(255,255,255,0.75)", true);
    }

    // ---- 3) Étoile du Texas tondue dans l'herbe de l'intérieur ----
    for (let t = 0; t < 500; t++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 200;
      if (!k.inside(x, y) || !k.free(x, y, R + 60) || !k.clear(x, y, R)) continue;
      const pts = [];
      for (let q = 0; q < 10; q++) { const a = -1.5708 + q * 0.6283, r = q % 2 ? R * 0.4 : R; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      k.poly("star", pts); k.poly("starEdge", pts);
      k.claim(x, y, R);
      break;
    }

    // ---- 4) Parkings géants (avec voies d'accès) et paddock ----
    const iP = k.idxS(circuit.pit.building);
    for (let m = iP; m < iP + 190; m += 26) {                     // hospitalités derrière les stands
      const i = m % N, pts = k.tRect(i, 1, 0, E3[i] + 165, 64, 36);
      if (!k.areaOK(pts, 110)) continue;
      k.take(pts); k.building(pts, "roof" + Math.floor(rnd() * 3));
    }
    let lots = 0;
    const lotList = [];
    for (let t = 0; t < 1200 && lots < 22; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, o = E3[i] + 200 + rnd() * 480;
      const [cx, cy] = k.at(i, sg, o);
      const ang = Math.atan2(track.ty[i], track.tx[i]) + (rnd() - 0.5) * 0.2;
      const len = 200 + rnd() * 180, dep = 120 + rnd() * 90;
      const pts = k.oRect(cx, cy, ang, len, dep);
      if (!k.areaOK(pts, 140)) continue;
      k.take(pts);
      k.parking(cx, cy, ang, len, dep, 6, 0.8);
      lotList.push([cx, cy]);
      lots++;
    }
    // routes de service : chaque parking est relié à son voisin le plus proche (sans traverser la piste)
    for (const [ax, ay] of lotList) {
      let best = null, bd = 1100;
      for (const [bx, by] of lotList) { const d = Math.hypot(bx - ax, by - ay); if (d > 1 && d < bd) { bd = d; best = [bx, by]; } }
      if (!best) continue;
      const pts = [];
      for (let s = 0; s <= 24; s++) pts.push([ax + (best[0] - ax) * s / 24, ay + (best[1] - ay) * s / 24]);
      if (pts.every(([x, y]) => k.free(x, y, 40))) k.line("road", pts, 12);
    }

    // ---- 5) Bassins de rétention ----
    for (let t = 0, n = 0; t < 600 && n < 7; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 220 + rnd() * 400);
      const R = 50 + rnd() * 60;
      if (!k.free(x, y, R + 110) || !k.clear(x, y, R + 20)) continue;
      const pts = k.blob(x, y, R, 18, 0.3, 0.6 + rnd() * 0.3);
      k.poly("pondEdge", k.scale(pts, 1.18)); k.poly("pond", pts); k.poly("pondHi", k.shift(k.scale(pts, 0.55), -6, -6));
      k.claim(x, y, R + 15);
      n++;
    }

    // ---- 6) Bosquets de chênes et buissons de mesquite ----
    for (let c = 0; c < 26; c++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [cx, cy] = k.at(i, sg, E3[i] + 150 + rnd() * 500);
      k.clump(cx, cy, 35 + rnd() * 35, 5 + Math.floor(rnd() * 8), 90);
    }
    for (let q = 0; q < 1400; q++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x0, y0] = k.at(i, sg, E3[i] + 90 + rnd() * 650);
      const x = x0 + (rnd() - 0.5) * 40, y = y0 + (rnd() - 0.5) * 40, r = 3 + rnd() * 5;
      if (!k.free(x, y, 85) || !k.clear(x, y, r + 2)) continue;
      k.circle("brushSh", x + 2, y + 3, r); k.circle("brush" + (rnd() < 0.5 ? 0 : 1), x, y, r);
    }

    // ---- 7) Panneaux publicitaires ----
    k.boards(13, 4);
  }, [
    { n: "dry0", fill: "rgba(196,170,96,0.22)" },
    { n: "dry1", fill: "rgba(150,120,70,0.16)" },
    { n: "star", fill: "rgba(170,210,110,0.35)" },
    { n: "starEdge", stroke: "rgba(255,255,255,0.22)", w: 3 },
    { n: "road", stroke: "#56595e", w: 11 },
    { n: "plaza", fill: "#d9d3c4" },
    { n: "seats", stroke: "#9aa1aa", w: 5, cap: "butt" },
    { n: "stage", fill: "#f3f3f3" },
    { n: "pondEdge", fill: "#b7a77a" },
    { n: "pond", fill: "#3f86a8" },
    { n: "pondHi", fill: "rgba(170,220,240,0.25)" },
    { n: "lot", fill: "#62656a" },
    { n: "lotLine", stroke: "rgba(255,255,255,0.45)", w: 1 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad", "#7a5230"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.25)" },
    ...["#efede8", "#d8d6cf", "#c9c4b8"].map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "bEdge", stroke: "rgba(80,75,65,0.6)", w: 1.2 },
    { n: "bRidge", stroke: "rgba(255,255,255,0.4)", w: 1.4 },
    { n: "brushSh", fill: "rgba(40,30,10,0.22)" },
    { n: "brush0", fill: "#6f7f3c" }, { n: "brush1", fill: "#5c6e33" },
    { n: "treeSh", fill: "rgba(30,25,10,0.25)" },
    ...["#3f6a2a", "#4a7631", "#567f38"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#1f3f8f", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c })),
    // par-dessus : la tour (plus haute que tout)
    { n: "towerSh", fill: "rgba(0,0,0,0.25)", after: true },
    { n: "veil", stroke: "#d0312d", w: 2.4, after: true },
    { n: "towerBase", fill: "#e9ecef", stroke: "#8d949c", w: 2, after: true },
    { n: "towerTop", fill: "#2f3b4a", stroke: "#d0312d", w: 2, after: true }
  ]);
})();
