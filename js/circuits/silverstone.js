"use strict";

/* =========================================================
   Circuit : Silverstone (Grand Prix)
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence au début de la ligne droite des stands (= ligne d'arrivée) et doit se refermer.
   ========================================================= */
CIRCUITS.silverstone = {
  id: "silverstone",
  name: "Silverstone",
  length: "5,89 km",
  segments: [
    ["S", "pit", 317.2920],
    ["A", "Abbey", 280, 47.39988],
    ["S", "s1", 40.4769],
    ["A", "Farm", 320, -41.52341],
    ["S", "s2", 122.9501],
    ["A", "Village", 55, 83.27101],
    ["S", "s3", 92.9400],
    ["A", "The Loop", 50, -130.62429],
    ["S", "s4", 60.4442],
    ["A", "Aintree", 110, -46.75275],
    ["S", "Wellington", 551.7803],
    ["A", "Brooklands", 75, -72.58082],
    ["S", "s5", 71.2130],
    ["A", "Luffield", 70, 173.35152],
    ["S", "s6", 102.1992],
    ["A", "Woodcote", 260, 61.19305],
    ["S", "NatPits", 429.8136],
    ["A", "Copse", 170, 86.45781],
    ["S", "s7", 92.6650],
    ["A", "Maggotts", 220, -37.23454],
    ["S", "s8", 25.2317],
    ["A", "Becketts", 130, 63.70337],
    ["S", "s9", 25.1725],
    ["A", "Becketts2", 130, -58.34056],
    ["S", "s10", 25.2299],
    ["A", "Chapel", 160, 55.44641],
    ["S", "Hangar", 800.0000],
    ["A", "Stowe", 150, 100.38078],
    ["S", "s11", 173.1958],
    ["A", "Vale", 65, -51.85203],
    ["S", "s12", 112.1127],
    ["A", "Club", 70, 127.70457],
    ["S", "s13", 207.6851]
  ],

  // lignes droites avec zone DRS (noms de segments)
  drsStraights: ["pit", "Wellington", "Hangar", "s13"],
  // lignes droites dont le nom est écrit au sol : segment -> texte
  straightNames: { pit: "Hamilton Straight", Wellington: "Wellington Straight", NatPits: "National Pits Straight", Hangar: "Hangar Straight" },
  // virages dont le nom n'est pas écrit au sol
  hiddenCorners: ["Becketts2"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["Abbey", "Copse", "Stowe", "Club", "Luffield"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 36, building: -520 },
  chunkReach: 320,               // le décor (champs, campings) est dessiné plus loin autour de la piste

  // campagne anglaise : herbe grasse, moins de forêt (champs et haies à la place), bâtiment "The Wing" blanc
  theme: { ground: "#3f7d34", bg: "#3a7330", pitBuilding: "#eef1f4", treeDensity: 0 }   // arbres : dans le décor ci-dessous
};

/* =========================================================
   Décor de Silverstone : ancien aérodrome de la RAF au milieu de la campagne du Northamptonshire
   - champs en patchwork (blé, colza, labours, prairies) bordés de haies, bosquets
   - pistes d'aviation en béton dans l'intérieur du circuit
   - "The Wing" : le grand bâtiment des stands blanc, paddock et hospitalités derrière
   - campings (tentes et caravanes) et parkings des spectateurs, panneaux publicitaires
   ========================================================= */
(function () {
  const FIELDS = ["#6f9e45", "#86ad4f", "#c8bd6a", "#a88a57", "#5d8f3f", "#d8c35a"];
  DecorKit.attach(CIRCUITS.silverstone, 1948, (k) => {
    const N = track.N, X = track.x, Y = track.y, E3 = track.e3, rnd = k.rnd;

    // ---- 1) Pistes de l'aérodrome (intérieur du circuit, sous la piste) ----
    let mx = 0, my = 0;
    for (let i = 0; i < N; i++) { mx += X[i]; my += Y[i]; }
    mx /= N; my /= N;
    if (!k.inside(mx, my)) for (let t = 0; t < 400; t++) { const x = rnd() * track.W, y = rnd() * track.H; if (k.inside(x, y) && k.free(x, y, 200)) { mx = x; my = y; break; } }
    const a0 = 0.35;
    for (let r = 0; r < 3; r++) {
      const a = a0 + r * 1.047, off = (r - 1) * 140;
      const cx = mx + Math.cos(a + 1.5708) * off, cy = my + Math.sin(a + 1.5708) * off;
      const L = 2600, W = 48;
      k.poly("runway", k.oRect(cx, cy, a, L, W));
      k.line("runwayMark", [[cx - Math.cos(a) * L / 2, cy - Math.sin(a) * L / 2], [cx + Math.cos(a) * L / 2, cy + Math.sin(a) * L / 2]], 30);
      for (const s of [-1, 1]) k.line("runwayEdge", [[cx - Math.cos(a) * L / 2 + Math.cos(a + 1.5708) * s * W / 2, cy - Math.sin(a) * L / 2 + Math.sin(a + 1.5708) * s * W / 2], [cx + Math.cos(a) * L / 2 + Math.cos(a + 1.5708) * s * W / 2, cy + Math.sin(a) * L / 2 + Math.sin(a + 1.5708) * s * W / 2]], 30);
    }
    k.label(mx, my - 260, 0, "SILVERSTONE", 64, "rgba(255,255,255,0.16)");

    // ---- 2) The Wing : nervures du toit + paddock derrière (côté stands) ----
    const iW = k.idxS(circuit.pit.building);
    for (const o of [52, 64, 76, 88]) {
      const pts = [];
      for (let m = iW + 4; m <= iW + 186; m += 2) pts.push(k.at(m % N, 1, E3[m % N] + o));
      k.line("wingRib", pts, 6);
    }
    for (let m = iW + 10; m < iW + 180; m += 18) k.line("wingCross", [k.at(m % N, 1, E3[m % N] + 44), k.at(m % N, 1, E3[m % N] + 96)], 4);
    {
      const pm = k.at((iW + 95) % N, 1, E3[(iW + 95) % N] + 70);
      k.label(pm[0], pm[1], Math.atan2(track.ty[(iW + 95) % N], track.tx[(iW + 95) % N]), "THE WING", 18, "rgba(40,60,90,0.55)", true);
    }
    for (let m = iW; m < iW + 190; m += 24) {                     // hospitalités (motorhomes) derrière
      const i = m % N;
      const pts = k.tRect(i, 1, 0, E3[i] + 165, 60 + rnd() * 25, 34 + rnd() * 12);
      if (!k.areaOK(pts, 110)) continue;
      k.take(pts);
      k.building(pts, "roof" + Math.floor(rnd() * 3));
    }

    // ---- 3) Campings et parkings des spectateurs ----
    let camps = 0, parks = 0;
    for (let t = 0; t < 900 && (camps < 12 || parks < 14); t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, o = E3[i] + 220 + rnd() * 420;
      const [cx, cy] = k.at(i, sg, o);
      if (k.inside(cx, cy) && rnd() < 0.7) continue;                 // surtout à l'extérieur
      const ang = Math.atan2(track.ty[i], track.tx[i]) + (rnd() - 0.5) * 0.3;
      const camp = camps < 12 && (parks >= 14 || rnd() < 0.5);
      const len = 150 + rnd() * 120, dep = camp ? 110 + rnd() * 60 : 90 + rnd() * 30;
      const pts = k.oRect(cx, cy, ang, len, dep);
      if (!k.areaOK(pts, 130)) continue;
      k.take(pts);
      if (camp) { k.camp(cx, cy, ang, len, dep, 5); camps++; }
      else { k.parking(cx, cy, ang, len, dep, 5, 0.75); parks++; }
    }

    // ---- 4) Champs en patchwork + haies (sous tout le reste, sans réserver de place) ----
    const fa = 0.28, cw = 300, chh = 230, ux = Math.cos(fa), uy = Math.sin(fa);
    for (let u = -track.W; u < track.W * 2; u += cw) {
      for (let v = -track.H; v < track.H * 2; v += chh) {
        const cx = u * ux - v * uy + (rnd() - 0.5) * 40, cy = u * uy + v * ux + (rnd() - 0.5) * 40;
        if (!k.inWorld(cx, cy, -150) || k.inside(cx, cy) || !k.free(cx, cy, 80)) continue;
        const w = cw - 14 - rnd() * 30, h = chh - 14 - rnd() * 30, ft = Math.floor(rnd() * FIELDS.length);
        const pts = k.oRect(cx, cy, fa, w, h);
        if (!pts.every((p) => k.reachable(p[0], p[1], 6))) continue;       // champ entier dans la zone dessinée
        k.poly("field" + ft, pts);
        k.poly("hedge", pts);
        // sillons
        const along = rnd() < 0.5 ? fa : fa + 1.5708, ax = Math.cos(along), ay = Math.sin(along), px = -ay, py = ax;
        if (ft !== 0 && ft !== 4) for (let s = -Math.max(w, h) / 2; s < Math.max(w, h) / 2; s += 9) {
          k.line("rows", [[cx + px * s - ax * w * 0.45, cy + py * s - ay * w * 0.45], [cx + px * s + ax * w * 0.45, cy + py * s + ay * w * 0.45]], 4);
        }
        // arbres de haie
        for (let q = 0; q < 4; q++) {
          if (rnd() < 0.4) continue;
          const e = Math.floor(rnd() * 4), t = rnd(), A = pts[e], Bp = pts[(e + 1) % 4];
          const x = A[0] + (Bp[0] - A[0]) * t, y = A[1] + (Bp[1] - A[1]) * t;
          if (!k.free(x, y, 70) || !k.clear(x, y, 6)) continue;
          const r = 8 + rnd() * 7;
          k.circle("treeSh", x + r * 0.5, y + r * 0.6, r); k.circle("tree" + Math.floor(rnd() * 3), x, y, r); k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
        }
      }
    }

    // ---- 5) Bosquets ----
    for (let c = 0; c < 45; c++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1;
      const [cx, cy] = k.at(i, sg, E3[i] + 140 + rnd() * 480);
      k.clump(cx, cy, 40 + rnd() * 50, 10 + Math.floor(rnd() * 14), 80);
    }

    // ---- 6) Panneaux publicitaires ----
    k.boards(13, 4);
  }, [
    ...FIELDS.map((c, q) => ({ n: "field" + q, fill: c })),
    { n: "rows", stroke: "rgba(40,50,20,0.16)", w: 2.2, cap: "butt" },
    { n: "hedge", stroke: "#2f5d2a", w: 5 },
    { n: "runway", fill: "#b9b7ae", inside: true },
    { n: "runwayEdge", stroke: "rgba(255,255,255,0.35)", w: 2, inside: true, cap: "butt" },
    { n: "runwayMark", stroke: "rgba(255,255,255,0.55)", w: 2.5, dash: [26, 22], inside: true, cap: "butt" },
    { n: "campGround", fill: "#7fae55" },
    { n: "lot", fill: "#6a6d72" },
    { n: "lotLine", stroke: "rgba(255,255,255,0.45)", w: 1 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    ...["#e67e22", "#2c6fb7", "#27ae60", "#c0392b", "#f1c40f"].map((c, q) => ({ n: "tent" + q, fill: c })),
    { n: "van", fill: "#f2f1ea", stroke: "rgba(60,60,60,0.5)", w: 0.8 },
    { n: "bSh", fill: "rgba(0,0,0,0.24)" },
    ...["#f2f3f5", "#d9dde2", "#c7ccd3"].map((c, q) => ({ n: "roof" + q, fill: c })),
    { n: "bEdge", stroke: "rgba(70,80,95,0.6)", w: 1.2 },
    { n: "bRidge", stroke: "rgba(255,255,255,0.4)", w: 1.4 },
    { n: "treeSh", fill: "rgba(0,0,0,0.22)" },
    ...["#2c5e2e", "#356d33", "#417c3b"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    ...["#d62828", "#f2f2f2", "#1f3f8f", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c })),
    // par-dessus la piste : toit de "The Wing"
    { n: "wingRib", stroke: "rgba(120,140,165,0.55)", w: 1.6, after: true },
    { n: "wingCross", stroke: "rgba(120,140,165,0.35)", w: 1, after: true }
  ]);
})();
