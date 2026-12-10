"use strict";

/* =========================================================
   Circuit : Shanghai International Circuit (Jiading, Shanghai, Chine)
   5,451 km, 16 virages, sens horaire (les virages à droite sont positifs). Le tracé dessine le caractère
   chinois « 上 » (shàng, le premier caractère de Shanghai).
   Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap (images aériennes), puis ajustée en droites
   et arcs de cercle (écart moyen ~1,4 m, max ~6,5 m par rapport au tracé réel), à l'échelle réelle.
   Les épingles trop serrées pour la largeur de piste du jeu (T6, T11, T14, T16) sont élargies à 20 m de rayon.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite, - = gauche)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), 360 m avant le virage 1,
   cap initial (heading) réel : nord en haut de l'écran.
   Virages : T1-T2 l'escargot (droite qui se resserre sur ~270°), T3-T4 (gauche), T5, T6 (épingle),
   T7-T8 (grande gauche rapide), T9, T10, T11, T12-T13 (longue droite sur ~290°),
   ligne droite arrière de 1,2 km (une des plus longues du calendrier), T14 (épingle), T15, T16.
   ========================================================= */
CIRCUITS.shanghai = {
  id: "shanghai",
  name: "Shanghai",
  length: "5,45 km",
  heading: 166.75,                // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  segments: [
    ["S", "pit", 360.20], ["A", "a1", 101.2, 49.69], ["A", "T1", 89.6, 69.79], ["A", "a2", 57.1, 75.61],
    ["A", "a3", 46.4, 29.31], ["A", "T2", 30.6, 70.89], ["A", "a4", 80.7, 8.64], ["A", "a5", 169.8, -5.45],
    ["A", "T3", 33.5, -105.15], ["A", "a6", 28.9, -46.44], ["A", "a7", 61.9, -8.90], ["A", "a8", 101.1, -31.56],
    ["A", "T4", 69.3, -43.00], ["A", "a9", 5787.2, -2.16], ["A", "a10", 2355.3, 1.17], ["A", "T5", 104.3, 20.81],
    ["A", "a11", 7589.6, 1.51], ["A", "a12", 48.0, 11.25], ["A", "T6", 20.0, 118.62], ["A", "a13", 83.2, 12.12],
    ["A", "a14", 241.1, 27.10], ["A", "a15", 8540.2, -1.11], ["A", "a16", 171.2, -6.03], ["A", "T7", 123.7, -96.94],
    ["A", "T8", 137.2, -22.37], ["A", "a17", 2092.0, 1.97], ["A", "a18", 106.6, 8.48], ["A", "T9", 81.5, 99.37],
    ["A", "a19", 97.8, 19.76], ["S", "s2", 61.83], ["A", "a20", 95.0, -4.68], ["A", "T10", 29.2, -84.92],
    ["A", "a21", 40.6, -24.92], ["A", "a22", 1484.2, -2.00], ["A", "a23", 78.5, -7.27], ["A", "a24", 32.5, -45.84],
    ["A", "a25", 59.2, -15.45], ["S", "s3", 427.79], ["A", "a26", 109.0, -3.96], ["A", "T11", 20.0, -91.50],
    ["A", "a27", 49.2, -13.29], ["A", "a28", 135.0, -6.72], ["A", "a29", 40.5, 33.52], ["A", "T12", 30.9, 54.26],
    ["A", "a30", 73.6, 43.22], ["A", "a31", 114.2, 14.90], ["A", "a32", 78.6, 71.26], ["A", "T13", 119.0, 70.38],
    ["A", "a33", 292.2, 5.90], ["S", "back", 1163.57], ["A", "a34", 287.0, 2.10], ["A", "T14", 20.0, 152.70],
    ["A", "a35", 2068.1, 1.17], ["A", "T15", 68.7, 16.65], ["A", "a36", 171.9, 6.25], ["S", "s4", 246.22],
    ["A", "a37", 72.4, -7.62], ["A", "T16", 20.0, -56.57], ["A", "a38", 128.1, -4.53], ["S", "end", 387.24]
  ],

  // fin des secteurs (fraction de la longueur du tour) : après l'épingle T6, au milieu de la ligne droite arrière
  sectors: [0.30, 0.70],
  // 2 zones DRS comme en vrai : ligne droite des stands et ligne droite arrière (vers T14)
  drsStraights: ["pit", "end", "back"],
  // petits arcs dont le nom n'est pas écrit au sol
  hiddenCorners: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17", "a18", "a19", "a20", "a21", "a22", "a23", "a24", "a25", "a26", "a27", "a28", "a29", "a30", "a31", "a32", "a33", "a34", "a35", "a36", "a37", "a38"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Shanghai", back: "Back Straight" },
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["T1", "T6", "T11", "T14"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 56, building: -520 },
  wings: [-505, 380],            // les deux ailes de la tribune au-dessus de la piste (px par rapport à la ligne, hors des stands et des 22 premières places de grille)
  halfWidth: 40,                 // piste un peu plus étroite que le défaut (épingles de 20 m de rayon)
  runoff: 0.6,                   // dégagements réduits : l'escargot T1-T4 passe à 45 m de la ligne droite des stands
  chunkReach: 300,               // le décor (rizières, canaux, usines) est dessiné plus loin autour de la piste

  // delta du Yangtsé : terres basses très vertes, bâtiments des stands blanc et bleu
  theme: { ground: "#4f8a3c", bg: "#497f38", pitBuilding: "#e8edf2", kerbRed: "#d62828", treeDensity: 0 }
};

/* =========================================================
   Les deux « ailes » de la tribune principale enjambent la ligne droite des stands :
   dessinées à chaque image, par-dessus les voitures.
   ========================================================= */
(function () {
  const C = CIRCUITS.shanghai, LEN = 54;
  let cache = null;
  C.isUnder = () => true;
  function build() {
    const out = { track, wings: [] };
    for (const sv of C.wings) {
      let i = 0;
      for (let j = 1; j < track.N; j++) if (Math.abs(track.sRel[j] - sv) < Math.abs(track.sRel[i] - sv)) i = j;
      const tx = track.tx[i], ty = track.ty[i], nx = track.nx[i], ny = track.ny[i], o0 = -track.e3[i] - 50, o1 = track.e3[i] + 70;
      const at = (u, o) => [track.x[i] + tx * u + nx * o, track.y[i] + ty * u + ny * o];
      const roof = new Path2D(), ribs = new Path2D();
      const pts = [at(-LEN / 2, o0), at(LEN / 2, o0), at(LEN / 2, o1), at(-LEN / 2, o1)];
      pts.forEach(([x, y], q) => (q ? roof.lineTo(x, y) : roof.moveTo(x, y)));
      roof.closePath();
      for (let q = 1; q < 6; q++) {                                    // nervures de la toiture
        const u = -LEN / 2 + q * 9;
        ribs.moveTo(...at(u, o0)); ribs.lineTo(...at(u, o1));
      }
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      out.wings.push({ roof, ribs, box: [Math.min(...xs) - 20, Math.min(...ys) - 20, Math.max(...xs) + 20, Math.max(...ys) + 20] });
    }
    return out;
  }
  C.drawOverlay = function (g, vx0, vy0, vx1, vy1) {
    if (!track) return;
    if (!cache || cache.track !== track) cache = build();
    for (const w of cache.wings) {
      if (w.box[2] < vx0 || w.box[0] > vx1 || w.box[3] < vy0 || w.box[1] > vy1) continue;
      g.save();
      g.lineJoin = "round"; g.lineCap = "butt";
      g.save(); g.translate(10, 14); g.fillStyle = "rgba(0,0,0,0.3)"; g.fill(w.roof); g.restore();
      g.fillStyle = "#e9eef3"; g.fill(w.roof);
      g.strokeStyle = "#8a96a3"; g.lineWidth = 2; g.stroke(w.roof);
      g.strokeStyle = "rgba(90,110,130,0.55)"; g.lineWidth = 1.5; g.stroke(w.ribs);
      g.restore();
    }
  };
})();

/* =========================================================
   Décor de Shanghai : la plaine du delta du Yangtsé, dans le district de Jiading
   - les deux « ailes » de la tribune principale, qui enjambent la ligne droite des stands
   - le paddock : les pavillons des équipes posés sur un lac, reliés par des passerelles
   - l'intérieur du circuit : parc paysager, lacs et bosquets
   - autour : rizières, étangs à poissons et canaux, villages (toits de tuiles grises),
     usines aux toits de tôle bleue, parkings, alignements de peupliers, panneaux publicitaires
   ========================================================= */
(function () {
  const FIELDS = ["#5f9a3e", "#6fae45", "#83b84f", "#9cbf55", "#c9b85a", "#8a7a52"];
  const GREY = ["#7d848c", "#6c737b", "#8e959c"];
  DecorKit.attach(CIRCUITS.shanghai, 2004, (k) => {
    const N = track.N, X = track.x, Y = track.y, E3 = track.e3, rnd = k.rnd;

    // ---- 1) Pieds des deux « ailes » de la tribune principale (la toiture est dessinée au-dessus des voitures, voir plus haut) ----
    for (const sv of CIRCUITS.shanghai.wings) {
      const i = k.idxS(sv);
      k.claim(...k.at(i, 1, E3[i] + 40), 60);
      k.claim(...k.at(i, -1, E3[i] + 40), 60);
    }

    // ---- 2) Paddock : lac et pavillons des équipes derrière les stands ----
    const iP = k.idxS(circuit.pit.building);
    for (let m = iP - 20; m < iP + 230; m += 3) {
      const i = (m + N) % N;
      for (let o = 200; o <= 330; o += 18) {
        const [x, y] = k.at(i, 1, E3[i] + o);
        if (!k.free(x, y, 120)) continue;
        k.circle("lakeEdge", x, y, 22);
        k.circle("lake", x, y, 17);
      }
    }
    for (let m = iP; m < iP + 210; m += 21) {
      const i = m % N, shore = k.at(i, 1, E3[i] + 175), c = k.at(i, 1, E3[i] + 262);
      if (!k.free(c[0], c[1], 120)) continue;
      const pts = k.tRect(i, 1, 0, E3[i] + 238, 44, 48);
      k.line("walk", [shore, c], 4);
      k.take(pts);
      k.building(pts, "pav", { ridge: false });
      k.poly("pavTop", k.scale(pts, 0.6));
    }
    for (let m = iP; m < iP + 190; m += 24) {                          // hospitalités entre les stands et le lac
      const i = m % N, pts = k.tRect(i, 1, 0, E3[i] + 150, 40, 22);
      if (!k.areaOK(pts, 100)) continue;
      k.take(pts); k.building(pts, "roofW");
    }

    // ---- 3) Intérieur du circuit : parc paysager, lacs, allées ----
    const parkPts = [];
    for (let x = 0; x < track.W; x += 24) {
      for (let y = 0; y < track.H; y += 24) {
        if (!k.inside(x, y) || !k.free(x, y, 50)) continue;
        k.circle("park", x, y, 23);
        parkPts.push([x, y]);
      }
    }
    for (let t = 0, n = 0; t < 400 && n < 5; t++) {                    // lacs dans les grands espaces de l'intérieur
      if (!parkPts.length) break;
      const [x, y] = parkPts[Math.floor(rnd() * parkPts.length)], R = 70 + rnd() * 90;
      if (!k.free(x, y, R + 70) || !k.clear(x, y, R + 30)) continue;
      const b = k.blob(x, y, R, 18, 0.3, 0.6 + rnd() * 0.5);
      k.poly("lakeEdge", k.scale(b, 1.08)); k.poly("lake", b);
      k.claim(x, y, R + 15); n++;
    }
    for (let q = 0; q < parkPts.length / 60; q++) {
      const [x, y] = parkPts[Math.floor(rnd() * parkPts.length)];
      const pts = k.meander(x, y, rnd() * 6.28, 300, 14, 0.5).filter(([px, py]) => k.inside(px, py) && k.free(px, py, 40) && k.clear(px, py, 4));
      if (pts.length > 3) k.line("path", pts, 6);
    }
    for (let q = 0; q < parkPts.length / 25; q++) {
      const [x, y] = parkPts[Math.floor(rnd() * parkPts.length)];
      k.clump(x, y, 50, 8, 45);
    }

    // ---- 4) Villages : maisons blanches aux toits de tuiles grises ----
    for (let v = 0, t = 0; v < 6 && t < 300; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [vx, vy] = k.at(i, sg, E3[i] + 330 + rnd() * 200);
      if (k.inside(vx, vy) || !k.free(vx, vy, 200) || !k.clear(vx, vy, 150)) continue;
      const a = -0.1 + (rnd() - 0.5) * 0.1;
      for (let h = 0; h < 50; h++) {
        const x = vx + (rnd() - 0.5) * 320, y = vy + (rnd() - 0.5) * 220;
        const pts = k.oRect(x, y, a + (rnd() < 0.15 ? 1.5708 : 0), 26 + rnd() * 12, 14 + rnd() * 5);
        if (!k.areaOK(pts, 120)) continue;
        k.take(pts);
        k.poly("yard", k.shift(k.scale(pts, 1.25), 0, 10));
        k.building(pts, "tile" + Math.floor(rnd() * GREY.length));
      }
      v++;
    }

    // ---- 5) Zones industrielles : grandes usines aux toits de tôle bleue ----
    for (let t = 0, n = 0; t < 900 && n < 22; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 260 + rnd() * 320);
      if (k.inside(x, y)) continue;
      const L = 110 + rnd() * 120, W = 60 + rnd() * 50;
      const pts = k.oRect(x, y, -0.1 + (rnd() < 0.5 ? 0 : 1.5708), L, W);
      if (!k.areaOK(pts, 150)) continue;
      k.take(pts);
      k.poly("yardInd", k.scale(pts, 1.18));
      k.building(pts, rnd() < 0.7 ? "blue" : "roofW", { ridgeName: "bRidgeB" });
      n++;
    }

    // ---- 6) Parkings des spectateurs ----
    for (let t = 0, n = 0; t < 600 && n < 9; t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [cx, cy] = k.at(i, sg, E3[i] + 200 + rnd() * 260);
      const ang = Math.atan2(track.ty[i], track.tx[i]), len = 160 + rnd() * 100, dep = 90 + rnd() * 40;
      const pts = k.oRect(cx, cy, ang, len, dep);
      if (k.inside(cx, cy) || !k.areaOK(pts, 130)) continue;
      k.take(pts); k.parking(cx, cy, ang, len, dep, 5, 0.85); n++;
    }

    // ---- 7) Rizières et étangs à poissons, séparés par des diguettes et des canaux ----
    const fa = -0.1, cw = 150, ch = 95, ux = Math.cos(fa), uy = Math.sin(fa);
    for (let u = -track.W; u < track.W * 2; u += cw) {
      for (let v = -track.H; v < track.H * 2; v += ch) {
        const cx = u * ux - v * uy, cy = u * uy + v * ux;
        if (!k.inWorld(cx, cy, -150) || k.inside(cx, cy) || !k.free(cx, cy, 60) || !k.clear(cx, cy, 70)) continue;
        const pts = k.oRect(cx, cy, fa, cw - 8, ch - 8);
        if (!pts.every((p) => k.reachable(p[0], p[1], 6) && k.free(p[0], p[1], 30))) continue;
        const pond = rnd() < 0.14;
        k.poly(pond ? "pond" : "field" + Math.floor(rnd() * FIELDS.length), pts);
        k.poly("dyke", pts);
        if (!pond) for (let s = -ch / 2 + 10; s < ch / 2 - 6; s += 8) {          // rangs de riz
          k.line("rows", [[cx - ux * (cw / 2 - 8) - uy * s, cy - uy * (cw / 2 - 8) + ux * s], [cx + ux * (cw / 2 - 8) - uy * s, cy + uy * (cw / 2 - 8) + ux * s]], 3);
        }
        if (Math.round(v / ch) % 4 === 0) {                                     // canal le long de la rangée
          const a0 = [cx - ux * cw / 2 + uy * ch / 2, cy - uy * cw / 2 - ux * ch / 2], a1 = [cx + ux * cw / 2 + uy * ch / 2, cy + uy * cw / 2 - ux * ch / 2];
          k.line("canal", [a0, a1], 6);
        }
      }
    }

    // ---- 8) Alignements d'arbres le long de la piste et bosquets ----
    for (let i = 0; i < N; i += 7) {
      for (const sg of [1, -1]) {
        if (rnd() < 0.4) continue;
        const [x, y] = k.at(i, sg, E3[i] + 45 + rnd() * 20);
        if (!k.free(x, y, 30) || !k.clear(x, y, 8)) continue;
        const r = 7 + rnd() * 5;
        k.circle("treeSh", x + r * 0.5, y + r * 0.6, r);
        k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
        if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
      }
    }
    for (let q = 0; q < 40; q++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 120 + rnd() * 300);
      k.clump(x, y, 40 + rnd() * 30, 10, 60);
    }

    // ---- 9) Panneaux publicitaires ----
    k.boards(11, 4);
  }, [
    ...FIELDS.map((c, q) => ({ n: "field" + q, fill: c })),
    { n: "rows", stroke: "rgba(30,60,20,0.18)", w: 1.6, cap: "butt" },
    { n: "pond", fill: "#5f8f8a" },
    { n: "dyke", stroke: "#a9a170", w: 3 },
    { n: "canal", stroke: "#4f7f86", w: 6 },
    { n: "park", fill: "#5f9c45" },
    { n: "lakeEdge", fill: "#c9c3a5" },
    { n: "lake", fill: "#3f7f97" },
    { n: "path", stroke: "#d9d2b8", w: 5 },
    { n: "walk", stroke: "#d6dbe0", w: 5 },
    { n: "yard", fill: "rgba(170,165,150,0.7)" },
    { n: "yardInd", fill: "#8d9096" },
    { n: "lot", fill: "#5e6166" },
    { n: "lotLine", stroke: "rgba(255,255,255,0.45)", w: 1 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    { n: "bSh", fill: "rgba(0,0,0,0.26)" },
    ...GREY.map((c, q) => ({ n: "tile" + q, fill: c })),
    { n: "blue", fill: "#3f74b5" },
    { n: "roofW", fill: "#eef0f2" },
    { n: "pav", fill: "#f2f4f6" },
    { n: "pavTop", fill: "#9fb7cf" },
    { n: "bEdge", stroke: "rgba(40,40,45,0.55)", w: 1.2 },
    { n: "bRidge", stroke: "rgba(255,255,255,0.35)", w: 1.4 },
    { n: "bRidgeB", stroke: "rgba(255,255,255,0.45)", w: 2 },
    { n: "treeSh", fill: "rgba(0,0,0,0.26)" },
    ...["#2f6a2c", "#3a7832", "#468437"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.08)" },
    ...["#d62828", "#f2f2f2", "#1f3f8f", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
