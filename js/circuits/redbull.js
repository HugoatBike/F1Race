"use strict";

/* =========================================================
   Circuit : Red Bull Ring (Spielberg, Styrie, Autriche)
   4,318 km, 10 virages, sens horaire. Tracé réel : ligne centrale de la piste relevée dans OpenStreetMap
   (cartographiée d'après les images aériennes), puis ajustée en droites et arcs de cercle
   (écart moyen ~2,7 m par rapport au tracé réel ; les virages trop serrés pour la largeur de piste du jeu — T1, T3, T4, T10 — sont élargis à 37 m de rayon), à l'échelle réelle.
   segments : ["S", nom, longueur en m] / ["A", nom, rayon en m, angle en ° (+ = droite)]
   Le tracé commence sur la ligne droite des stands (= ligne d'arrivée), 300 m avant le virage 1,
   avec un cap initial (heading) qui reproduit l'orientation réelle (nord en haut de l'écran).
   Virages : T1 Niki Lauda, T2 (gauche dans la montée), T3 Remus, T4 Schlossgold, T5, T6 Rauch, T7 Würth,
   T8, T9 Rindt, T10 Red Bull Mobile.
   Le moteur n'a pas de dénivelé : la montée de 65 m vers Remus et la descente vers Schlossgold ne sont pas rendues.
   ========================================================= */
CIRCUITS.redbull = {
  id: "redbull",
  name: "Red Bull Ring",
  length: "4,32 km",
  heading: 164.85,                // cap du départ en degrés (0 = vers la droite de l'écran, + = sens horaire)
  segments: [
    ["S", "pit", 283.21], ["A", "Niki Lauda", 37.0, 76.37], ["A", "climb1", 521.5, -8.35], ["A", "climb2", 1480.5, 2.32],
    ["S", "climb3", 134.00], ["A", "climb4", 262.6, 7.42], ["S", "climb5", 110.00], ["A", "climb6", 1352.2, 3.73],
    ["A", "climb7", 1500.8, -2.29], ["A", "climb8", 333.6, -9.62], ["S", "climb9", 42.00], ["A", "T2", 211.4, -9.76],
    ["S", "s1", 160.27], ["A", "Remus", 37.0, 128.90], ["S", "s2", 20.59], ["A", "back10", 692.6, 18.70],
    ["S", "back11", 98.00], ["A", "back12", 1465.1, -2.27], ["S", "back13", 86.00], ["A", "back14", 598.1, -8.43],
    ["S", "back15", 136.31], ["A", "Schlossgold", 37.0, 124.42], ["S", "s3", 5.91], ["A", "a1", 373.1, 6.14],
    ["A", "T5", 153.4, 18.68], ["A", "a2", 256.9, 11.15], ["A", "a3", 169.0, 12.21], ["A", "a4", 298.1, 5.00],
    ["A", "a5", 132.7, 10.36], ["S", "s4", 154.00], ["A", "a6", 98.1, -17.52], ["A", "a7", 70.8, -32.37],
    ["A", "a8", 111.0, -14.45], ["A", "Rauch", 68.3, -40.25], ["A", "a9", 102.1, -23.58], ["S", "s5", 74.00],
    ["A", "a10", 1119.7, -3.38], ["A", "Würth", 79.3, -109.81], ["S", "s6", 24.00], ["A", "T8", 156.8, 28.50],
    ["A", "a11", 371.4, 6.17], ["A", "a12", 129.0, 15.10], ["A", "a13", 1485.3, 2.62], ["S", "s7", 128.00],
    ["A", "a14", 1478.0, -2.25], ["S", "s8", 176.00], ["A", "a15", 120.0, 10.50], ["A", "a16", 62.9, 30.97],
    ["A", "Rindt", 81.3, 33.83], ["S", "s9", 142.11], ["A", "Red Bull Mobile", 37.0, 85.83], ["S", "s10", 92.66],
    ["A", "a17", 679.8, 5.39], ["S", "end", 274.00]
  ],

  // fin des secteurs (fraction de la longueur du tour) : peu après Remus, peu après Würth
  sectors: [0.326, 0.7006],

  // 3 zones DRS comme en vrai : ligne des stands, montée vers Remus, ligne droite Remus -> Schlossgold
  // (les petits arcs de ces lignes droites en font partie pour que la zone ne soit pas coupée)
  drsStraights: ["pit", "end", "climb1", "climb2", "climb3", "climb4", "climb5", "climb6", "climb7", "climb8", "climb9", "back10", "back11", "back12", "back13", "back14", "back15"],
  // lignes droites dont le nom est écrit au sol
  straightNames: { pit: "Start-Ziel-Gerade", back15: "Schönberg-Gerade" },
  // petits arcs intermédiaires dont le nom n'est pas écrit au sol
  hiddenCorners: ["climb1", "climb2", "climb4", "climb6", "climb7", "climb8", "back10", "back12", "back14", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12", "a13", "a14", "a15", "a16", "a17"],
  // tribunes : [position en px par rapport à la ligne, nombre de points] et virages à entourer
  stands: { straights: [[-450, 110], [-100, 90]], corners: ["Niki Lauda", "Remus", "Schlossgold", "Rindt", "Red Bull Mobile"] },
  // voie des stands (px par rapport à la ligne d'arrivée)
  pit: { s0: -620, s1: 700, bay0: -300, bayGap: 56, building: -520 },
  chunkReach: 320,               // le décor (forêt, prairies, campings) est dessiné plus loin autour de la piste

  // ambiance styrienne : prairies alpines d'un vert vif, forêt d'épicéas (dans le décor ci-dessous)
  theme: { ground: "#4c8d3a", bg: "#44803a", pitBuilding: "#e4e7ea", treeDensity: 0 }
};

/* =========================================================
   Décor du Red Bull Ring : la vallée de la Mur (Murtal), au pied des Alpes styriennes
   - relief des montagnes (ombres et crêtes), pentes boisées d'épicéas au nord (derrière Remus, le point haut)
   - prairies alpines et champs de la vallée au sud, balles de foin, haies
   - fermes styriennes (toits de tuiles brun-rouge) et un hameau
   - paddock et hospitalités, grands campings du Grand Prix, parkings, panneaux publicitaires
   ========================================================= */
(function () {
  const MEADOWS = ["#5a9c44", "#6aa94c", "#7db357", "#b9b25c", "#8f7a4a"];
  DecorKit.attach(CIRCUITS.redbull, 1969, (k) => {
    const N = track.N, X = track.x, Y = track.y, E3 = track.e3, rnd = k.rnd;
    let minY = 1e9, maxY = -1e9;
    for (let i = 0; i < N; i++) { minY = Math.min(minY, Y[i]); maxY = Math.max(maxY, Y[i]); }
    const north = (y) => clamp((maxY - y) / (maxY - minY), 0, 1);      // 1 = haut de la colline (nord), 0 = vallée
    const near = (name, side, o) => {
      const c = k.corner(name); if (!c) return null;
      const sg = side === "out" ? -c.turn : c.turn;
      return { i: c.i, sg, p: k.at(c.i, sg, E3[c.i] + o) };
    };

    // ---- 1) Relief : flancs de montagne et vallons ----
    for (let q = 0; q < 450; q++) {
      const x = rnd() * track.W, y = rnd() * track.H, R = 180 + rnd() * 420;
      if (!k.reachable(x, y, R * 1.3)) continue;
      k.poly(rnd() < 0.55 ? "hillDark" : "hillLight", k.blob(x, y, R, 18, 0.35, 0.55 + rnd() * 0.4));
    }

    // ---- 2) Paddock : hospitalités derrière les stands ----
    const iP = k.idxS(circuit.pit.building);
    for (let m = iP; m < iP + 190; m += 22) {
      const i = m % N, pts = k.tRect(i, 1, 0, E3[i] + 165, 58 + rnd() * 22, 32 + rnd() * 10);
      if (!k.areaOK(pts, 110)) continue;
      k.take(pts); k.building(pts, "roofW" + Math.floor(rnd() * 2));
    }

    // ---- 3) Hameau et fermes styriennes (dans la vallée) ----
    let vil = null;
    for (const [cn, side] of [["Niki Lauda", "out"], ["Red Bull Mobile", "out"], ["Würth", "in"], ["T8", "out"]]) {
      for (const off of [300, 380, 460]) {
        const o = near(cn, side, off);
        if (o && k.inWorld(o.p[0], o.p[1], 420) && k.free(o.p[0], o.p[1], 200)) { vil = o.p; break; }   // loin du bord de la carte
      }
      if (vil) break;
    }
    if (vil) {
      for (let t = 0; t < 180; t++) {
        const x = vil[0] + (rnd() - 0.5) * 760, y = vil[1] + (rnd() - 0.5) * 520;
        const pts = k.oRect(x, y, 0.15 + (rnd() < 0.5 ? 0 : 1.5708) + (rnd() - 0.5) * 0.15, 28 + rnd() * 24, 18 + rnd() * 12);
        if (!k.areaOK(pts, 120)) continue;
        k.take(pts);
        k.circle("garden", x + 4, y + 4, 22);
        k.building(pts, "tile" + Math.floor(rnd() * 3));
      }
    }
    for (let t = 0, n = 0; t < 500 && n < 16; t++) {                  // fermes isolées : maison + grange + cour
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, [x, y] = k.at(i, sg, E3[i] + 240 + rnd() * 420);
      if (north(y) > 0.75) continue;
      const a = rnd() * 3.14, house = k.oRect(x, y, a, 34 + rnd() * 10, 20), barn = k.oRect(x + Math.cos(a + 1.5708) * 34, y + Math.sin(a + 1.5708) * 34, a, 52 + rnd() * 14, 24);
      if (!k.areaOK(house, 140) || !k.areaOK(barn, 140)) continue;
      k.claim(x, y, 80);
      k.poly("yard", k.blob(x + Math.cos(a + 1.5708) * 17, y + Math.sin(a + 1.5708) * 17, 55, 12, 0.2));
      k.building(house, "tile" + Math.floor(rnd() * 3));
      k.building(barn, "barn");
      n++;
    }

    // ---- 4) Campings du Grand Prix, parkings ----
    let camps = 0, parks = 0;
    for (let t = 0; t < 1200 && (camps < 12 || parks < 10); t++) {
      const i = Math.floor(rnd() * N), sg = rnd() < 0.5 ? 1 : -1, o = E3[i] + 210 + rnd() * 380;
      const [cx, cy] = k.at(i, sg, o);
      if (north(cy) > 0.7) continue;                                     // pas dans la forêt
      const ang = Math.atan2(track.ty[i], track.tx[i]) + (rnd() - 0.5) * 0.3;
      const camp = camps < 12 && (parks >= 10 || rnd() < 0.55);
      const len = 160 + rnd() * 120, dep = camp ? 110 + rnd() * 60 : 90 + rnd() * 40;
      const pts = k.oRect(cx, cy, ang, len, dep);
      if (!k.areaOK(pts, 130)) continue;
      k.take(pts);
      if (camp) { k.camp(cx, cy, ang, len, dep, 5); camps++; } else { k.parking(cx, cy, ang, len, dep, 5, 0.8); parks++; }
    }

    // ---- 5) Prairies et champs de la vallée (sous le reste), haies et balles de foin ----
    const fa = -0.35, cw = 280, ch = 210, ux = Math.cos(fa), uy = Math.sin(fa);
    for (let u = -track.W; u < track.W * 2; u += cw) {
      for (let v = -track.H; v < track.H * 2; v += ch) {
        const cx = u * ux - v * uy + (rnd() - 0.5) * 50, cy = u * uy + v * ux + (rnd() - 0.5) * 50;
        if (!k.inWorld(cx, cy, -150) || north(cy) > 0.55 + rnd() * 0.1 || !k.free(cx, cy, 80)) continue;
        const w = cw - 12 - rnd() * 40, h = ch - 12 - rnd() * 40, ft = Math.floor(rnd() * MEADOWS.length);
        const pts = k.oRect(cx, cy, fa + (rnd() - 0.5) * 0.12, w, h);
        if (!pts.every((p) => k.reachable(p[0], p[1], 6))) continue;
        k.poly("meadow" + ft, pts);
        k.poly("hedge", pts);
        if (ft >= 3) {                                                   // champ moissonné : sillons
          for (let s = -h / 2 + 6; s < h / 2; s += 9) k.line("rows", [[cx - ux * w * 0.45 - uy * s, cy - uy * w * 0.45 + ux * s], [cx + ux * w * 0.45 - uy * s, cy + uy * w * 0.45 + ux * s]], 4);
        } else if (rnd() < 0.5) {                                        // prairie fauchée : balles de foin
          for (let q = 0; q < 6 + rnd() * 8; q++) {
            const bx = cx + (rnd() - 0.5) * w * 0.8, by = cy + (rnd() - 0.5) * h * 0.8;
            if (!k.free(bx, by, 70) || !k.clear(bx, by, 6)) continue;
            k.circle("baleSh", bx + 2, by + 3, 4.5); k.circle("bale", bx, by, 4.5);
          }
        }
      }
    }

    // ---- 6) Forêt d'épicéas : dense sur les pentes au nord, en bosquets dans la vallée ----
    const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    const glade = (x, y) => Math.sin(x / 330 + ph[0]) + Math.sin(y / 270 + ph[1]) + Math.sin((x - y) / 480 + ph[2]);
    const STEP = 17;
    for (let gx = 0; gx < track.W; gx += STEP) {
      for (let gy = 0; gy < track.H; gy += STEP) {
        const x = gx + (rnd() - 0.5) * STEP * 0.9, y = gy + (rnd() - 0.5) * STEP * 0.9;
        const nf = north(y), gl = glade(x, y);
        // au nord : forêt continue avec quelques clairières ; au sud : seulement des bosquets
        const dense = nf > 0.55 ? gl < 1.6 : nf > 0.35 ? gl < 0.2 : gl < -1.9;
        if (!dense) continue;
        const n = k.near(x, y);
        if (n.i < 0 || n.dist > k.reach - 10 || n.dist < E3[n.i] + 80) continue;
        if (track.pitIdx[n.i] && n.d > 0 && n.dist < E3[n.i] + 150) continue;
        const r = 8 + rnd() * 7;
        if (!k.clear(x, y, r * 0.8)) continue;
        if (n.dist < E3[n.i] + 140 && rnd() < 0.45) {
          k.circle("treeSh", x + r * 0.5, y + r * 0.6, r); k.circle("tree" + Math.floor(rnd() * 3), x, y, r);
          if (rnd() < 0.5) k.circle("treeHi", x - r * 0.3, y - r * 0.3, r * 0.45);
        } else k.fir(x, y, r);
      }
    }

    // ---- 7) Panneaux publicitaires ----
    k.boards(13, 4);
  }, [
    { n: "hillDark", fill: "rgba(0,25,5,0.12)" },
    { n: "hillLight", fill: "rgba(220,255,180,0.06)" },
    ...MEADOWS.map((c, q) => ({ n: "meadow" + q, fill: c })),
    { n: "rows", stroke: "rgba(60,45,20,0.18)", w: 2.2, cap: "butt" },
    { n: "hedge", stroke: "#2f6328", w: 4 },
    { n: "baleSh", fill: "rgba(0,0,0,0.25)" },
    { n: "bale", fill: "#e3cf8a", stroke: "#b99d55", w: 1 },
    { n: "yard", fill: "#a79f86" },
    { n: "garden", fill: "rgba(90,150,70,0.6)" },
    { n: "campGround", fill: "#7cb35a" },
    { n: "lot", fill: "#62656a" },
    { n: "lotLine", stroke: "rgba(255,255,255,0.45)", w: 1 },
    ...["#c0392b", "#e8e8ec", "#2c6fb7", "#2b2d31", "#9aa3ad"].map((c, q) => ({ n: "car" + q, fill: c })),
    ...["#e67e22", "#2c6fb7", "#27ae60", "#c0392b", "#f1c40f"].map((c, q) => ({ n: "tent" + q, fill: c })),
    { n: "van", fill: "#f2f1ea", stroke: "rgba(60,60,60,0.5)", w: 0.8 },
    { n: "bSh", fill: "rgba(0,0,0,0.26)" },
    ...["#a24a32", "#8e3f2c", "#b5603f"].map((c, q) => ({ n: "tile" + q, fill: c })),
    { n: "barn", fill: "#6d5a48" },
    { n: "roofW0", fill: "#eef0f2" }, { n: "roofW1", fill: "#1f2f5c" },
    { n: "bEdge", stroke: "rgba(45,30,25,0.6)", w: 1.2 },
    { n: "bRidge", stroke: "rgba(255,230,200,0.35)", w: 1.4 },
    { n: "treeSh", fill: "rgba(0,0,0,0.26)" },
    ...["#2f6a2c", "#3a7832", "#468437"].map((c, q) => ({ n: "tree" + q, fill: c })),
    { n: "treeHi", fill: "rgba(255,255,255,0.07)" },
    { n: "firSh", fill: "rgba(0,0,0,0.3)" },
    ...["#123a1d", "#184424", "#1f4f2a"].map((c, q) => ({ n: "fir" + q, fill: c })),
    ...["#d62828", "#f2f2f2", "#1f3f8f", "#f0b429"].map((c, q) => ({ n: "board" + q, fill: c }))
  ]);
})();
